"""DIST_MODE (FakeClock): the stages switch on after their on time and off after their off time,
an interrupted condition restarts the timer, the list order is the priority, retain over a
restart, an invalid distance holds; and DIST_MODE -> AUTO_MODE of HOUSE_MODE in one plan."""

from __future__ import annotations

from datetime import date
from typing import Any

import pytest

from custom_components.yaac.blocks import REGISTRY
from custom_components.yaac.blocks.dist_mode import DistMode
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

MIN, HOUR = 60.0, 3600.0
T0 = cal.at(date(2026, 12, 7), (12, 0))


def rig(params: dict[str, Any] | None = None, restore: dict[str, Any] | None = None) -> Rig:
    p = plan([("dist", "IN_REAL"), ("d", "DIST_MODE", params or {})], ["dist.OUT>d.DIST"])
    assert validate(p) == []
    return Rig(p, T0, restore=restore)


def o(r: Rig, port: str = "MODE") -> Any:
    return r.out("d", port)


def test_registered_and_defaults() -> None:
    assert REGISTRY["DIST_MODE"] is DistMode
    assert DistMode.check_params({}) == []
    assert list(DistMode.output_ports({})) == ["MODE", "S1", "S2", "WHY", "STATUS"]
    r = rig()
    r.set(dist=1.0)
    assert (o(r), o(r, "S1"), o(r, "S2"), o(r, "STATUS")) == ("", False, False, "idle")


def test_away_far_on_after_30_min_and_off_after_5_min() -> None:
    r = rig()
    r.set(dist=15.0)
    assert (o(r), o(r, "STATUS")) == ("", "pending")
    r.clock.advance(29 * MIN + 59)
    assert o(r) == ""
    r.clock.advance(2)
    assert (o(r), o(r, "S2"), o(r, "S1"), o(r, "STATUS")) == ("away_far", True, False, "active")
    r.set(dist=5.0)
    r.clock.advance(4 * MIN + 59)
    assert o(r) == "away_far"
    r.clock.advance(2)
    assert (o(r), o(r, "S2"), o(r, "STATUS")) == ("", False, "idle")


def test_interrupted_condition_restarts_the_timer() -> None:
    r = rig()
    r.set(dist=15.0)
    r.clock.advance(20 * MIN)
    r.set(dist=8.0)  # back within 10 km: the on timer is gone
    r.clock.advance(HOUR)
    assert o(r) == ""
    r.set(dist=15.0)
    r.clock.advance(29 * MIN)
    assert o(r) == ""
    r.clock.advance(2 * MIN)
    assert o(r) == "away_far"
    # off timer: a blip beyond the limit restarts it as well
    r.set(dist=5.0)
    r.clock.advance(3 * MIN)
    r.set(dist=12.0)
    r.clock.advance(MIN)
    r.set(dist=5.0)
    r.clock.advance(4 * MIN)
    assert o(r) == "away_far"
    r.clock.advance(2 * MIN)
    assert o(r) == ""


def test_vacation_needs_12_h_and_wins_over_away_far() -> None:
    r = rig()
    r.set(dist=150.0)
    r.clock.advance(HOUR)
    assert (o(r), o(r, "S1"), o(r, "S2")) == ("away_far", False, True)
    r.clock.advance(11 * HOUR - 5)
    assert o(r) == "away_far"
    r.clock.advance(10)
    assert (o(r), o(r, "S1"), o(r, "S2")) == ("vacation", True, True)  # list order = priority
    assert "vacation" in o(r, "WHY")
    r.set(dist=60.0)  # closer than 100 km: the off timer of the vacation, away_far stays
    r.clock.advance(59 * MIN)
    assert o(r) == "vacation"
    r.clock.advance(2 * MIN)
    assert (o(r), o(r, "S1"), o(r, "S2")) == ("away_far", False, True)
    r.set(dist=2.0)
    r.clock.advance(6 * MIN)
    assert o(r) == ""


def test_hysteresis_with_near_km() -> None:
    stages = [{"mode": "away_far", "far_km": 10, "on_min": 1, "near_km": 5, "off_min": 1}]
    r = rig({"stages": stages})
    r.set(dist=12.0)
    r.clock.advance(2 * MIN)
    assert o(r) == "away_far"
    r.set(dist=7.0)  # between near and far: stays on, nothing runs
    r.clock.advance(HOUR)
    assert (o(r), o(r, "STATUS")) == ("away_far", "active")
    r.set(dist=4.0)
    r.clock.advance(2 * MIN)
    assert o(r) == ""


def test_invalid_distance_holds_and_pauses_the_timers() -> None:
    r = rig()
    r.set(dist=15.0)
    r.clock.advance(31 * MIN)
    assert o(r) == "away_far"
    r.set(dist=None)
    assert (o(r), o(r, "STATUS")) == ("away_far", "hold")
    r.clock.advance(10 * HOUR)
    assert o(r) == "away_far"  # nothing switches while invalid
    r.set(dist=5.0)  # valid again: the off timer starts only now
    r.clock.advance(4 * MIN)
    assert o(r) == "away_far"
    r.clock.advance(2 * MIN)
    assert o(r) == ""
    # a running on timer is paused by an invalid value (the invalid time does not count)
    r.set(dist=20.0)
    r.clock.advance(20 * MIN)
    r.set(dist=None)
    r.clock.advance(5 * HOUR)
    assert o(r) == ""
    r.set(dist=20.0)
    r.clock.advance(9 * MIN)
    assert o(r) == ""
    r.clock.advance(2 * MIN)
    assert o(r) == "away_far"


def test_restart_keeps_active_stages_and_timers() -> None:
    r = rig()
    r.set(dist=150.0)
    r.clock.advance(HOUR)
    assert o(r) == "away_far"
    saved = r.rt.retained_states()
    r2 = Rig(r.rt.plan, T0 + HOUR + 6 * HOUR, restore=saved)
    r2.set(dist=150.0)  # the input arrives again after the restart
    assert (o(r2), o(r2, "S1"), o(r2, "S2")) == ("away_far", False, True)
    r2.clock.advance(5 * HOUR + 1)  # 12 h since the vacation timer started
    assert o(r2) == "vacation"
    saved = r2.rt.retained_states()
    r3 = Rig(r2.rt.plan, T0 + 30 * HOUR, restore=saved)
    r3.set(dist=150.0)
    assert o(r3) == "vacation"


def test_german_why() -> None:
    r = rig({"lang": "de"})
    r.set(dist=15.0)
    assert "weiter als 10 km" in o(r, "WHY") and "an nach 30 min" in o(r, "WHY")
    r.set(dist=None)
    assert o(r, "WHY").startswith("Entfernung ungültig")


@pytest.mark.parametrize(
    ("params", "fragment"),
    [
        ({"stages": "x"}, "stages"),
        ({"stages": [{"mode": "a", "far_km": 5, "near_km": 9}]}, "near_km"),
        ({"stages": [{"mode": "a", "far_km": 5}, {"mode": "a", "far_km": 9}]}, "twice"),
        ({"lang": "fr"}, "lang"),
    ],
)
def test_check_params(params: dict[str, Any], fragment: str) -> None:
    assert any(fragment in p for p in DistMode.check_params(params))


def test_one_output_per_stage() -> None:
    stages = [{"mode": "a", "far_km": 5}, {"mode": "b", "far_km": 50}, {"mode": "c", "far_km": 500}]
    assert list(DistMode.output_ports({"stages": stages})) == [
        "MODE",
        "S1",
        "S2",
        "S3",
        "WHY",
        "STATUS",
    ]
    p = plan(
        [("d", "DIST_MODE", {"stages": stages[:1]}), ("n", "NOT")],
        ["d.S2>n.IN"],
    )
    assert validate(p) != []  # the second stage output does not exist


# -- with HOUSE_MODE in one plan ---------------------------------------------------------------
def house_rig(extra: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("home", "IN_BOOL"),
            ("dist", "IN_REAL"),
            ("d", "DIST_MODE", {}),
            ("h", "HOUSE_MODE", extra or {}),
        ],
        ["home.OUT>h.HOME", "dist.OUT>d.DIST", "dist.OUT>h.DIST", "d.MODE>h.AUTO_MODE"],
    )
    assert validate(p) == []
    return Rig(p, T0)


def h(r: Rig, port: str = "MODE") -> Any:
    return r.out("h", port)


def test_house_mode_follows_the_distance_stages() -> None:
    r = house_rig()
    r.set(home=True, dist=0.0)
    assert h(r) == "present"
    r.set(home=False, dist=20.0)
    r.clock.advance(11 * MIN)
    assert (h(r), h(r, "SOURCE")) == ("away", "presence")  # away 1 by presence
    r.clock.advance(20 * MIN)
    assert (h(r), h(r, "CLASS"), h(r, "SOURCE")) == ("away_far", "away", "dist")
    assert h(r, "AWAY") is True and "DIST_MODE" in h(r, "WHY")
    r.set(dist=300.0)
    r.clock.advance(13 * HOUR)
    assert (h(r), h(r, "CLASS"), h(r, "VACATION")) == ("vacation", "vacation", True)
    # the return rule (10 km, 2 min) must not end a vacation of the distance mode
    r.set(dist=5.0)
    r.clock.advance(10 * MIN)
    assert (h(r), h(r, "SOURCE")) == ("vacation", "dist")
    r.clock.advance(51 * MIN)  # the vacation stage is off after 1 h, away_far after 5 min
    assert (h(r), h(r, "SOURCE")) == ("away", "presence")
