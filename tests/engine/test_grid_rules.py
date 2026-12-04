"""Grid rules in the planners: §14a floor of LIMIT_W, feed-in limit and zero feed-in at a negative
spot price (engine.grid_rules, settings kind ``grid``, PRICES.SPOT_SERIES). FakeClock, t = 0."""

from __future__ import annotations

import math
from datetime import date
from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas
from custom_components.yaac.engine import battery_plan as bp
from custom_components.yaac.engine import ev_plan as evp
from custom_components.yaac.engine import grid_rules as gr
from custom_components.yaac.engine import thermal_plan as tp
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

TODAY = date(2026, 6, 1)
#: hourly spot: negative from 02:00 to 04:00
SPOT = {"t0": 0, "step": 3600, "v": [10, 10, -5, -5] + [10] * 56}
PRICES = {"t0": 0, "step": 3600, "v": [30, 30, 10, 10] + [30] * 56}
NEW_PV = {"pv_kwp": 150.0, "commissioned": "2025-06-01"}
SMALL_PV = {"pv_kwp": 10.0, "commissioned": "2025-06-01"}
#: two controllable devices: 6 kW heat pump + wallbox, EMS: 4200 + 0.8 * 4200 = 7560 W
TWO = {"p14a_hp_w": 6000.0, "p14a_wallboxes": 1.0}
BASE = cfg_schemas.defaults("grid")


# --- engine.grid_rules -----------------------------------------------------------------------


def test_nothing_set_means_no_rules() -> None:
    assert gr.from_cfg(None, TODAY) == gr.NO_RULES
    assert gr.from_cfg(BASE, TODAY) == gr.NO_RULES
    assert gr.NO_RULES.limit_w(1234.0) == 1234.0
    assert gr.NO_RULES.export_cap(None) is None and gr.NO_RULES.export_cap(500.0) == 500.0


def test_floor_from_the_devices() -> None:
    r = gr.from_cfg({**BASE, **TWO}, TODAY)
    assert r.floor_w == pytest.approx(7560.0)
    assert r.limit_w(4200.0) == pytest.approx(7560.0) and r.limit_w(9000.0) == 9000.0
    direct = gr.from_cfg({**BASE, **TWO, "p14a_ems": False}, TODAY)
    assert direct.floor_w == pytest.approx(4200.0 + 4200.0)
    assert gr.from_cfg({**BASE, "p14a_hp_w": 14000.0}, TODAY).floor_w == pytest.approx(5600.0)


def test_feed_in_rules_and_overrides() -> None:
    r = gr.from_cfg({**BASE, **NEW_PV}, TODAY)
    assert r.zero_on_negative and r.export_max_w is None  # 150 kWp: zero, no cap
    small = gr.from_cfg({**BASE, **SMALL_PV}, TODAY)
    assert small.export_max_w == pytest.approx(6000.0) and not small.zero_on_negative
    done = {**SMALL_PV, "imsys": True, "control_tested": True}
    assert gr.from_cfg({**BASE, **done}, TODAY).export_max_w is None
    old = {**BASE, "pv_kwp": 150.0, "commissioned": "2020-01-01"}
    assert gr.from_cfg(old, TODAY) == gr.NO_RULES  # commissioned before the cut-off
    assert not gr.from_cfg({**BASE, **NEW_PV, "zero_negative": "never"}, TODAY).zero_on_negative
    assert gr.from_cfg({**BASE, "zero_negative": "always"}, TODAY).zero_on_negative
    assert gr.from_cfg({**BASE, "pv_kwp": 10.0, "commissioned": "garbage"}, TODAY) == gr.NO_RULES
    assert gr.GridRules(export_max_w=3000.0).export_cap(5000.0) == 3000.0


def test_prices_block_outputs_the_spot_series() -> None:
    r = Rig(plan([("pr", "PRICES", {"factor": 0.1})], []))
    r.clock.advance(1)
    assert r.out("pr", "SPOT_SERIES") is None
    r.set(pr=([(0.0, 100.0), (3600.0, -50.0)], "EUR/MWh"))
    r.clock.advance(1)
    spot = r.out("pr", "SPOT_SERIES")
    assert spot is not None and spot["v"][:2] == [10.0, -5.0]
    assert r.out("pr", "SERIES")["v"][:2] == [10.0, -5.0]  # no adder or VAT: equal


def test_prices_spot_series_excludes_the_adder() -> None:
    r = Rig(plan([("pr", "PRICES", {"factor": 0.1, "adder": 20.0})], []))
    r.set(pr=([(0.0, 100.0), (3600.0, -50.0)], "EUR/MWh"))
    r.clock.advance(1)
    assert r.out("pr", "SPOT_SERIES")["v"][:2] == [10.0, -5.0]
    assert r.out("pr", "SERIES")["v"][:2] == [30.0, 15.0]


# --- the planners: capture the problem they hand to the solver -------------------------------


def capture(monkeypatch: pytest.MonkeyPatch, module: Any) -> list[Any]:
    seen: list[Any] = []
    orig = module.solve

    def solve(problem: Any) -> Any:
        seen.append(problem)
        return orig(problem)

    monkeypatch.setattr(module, "solve", solve)
    return seen


def with_grid(blocks: list[Any], wires: list[str], grid: dict[str, Any] | None, to: str) -> Rig:
    if grid is not None:
        blocks.append(("g", "CFG", {"kind": "grid", **grid}))
        wires.append(f"g.OUT>{to}.GRID")
    p = plan(blocks, wires)
    assert validate(p) == []
    return Rig(p)


def thermal(grid: dict[str, Any] | None, spot: bool = True, **params: Any) -> Rig:
    blocks: list[Any] = [
        ("troom", "IN_REAL"),
        ("tout", "IN_REAL"),
        ("lim", "IN_BOOL"),
        ("b", "CFG", {"kind": "building", "preset": "house_10kw"}),
        ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw"}),
        (
            "tp",
            "THERMAL_PLAN",
            {
                "PRICES": PRICES,
                "LOAD": 300,
                "limit_h": 6,
                **({"SPOT_SERIES": SPOT} if spot else {}),
                **params,
            },
        ),
    ]
    wires = [
        "troom.OUT>tp.T_ROOM",
        "tout.OUT>tp.T_OUT",
        "lim.OUT>tp.LIMIT",
        "b.OUT>tp.BUILDING",
        "hpc.OUT>tp.HP",
    ]
    r = with_grid(blocks, wires, grid, "tp")
    r.set(troom=21.0, tout=0.0, lim=True)
    return r


def test_thermal_unchanged_without_the_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, tp)
    r0 = thermal(None, LIMIT_W=1000.0)
    a = seen[-1]
    r1 = thermal({}, LIMIT_W=1000.0)  # an empty settings block is the same
    b = seen[-1]
    assert a.led.cap_w[0] == 1000.0 and a.led.cap_w[a.limit_n] == math.inf
    assert a.led.export_max_w == math.inf and set(a.led.feed_in) == {8.0}
    assert a.led == b.led
    assert r0.out("tp", "PLAN")["a"] == r1.out("tp", "PLAN")["a"]


def test_thermal_curtailment_respects_the_minimum_power(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, tp)
    thermal(TWO, LIMIT_W=1000.0)
    p = seen[-1]
    assert p.limit_n > 0
    assert p.led.cap_w[0] == pytest.approx(7560.0)  # not the 1 kW of the operator
    assert p.led.cap_w[p.limit_n] == math.inf
    seen.clear()
    thermal(TWO, LIMIT_W=9000.0)
    assert seen[-1].led.cap_w[0] == 9000.0  # above the floor: the operator's value


def test_thermal_zero_feed_in_at_negative_spot(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, tp)
    thermal(NEW_PV)
    led = seen[-1].led
    assert led.feed_in[0] == 8.0
    assert led.feed_in[8] == 0.0 and led.feed_in[15] == 0.0  # 02:00 to 04:00 negative spot
    assert led.feed_in[16] == 8.0
    seen.clear()
    thermal(NEW_PV, spot=False)  # no spot series: nothing to zero
    assert set(seen[-1].led.feed_in) == {8.0}
    seen.clear()
    thermal({**NEW_PV, "zero_negative": "never"})
    assert set(seen[-1].led.feed_in) == {8.0}


def test_thermal_export_limit(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, tp)
    thermal(SMALL_PV)
    assert seen[-1].led.export_max_w == pytest.approx(6000.0)


def test_thermal_replans_when_the_settings_change(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, tp)
    r = thermal(NEW_PV)
    assert seen[-1].led.feed_in[8] == 0.0
    r.rt.set_params("g", {"kind": "grid", **NEW_PV, "zero_negative": "never"})
    r.clock.advance(1)
    assert seen[-1].led.feed_in[8] == 8.0


def battery(grid: dict[str, Any] | None, **params: Any) -> Rig:
    blocks: list[Any] = [
        ("soc", "IN_REAL"),
        ("lim", "IN_BOOL"),
        (
            "s",
            "BATTERY_STRATEGY",
            {
                "LOAD": 1000,
                "PRICES": PRICES,
                "SPOT_SERIES": SPOT,
                "PV": {"t0": 0, "step": 3600, "v": [0.0] * 8 + [3000.0] * 8 + [0.0] * 44},
                "mispel": "delimitation",
                "LIMIT_W": 1000.0,
                **params,
            },
        ),
    ]
    r = with_grid(blocks, ["soc.OUT>s.SOC", "lim.OUT>s.LIMIT"], grid, "s")
    r.set(soc=10.0, lim=True)
    return r


def test_battery_floor_export_limit_and_zero_feed_in(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, bp)
    battery(None)
    ref = seen[-1]
    assert ref.p_grid_w == 1000.0 and ref.led.export_max_w == math.inf
    assert set(ref.led.feed_in) == {8.0}
    seen.clear()
    battery({**TWO, **NEW_PV})
    p = seen[-1]
    assert p.p_grid_w == pytest.approx(3000.0)  # min(p_charge_w, floor 7560)
    assert p.led.feed_in[8] == 0.0 and p.led.feed_in[0] == 8.0
    seen.clear()
    battery(SMALL_PV, export_max_w=8000.0)
    assert seen[-1].led.export_max_w == pytest.approx(6000.0)  # the tighter one
    seen.clear()
    battery(SMALL_PV, export_max_w=2000.0)
    assert seen[-1].led.export_max_w == pytest.approx(2000.0)


def ev(grid: dict[str, Any] | None, **params: Any) -> Rig:
    blocks: list[Any] = [
        ("soc", "IN_REAL"),
        ("cfg", "CFG", {"kind": "ev_charger", "capacity_kwh": 60, "efficiency": 0.9}),
        (
            "ev",
            "EV_PLAN",
            {
                "PRICES": PRICES,
                "SPOT_SERIES": SPOT,
                "DEPART": 7.0,
                "TARGET": 80.0,
                "LOAD": 0,
                "LIMIT_W": 3000.0,
                **params,
            },
        ),
    ]
    r = with_grid(blocks, ["soc.OUT>ev.SOC", "cfg.OUT>ev.CFG"], grid, "ev")
    r.set(soc=50.0)
    return r


def test_ev_curtailment_floor_and_zero_feed_in(monkeypatch: pytest.MonkeyPatch) -> None:
    seen = capture(monkeypatch, evp)
    r = ev(None)
    assert seen[-1].led.cap_w[0] == 3000.0 and seen[-1].led.export_max_w == math.inf
    assert max(r.out("ev", "PLAN")["p"]) <= 3000 + 1e-6
    seen.clear()
    r = ev({"p14a_wallboxes": 1.0, **NEW_PV})
    assert seen[-1].led.cap_w[0] == pytest.approx(4200.0)
    assert max(r.out("ev", "PLAN")["p"]) == pytest.approx(4200.0)
    assert seen[-1].led.feed_in[8] == 0.0 and seen[-1].led.feed_in[0] == 8.0
    seen.clear()
    ev({"p14a_wallboxes": 1.0}, LIMIT_W=-1.0)  # no cap known: the floor does not invent one
    assert seen[-1].led.cap_w[0] == math.inf
