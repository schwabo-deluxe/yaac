"""BAT_SIM (modes, limits, energy balance, response) and BATTERY_STRATEGY (heuristic rules, MiSpeL,
HOLD_IN, mode hold, §14a). FakeClock; t = 0 is the start of the price series."""

from __future__ import annotations

import math
from typing import Any

import pytest

from custom_components.yaac.blocks.energy_battery import chunks
from custom_components.yaac.engine import battery as bm
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

# --- BAT_SIM ---------------------------------------------------------------------------------


def sim(params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None) -> Rig:
    blocks: list[Any] = [
        ("pv", "IN_REAL"),
        ("load", "IN_REAL"),
        ("mode", "IN_REAL"),
        ("bat", "BAT_SIM", {"tau_s": 0, **(params or {})}),
    ]
    wires = ["pv.OUT>bat.PV", "load.OUT>bat.LOAD", "mode.OUT>bat.MODE"]
    if cfg is not None:
        blocks.append(("cfg", "CFG", {"kind": "battery", **cfg}))
        wires.append("cfg.OUT>bat.CFG")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(pv=0.0, load=0.0, mode=0.0)
    return r


def b(r: Rig, port: str) -> Any:
    return r.out("bat", port)


def test_auto_follows_the_residual_and_closes_the_balance() -> None:
    r = sim()
    r.set(pv=3000.0, load=500.0)
    assert b(r, "P_BAT") == 2500
    assert b(r, "GRID") == 0
    r.set(pv=0.0, load=2000.0)
    assert b(r, "P_BAT") == -2000
    assert b(r, "GRID") == 0
    r.set(load=5000.0)
    assert b(r, "P_BAT") == -3000  # p_discharge_w
    assert b(r, "GRID") == 2000
    assert b(r, "VALID") is True


def test_modes() -> None:
    r = sim()
    r.set(mode=1.0)  # grid charge with p_charge_w
    assert b(r, "P_BAT") == 3000
    assert b(r, "GRID") == 3000
    r.set(mode=2.0, load=1000.0)  # hold: no discharge
    assert b(r, "P_BAT") == 0
    r.set(pv=2000.0)  # hold still charges from surplus
    assert b(r, "P_BAT") == 1000
    r.set(mode=3.0)  # no charge
    assert b(r, "P_BAT") == 0
    r.set(pv=0.0)  # no charge still discharges
    assert b(r, "P_BAT") == -1000
    r.set(mode=4.0, load=0.0)  # export
    assert b(r, "P_BAT") == -3000
    assert b(r, "GRID") == -3000


def test_soc_limits() -> None:
    r = sim({"soc0": 10})
    r.set(load=1000.0)
    assert b(r, "P_BAT") == 0  # at soc_min
    r2 = sim({"soc0": 100})
    r2.set(pv=1000.0)
    assert b(r2, "P_BAT") == 0  # full
    r3 = sim({"soc0": 30}, cfg={"soc_reserve": 30})
    r3.set(load=1000.0)
    assert b(r3, "P_BAT") == 0  # backup reserve


def test_grid_charge_stops_at_target_soc() -> None:
    p = plan(
        [("bat", "BAT_SIM", {"tau_s": 0, "soc0": 50, "MODE": 1, "TARGET_SOC": 60})],
        [],
    )
    r = Rig(p)
    assert b(r, "P_BAT") == 3000
    r.clock.advance(3 * 3600)
    assert b(r, "SOC") == pytest.approx(60, abs=0.5)
    assert b(r, "P_BAT") == 0


def test_energy_balance_with_efficiency_and_standby() -> None:
    r = sim({"soc0": 50}, cfg={"efficiency": 0.81, "standby_w": 10})
    r.set(pv=2000.0)
    r.clock.advance(3600.1)
    r.set(pv=0.0, load=1500.0)
    r.clock.advance(3600.1)
    r.set(load=0.0)
    soc = b(r, "SOC")
    e_in, e_out = b(r, "E_IN"), b(r, "E_OUT")
    assert e_in == pytest.approx(2.0, abs=0.01)
    assert e_out == pytest.approx(1.5, abs=0.01)
    hours = r.clock.now() / 3600.0
    expect = 50 + (e_in * 0.9 - e_out / 0.9 - 0.010 * hours) / 10 * 100
    assert soc == pytest.approx(expect, abs=0.05)


def test_response_time() -> None:
    r = sim({"tau_s": 5})
    r.set(pv=2000.0)
    assert b(r, "P_BAT") == 0
    r.clock.advance(5.01)
    assert b(r, "P_BAT") == pytest.approx(2000 * (1 - math.exp(-1)), abs=30)
    r.clock.advance(60)
    assert b(r, "P_BAT") == pytest.approx(2000, abs=5)


def test_invalid_input_flags_valid() -> None:
    r = sim()
    r.set(pv=None)
    assert b(r, "VALID") is False


def test_battery_model_helpers() -> None:
    bat = bm.Battery()
    assert bat.eta == pytest.approx(math.sqrt(0.9))
    assert bm.limit(bat, 3000, 99.9, 1.0) == pytest.approx(0.1 * 100 / bat.eta)
    assert bm.target_power(bat, bm.GRID_CHARGE, 0, 50, 1000, None) == 1000
    assert bm.battery_from({"capacity_kwh": 0}).capacity_kwh == 10


# --- BATTERY_STRATEGY ------------------------------------------------------------------------

#: hourly prices from t = 0: two cheap hours, an expensive four-hour peak, then mid prices
PRICES = {"t0": 0, "step": 3600, "v": [10, 10, 40, 40, 40, 40] + [20] * 18}
GRID = {"mispel": "delimitation", "mode_hold_min": 15}


def strat(params: dict[str, Any] | None = None, prices: Any = PRICES, **start: Any) -> Rig:
    p = plan(
        [
            ("soc", "IN_REAL"),
            ("hold", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            ("en", "IN_BOOL"),
            ("s", "BATTERY_STRATEGY", {"LOAD": 1000, "PRICES": prices, **(params or {})}),
        ],
        ["soc.OUT>s.SOC", "hold.OUT>s.HOLD_IN", "lim.OUT>s.LIMIT", "en.OUT>s.EN"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"hold": False, "lim": False, "en": True, "soc": 10.0, **start})
    return r


def s(r: Rig, port: str) -> Any:
    return r.out("s", port)


def test_chunks_average_and_fallback() -> None:
    assert chunks({"t0": 0, "step": 900, "v": [1, 2, 3, 4, 8]}, 3600) == (0.0, 3600.0, [2.5, 8.0])
    assert chunks({"t0": 0, "step": 900, "v": [1, None]}, 1000) == (0.0, 900.0, [1.0, None])
    assert chunks({"t0": 0, "step": 0, "v": []}, 3600) is None
    assert chunks(None, 3600) is None


def test_cheap_slot_before_the_peak() -> None:
    r = strat(GRID)
    assert s(r, "MODE") == 1
    assert s(r, "CHARGE") is True
    assert s(r, "WHY") == "rule:cheap_slot"
    assert s(r, "TARGET_SOC") == 100
    assert s(r, "P_SET") == 3000
    assert s(r, "VALID") is True


def test_mispel_exclusive_never_charges_from_the_grid() -> None:
    r = strat()  # default MiSpeL option exclusive
    assert s(r, "MODE") == 0
    r2 = strat({"mispel": "delimitation", "grid_charge": False})
    assert s(r2, "MODE") == 0


def test_hold_for_peak_when_the_charge_does_not_cover_it() -> None:
    r = strat(soc=50.0)  # 4 kWh covers the 4 peak hours of the 9 the battery could
    assert s(r, "MODE") == 2
    assert s(r, "HOLD") is True
    assert s(r, "WHY") == "rule:hold_for_peak"


def test_self_consumption_in_the_peak() -> None:
    p = {**PRICES, "t0": -2 * 3600}  # now is the first peak hour
    r = strat(prices=p, soc=50.0)
    assert s(r, "MODE") == 0
    assert s(r, "WHY") == "rule:self_consumption"


def test_negative_price_charges_or_holds() -> None:
    p = {"t0": 0, "step": 3600, "v": [-5, 20, 30]}
    r = strat(GRID, prices=p, soc=50.0)
    assert (s(r, "MODE"), s(r, "WHY")) == (1, "rule:negative_price")
    r2 = strat(prices=p, soc=50.0)
    assert (s(r2, "MODE"), s(r2, "WHY")) == (2, "rule:negative_price")
    r3 = strat({"neg_charge": False}, prices=p, soc=50.0)
    assert s(r3, "WHY") != "rule:negative_price"


def test_no_data_and_off() -> None:
    r = strat(prices=None)
    assert (s(r, "MODE"), s(r, "WHY"), s(r, "VALID")) == (0, "no_data", False)
    r2 = strat(prices={"t0": 0, "step": 3600, "v": [10]})
    assert s(r2, "WHY") == "no_data"
    r3 = strat(GRID)
    r3.set(en=False)
    assert (s(r3, "MODE"), s(r3, "WHY")) == (0, "off")


def test_mode_hold_and_hold_in() -> None:
    r = strat(GRID)
    assert s(r, "MODE") == 1
    r.set(soc=100.0)  # full: self-consumption wanted, but mode 1 holds 15 min
    assert s(r, "MODE") == 1
    assert s(r, "WHY") == "mode_hold"
    r.clock.advance(15 * 60 + 1)
    assert s(r, "MODE") == 0
    r.set(hold=True)  # at once
    assert (s(r, "MODE"), s(r, "WHY")) == (2, "hold_in")


def test_limit_caps_the_charge_power() -> None:
    r = strat(GRID)
    r.set(lim=True)
    assert s(r, "P_SET") == 3000  # LIMIT_W 4200 above p_charge_w
    r2 = strat({**GRID, "LIMIT_W": 2000})
    r2.set(lim=True)
    assert s(r2, "P_SET") == 2000


def test_next_chunk_wakes_the_block() -> None:
    r = strat(GRID, soc=10.0)
    assert s(r, "MODE") == 1
    r.clock.advance(2 * 3600 + 1)  # peak starts: self-consumption
    assert s(r, "MODE") == 0


def test_grid_charge_never_exceeds_p_charge_w() -> None:
    bat = bm.Battery()  # p_charge_w 3000
    assert bm.target_power(bat, bm.GRID_CHARGE, -5000, 50) == 3000
    assert bm.target_power(bat, bm.GRID_CHARGE, -5000, 50, 1000) == 3000
    assert bm.target_power(bat, bm.GRID_CHARGE, -5000, 80, None, 80) == 3000
    assert bm.target_power(bat, bm.GRID_CHARGE, -2000, 50, 1000) == 2000


def test_p_set_is_a_magnitude_with_minus_one_for_the_maximum() -> None:
    bat = bm.Battery()
    assert bm.target_power(bat, bm.GRID_CHARGE, 500, 50, 0.0) == 0
    assert bm.target_power(bat, bm.GRID_CHARGE, 500, 50, -1.0) == 3000
    assert bm.target_power(bat, bm.GRID_CHARGE, 500, 50, None) == 3000
    assert bm.target_power(bat, bm.EXPORT, 0, 50, 1000.0) == -1000
    assert bm.target_power(bat, bm.EXPORT, 0, 50, -1.0) == -3000
    assert bm.target_power(bat, bm.EXPORT, 0, 50, 0.0) == 0


def test_bat_sim_p_set_zero_is_zero_watts() -> None:
    p = plan(
        [("mode", "IN_REAL"), ("ps", "IN_REAL"), ("bat", "BAT_SIM", {"tau_s": 0})],
        ["mode.OUT>bat.MODE", "ps.OUT>bat.P_SET"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(mode=1.0, ps=0.0)
    assert b(r, "P_BAT") == 0
    r.set(ps=1500.0)
    assert b(r, "P_BAT") == 1500
    r2 = sim()  # P_SET unwired: p_charge_w
    r2.set(mode=1.0)
    assert b(r2, "P_BAT") == 3000


def test_unwired_soc_is_missing_not_empty() -> None:
    p = plan([("s", "BATTERY_STRATEGY", {**GRID, "LOAD": 1000, "PRICES": PRICES})], [])
    assert validate(p) == []
    r = Rig(p)
    assert (s(r, "MODE"), s(r, "WHY"), s(r, "VALID")) == (0, "no_data", False)
    assert s(r, "CHARGE") is False


def test_limit_without_charge_power_holds_instead_of_mode_one() -> None:
    r = strat({**GRID, "LIMIT_W": 0.0})
    assert s(r, "MODE") == 1
    r.set(lim=True)
    assert (s(r, "MODE"), s(r, "WHY"), s(r, "P_SET")) == (2, "limit", 0)


def test_strategy_with_bat_sim_under_limit_zero_does_not_charge() -> None:
    p = plan(
        [
            ("lim", "IN_BOOL"),
            ("s", "BATTERY_STRATEGY", {**GRID, "LOAD": 1000, "PRICES": PRICES, "LIMIT_W": 0.0}),
            ("bat", "BAT_SIM", {"tau_s": 0, "soc0": 10.0, "LOAD": 500.0}),
        ],
        [
            "lim.OUT>s.LIMIT",
            "bat.SOC>s.SOC~",
            "s.MODE>bat.MODE",
            "s.P_SET>bat.P_SET",
            "s.TARGET_SOC>bat.TARGET_SOC",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False)  # (the unset LIMIT counted as limited: the mode hold of 15 min runs first)
    r.clock.advance(16 * 60)
    assert b(r, "P_BAT") == 3000  # cheap slot: grid charging
    r.set(lim=True)
    r.clock.advance(120)
    assert b(r, "P_BAT") <= 0
    assert b(r, "GRID") <= 500


def test_mispel_flat_needs_pv_kwp_for_grid_charging() -> None:
    r = strat({"mispel": "flat"})
    assert s(r, "MODE") == 0  # no pv_kwp: like exclusive
    p = {"t0": 0, "step": 3600, "v": [-5, 20, 30]}
    r2 = strat({"mispel": "flat"}, prices=p, soc=50.0)
    assert (s(r2, "MODE"), s(r2, "WHY")) == (2, "rule:negative_price")
    r3 = strat({"mispel": "flat", "pv_kwp": 9.5})
    assert (s(r3, "MODE"), s(r3, "WHY")) == (1, "rule:cheap_slot")


def _count_runs(r: Rig, bid: str) -> list[int]:
    blk = r.rt.blocks[bid]
    runs = [0]
    orig = blk.execute

    def counted(inp: Any, dt: float) -> Any:
        runs[0] += 1
        return orig(inp, dt)

    blk.execute = counted  # type: ignore[method-assign]
    return runs


def test_bat_sim_idle_sleeps_and_keeps_the_standby_loss() -> None:
    """S16: an idle battery (0 W, nothing due) wakes every 15 steps, not every step; the SoC
    still loses the standby power of the whole time."""
    r = sim({"soc0": 50.0})
    runs = _count_runs(r, "bat")
    for _ in range(60):
        r.clock.advance(60.0)
    assert runs[0] <= 5
    bat = bm.battery_from({})
    soc = 50.0
    for _ in range(60):
        soc = bm.soc_step(bat, soc, 0.0, 60.0 / 3600.0)
    assert b(r, "SOC") == pytest.approx(round(soc, 2), abs=0.011)
    r.set(load=800.0)  # an input change wakes it at once
    assert b(r, "P_BAT") == -800


def test_bat_sim_full_with_surplus_keeps_stepping() -> None:
    """S16: full battery with PV surplus is not idle: the standby loss makes room to charge."""
    r = sim({"soc0": 100.0})
    r.set(pv=3000.0)
    runs = _count_runs(r, "bat")
    for _ in range(30):
        r.clock.advance(60.0)
    assert runs[0] >= 25


def test_simulators_resolve_settings_only_when_cfg_changes(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """S16: BAT_SIM, EV_SIM and HP_SIM resolve their settings once per CFG value, not per step."""
    from custom_components.yaac.blocks import cfg_schemas

    calls: list[str] = []
    real = cfg_schemas.resolve

    def counting(kind: str, src: Any, params: Any) -> Any:
        calls.append(kind)
        return real(kind, src, params)

    monkeypatch.setattr(cfg_schemas, "resolve", counting)
    p = plan(
        [
            ("pv", "IN_REAL"),
            ("t", "IN_REAL"),
            ("bc", "CFG", {"kind": "battery"}),
            ("bat", "BAT_SIM", {"tau_s": 0}),
            ("ev", "EV_SIM", {"home_program": ""}),
            ("bld", "CFG", {"kind": "building", "preset": "medium"}),
            ("hp", "HP_SIM", {}),
        ],
        ["pv.OUT>bat.PV", "bc.OUT>bat.CFG", "t.OUT>hp.T_OUT", "bld.OUT>hp.BUILDING"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(pv=2000.0, t=2.0)
    calls.clear()
    for _ in range(30):
        r.clock.advance(60.0)
    assert calls == []
