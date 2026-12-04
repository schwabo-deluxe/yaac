"""THERMAL_PLAN: heat-pump planner block (engine.thermal_plan), season detection with
hysteresis and a closed loop THERMAL_PLAN -> SG_READY -> HP_SIM. FakeClock, t = 0 is local
midnight (UTC in the tests)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas
from custom_components.yaac.blocks.energy_thermal_plan import force_ok
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_plan as tp
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.thermal import BOOST, LOCK, NORMAL

from .helpers import Rig, plan

H = 3600.0


def peak(h: int) -> float:
    """Cheap night 01-05, cheaper noon 11-15, evening peak 17-21, else 30 ct."""
    h %= 24
    if 17 <= h < 21:
        return 45.0
    if 1 <= h < 5:
        return 18.0
    if 11 <= h < 15:
        return 22.0
    return 30.0


PRICES = {"t0": 0, "step": 3600, "v": [peak(h) for h in range(60)]}


def fc(v: float | list[float], hours: int = 60) -> dict[str, Any]:
    vals = v if isinstance(v, list) else [v] * hours
    return {"t0": 0, "step": 3600, "v": vals}


# --- engine: season ---------------------------------------------------------------------------


def test_season_hysteresis_around_the_heating_limit() -> None:
    s = tp.season
    assert s(None, 10.0, 15.0) == tp.HEATING
    assert s(None, 15.5, 15.0) == tp.NO_SEASON
    # heating holds up to limit + hysteresis, then hot water only until below the limit
    assert s(tp.HEATING, 15.9, 15.0, hyst_k=1.0) == tp.HEATING
    assert s(tp.HEATING, 16.1, 15.0, hyst_k=1.0) == tp.NO_SEASON
    assert s(tp.NO_SEASON, 14.9, 15.0) == tp.HEATING
    assert s(tp.NO_SEASON, 15.0, 15.0) == tp.NO_SEASON
    # no forecast: keep the last season (heating when nothing is known)
    assert s(tp.NO_SEASON, None, 15.0) == tp.NO_SEASON
    assert s(None, None, 15.0) == tp.HEATING


def test_season_cooling_only_with_a_cooling_limit() -> None:
    s = tp.season
    assert s(None, 30.0, 15.0) == tp.NO_SEASON
    assert s(None, 26.0, 15.0, cool_limit_c=25.0) == tp.COOLING
    assert s(tp.COOLING, 24.5, 15.0, cool_limit_c=25.0, hyst_k=1.0) == tp.COOLING
    assert s(tp.COOLING, 23.9, 15.0, cool_limit_c=25.0, hyst_k=1.0) == tp.NO_SEASON
    assert s(tp.COOLING, 10.0, 15.0, cool_limit_c=25.0) == tp.HEATING


def test_settings_from_takes_the_cfg_values() -> None:
    c = cfg_schemas.effective("thermal_plan", {"comfort_low_k": 1.0, "use_force": True})
    s = tp.settings_from(c)
    assert s.comfort_low_k == 1.0 and s.use_force is True
    assert s.penalty_ct_kh == tp.Settings().penalty_ct_kh
    assert tp.settings_from({}) == tp.Settings()


def _problem(heating: bool, t_out: float = 0.0) -> tp.Problem:
    st = sl.stages(0.0)
    led = sl.build(st, PRICES, load=300.0, feed_in=8.0)
    m = th.Model(th.Building(100.0, 40.0), th.HeatPump())
    n = len(st)
    draw = tuple(th.draw_wh(m.hp, int((s / H) % 24), st.hours(k)) for k, s in enumerate(st.starts))
    return tp.Problem(
        led, m, (t_out,) * n, (0.0,) * n, (21.0,) * n, draw, (21.0, 0.0, 48.0), heating=heating
    )


def test_outside_the_heating_season_only_hot_water_is_planned() -> None:
    heat, dhw = tp.solve(_problem(True)), tp.solve(_problem(False))
    assert dhw.valid and heat.valid
    # no room heat: much less energy, the room drifts down freely without penalty
    assert sum(dhw.p_w) < 0.4 * sum(heat.p_w)
    assert dhw.t_b[-1] < 19.0
    assert min(dhw.t_w) >= th.HeatPump().dhw_min - 0.5
    assert dhw.money > 0 and dhw.money < heat.money
    assert tp.heat_values(_problem(False))[:2] == (0.0, 0.0)


# --- block ------------------------------------------------------------------------------------


def rig(
    params: dict[str, Any] | None = None,
    model: bool = True,
    **start: Any,
) -> Rig:
    blocks: list[Any] = [
        ("troom", "IN_REAL"),
        ("tout", "IN_REAL"),
        ("cool", "IN_BOOL"),
        ("en", "IN_BOOL"),
        ("tp", "THERMAL_PLAN", {"PRICES": PRICES, "LOAD": 300, **(params or {})}),
    ]
    wires = ["troom.OUT>tp.T_ROOM", "tout.OUT>tp.T_OUT", "cool.OUT>tp.COOL", "en.OUT>tp.EN"]
    if model:
        blocks += [
            ("b", "CFG", {"kind": "building", "preset": "house_10kw"}),
            ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw"}),
        ]
        wires += ["b.OUT>tp.BUILDING", "hpc.OUT>tp.HP"]
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"troom": 21.0, "tout": 0.0, "cool": False, "en": True, **start})
    return r


def t(r: Rig, port: str) -> Any:
    return r.out("tp", port)


def test_block_plans_and_drives_sg_requests() -> None:
    r = rig({"use_lock": True})
    assert t(r, "VALID") is True
    assert t(r, "WHY") == "plan"
    assert t(r, "SEASON") == 1.0 and t(r, "COOLING") is False
    pl = t(r, "PLAN")
    assert pl["n"] == [32, 28] and len(pl["a"]) == 60
    assert BOOST in pl["a"] and LOCK in pl["a"]
    assert t(r, "COST") > 0 and t(r, "SAVING") > 0
    assert "no_dhw" in pl["assumed"]
    # the requests follow the (possibly re-made) plan stage by stage
    for _ in range(32):
        pl = t(r, "PLAN")
        a = pl["a"][int((pl["now"] - pl["t0"]) // 900)]
        assert (t(r, "LOCK"), t(r, "BOOST"), t(r, "FORCE")) == (a == LOCK, a == BOOST, False)
        assert t(r, "STATE") == float(a)
        assert (t(r, "BOOST_H") > 0) == (a == BOOST)
        r.clock.advance(900)


def test_used_adds_the_heat_pump_and_passes_the_hold_flags() -> None:
    taken = {"t0": 0, "step": 900, "v": [1000.0] * 240, "hold": [1] * 240}
    r = rig({"TAKEN": taken})
    used, pl = t(r, "USED"), t(r, "PLAN")
    assert used["hold"] == taken["hold"]
    assert used["v"][0] == pytest.approx(1000.0 + pl["p"][0], abs=0.2)


def test_block_without_model_room_or_when_off() -> None:
    assert t(rig(model=False), "WHY") == "no_model"
    assert t(rig(model=False), "VALID") is False
    r = rig(troom=-273.0)
    assert t(r, "WHY") == "no_room" and t(r, "VALID") is False
    r = rig(en=False)
    assert t(r, "WHY") == "off" and t(r, "VALID") is True
    assert (t(r, "LOCK"), t(r, "BOOST"), t(r, "STATE")) == (False, False, float(NORMAL))
    r = rig(tout=-273.0)
    assert t(r, "WHY") == "no_weather"


def test_season_from_the_forecast_with_hysteresis_and_cool_override() -> None:
    # no forecast: the outdoor temperature now stands for the whole window
    r = rig(tout=18.0)
    assert t(r, "SEASON") == 0.0 and t(r, "WHY") == "hot_water"
    assert t(r, "BOOST") is False or t(r, "PLAN")["season"] == 0
    # a cold forecast: heating
    r.set(tout=12.0)
    assert t(r, "SEASON") == 1.0
    # slightly above the limit (15 °C): heating holds within the hysteresis (1 K)
    r.set(tout=15.8)
    assert t(r, "SEASON") == 1.0
    r.set(tout=16.5)
    assert t(r, "SEASON") == 0.0
    # COOL forces cooling; afterwards the detected season comes back
    r.set(cool=True)
    assert t(r, "SEASON") == -1.0 and t(r, "COOLING") is True and t(r, "WHY") == "cooling"
    r.set(cool=False)
    assert t(r, "SEASON") == 0.0


def test_season_uses_the_mean_over_season_h() -> None:
    # warm for the first 6 h, cold after: 6 h window -> no heating, 24 h window -> heating
    vals = [20.0] * 6 + [5.0] * 54
    assert t(rig({"T_OUT_FC": fc(vals), "season_h": 6}, tout=20.0), "SEASON") == 0.0
    assert t(rig({"T_OUT_FC": fc(vals), "season_h": 24}, tout=20.0), "SEASON") == 1.0
    assert t(rig({"season": "off"}), "SEASON") == 0.0
    assert t(rig({"season": "heating"}, tout=25.0), "SEASON") == 1.0


def test_season_is_retained() -> None:
    r = rig(tout=17.0)
    r.set(tout=15.8)
    assert t(r, "SEASON") == 0.0
    blk = r.rt.blocks["tp"]
    assert blk.get_state() == {"season": 0}
    blk.set_state({"season": 1})
    r.set(tout=15.7)
    assert t(r, "SEASON") == 1.0  # restored heating holds within the hysteresis


# --- closed loop ------------------------------------------------------------------------------


def loop(planned: bool) -> tuple[Rig, float, list[float], set[Any]]:
    """36 h: THERMAL_PLAN -> SG_READY -> HP_SIM (house_10kw / hp_10kw, 0 °C outside); returns
    the rig, the energy cost (ct), the room temperature every 5 min and the SG states seen."""
    blocks: list[Any] = [
        ("b", "CFG", {"kind": "building", "preset": "house_10kw"}),
        ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw"}),
        ("sgc", "CFG", {"kind": "sg_ready"}),
        (
            "tp",
            "THERMAL_PLAN",
            {"PRICES": PRICES, "LOAD": 300, "T_OUT": 0.0, "EN": planned, "use_lock": True},
        ),
        ("sg", "SG_READY"),
        ("hp", "HP_SIM", {"T_OUT": 0.0, "t_dhw0": 50.0}),
    ]
    wires = [
        "b.OUT>tp.BUILDING",
        "hpc.OUT>tp.HP",
        "sgc.OUT>tp.SG",
        "b.OUT>hp.BUILDING",
        "hpc.OUT>hp.HP",
        "sgc.OUT>sg.CFG",
        "tp.LOCK>sg.LOCK",
        "tp.BOOST>sg.BOOST",
        "tp.FORCE>sg.FORCE",
        "sg.SG1>hp.SG1",
        "sg.SG2>hp.SG2",
        "sg.ROOM_OFS>hp.ROOM_OFS",
        "hp.T_ROOM>tp.T_ROOM~",
        "hp.T_DHW>tp.T_DHW~",
        "sg.STATE>tp.SG_STATE~",
        "sg.LOCK_LEFT>tp.LOCK_LEFT~",
    ]
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    cost, temps = 0.0, []
    seen: set[Any] = set()
    step = 300.0
    for i in range(int(36 * H / step)):
        p_el = r.out("hp", "P_EL")
        cost += (p_el or 0.0) * step / H / 1000.0 * peak(int(i * step // H))
        r.clock.advance(step)
        temps.append(r.out("hp", "T_ROOM"))
        seen.add(r.out("sg", "STATE"))
    return r, cost, temps, seen


def test_closed_loop_with_hp_sim_saves_and_keeps_comfort() -> None:
    r, cost, temps, seen = loop(True)
    _, base, base_temps, base_seen = loop(False)
    assert {1.0, 3.0} <= seen and base_seen == {2.0}  # SG_READY really locked and boosted
    assert r.out("tp", "VALID") is True
    assert r.out("hp", "VALID") is True
    states = r.out("tp", "PLAN")["a"]
    assert set(states) <= {LOCK, NORMAL, BOOST}
    print(f"closed loop 36 h: planned {cost:.0f} ct, all normal {base:.0f} ct")
    assert cost < base - 20.0  # cheaper than plain operation (energy only)
    # comfort: the room stays within the band (21 - 0.5 .. 21 + 1.5) with some slack
    assert min(temps[12:]) > 20.2
    assert max(temps) < 22.8
    assert min(base_temps[12:]) > 20.2
    assert r.out("hp", "T_DHW") > 40.0


# --- safety: §14a dimming, external lock, stale plan ---------------------------------------


def test_limit_plans_no_boost_while_dimmed_and_never_a_lock() -> None:
    free = t(rig({"use_lock": False}), "PLAN")["a"]
    assert BOOST in free[:24]  # cheap night 01-05: boost without dimming
    r = rig({"LIMIT": True, "limit_h": 6})
    a = t(r, "PLAN")["a"]
    assert BOOST not in a[:24] and LOCK not in a  # use_lock off by default
    assert t(r, "VALID") is True


def test_cap_never_refuses_normal_or_pushes_a_lock() -> None:
    """A §14a cap below the normal heat-pump power: normal stays allowed (the control box
    dims it), the plan equals the one without the cap (boost excluded either way)."""
    import dataclasses

    p = dataclasses.replace(
        _problem(True, t_out=-5.0), settings=tp.Settings(use_lock=True), limit_n=60
    )
    capped = dataclasses.replace(p, led=dataclasses.replace(p.led, cap_w=(500.0,) * 60))
    a, b = tp.solve(p), tp.solve(capped)
    assert b.why in ("plan", "no_gain")
    assert BOOST not in b.actions
    assert a.actions == b.actions
    assert tp.simulate(capped, [NORMAL] * 60).cost < float("inf")


def test_external_lock_is_planned_as_lock_and_not_requested() -> None:
    r = rig({"EXT_LOCK": True, "SG_STATE": 1})
    a = t(r, "PLAN")["a"]
    assert a[:8] == [LOCK] * 8  # lock_max_min 120 = 8 stages of 15 min
    assert LOCK not in a[8:]  # use_lock off: no own lock after it
    assert t(r, "STATE") == float(LOCK) and t(r, "LOCK") is False
    assert t(r, "VALID") is True


def test_external_lock_engine_budget() -> None:
    """With locks allowed, an own lock may continue the external one only within the single
    lock budget, then the pause follows."""
    import dataclasses

    p = dataclasses.replace(
        _problem(True), settings=tp.Settings(use_lock=True), ext_lock_n=6, a0=LOCK, t_state_s=0
    )
    plan_ = tp.solve(p)
    a = plan_.actions
    assert a[:6] == [LOCK] * 6
    run = 6
    while run < len(a) and a[run] == LOCK:
        run += 1
    assert run <= 8  # 120 min in all
    pause_end = min(run + 8, 32)
    assert LOCK not in a[run:pause_end]


def test_stale_plan_falls_back_to_normal() -> None:
    r = rig({"use_lock": True, "plan_max_age_min": 60})
    assert t(r, "VALID") is True
    blk = r.rt.blocks["tp"]
    blk.offload = lambda fn, done: None  # the solver never delivers again
    for _ in range(5):
        r.clock.advance(900)
    assert t(r, "WHY") == "stale_plan" and t(r, "VALID") is False
    assert (t(r, "LOCK"), t(r, "BOOST")) == (False, False)


def test_force_guard_for_floor_heating_curves() -> None:
    floor, radiators = th.HeatPump(flow_at_m12=35.0), th.HeatPump(flow_at_m12=55.0)
    assert force_ok({}, floor) and force_ok({"force_flow_max_c": None}, floor)
    assert not force_ok({"floor_heating": True}, radiators)
    # Viessmann: state 4 drives the flow to 74 °C, too hot for a floor heating curve
    assert not force_ok({"force_flow_max_c": 74.0}, floor)
    assert force_ok({"force_flow_max_c": 74.0}, radiators)
    assert force_ok({"force_flow_max_c": 45.0}, floor)


def _boost_dhw_k(preset: str | None) -> float:
    """boost_dhw_k of the model THERMAL_PLAN plans with (hp_10kw, sg_ready preset)."""
    sg: dict[str, Any] = {"kind": "sg_ready", **({"preset": preset} if preset else {})}
    p = plan(
        [
            ("b", "CFG", {"kind": "building", "preset": "house_10kw"}),
            ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw"}),
            ("sgc", "CFG", sg),
            ("tp", "THERMAL_PLAN", {"PRICES": PRICES, "LOAD": 300, "T_OUT": 0.0}),
        ],
        ["b.OUT>tp.BUILDING", "hpc.OUT>tp.HP", "sgc.OUT>tp.SG"],
    )
    r = Rig(p)
    blk = r.rt.blocks["tp"]
    inp = {"BUILDING": r.out("b"), "HP": r.out("hpc"), "SG": r.out("sgc")}
    model = blk._model(inp, blk._sg_cfg.get(inp["SG"]))
    assert model is not None
    return model.hp.boost_dhw_k


def test_vaillant_preset_charges_dhw_to_the_normal_setpoint() -> None:
    eff = cfg_schemas.effective("sg_ready", {"preset": "vaillant_arotherm_plus"})
    assert eff["boost_dhw_k"] == 0.0
    assert cfg_schemas.effective("sg_ready", {})["boost_dhw_k"] is None
    assert cfg_schemas.problems("sg_ready", {"preset": "vaillant_arotherm_plus"}) == []
    assert _boost_dhw_k("vaillant_arotherm_plus") == 0.0
    # other brands / no preset: the heat pump setting (default 8 K) stays
    assert _boost_dhw_k(None) == th.HeatPump().boost_dhw_k == 8.0
    assert _boost_dhw_k("generic_bwp") == 8.0
