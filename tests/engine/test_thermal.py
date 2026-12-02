"""Thermal model library: building RC, heat pump, DHW tank, planning slot."""

from __future__ import annotations

import math

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine.thermal import (
    BOOST,
    FORCE,
    LOCK,
    NORMAL,
    Building,
    Drive,
    Model,
)

B = Building(tau_h=100.0, k_h=40.0, k_s=0.02, k_0=2.0, q_nom_w=8000.0)


def test_building_from_requires_tau_and_k_h() -> None:
    assert th.building_from({}) is None
    assert th.building_from({"tau_h": 100}) is None
    assert th.building_from({"tau_h": 100, "k_h": 0}) is None
    b = th.building_from({"tau_h": "100", "k_h": 40, "k_s": None, "q_nom_w": -1})
    assert b is not None
    assert b.k_s == 0.02 and b.k_0 == 2.0 and b.q_nom_w == 8000.0
    assert th.building_from(b.to_dict()) == b


def test_derived_ua_and_capacity() -> None:
    assert B.ua_w_k == pytest.approx(200.0)
    assert B.c_wh_k == pytest.approx(20000.0)
    bb = th.with_buffer(B, 1000)
    assert bb.c_wh_k == pytest.approx(20000.0 + 1163.0)
    assert bb.ua_w_k == pytest.approx(B.ua_w_k)
    assert th.with_buffer(B, 0) is B


def test_steady_state_and_time_constant() -> None:
    # steady state: T = T_out + k_s G + k_0 + k_h u
    t, uf = 20.0, 0.5
    for _ in range(5000):
        t, uf = th.building_step(B, t, uf, 0.0, 100.0, 0.5, 1.0)
    assert t == pytest.approx(0.0 + 2.0 + 2.0 + 20.0, abs=1e-6)
    # cool-down: after tau the difference to equilibrium is 1/e
    t1, _ = th.building_step(B, 20.0, 0.0, 0.0, 0.0, 0.0, 100.0)
    assert t1 - 2.0 == pytest.approx(18.0 / math.e)
    # substeps equal one big step (exact discretisation)
    t2, uf2 = 20.0, 0.0
    for _ in range(10):
        t2, uf2 = th.building_step(B, t2, uf2, 0.0, 0.0, 0.0, 10.0)
    assert t2 == pytest.approx(t1)


def test_floor_lag_delays_heat() -> None:
    bf = Building(100.0, 40.0, 0.0, 0.0, 8000.0, tau_floor_h=4.0)
    t_m1, _ = th.building_step(B, 20.0, 0.0, 20.0, 0.0, 1.0, 1.0)
    t_m2, uf = th.building_step(bf, 20.0, 0.0, 20.0, 0.0, 1.0, 1.0)
    assert uf == pytest.approx(1 - math.exp(-0.25))
    assert 20.0 < t_m2 < t_m1


def test_heat_to_hold_inverts_step() -> None:
    u = th.heat_to_hold(B, 20.0, -5.0, 50.0, 20.5, 1.0)
    t1, _ = th.building_step(B, 20.0, u, -5.0, 50.0, u, 1.0)
    assert t1 == pytest.approx(20.5)
    # warm enough without heat -> 0
    assert th.heat_to_hold(B, 25.0, 20.0, 500.0, 20.0, 1.0) == 0.0


def test_simulate_shape() -> None:
    out = th.simulate(B, 20.0, [0.0] * 5, [0.0] * 5, [0.5] * 5)
    assert len(out) == 6 and out[0] == 20.0


def test_heat_pump_defaults_and_parse() -> None:
    hp = th.heat_pump_from({})
    assert hp.cop_mode == "carnot" and hp.dhw_l == 300.0
    assert sum(hp.draw_profile) == pytest.approx(1.0)
    assert th.heat_pump_from({"eta": "x", "dhw_l": None}).eta == 0.45
    hp2 = th.heat_pump_from({"cop_mode": "curve", "cop_w35": "-7:2.9; 7:4.8"})
    assert hp2.cop_w55 == hp2.cop_w35
    with pytest.raises(ValueError):
        th.heat_pump_from({"cop_mode": "curve", "cop_w35": "7:4.8"})
    with pytest.raises(ValueError):
        th.parse_points("1:2; 1:3")
    hp3 = th.heat_pump_from({"draw_profile": [1] * 24})
    assert hp3.draw_profile[0] == pytest.approx(1 / 24)
    assert th.draw_wh(hp, 7) == pytest.approx(6000 * 0.2)


def test_cop_carnot_and_curve() -> None:
    hp = th.heat_pump_from({"defrost_pct": 0})
    c_a7w35 = th.cop(hp, 7.0, 35.0)
    assert c_a7w35 == pytest.approx(0.45 * (39 + 273.15) / (39 - 3))
    assert th.cop(hp, -7.0, 35.0) < c_a7w35 < th.cop(hp, 12.0, 35.0)
    assert th.cop(hp, 7.0, 55.0) < c_a7w35
    assert th.cop(hp, 30.0, 25.0) == hp.cop_max  # tiny lift -> cap
    hpd = th.heat_pump_from({})
    assert th.cop(hpd, 2.0, 35.0) == pytest.approx(th.cop(hp, 2.0, 35.0) * 0.9)
    assert th.defrost_factor(hpd, 6.0) == pytest.approx(0.95)
    assert th.defrost_factor(hpd, 10.0) == 1.0
    cur = th.heat_pump_from(
        {"cop_mode": "curve", "cop_w35": "-7:2.9; 7:4.8", "cop_w55": "-7:2.0; 7:3.2",
         "defrost_pct": 0}
    )  # fmt: skip
    assert th.cop(cur, 7.0, 35.0) == pytest.approx(4.8)
    assert th.cop(cur, 7.0, 45.0) == pytest.approx(4.0)
    assert th.cop(cur, 20.0, 35.0) == pytest.approx(4.8)  # no extrapolation


def test_flow_and_capacity() -> None:
    hp = th.heat_pump_from({})
    assert th.flow_temp(hp, -12.0) == pytest.approx(35.0)
    assert th.flow_temp(hp, 15.0) == pytest.approx(24.0)
    assert th.flow_temp(hp, -20.0) == pytest.approx(35.0)
    assert th.flow_temp(hp, -12.0, boost=True) == pytest.approx(40.0)
    assert th.q_max(hp, 0.0) == pytest.approx(7000.0)
    assert th.q_max(hp, -40.0) == pytest.approx(4000.0)


def test_dhw_tank() -> None:
    hp = th.heat_pump_from({})
    c = hp.c_dhw_wh_k
    t1 = th.dhw_step(hp, 50.0, 0.0, 0.0, 24.0)
    assert t1 == pytest.approx(20 + 30 * math.exp(-24 * 2.0 / c))
    t2 = th.dhw_step(hp, 40.0, 3000.0, 0.0, 1.0)
    assert 40.0 + 3000 / c * 0.97 < t2 < 40.0 + 3000 / c
    no_tank = th.heat_pump_from({"dhw_l": 0})
    assert th.dhw_step(no_tank, 40.0, 1000.0, 0.0, 1.0) == 40.0


def _model(**hp: float) -> Model:
    return Model(B, th.heat_pump_from({"defrost_pct": 0, **hp}))


def test_slot_lock_only_standby() -> None:
    m = _model()
    r = th.slot_step(m, 21.0, 0.0, 47.0, LOCK, Drive(1.0, 0.0, draw_wh=500))
    assert r.e_wh == pytest.approx(15.0)
    assert r.t_b < 21.0 and r.t_w < 47.0 and r.q_room_wh == 0


def test_slot_normal_holds_lower_edges() -> None:
    m = _model()
    r = th.slot_step(m, 21.0, 0.0, 47.0, NORMAL, Drive(1.0, 0.0, t_set=21.0))
    assert r.t_b == pytest.approx(21.0)
    assert r.q_dhw_wh == 0  # 47 > 48 - 5
    # heat need = UA * (21 - 0 - k_0) - roughly, COP > 1
    assert 0 < r.e_wh < r.q_room_wh
    r2 = th.slot_step(m, 21.0, 0.0, 40.0, NORMAL, Drive(1.0, 0.0, t_set=21.0))
    assert r2.t_w == pytest.approx(43.0, abs=0.01) and r2.q_dhw_wh > 0


def test_slot_boost_and_force() -> None:
    m = _model(force_heater_w=3000)
    d = Drive(1.0, 0.0, t_set=21.0)
    n = th.slot_step(m, 21.0, 0.0, 47.0, NORMAL, d)
    b = th.slot_step(m, 21.0, 0.0, 47.0, BOOST, d)
    f = th.slot_step(m, 21.0, 0.0, 47.0, FORCE, d)
    assert b.t_w > n.t_w and b.t_b > n.t_b and b.e_wh > n.e_wh
    # capacity limit: room + tank heat <= q_max * dt
    assert b.q_room_wh + b.q_dhw_wh <= th.q_max(m.hp, 0.0) + 1e-6
    # force charges the tank higher and uses the heater
    assert f.t_w > b.t_w
    assert f.q_room_wh + f.q_dhw_wh > th.q_max(m.hp, 0.0)
    # boost heat is made at a worse COP than normal heat (higher flow temperature)
    cop_n = n.q_room_wh / (n.e_wh - 60)
    assert b.e_wh - 60 > (b.q_room_wh + b.q_dhw_wh) / cop_n


def test_slot_energy_balance_heating_only() -> None:
    m = _model(dhw_l=0, p_aux_w=0, p_standby_w=0)
    r = th.slot_step(m, 21.0, 0.0, 0.0, NORMAL, Drive(1.0, 5.0, t_set=21.0))
    c = th.cop(m.hp, 5.0, th.flow_temp(m.hp, 5.0))
    assert r.e_wh == pytest.approx(r.q_room_wh / c)
    assert r.t_b == pytest.approx(21.0)
