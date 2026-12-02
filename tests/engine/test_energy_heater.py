"""HEATER_STEPS: levels, delay/hold, hysteresis, temperature limit, FORCE, analog (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks.energy_heat import levels
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

FAST = {"delay_s": 10, "hold_s": 20, "hyst_w": 100, "t_hyst": 5}


def rig(params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None) -> Rig:
    blocks: list[Any] = [
        ("bud", "IN_REAL"),
        ("t", "IN_REAL"),
        ("en", "IN_BOOL"),
        ("force", "IN_BOOL"),
        ("h", "HEATER_STEPS", {**FAST, "P1": 1000, "P2": 2000, "P3": 4000, **(params or {})}),
    ]
    wires = ["bud.OUT>h.BUDGET", "t.OUT>h.T", "en.OUT>h.EN", "force.OUT>h.FORCE"]
    if cfg is not None:
        blocks.append(("cfg", "CFG", {"kind": "heating_rod", **cfg}))
        wires.append("cfg.OUT>h.CFG")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(t=40.0, en=True, force=False)
    return r


def qs(r: Rig) -> tuple[Any, Any, Any]:
    return r.out("h", "Q1"), r.out("h", "Q2"), r.out("h", "Q3")


def test_levels_combine_and_prefix() -> None:
    assert sorted(p for _, p in levels([1000, 2000, 4000], True)) == [
        0,
        1000,
        2000,
        3000,
        4000,
        5000,
        6000,
        7000,
    ]
    assert [p for _, p in levels([1000, 2000, 4000], False)] == [0, 1000, 3000, 7000]
    assert [p for _, p in levels([1000, 0, 4000], False)] == [0, 1000, 5000]


def test_largest_fitting_level_after_the_delay() -> None:
    r = rig()
    r.set(bud=5500.0)
    assert qs(r) == (False, False, False)
    r.clock.advance(10.01)
    assert qs(r) == (True, False, True)  # 1000 + 4000
    assert r.out("h", "P_ON") == 5000
    assert r.out("h", "REST") == 500
    assert r.out("h", "PCT") == round(5000 / 7000 * 100, 1)


def test_prefix_order_without_combine() -> None:
    r = rig({"combine": False})
    r.set(bud=5500.0)
    r.clock.advance(10.01)
    assert qs(r) == (True, True, False)  # Q1+Q2 = 3000, Q1+Q2+Q3 = 7000 does not fit


def test_hold_time_between_changes_and_hysteresis() -> None:
    r = rig()
    r.set(bud=2500.0)
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 2000
    r.set(bud=1950.0)  # short by 50 < hyst 100: keeps the level
    r.clock.advance(60)
    assert r.out("h", "P_ON") == 2000
    r.set(bud=1500.0)  # short by 500: steps down to 1000 after delay (hold already over)
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 1000
    r.set(bud=8000.0)  # up again: delay 10 s, hold 20 s since the last change
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 1000
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 7000


def test_temperature_limit_latches_until_hysteresis() -> None:
    r = rig()
    r.set(bud=8000.0)
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 7000
    r.set(t=60.0)
    assert r.out("h", "P_ON") == 0  # at once
    assert r.out("h", "REST") == 8000
    r.set(t=57.0)
    r.clock.advance(60)
    assert r.out("h", "P_ON") == 0  # still above T_MAX - t_hyst
    r.set(t=55.0)
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 7000


def test_invalid_temperature_and_en_switch_off() -> None:
    r = rig()
    r.set(bud=8000.0)
    r.clock.advance(10.01)
    r.set(en=False)
    assert r.out("h", "P_ON") == 0
    r.set(en=True)
    r.clock.advance(30)
    assert r.out("h", "P_ON") == 7000
    r.set(t=None)
    assert r.out("h", "P_ON") == 0


def test_force_ignores_budget_and_delay_but_not_t_max() -> None:
    r = rig()
    r.set(bud=0.0, force=True)
    assert r.out("h", "P_ON") == 7000
    assert r.out("h", "REST") == -7000
    r.set(t=61.0)
    assert r.out("h", "P_ON") == 0


def test_invalid_budget_counts_zero_and_rest_invalid() -> None:
    r = rig()
    r.set(bud=None)
    r.clock.advance(30)
    assert r.out("h", "P_ON") == 0
    assert r.out("h", "REST") is None


def test_analog_mode_percentage_steps_min_and_hold() -> None:
    r = rig(cfg={"preset": "analog", "pct_step": 5, "pct_min": 10, "hold_s": 20})
    r.set(bud=3600.0)  # 51.4 % -> 50
    assert r.out("h", "PCT") == 50
    assert qs(r) == (True, False, False)
    assert r.out("h", "P_ON") == 3500
    r.set(bud=600.0)  # 8.6 % -> below pct_min -> 0, but only after hold_s
    assert r.out("h", "PCT") == 50
    r.clock.advance(20.01)
    assert r.out("h", "PCT") == 0
    assert qs(r) == (False, False, False)


def test_retain_keeps_the_level() -> None:
    r = rig()
    r.set(bud=8000.0)
    r.clock.advance(10.01)
    state = r.rt.blocks["h"].get_state()
    r2 = rig()
    r2.rt.blocks["h"].set_state(state)
    r2.set(bud=8000.0)
    assert r2.out("h", "P_ON") == 7000
