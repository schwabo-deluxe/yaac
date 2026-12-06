"""HVAC_MODE: heat / cool / off from the averaged outdoor temperature (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

H = 3600.0
PARAMS: dict[str, Any] = {
    "t_heat_below": 15.0,
    "t_cool_above": 24.0,
    "hyst_k": 1.0,
    "min_hold_h": 6.0,
    "avg_h": 0.0,  # no averaging unless a test asks for it
}


def rig(
    params: dict[str, Any] | None = None,
    restore: dict[str, Any] | None = None,
    start: float = 0.0,
) -> Rig:
    p = plan(
        [("t", "IN_REAL"), ("ms", "IN_REAL"), ("h", "HVAC_MODE", {**PARAMS, **(params or {})})],
        ["t.OUT>h.T_OUT", "ms.OUT>h.MODE_SET"],
    )
    assert validate(p) == []
    return Rig(p, start=start, restore=restore)


def o(r: Rig, port: str = "MODE") -> Any:
    return r.out("h", port)


def test_no_data_is_off() -> None:
    r = rig()
    assert o(r) == 0.0 and o(r, "HEAT") is False and o(r, "COOL") is False
    assert "no outdoor" in o(r, "WHY")


def test_heat_cool_off_and_bundle() -> None:
    r = rig({"min_hold_h": 0})
    r.set(t=10.0)
    assert o(r) == 1.0 and o(r, "HEAT") is True and o(r, "COOL") is False
    assert o(r, "HVAC") == {"mode": 1, "heat": True, "cool": False, "manual": False, "t_avg": 10.0}
    r.set(t=20.0)
    assert o(r) == 0.0
    r.set(t=30.0)
    assert o(r) == 2.0 and o(r, "COOL") is True
    assert "Cooling" in o(r, "WHY")


def test_hysteresis() -> None:
    r = rig({"min_hold_h": 0})
    r.set(t=14.0)
    assert o(r) == 1.0
    r.set(t=15.5)  # above the start limit, below limit + hyst: still heating
    assert o(r) == 1.0
    r.set(t=16.1)
    assert o(r) == 0.0
    r.set(t=14.9)
    assert o(r) == 1.0
    # cooling
    r.set(t=24.5)
    assert o(r) == 2.0
    r.set(t=23.5)  # below the start limit, above limit - hyst: still cooling
    assert o(r) == 2.0
    r.set(t=22.9)
    assert o(r) == 0.0


def test_min_hold() -> None:
    r = rig()
    r.set(t=10.0)  # first mode at once
    assert o(r) == 1.0
    r.clock.advance(1 * H)
    r.set(t=20.0)  # wants off, but the mode changed one hour ago
    assert o(r) == 1.0 and "waits" in o(r, "WHY")
    r.clock.advance(4.9 * H)
    assert o(r) == 1.0
    r.clock.advance(0.2 * H)  # the wake-up applies it without an input change
    assert o(r) == 0.0
    # a wish that disappears meanwhile is dropped
    r.set(t=10.0)
    assert o(r) == 0.0  # heat changed 0 h ago (off at 6 h)
    r.clock.advance(7 * H)
    assert o(r) == 1.0


def test_averaging() -> None:
    r = rig({"avg_h": 10, "min_hold_h": 0})
    r.set(t=20.0)
    assert o(r) == 0.0
    r.clock.advance(5 * H)
    r.set(t=0.0)  # average over 5 h at 20 and 0 h at 0: still 20
    assert o(r) == 0.0
    r.clock.advance(5 * H)
    assert o(r, "HVAC")["t_avg"] == 10.0  # 5 h at 20, 5 h at 0
    assert o(r) == 1.0  # the wake-up sees the average fall below 15
    r.clock.advance(10 * H)
    assert o(r, "HVAC")["t_avg"] == 0.0


def test_override_and_release() -> None:
    r = rig({"min_hold_h": 0})
    r.set(t=10.0, ms=-1)
    assert o(r) == 1.0
    r.set(ms=2)
    assert o(r) == 2.0 and o(r, "COOL") is True and o(r, "HEAT") is False
    assert o(r, "HVAC")["manual"] is True and "Manual" in o(r, "WHY")
    r.set(t=20.0)  # the automatic keeps running under the override
    assert o(r) == 2.0
    r.set(ms=0)
    assert o(r) == 0.0
    r.set(ms=-1)
    assert o(r) == 0.0  # automatic: off at 20 °C
    r.set(ms=1.5)  # not a mode: automatic
    assert o(r) == 0.0 and o(r, "HVAC")["manual"] is False


def test_invalid_t_out_keeps_mode() -> None:
    r = rig({"min_hold_h": 0})
    r.set(t=10.0)
    assert o(r) == 1.0
    r.set(t=None)
    assert o(r) == 1.0


def test_restart_keeps_mode_dwell_and_average() -> None:
    t0 = 1_000_000.0
    r = rig({"avg_h": 10}, start=t0)
    r.set(t=10.0)
    assert o(r) == 1.0
    r.clock.advance(1 * H)
    state = r.rt.retained_states()
    r2 = rig({"avg_h": 10}, restore=state, start=t0 + 1 * H + 60)  # restarted a minute later
    r2.set(t=20.0)
    assert o(r2) == 1.0  # the mode is kept and the hold (6 h from t0) still runs
    r2.clock.advance(1 * H)
    assert 10.0 < o(r2, "HVAC")["t_avg"] < 20.0  # the old samples count
    r2.clock.advance(5 * H)
    assert o(r2) == 0.0


def test_restart_state_roundtrip() -> None:
    r = rig()
    r.set(t=10.0)
    blk = r.rt.blocks["h"]
    st = blk.get_state()
    blk.set_state(None)
    blk.set_state({"mode": "x", "t_change": "y", "samples": [[1, "a"], [2.0, 3.0], 5]})
    assert blk.mode == 1 and blk.t_change is None and blk.samples == [[2.0, 3.0]]
    blk.set_state(st)
    assert blk.mode == 1 and blk.samples == st["samples"]


def test_check_params() -> None:
    from custom_components.yaac.blocks.hvac_mode import HvacMode

    assert HvacMode.check_params({}) == []
    assert HvacMode.check_params({"t_heat_below": 23.5})  # limits overlap with the hysteresis
    assert HvacMode.check_params({"hyst_k": -1})
    assert HvacMode.check_params({"lang": "fr"})


def test_german_why() -> None:
    r = rig({"lang": "de"})
    r.set(t=10.0)
    assert o(r, "WHY").startswith("Heizen")
