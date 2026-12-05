"""STAGES (multi-stage drive): stages, delays/hold, hysteresis, temperature limit, FORCE,
analog, demand mode, minimum times, switch-on limit, §14a (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks.energy_heat import levels
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

FAST = {"up_delay_s": 10, "down_delay_s": 10, "hold_s": 20, "hyst_w": 100, "t_hyst": 5}
ROD = {"switching": "binary", "p1": 1000, "p2": 2000, "p3": 4000}


def rig(params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None) -> Rig:
    blocks: list[Any] = [
        ("bud", "IN_REAL"),
        ("t", "IN_REAL"),
        ("en", "IN_BOOL"),
        ("force", "IN_BOOL"),
        ("h", "STAGES", {**FAST, **ROD, **(params or {})}),
    ]
    wires = ["bud.OUT>h.BUDGET", "t.OUT>h.T", "en.OUT>h.EN", "force.OUT>h.FORCE"]
    if cfg is not None:
        blocks.append(("cfg", "CFG", {"kind": "stages", **cfg}))
        wires.append("cfg.OUT>h.CFG")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(t=40.0, en=True, force=False)
    return r


def qs(r: Rig) -> tuple[Any, Any, Any]:
    return r.out("h", "Q1"), r.out("h", "Q2"), r.out("h", "Q3")


def test_levels_binary_cumulative_selector() -> None:
    assert sorted(p for _, p in levels([1000, 2000, 4000], "binary")) == [
        0,
        1000,
        2000,
        3000,
        4000,
        5000,
        6000,
        7000,
    ]
    assert [p for _, p in levels([1000, 2000, 4000], "cumulative")] == [0, 1000, 3000, 7000]
    assert levels([30, 50, 80], "selector") == [(0, 0), (1, 30), (2, 50), (4, 80)]
    assert [m for m, _ in levels([1, 1, 1], "binary")] == list(range(8))


def test_largest_fitting_level_after_the_delay() -> None:
    r = rig()
    r.set(bud=5500.0)
    assert qs(r) == (False, False, False)
    r.clock.advance(10.01)
    assert qs(r) == (True, False, True)  # 1000 + 4000
    assert r.out("h", "P_ON") == 5000
    assert r.out("h", "REST") == 500
    assert r.out("h", "PCT") == round(5000 / 7000 * 100, 1)


def test_cumulative_order() -> None:
    r = rig({"switching": "cumulative"})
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


def test_negative_budget_switches_off_and_keeps_outputs_defined() -> None:
    """A negative budget (a load above in its hysteresis band, a fast-charging car) must shed
    the rod after delay/hold, never raise or leave the outputs undefined."""
    r = rig()
    r.set(bud=5500.0)
    r.clock.advance(10.01)
    assert r.out("h", "P_ON") == 5000
    r.set(bud=-2000.0)
    assert r.rt.status.get("h") != "error"
    assert qs(r) == (True, False, True)  # still inside delay/hold
    assert r.out("h", "REST") == -7000
    r.clock.advance(20.01)
    assert qs(r) == (False, False, False)
    assert r.out("h", "P_ON") == 0
    assert r.out("h", "REST") == -2000
    r2 = rig()
    r2.set(bud=-1.0)
    r2.clock.advance(30)
    assert r2.rt.status.get("h") != "error"
    assert qs(r2) == (False, False, False)


def test_chain_load_switch_into_heater_sheds_in_the_hysteresis_band() -> None:
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("l", "LOAD_SWITCH", {"P": 1000.0, "on_delay_s": 0, "min_on_s": 0, "hyst_w": 100}),
            (
                "h",
                "STAGES",
                {"up_delay_s": 0, "down_delay_s": 0, "hold_s": 0, "stages": 1, "p1": 500},
            ),
            ("t", "IN_REAL"),
            ("o", "OUT_BOOL", {"entity_id": "input_boolean.yaac_test_x"}),
        ],
        ["bud.OUT>l.BUDGET", "l.REST>h.BUDGET", "t.OUT>h.T", "h.Q1>o.IN"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(t=40.0, bud=1600.0)
    r.clock.advance(1)
    assert r.out("h", "Q1") is True
    r.set(bud=950.0)  # LOAD_SWITCH stays on (band), REST = -50
    r.clock.advance(1)
    assert r.out("l", "Q") is True
    assert r.out("l", "REST") == -50
    assert r.out("h", "Q1") is False
    assert r.writes[-1] == ("o", False)


def test_chain_fast_charging_ev_into_heater_sheds() -> None:
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("ev", "EV_CHARGER", {"MODE": 3.0, "phases": "3"}),
            ("h", "STAGES", {"up_delay_s": 0, "down_delay_s": 0, "hold_s": 0, "stages": 1}),
            ("t", "IN_REAL"),
        ],
        ["bud.OUT>ev.BUDGET", "ev.REST>h.BUDGET", "t.OUT>h.T"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(t=40.0, bud=3000.0)
    r.clock.advance(5)
    assert r.out("ev", "ENABLE") is True
    assert r.out("ev", "REST") < 0
    assert r.rt.status.get("h") != "error"
    assert r.out("h", "Q1") is False


def test_force_respects_the_14a_limit() -> None:
    """FORCE (legionella run) while LIMIT: only up to max(BUDGET, LIMIT_W); a level above the
    cap is shed at once, without delay or hold."""
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("force", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            ("h", "STAGES", {**FAST, **ROD, "T": 40.0}),
        ],
        ["bud.OUT>h.BUDGET", "force.OUT>h.FORCE", "lim.OUT>h.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, bud=0.0, force=True)
    assert r.out("h", "P_ON") == 7000
    r.set(lim=True)  # default LIMIT_W 4200: the largest level up to 4200 at once
    assert r.out("h", "P_ON") == 4000
    r.set(bud=6500.0)  # PV surplus raises the cap (after the hold of the last change)
    r.clock.advance(20.01)
    assert r.out("h", "P_ON") == 6000
    r.set(bud=0.0)
    assert r.out("h", "P_ON") == 4000
    r.set(lim=False)
    r.clock.advance(20.01)
    assert r.out("h", "P_ON") == 7000


def test_analog_force_respects_the_14a_limit() -> None:
    p = plan(
        [
            ("force", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            ("cfg", "CFG", {"kind": "stages", "preset": "analog", "hold_s": 60}),
            ("h", "STAGES", {"stages": 1, "p1": 6000, "T": 40.0, "LIMIT_W": 3000}),
        ],
        ["force.OUT>h.FORCE", "lim.OUT>h.LIMIT", "cfg.OUT>h.CFG"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, force=True)
    assert r.out("h", "P_ON") == 6000
    r.set(lim=True)
    assert r.out("h", "P_ON") <= 3000


def drive(cfg: dict[str, Any], **wired: str) -> Rig:
    """A STAGES block with the given settings and IN blocks for the named inputs."""
    own = {k: v for k, v in cfg.items() if k != "preset"}
    blocks: list[Any] = [("h", "STAGES", own)]
    wires = []
    if "preset" in cfg:
        blocks.append(("cfg", "CFG", {"kind": "stages", "preset": cfg["preset"]}))
        wires.append("cfg.OUT>h.CFG")
    for port, kind in wired.items():
        blocks.append((port.lower(), kind))
        wires.append(f"{port.lower()}.OUT>h.{port}")
    p = plan(blocks, wires)
    assert validate(p) == []
    return Rig(p)


def stage(r: Rig) -> tuple[Any, ...]:
    return (r.out("h", "STAGE"), *(r.out("h", q) for q in ("Q1", "Q2", "Q3", "Q4")))


def test_fan_selector_on_demand_in_percent_with_hysteresis() -> None:
    r = drive({"preset": "fan_3stage", "min_on_s": 0, "min_off_s": 0}, DEMAND="IN_REAL")
    r.set(demand=40.0)  # 1/3 reached, 2/3 not
    r.clock.advance(10.01)
    assert stage(r) == (1, True, False, False, False)
    assert r.out("h", "P_ON") == 20
    assert r.out("h", "REST") == -20  # BUDGET unwired counts 0
    r.set(demand=70.0)
    r.clock.advance(30.01)  # up delay 10 s, hold 30 s
    assert stage(r) == (2, False, True, False, False)
    r.set(demand=63.0)  # 66.7 - 5 = 61.7: kept
    r.clock.advance(120)
    assert r.out("h", "STAGE") == 2
    r.set(demand=60.0)
    r.clock.advance(60.01)  # down delay 60 s
    assert stage(r) == (1, True, False, False, False)
    r.set(demand=100.0)
    r.clock.advance(30.01)
    assert r.out("h", "STAGE") == 3 and r.out("h", "PCT") == 100


def test_pump_demand_as_stage_and_invalid_demand_switches_off() -> None:
    r = drive({"preset": "pump_3stage"}, DEMAND="IN_REAL")
    r.set(demand=2.0)
    assert stage(r) == (2, False, True, False, False)
    r.set(demand=None)
    assert r.out("h", "STAGE") == 2  # min on 120 s of Q2
    r.clock.advance(120.01)
    assert r.out("h", "STAGE") == 0
    r.set(demand=7.0)  # clamped to the top stage; Q3 has been off since the start
    assert r.out("h", "STAGE") == 0  # hold_s 10 since the last change
    r.clock.advance(10.01)
    assert r.out("h", "STAGE") == 3


def test_min_on_and_min_off_per_output() -> None:
    r = drive(
        {
            "stages": 2,
            "up_delay_s": 0,
            "down_delay_s": 0,
            "hold_s": 0,
            "min_on_s": 60,
            "min_off_s": 100,
            "demand_unit": "stage",
        },
        DEMAND="IN_REAL",
    )
    r.set(demand=1.0)
    assert stage(r)[:3] == (1, True, False)
    r.set(demand=0.0)
    r.clock.advance(59)
    assert r.out("h", "Q1") is True  # min on
    r.clock.advance(1.01)
    assert r.out("h", "Q1") is False
    r.set(demand=1.0)
    r.clock.advance(99)
    assert r.out("h", "Q1") is False  # min off
    r.clock.advance(1.01)
    assert r.out("h", "Q1") is True


def test_max_starts_per_hour() -> None:
    r = drive(
        {
            "stages": 1,
            "up_delay_s": 0,
            "down_delay_s": 0,
            "hold_s": 0,
            "max_starts_h": 2,
            "demand_unit": "stage",
        },
        DEMAND="IN_REAL",
    )
    for _ in range(2):
        r.set(demand=1.0)
        assert r.out("h", "Q1") is True
        r.clock.advance(10)
        r.set(demand=0.0)
        assert r.out("h", "Q1") is False  # switching off is never limited
        r.clock.advance(10)
    r.set(demand=1.0)
    assert r.out("h", "Q1") is False  # third start within the hour
    r.clock.advance(3600 - 40 - 0.5)
    assert r.out("h", "Q1") is False
    r.clock.advance(1)
    assert r.out("h", "Q1") is True  # the first start left the window
    state = r.rt.blocks["h"].get_state()
    assert state["starts"] and len(state["t_out"].split(",")) == 4


def test_retain_keeps_minimum_times_and_starts() -> None:
    cfg = {
        "stages": 1,
        "hold_s": 0,
        "up_delay_s": 0,
        "down_delay_s": 0,
        "min_on_s": 100,
        "max_starts_h": 1,
        "demand_unit": "stage",
    }
    r = drive(cfg, DEMAND="IN_REAL")
    r.set(demand=1.0)
    r.clock.advance(30)
    state = r.rt.blocks["h"].get_state()
    r2 = drive(cfg, DEMAND="IN_REAL")
    r2.rt.blocks["h"].set_state(state)
    r2.set(demand=0.0)
    assert r2.out("h", "Q1") is True  # min on (the age is kept from the last run)
    r2.clock.advance(100.01)
    assert r2.out("h", "Q1") is False
    r2.set(demand=1.0)
    assert r2.out("h", "Q1") is False  # the start before the restart still counts


def test_demand_mode_force_and_14a_limit() -> None:
    r = drive(
        {"preset": "heating_rod_3x1kw", "LIMIT_W": 2500, "demand_unit": "stage"},
        DEMAND="IN_REAL",
        FORCE="IN_BOOL",
        LIMIT="IN_BOOL",
    )
    r.set(limit=False, demand=0.0, force=True)
    assert r.out("h", "STAGE") == 3  # FORCE: no up delay
    r.set(limit=True)
    assert r.out("h", "STAGE") == 2  # 2000 W <= 2500 W, at once despite hold_s
    r.set(force=False, demand=3.0)
    r.clock.advance(120)
    assert r.out("h", "STAGE") == 2


def test_binary_four_stages_and_measured_power() -> None:
    r = drive(
        {
            "stages": 4,
            "switching": "binary",
            "p1": 250,
            "p2": 500,
            "p3": 1000,
            "p4": 2000,
            "up_delay_s": 0,
            "hold_s": 0,
        },
        BUDGET="IN_REAL",
        P_ACT="IN_REAL",
    )
    r.set(budget=2900.0, p_act=-1.0)
    assert stage(r) == (11, True, True, False, True)  # 250 + 500 + 2000 = 2750
    assert r.out("h", "P_ON") == 2750 and r.out("h", "REST") == 150
    r.set(p_act=0.0)  # the rod's thermostat opened: the budget goes on down the chain
    assert r.out("h", "P_ON") == 0 and r.out("h", "REST") == 2900


def test_presets_are_valid_and_budget_mode_without_powers_stays_off() -> None:
    from custom_components.yaac.blocks import cfg_schemas as cs

    for name, values in cs.SCHEMAS["stages"].presets.items():
        assert cs.problems("stages", {"preset": name}) == [], name
        assert all(cs.check(cs.SCHEMAS["stages"], k, v) is None for k, v in values.items())
    r = drive({"stages": 2, "p1": 0, "p2": 0, "up_delay_s": 0}, BUDGET="IN_REAL")
    r.set(budget=5000.0)
    assert r.out("h", "STAGE") == 0
