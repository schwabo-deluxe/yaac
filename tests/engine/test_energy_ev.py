"""EV_CHARGER and EV_SIM: modes, delays, phases with pause, §14a, measured power, full, retain,
car model (taper, trips, fault, energy balance). FakeClock; t = 0 is Thursday 00:00 UTC."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine import ev
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

FAST = {
    "on_delay_s": 10,
    "off_delay_s": 10,
    "min_on_min": 1,
    "min_off_min": 1,
    "amps_hold_s": 5,
    "phase_up_s": 20,
    "phase_down_s": 20,
    "phase_hold_min": 1,
    "phase_pause_s": 5,
}
INS = {
    "bud": ("IN_REAL", "BUDGET"),
    "mode": ("IN_REAL", "MODE"),
    "plan": ("IN_BOOL", "PLAN"),
    "conn": ("IN_BOOL", "CONNECTED"),
    "soc": ("IN_REAL", "SOC"),
    "limit": ("IN_BOOL", "LIMIT"),
}


def charger(params: dict[str, Any] | None = None, p_act: bool = False, **start: Any) -> Rig:
    ins = dict(INS)
    if p_act:
        ins["act"] = ("IN_REAL", "P_ACT")
    blocks: list[Any] = [(k, t) for k, (t, _) in ins.items()]
    blocks.append(("ev", "EV_CHARGER", {**FAST, **(params or {})}))
    p = plan(blocks, [f"{k}.OUT>ev.{port}" for k, (_, port) in ins.items()])
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"limit": False, "mode": 1.0, "plan": False, "conn": True, "soc": 50.0, **start})
    return r


def o(r: Rig, port: str, bid: str = "ev") -> Any:
    return r.out(bid, port)


def test_power_helpers() -> None:
    assert ev.power_w(16, 3, 230) == 11040
    assert ev.amps_for(2000, 1, 230, 1, 6, 16) == 8
    assert ev.amps_for(100, 3, 230, 1, 6, 16) == 6
    assert ev.amps_for(1e5, 3, 230, 1, 6, 16) == 16
    assert ev.taper(95, 90) == pytest.approx(0.55)
    assert ev.car_power_w(5, 3, 230, 3, 16, 50, 90) == 0  # below 6 A
    assert ev.car_power_w(16, 3, 230, 1, 16, 50, 90) == 3680  # 1-phase car


def test_pv_only_start_after_delay_on_one_phase() -> None:
    r = charger(bud=2000.0)
    assert o(r, "ENABLE") is False
    assert o(r, "STATE") == "wait_surplus"
    assert o(r, "REST") == 2000 - 1380  # the minimum power is reserved while waiting
    r.clock.advance(10.01)
    assert o(r, "ENABLE") is True
    assert o(r, "PHASES") == 1
    assert o(r, "AMPS") == 8
    assert o(r, "P_SET") == 1840
    assert o(r, "P_ON") == 1840
    assert o(r, "REST") == 160
    assert o(r, "STATE") == "charging"
    assert o(r, "CHARGING") is True  # without P_ACT: ENABLE


def test_start_on_three_phases_with_enough_budget() -> None:
    r = charger(bud=6000.0)
    r.clock.advance(10.01)
    assert o(r, "PHASES") == 3
    assert o(r, "AMPS") == 8
    assert o(r, "P_SET") == 5520


def test_short_budget_below_delay_does_not_start() -> None:
    r = charger(bud=2000.0)
    r.clock.advance(5)
    r.set(bud=1000.0)
    r.clock.advance(1)
    r.set(bud=2000.0)
    r.clock.advance(9)
    assert o(r, "ENABLE") is False
    r.clock.advance(1.01)
    assert o(r, "ENABLE") is True


def test_stop_after_off_delay_and_min_on_then_min_off() -> None:
    r = charger(bud=2000.0)
    r.clock.advance(10.01)
    r.set(bud=1250.0)  # short by 130 < hyst 200: keeps charging at 6 A
    r.clock.advance(120)
    assert o(r, "ENABLE") is True
    assert o(r, "AMPS") == 6
    r.set(bud=900.0)
    r.clock.advance(10.01)
    assert o(r, "ENABLE") is False  # min_on (1 min) is over, off delay done
    assert o(r, "STATE") == "wait_surplus"
    r.set(bud=2000.0)
    r.clock.advance(15)
    assert o(r, "ENABLE") is False  # min_off 1 min
    r.clock.advance(46)
    assert o(r, "ENABLE") is True


def test_amps_follow_the_budget_with_hold() -> None:
    r = charger(bud=2000.0)
    r.clock.advance(10.01)
    r.set(bud=3000.0)
    assert o(r, "AMPS") == 13  # last change long ago (start): at once
    r.set(bud=2500.0)
    assert o(r, "AMPS") == 13
    r.clock.advance(5.01)
    assert o(r, "AMPS") == 10


def test_phase_switch_up_with_pause_and_down() -> None:
    r = charger(bud=2000.0)
    r.clock.advance(10.01)
    r.clock.advance(60)  # phase_hold since the start is not needed (no change yet)
    r.set(bud=6000.0)
    r.clock.advance(19)
    assert o(r, "PHASES") == 1
    r.clock.advance(1.01)
    assert o(r, "STATE") == "phase_switch"
    assert o(r, "ENABLE") is False
    assert o(r, "PHASES") == 1  # first half of the pause: old phases, no current
    assert o(r, "P_ON") == 0
    r.clock.advance(5.01)
    assert o(r, "PHASES") == 3  # second half: new phases, still off
    assert o(r, "ENABLE") is False
    r.clock.advance(5.01)
    assert o(r, "ENABLE") is True
    assert o(r, "PHASES") == 3
    assert o(r, "AMPS") == 8
    r.set(bud=3000.0)  # below 3 x 6 A
    r.clock.advance(30)  # down delay 20 s, but the phase hold (1 min) is not over
    assert o(r, "PHASES") == 3
    r.clock.advance(25)  # hold over at 60 s after the last change: pause runs
    assert o(r, "STATE") == "phase_switch"
    r.clock.advance(10.02)
    assert o(r, "PHASES") == 1
    assert o(r, "AMPS") == 13


def test_fixed_three_phases_needs_the_three_phase_minimum() -> None:
    r = charger({"phases": "3"}, bud=3000.0)
    r.clock.advance(30)
    assert o(r, "ENABLE") is False
    assert o(r, "PHASES") == 3
    r.set(bud=4200.0)
    r.clock.advance(10.01)
    assert o(r, "ENABLE") is True
    assert o(r, "AMPS") == 6


def test_min_plus_pv_and_fast_start_at_once() -> None:
    r = charger(bud=0.0, mode=2.0)
    assert o(r, "ENABLE") is True
    assert o(r, "AMPS") == 6
    assert o(r, "PHASES") == 1
    assert o(r, "REST") == -1380
    r2 = charger(bud=1000.0, mode=3.0)
    assert o(r2, "PHASES") == 3
    assert o(r2, "AMPS") == 16
    assert o(r2, "REST") == 1000 - 11040


def test_planned_mode_charges_fast_only_with_plan() -> None:
    r = charger(bud=0.0, mode=4.0)
    assert o(r, "ENABLE") is False
    r.set(plan=True)
    assert o(r, "ENABLE") is True
    assert o(r, "P_SET") == 11040


def test_limit_caps_fast_charging_and_drops_current_at_once() -> None:
    r = charger(bud=0.0, mode=3.0)
    assert o(r, "AMPS") == 16
    r.set(limit=True)  # within amps_hold, but a rising LIMIT lowers at once
    assert o(r, "AMPS") == 6  # 4200 W / 690 W per A
    assert o(r, "STATE") == "limit"
    r.set(bud=6000.0)  # surplus above LIMIT_W may still be used
    r.clock.advance(5.01)
    assert o(r, "AMPS") == 8


def test_measured_power_learns_one_phase_car() -> None:
    r = charger(p_act=True, bud=0.0, mode=3.0, act=0.0)
    assert o(r, "PHASES") == 3
    r.set(act=3680.0)  # 16 A on one phase
    assert o(r, "P_ON") == 3680
    r.clock.advance(5.01)
    assert o(r, "P_SET") == 11040  # not learnt before the measurement settled
    r.clock.advance(15.01)
    assert o(r, "P_SET") == 3680  # recomputed with the learnt phase
    assert o(r, "CHARGING") is True


def test_car_full_frees_the_budget() -> None:
    r = charger({"phases": "1"}, p_act=True, bud=5000.0, mode=2.0, act=3000.0)
    r.set(act=20.0)
    r.clock.advance(599)
    assert o(r, "STATE") == "charging"
    r.clock.advance(1.01)
    assert o(r, "STATE") == "full"
    assert o(r, "P_ON") == 0
    assert o(r, "REST") == 5000
    assert o(r, "CHARGING") is False
    r.set(act=2000.0)
    assert o(r, "STATE") == "charging"


def test_unwired_p_act_is_not_measured() -> None:
    r = charger(bud=0.0, mode=3.0)
    r.clock.advance(1200)
    assert o(r, "STATE") == "charging"
    assert o(r, "P_ON") == 11040


def test_stop_states_and_session_energy() -> None:
    r = charger(bud=0.0, mode=3.0)
    r.clock.advance(3600)
    r.set(soc=51.0)  # an execution accounts the hour
    assert o(r, "E") == pytest.approx(11.04, abs=0.01)
    r.set(soc=100.0)
    assert o(r, "STATE") == "full"
    assert o(r, "ENABLE") is False
    r.set(soc=50.0, conn=False)
    assert o(r, "STATE") == "no_car"
    assert o(r, "E") == pytest.approx(11.04, abs=0.01)
    r.set(conn=True)
    assert o(r, "E") == 0
    r.set(mode=0.0)
    assert o(r, "STATE") == "off"


def test_retain_keeps_charging() -> None:
    r = charger(bud=6000.0)
    r.clock.advance(10.01)
    state = r.rt.blocks["ev"].get_state()
    assert state["on"] is True and state["phases"] == 3
    r2 = charger(bud=0.0)
    r2.rt.blocks["ev"].set_state(state)
    r2.set(bud=6000.0)
    assert o(r2, "ENABLE") is True
    assert o(r2, "PHASES") == 3


# --- EV_SIM ---------------------------------------------------------------------------------


def sim(params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None) -> Rig:
    blocks: list[Any] = [
        ("en", "IN_BOOL"),
        ("amps", "IN_REAL"),
        ("ph", "IN_REAL"),
        ("plug", "IN_BOOL"),
        ("car", "EV_SIM", {"home_program": "", "ramp_s": 0, **(params or {})}),
    ]
    wires = ["en.OUT>car.ENABLE", "amps.OUT>car.AMPS", "ph.OUT>car.PHASES", "plug.OUT>car.PLUG"]
    if cfg is not None:
        blocks.append(("cfg", "CFG", {"kind": "ev_charger", **cfg}))
        wires.append("cfg.OUT>car.CFG")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(en=False, amps=16.0, ph=3.0, plug=True)
    return r


def test_sim_charges_and_balances_energy() -> None:
    r = sim(cfg={"capacity_kwh": 50, "efficiency": 0.9})
    r.set(en=True)
    assert o(r, "P", "car") == 11040
    r.clock.advance(3600.1)
    e = o(r, "E", "car")
    assert e == pytest.approx(11.04, abs=0.02)
    assert o(r, "SOC", "car") == pytest.approx(50 + e * 0.9 / 50 * 100, abs=0.05)


def test_sim_car_limits_and_below_six_amps() -> None:
    r = sim({"car_phases": 1, "car_amps_max": 10})
    r.set(en=True)
    assert o(r, "P", "car") == 2300
    r.set(amps=5.0)
    assert o(r, "P", "car") == 0


def test_sim_taper_and_full() -> None:
    r = sim({"soc0": 95, "taper_soc": 90}, cfg={"capacity_kwh": 10, "efficiency": 1.0})
    r.set(en=True)
    assert o(r, "P", "car") == pytest.approx(11040 * 0.55, abs=1)
    r.clock.advance(4 * 3600)
    assert o(r, "SOC", "car") == pytest.approx(100, abs=0.01)
    assert o(r, "P", "car") == 0
    assert o(r, "CHARGING", "car") is False


def test_sim_ramp() -> None:
    r = sim({"ramp_s": 10})
    r.set(en=True)
    assert o(r, "P", "car") == 0
    r.clock.advance(30.01)
    assert o(r, "P", "car") > 11040 * 0.9


def test_sim_phase_change_under_load_faults() -> None:
    r = sim()
    r.set(en=True)
    r.clock.advance(10)
    r.set(ph=1.0)
    assert o(r, "FAULT", "car") is True
    assert o(r, "P", "car") == 0
    r.clock.advance(60.01)
    assert o(r, "FAULT", "car") is False
    assert o(r, "P", "car") == 3680
    r.set(en=False)
    r.set(ph=3.0)  # not under load: no fault
    r.set(en=True)
    assert o(r, "FAULT", "car") is False


def test_sim_trip_by_home_program_and_unplug() -> None:
    # Thursday 00:00 UTC: away 01:00-02:00, comes back with 10 kWh less (50 kWh = 20 %)
    r = sim(
        {"home_program": "Mo-Su 01:00=0; Mo-Su 02:00=1", "trip_kwh": 10}, cfg={"capacity_kwh": 50}
    )
    assert o(r, "CONNECTED", "car") is True
    r.clock.advance(3600.01)
    assert o(r, "CONNECTED", "car") is False
    r.clock.advance(3600)
    assert o(r, "CONNECTED", "car") is True
    assert o(r, "SOC", "car") == pytest.approx(30)
    r.set(plug=False)
    assert o(r, "CONNECTED", "car") is False


def test_sim_time_scale() -> None:
    r = sim({"time_scale": 60}, cfg={"capacity_kwh": 100, "efficiency": 1.0})
    r.set(en=True)
    r.clock.advance(60.1)  # one simulated hour (wakes carry 1 ms each)
    assert o(r, "E", "car") == pytest.approx(11.04, abs=0.05)


def car_loop(ev_params: dict[str, Any], car: dict[str, Any] | None = None) -> Rig:
    """EV_CHARGER -> EV_SIM (ramping car) with P fed back to P_ACT."""
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("lim", "IN_BOOL"),
            ("ev", "EV_CHARGER", ev_params),
            (
                "car",
                "EV_SIM",
                {"home_program": "", "soc0": 30.0, "ramp_s": 20.0, "step_s": 5.0, **(car or {})},
            ),
        ],
        [
            "bud.OUT>ev.BUDGET",
            "lim.OUT>ev.LIMIT",
            "ev.ENABLE>car.ENABLE",
            "ev.AMPS>car.AMPS",
            "ev.PHASES>car.PHASES",
            "car.P>ev.P_ACT~",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False)
    return r


def test_ramping_car_is_not_taken_for_fewer_phases() -> None:
    """The first samples of a car ramping up must not lower the learnt phases (and raise the
    current): the car never draws much more than the budget."""
    r = car_loop({"on_delay_s": 10, "phases": "3"})
    r.set(bud=4500.0)
    peak = 0.0
    for _ in range(60):
        r.clock.advance(5.0)
        peak = max(peak, o(r, "P", "car") or 0.0)
        assert o(r, "AMPS") == 6
    assert peak <= 4500
    assert r.rt.blocks["ev"].ph_eff == 3


def test_one_phase_car_is_learnt_once_settled() -> None:
    r = car_loop({"on_delay_s": 10, "phases": "3"}, {"car_phases": 1.0})
    r.set(bud=3000.0)  # 3-phase minimum does not fit; fixed 3 phases: mode 2 for a start
    r.set(bud=4500.0)
    r.clock.advance(15.0)
    assert o(r, "AMPS") == 6  # first: as if 3 phases
    for _ in range(30):
        r.clock.advance(5.0)
    assert r.rt.blocks["ev"].ph_eff == 1
    assert o(r, "AMPS") == 16  # 1 phase: 3680 W of 4500
    assert (o(r, "P", "car") or 0) <= 4500


def test_overdraw_resets_the_learnt_phases_at_once() -> None:
    r = charger({"phases": "3", "amps_hold_s": 60}, p_act=True, bud=4500.0, mode=1.0, act=0.0)
    r.clock.advance(10.01)
    assert o(r, "AMPS") == 6
    r.set(act=1380.0)  # a 1-phase car at 6 A
    r.clock.advance(60.01)
    assert r.rt.blocks["ev"].ph_eff == 1
    r.clock.advance(60.01)
    assert o(r, "AMPS") == 16
    r.set(act=11040.0)  # the car uses all three phases after all: back to 6 A at once
    assert o(r, "AMPS") == 6
    assert r.rt.blocks["ev"].ph_eff == 0


def test_phase_switch_applies_the_current_of_the_new_phases_at_once() -> None:
    r = charger({"phase_pause_s": 0, "amps_hold_s": 120, "phase_hold_min": 0})
    r.set(bud=3700.0)
    r.clock.advance(10.01)
    assert (o(r, "PHASES"), o(r, "AMPS")) == (1, 16)
    r.clock.advance(200)
    r.set(bud=3600.0)
    r.clock.advance(5)
    r.set(bud=4500.0)
    for _ in range(8):
        r.clock.advance(20)
        assert o(r, "P_SET") <= 4500 + 1e-6
    assert o(r, "PHASES") == 3
    assert o(r, "AMPS") == 6


def test_limit_reduction_does_not_wait_for_amps_hold() -> None:
    r = charger({"amps_hold_s": 30}, bud=9000.0, mode=3.0, limit=True)
    r.clock.advance(400)
    assert o(r, "P_SET") == 9000 - 9000 % 690  # 13 A x 3: max(BUDGET, LIMIT_W)
    r.set(bud=7000.0)  # a current change: the hold of amps_hold_s starts
    assert o(r, "AMPS") == 10
    r.clock.advance(5)
    r.set(bud=0.0)  # PV gone: 4200 W allowed at once, not after the hold
    assert o(r, "P_SET") <= 4200


def test_limit_below_the_three_phase_minimum_pauses_fixed_three_phases_at_once() -> None:
    # LIMIT_W 2000 < 3 x 6 A; inside min_on_min and off_delay_s
    p = plan(
        [
            ("lim", "IN_BOOL"),
            (
                "ev",
                "EV_CHARGER",
                {**FAST, "phases": "3", "min_on_min": 15, "MODE": 3.0, "LIMIT_W": 2000.0},
            ),
        ],
        ["lim.OUT>ev.LIMIT"],
    )
    r3 = Rig(p)
    r3.set(lim=False)
    r3.clock.advance(5)
    assert o(r3, "ENABLE") is True
    r3.set(lim=True)
    assert o(r3, "ENABLE") is False
    assert o(r3, "STATE") == "limit"
    assert o(r3, "P_ON") == 0
    r3.clock.advance(3600)
    assert o(r3, "ENABLE") is False


def test_limit_below_the_three_phase_minimum_switches_auto_down_at_once() -> None:
    p = plan(
        [
            ("lim", "IN_BOOL"),
            ("ev", "EV_CHARGER", {**FAST, "phase_hold_min": 15, "MODE": 3.0, "LIMIT_W": 2000.0}),
        ],
        ["lim.OUT>ev.LIMIT"],
    )
    r = Rig(p)
    r.set(lim=False)  # (the unset LIMIT counted as limited: one phase until the hold has passed)
    r.clock.advance(16 * 60)
    assert (o(r, "ENABLE"), o(r, "PHASES")) == (True, 3)
    r.clock.advance(5)
    r.set(lim=True)  # inside phase_hold_min: no wait
    assert o(r, "ENABLE") is False
    assert o(r, "STATE") == "phase_switch"
    r.clock.advance(10.01)
    assert (o(r, "ENABLE"), o(r, "PHASES")) == (True, 1)
    assert o(r, "P_SET") <= 2000


def test_limit_caps_mode_two() -> None:
    p = plan(
        [
            ("lim", "IN_BOOL"),
            ("ev", "EV_CHARGER", {**FAST, "phases": "3", "MODE": 2.0, "LIMIT_W": 2000.0}),
        ],
        ["lim.OUT>ev.LIMIT"],
    )
    r = Rig(p)
    r.set(lim=False)
    r.clock.advance(5)
    assert o(r, "P_SET") == 4140  # minimum + PV, no PV: the 3-phase minimum from the grid
    r.set(lim=True)
    assert o(r, "ENABLE") is False
    assert o(r, "STATE") == "limit"
