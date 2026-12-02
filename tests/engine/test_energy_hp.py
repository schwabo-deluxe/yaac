"""HP_SIM block: model from Settings blocks, SG contacts, time_scale, invalid input, retain."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas
from custom_components.yaac.engine import thermal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime

from .helpers import Rig, plan


def rig(
    params: dict[str, Any] | None = None,
    building: dict[str, Any] | None = None,
    hp: dict[str, Any] | None = None,
) -> Rig:
    p = plan(
        [
            ("sg1", "IN_BOOL"),
            ("sg2", "IN_BOOL"),
            ("tout", "IN_REAL"),
            (
                "b",
                "CFG",
                {"kind": "building", **({"preset": "medium"} if building is None else building)},
            ),
            ("hpc", "CFG", {"kind": "heat_pump", **(hp or {})}),
            ("hp", "HP_SIM", params or {}),
        ],
        [
            "sg1.OUT>hp.SG1",
            "sg2.OUT>hp.SG2",
            "tout.OUT>hp.T_OUT",
            "b.OUT>hp.BUILDING",
            "hpc.OUT>hp.HP",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(sg1=False, sg2=False, tout=0.0)
    return r


def o(r: Rig, port: str) -> Any:
    return r.out("hp", port)


def test_schema_defaults_equal_the_thermal_defaults() -> None:
    b = cfg_schemas.resolve("building", None, {})
    for k, v in thermal.BUILDING_DEFAULTS.items():
        assert b[k] == v, k
    hp = cfg_schemas.resolve("heat_pump", None, {})
    assert set(hp) == set(thermal.HEAT_PUMP_DEFAULTS)
    for k, v in thermal.HEAT_PUMP_DEFAULTS.items():
        assert hp[k] == v, k


def test_size_presets_cover_the_design_load_with_plausible_cop() -> None:
    """hp_5kw … hp_14kw: capacity at A-7 as named, rising with size; hotter heating curves for
    the older houses; COP at 2 °C outdoor on the own heating curve 2.2–5 (radiators … floor heating)."""
    names = ("hp_5kw", "hp_7kw", "hp_10kw", "hp_14kw")
    hps = [thermal.heat_pump_from(cfg_schemas.effective("heat_pump", {"preset": n})) for n in names]
    for n, hp in zip(names, hps, strict=True):
        kw = float(n[3:-2])
        assert thermal.q_max(hp, -7.0) == pytest.approx(kw * 1000.0)
        assert thermal.q_max(hp, 7.0) > thermal.q_max(hp, -7.0)
        c = thermal.cop(hp, 2.0, thermal.flow_temp(hp, 2.0))
        assert 2.2 < c < 5.0, (n, c)
    flows = [hp.flow_at_m12 for hp in hps]
    assert flows == sorted(flows)
    cops = [thermal.cop(hp, 2.0, thermal.flow_temp(hp, 2.0)) for hp in hps]
    assert cops == sorted(cops, reverse=True)


def test_size_preset_holds_its_house_at_design_temperature() -> None:
    """hp_10kw in a house with 10 kW heat loss at −12 °C (UA ≈ 300 W/K) keeps 21 °C at −7 °C."""
    r = rig(building={"tau_h": 100.0, "k_h": 33.0, "q_nom_w": 10000.0}, hp={"preset": "hp_10kw"})
    r.set(tout=-7.0)
    r.clock.advance(24 * 3600)
    assert o(r, "VALID") is True
    assert o(r, "T_ROOM") == pytest.approx(21.0, abs=0.5)


@pytest.mark.parametrize("kw", [5, 7, 10, 14])
def test_house_presets_match_the_heat_pump_sizes(kw: int) -> None:
    """house_Xkw: u = 1 holds 21 °C at −12 °C; the space-heating load at −7 °C plus the mean hot
    water fits in hp_Xkw at −7 °C, the load at −12 °C is not far below its size (not oversized)."""
    b = thermal.building_from(cfg_schemas.effective("building", {"preset": f"house_{kw}kw"}))
    hp = thermal.heat_pump_from(cfg_schemas.effective("heat_pump", {"preset": f"hp_{kw}kw"}))
    assert b is not None
    assert -12.0 + b.k_0 + b.k_h == pytest.approx(21.0)
    load_m7 = b.q_nom_w * (21.0 + 7.0 - b.k_0) / b.k_h
    dhw_w = hp.dhw_kwh_day * 1000.0 / 24.0
    assert load_m7 + dhw_w < thermal.q_max(hp, -7.0)
    assert b.q_nom_w >= 0.85 * kw * 1000.0
    r = rig(building={"preset": f"house_{kw}kw"}, hp={"preset": f"hp_{kw}kw"})
    r.set(tout=-7.0)
    r.clock.advance(48 * 3600)
    assert o(r, "T_ROOM") == pytest.approx(21.0, abs=0.5)


def test_missing_building_model_is_an_error() -> None:
    r = rig(building={})
    assert o(r, "VALID") is False
    assert "building model" in (r.rt.blocks["hp"].error() or "")


def test_holds_the_room_and_reports_power() -> None:
    r = rig()
    assert o(r, "VALID") is True
    assert o(r, "STATE") == 2
    r.clock.advance(6 * 3600)
    assert o(r, "T_ROOM") == pytest.approx(21.0, abs=0.3)
    assert 40 <= o(r, "T_DHW") <= 55
    p_el, q = o(r, "P_EL"), o(r, "Q")
    if o(r, "RUN"):
        assert q > p_el > 0
        assert o(r, "COP") > 1


def test_lock_contacts_and_swap() -> None:
    r = rig()
    r.set(sg1=True)  # 1:0 = lock
    assert o(r, "STATE") == 1
    assert o(r, "RUN") is False
    r2 = rig({"swap": True})
    r2.set(sg1=True)  # swapped: 0:1 = boost
    assert o(r2, "STATE") == 3


def test_lock_cools_the_house_and_time_scale_runs_faster() -> None:
    r1 = rig()
    r1.set(sg1=True, tout=-5.0)
    r1.clock.advance(6000)
    r10 = rig({"time_scale": 10})
    r10.set(sg1=True, tout=-5.0)
    r10.clock.advance(600)
    assert o(r1, "T_ROOM") < 20.9
    assert o(r10, "T_ROOM") == pytest.approx(o(r1, "T_ROOM"), abs=0.02)
    assert o(r10, "T_DHW") == pytest.approx(o(r1, "T_DHW"), abs=0.05)


def test_invalid_outdoor_temperature_holds_outputs() -> None:
    r = rig()
    r.clock.advance(600)
    before = o(r, "T_ROOM")
    r.set(tout=None)
    assert o(r, "VALID") is False
    assert o(r, "T_ROOM") == before
    r.clock.advance(600)
    r.set(tout=0.0)
    assert o(r, "VALID") is True


def test_no_tank_gives_invalid_dhw() -> None:
    r = rig(hp={"dhw_l": 0})
    assert o(r, "T_DHW") is None
    assert o(r, "VALID") is True


def test_retain_restores_temperatures_before_the_first_run() -> None:
    r = rig()
    r.set(sg1=True, tout=-10.0)
    r.clock.advance(4 * 3600)
    state = r.rt.blocks["hp"].get_state()
    assert state["t_room"] < 20.5
    assert state["run"] is False
    rt = Runtime(r.rt.plan, FakeClock(), lambda bid, v: None)
    rt.restore({"hp": state})
    rt.start()
    rt.set_input("sg1", True)
    rt.set_input("tout", -10.0)
    assert rt.get_output("hp", "T_ROOM") == pytest.approx(state["t_room"], abs=0.01)
    assert rt.get_output("hp", "T_DHW") == pytest.approx(state["t_dhw"], abs=0.01)
