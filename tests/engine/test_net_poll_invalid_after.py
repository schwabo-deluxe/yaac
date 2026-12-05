"""Pollers ``invalid_after_s`` (failsafe review M13): without a successful poll for that long the
outputs turn invalid instead of holding the last value; default 0 keeps the old behaviour."""

from __future__ import annotations

import pytest

from custom_components.yaac.engine import net_poll
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.net_poll import PollResult

from .test_net_poll import block, out, plan, setup

FAIL = PollResult(False, 503, None, "HTTP 503 Service Unavailable")


def test_default_holds_the_last_value_for_ever() -> None:
    mgr, io, clock = setup(plan(path="v"))
    (link,) = io.open()
    link.ok('{"v": 3}')
    clock.advance(60)
    link.answer(FAIL)
    clock.advance(86400)
    assert out(mgr) == 3 and out(mgr, "OK") is False


def test_values_turn_invalid_after_the_limit_and_come_back() -> None:
    mgr, io, clock = setup(plan(path="v", interval_s=10, invalid_after_s=60))
    (link,) = io.open()
    link.ok('{"v": 3}')
    assert out(mgr) == 3 and out(mgr, "OK") is True
    clock.advance(10)
    link.answer(FAIL)
    clock.advance(40)  # 50 s since the last good poll
    assert out(mgr) == 3 and out(mgr, "VALUE") == 3.0
    clock.advance(11)  # woken by the block itself at 60 s
    assert out(mgr) is None and out(mgr, "VALUE") is None
    assert out(mgr, "OK") is False and out(mgr, "STATUS") == 503
    assert "503" in str(block(mgr).error())  # the failure of the last poll tells why
    link.ok('{"v": 4}')
    assert out(mgr) == 4 and out(mgr, "OK") is True and block(mgr).error() is None


def test_a_good_poll_renews_the_time() -> None:
    mgr, io, clock = setup(plan(path="v", interval_s=10, invalid_after_s=60))
    (link,) = io.open()
    link.ok('{"v": 3}')
    for _ in range(5):
        clock.advance(50)
        link.ok('{"v": 3}')  # unchanged, but a good poll
    assert out(mgr) == 3 and out(mgr, "OK") is True


def test_no_poll_at_all_counts_from_the_plan_start() -> None:
    mgr, io, clock = setup(plan(path="v", interval_s=10, invalid_after_s=30))
    (link,) = io.open()
    link.answer(FAIL)  # never a good value
    clock.advance(40)
    assert out(mgr) is None and out(mgr, "OK") is False
    link.ok('{"v": 1}')
    assert out(mgr) == 1


def test_modbus_poller_too() -> None:
    mgr, io, clock = setup(plan("NET_MODBUS_READ", interval_s=10, invalid_after_s=45))
    (link,) = io.open()
    link.answer(PollResult(True, 0, [230]))
    assert out(mgr) == 230.0
    clock.advance(10)
    link.answer(PollResult(False, 0, None, "timeout"))
    clock.advance(40)
    assert out(mgr) is None and out(mgr, "OK") is False


def test_bad_value_is_a_plan_error() -> None:
    assert net_poll.check_params("http", {"invalid_after_s": 0}) == []
    assert net_poll.check_params("http", {"invalid_after_s": 90}) == []
    for bad in (-1, "x", True):
        assert any(e.startswith("invalid_after_s") for e in net_poll.check_params(
            "http", {"invalid_after_s": bad}))  # fmt: skip
    with pytest.raises(ValidationError):
        check(Plan.from_dict(plan(invalid_after_s=-5)))


def test_short_limit_is_a_warning() -> None:
    p = {"interval_s": 10, "timeout_s": 5}
    assert net_poll.invalid_after_gap("http", p) is None
    assert net_poll.invalid_after_gap("http", {**p, "invalid_after_s": 0}) is None
    assert net_poll.invalid_after_gap("http", {**p, "invalid_after_s": 15}) is None
    assert "shorter" in str(net_poll.invalid_after_gap("http", {**p, "invalid_after_s": 8}))
