"""``unavail: hold`` of IN_BOOL / IN_REAL: an unreadable state keeps the last valid value."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .test_stale import StaleIO

TV = "media_player.yaac_test_tv"
MIN = 60.0


def plan(block: str, **params: Any) -> dict[str, Any]:
    return {
        "id": "u",
        "enabled": True,
        "blocks": [
            {"id": "i", "type": block, "params": {"entity_id": TV, **params}},
            # TV off for 5 min ends the cinema mode
            {"id": "t", "type": "NOT", "params": {}},
            {"id": "d", "type": "TON", "params": {"PT": 300.0}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["t", "IN"]},
            {"from": ["t", "OUT"], "to": ["d", "IN"]},
        ]
        if block == "IN_BOOL"
        else [],
    }


def start(initial: str, block: str = "IN_BOOL", **params: Any) -> tuple[FakeClock, StaleIO, Any]:
    clock = FakeClock(1000.0)
    io = StaleIO(clock)
    io.states[TV] = initial
    mgr = Manager(clock, io)
    mgr.load([plan(block, **params)])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("u").runtime
    assert rt is not None
    return clock, io, rt


def test_default_unavailable_is_invalid() -> None:
    clock, io, rt = start("on")
    assert rt.get_output("i") is True
    io.set(TV, "unavailable")
    assert rt.get_output("i") is None


def test_hold_keeps_last_value_and_cinema_does_not_end() -> None:
    clock, io, rt = start("on", unavail="hold")
    for raw in ("unavailable", "unknown"):
        io.set(TV, raw)
        assert rt.get_output("i") is True
        clock.advance(10 * MIN)
        assert rt.get_output("d", "Q") is not True  # TON never ran
    io.set(TV, "off")
    assert rt.get_output("i") is False
    clock.advance(5 * MIN + 1)
    assert rt.get_output("d", "Q") is True
    # unavailable after off holds off
    io.set(TV, "unavailable")
    assert rt.get_output("i") is False
    io.set(TV, "on")
    assert rt.get_output("i") is True


def test_hold_real_and_unreadable_text() -> None:
    clock, io, rt = start("21.5", "IN_REAL", unavail="hold")
    io.set(TV, "unavailable")
    assert rt.get_output("i") == 21.5
    io.set(TV, "garbage")
    assert rt.get_output("i") == 21.5
    io.set(TV, "19")
    assert rt.get_output("i") == 19.0


def test_hold_without_valid_value_waits_for_first() -> None:
    clock, io, rt = start("unavailable", unavail="hold")
    assert rt.get_output("i") is None
    io.set(TV, "on")
    assert rt.get_output("i") is True


def test_hold_does_not_count_as_report_for_stale_min() -> None:
    clock, io, rt = start("on", unavail="hold", stale_min=10.0)
    assert rt.get_output("i", "VALID") is True
    io.set(TV, "unavailable")
    assert rt.get_output("i") is True
    clock.advance(11 * MIN)
    assert rt.get_output("i", "VALID") is False
    assert rt.get_output("i") is True


def test_check_params() -> None:
    cls = get_block_class("IN_BOOL")
    assert cls is not None
    assert cls.check_params({"unavail": "hold"}) == []
    assert cls.check_params({}) == []
    assert cls.check_params({"unavail": "x"})
    assert cls.catalog()["meta"]["unavail"]["options"] == ["invalid", "hold"]


@pytest.mark.parametrize("block", ["IN_BOOL", "IN_REAL"])
def test_default_param(block: str) -> None:
    cls = get_block_class(block)
    assert cls is not None
    assert cls.params["unavail"] == "invalid"


def test_match_unavailable_is_invalid_and_held() -> None:
    """With ``match`` an unavailable entity is invalid (not "no match"), so hold keeps it."""
    from custom_components.yaac.engine.io import parse_state
    from custom_components.yaac.engine.types import PortType

    assert parse_state("unavailable", PortType.BOOL, "off") is None
    assert parse_state("unknown", PortType.BOOL, "off") is None
    assert parse_state("Off", PortType.BOOL, "off") is True
    assert parse_state("on", PortType.BOOL, "off") is False
