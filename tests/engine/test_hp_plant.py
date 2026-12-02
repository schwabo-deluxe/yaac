"""Heat pump plant (engine/hp_plant.py) and its consistency with the planning slot model."""

from __future__ import annotations

import math

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine.hp_plant import DHW, HEATING, OFF, Plant, PlantDrive
from custom_components.yaac.engine.thermal import (
    BOOST,
    FORCE,
    LOCK,
    NORMAL,
    Building,
    Drive,
    HeatPump,
    Model,
)

B = Building(tau_h=100.0, k_h=40.0, k_s=0.02, k_0=2.0, q_nom_w=8000.0)
HP = HeatPump()


def hour_of(ts: float) -> int:
    return int(ts // 3600) % 24


def weather(t_h: float) -> tuple[float, float]:
    """Outdoor temperature (2 +- 4 °C, warmest at 15:00) and irradiance (0-300 W/m²)."""
    t_out = 2.0 + 4.0 * math.cos((t_h % 24 - 15.0) / 24.0 * 2 * math.pi)
    day = t_h % 24
    sun = 300.0 * math.sin((day - 8.0) / 8.0 * math.pi) if 8.0 <= day <= 16.0 else 0.0
    return t_out, sun


def sg(t_h: float) -> int:
    """Lock 17-19 h on day 1, boost 12-14 h on day 1, force 03-04 h on day 2."""
    if 17 <= t_h < 19:
        return LOCK
    if 12 <= t_h < 14:
        return BOOST
    if 27 <= t_h < 28:
        return FORCE
    return NORMAL


def test_consistency_with_slot_model_48h() -> None:
    """Plant at 60 s vs slot_step at 15 min: room within 0.2 K, DHW within 3 K (mean; the plant
    swings through its hysteresis band, the slot model keeps the lower edge), energy within 5 %."""
    plant = Plant(B, HP, t_room=21.0, t_dhw=48.0)
    m = Model(th.with_buffer(B, HP.buffer_l), HP)
    t_b, u_f, t_w, e_slot = 21.0, 0.0, 48.0, 0.0
    room_diff = []
    dhw_diff = []
    for k in range(48 * 4):
        t0 = k * 900.0
        t_h = t0 / 3600.0
        t_out, sun = weather(t_h + 0.125)
        state = sg(t_h)
        res = th.slot_step(
            m,
            t_b,
            u_f,
            t_w,
            state,
            Drive(0.25, t_out, sun, 21.0, th.draw_wh(HP, hour_of(t0), 0.25)),
        )
        t_b, u_f, t_w, e_slot = res.t_b, res.u_f, res.t_w, e_slot + res.e_wh
        for j in range(15):
            ts = t0 + j * 60.0
            t_out_p, sun_p = weather(ts / 3600.0 + 1 / 120)
            plant.run_for(PlantDrive(state, t_out_p, sun_p, 21.0), 60.0, 60.0, hour_of, ts)
        room_diff.append(plant.t_room - t_b)
        dhw_diff.append(plant.t_dhw - t_w)
    assert max(abs(d) for d in room_diff) < 0.2
    assert abs(sum(dhw_diff) / len(dhw_diff)) < 3.0
    assert max(abs(d) for d in dhw_diff) < 6.0
    assert plant.e_el_wh == pytest.approx(e_slot, rel=0.05)


def test_steady_state_holds_the_setpoint() -> None:
    hp = HeatPump(dhw_l=0.0)
    plant = Plant(B, hp, t_room=21.0)
    plant.run_for(PlantDrive(NORMAL, 0.0), 48 * 3600, 60, hour_of)
    assert plant.t_room == pytest.approx(21.0, abs=0.15)
    dec = plant.decide(PlantDrive(NORMAL, 0.0))
    # u_hold = (21 - 0 - 2) / 40 -> 3800 W
    assert dec.mode == HEATING and dec.q_room_w == pytest.approx(3800.0, rel=0.05)


def test_cooling_down_follows_tau() -> None:
    hp = HeatPump(dhw_l=0.0)
    plant = Plant(B, hp, t_room=21.0)
    plant.run_for(PlantDrive(LOCK, 0.0), 100 * 3600, 600, hour_of)
    # t_eq = 0 + 2 = 2 K: after tau the gap is 1/e
    assert plant.t_room - 2.0 == pytest.approx(19.0 / math.e, rel=1e-6)
    assert plant.e_el_wh == pytest.approx(hp.p_standby_w * 100)


def test_dhw_two_point_with_priority_and_boost() -> None:
    plant = Plant(B, HP, t_room=21.0, t_dhw=42.0)
    dec = plant.decide(PlantDrive(NORMAL, 5.0))
    assert dec.mode == DHW and dec.q_room_w == 0 and dec.q_dhw_w == th.q_max(HP, 5.0)
    assert dec.t_flow == pytest.approx(47.0)
    plant.run_for(PlantDrive(NORMAL, 5.0, draw_w=0.0), 3600, 60, hour_of)
    assert 48.0 <= plant.t_dhw < 49.5 and not plant.dhw_on
    # boost charges at once towards dhw_set + boost_dhw_k
    plant.run_for(PlantDrive(BOOST, 5.0, draw_w=0.0), 3600, 60, hour_of)
    assert plant.t_dhw >= 48.0 + HP.boost_dhw_k


def test_lock_stops_at_once_and_minimum_off_time() -> None:
    hp = HeatPump(dhw_l=0.0)
    plant = Plant(B, hp, t_room=20.0)
    assert plant.decide(PlantDrive(NORMAL, 0.0)).run
    plant.advance(plant.decide(PlantDrive(NORMAL, 0.0)), PlantDrive(NORMAL, 0.0), 60, 0)
    assert not plant.decide(PlantDrive(LOCK, 0.0)).run
    # back to normal: minimum off time first
    plant.advance(plant.decide(PlantDrive(LOCK, 0.0)), PlantDrive(LOCK, 0.0), 300, 0)
    assert not plant.decide(PlantDrive(NORMAL, 0.0)).run
    plant.advance(plant.decide(PlantDrive(NORMAL, 0.0)), PlantDrive(NORMAL, 0.0), 300, 0)
    assert plant.decide(PlantDrive(NORMAL, 0.0)).run


def test_cycling_below_minimum_modulation() -> None:
    """Small demand: the compressor runs at its minimum power and cycles with minimum times."""
    hp = HeatPump(dhw_l=0.0)
    plant = Plant(B, hp, t_room=21.0)
    starts = 0
    was = False
    for _ in range(24 * 60):
        dec = plant.decide(PlantDrive(NORMAL, 16.0))
        if dec.run:
            assert dec.q_room_w >= hp.mod_min_pct / 100 * th.q_max(hp, 16.0) - 1e-6
        starts += dec.run and not was
        was = dec.run
        plant.advance(dec, PlantDrive(NORMAL, 16.0), 60, 0)
    assert 1 <= starts <= 24 * 60 / 20  # minimum run + off time
    assert plant.t_room == pytest.approx(21.0, abs=0.3)


def test_force_uses_the_heater() -> None:
    hp = HeatPump(dhw_l=0.0, force_heater_w=3000.0)
    plant = Plant(B, hp, t_room=17.0)
    dec = plant.decide(PlantDrive(FORCE, -10.0))
    cap = th.q_max(hp, -10.0)
    assert dec.q_heater_w == 3000.0 and dec.q_room_w == pytest.approx(cap + 3000.0)
    assert dec.p_el_w == pytest.approx(cap / dec.cop + hp.p_aux_w + 3000.0)


def test_energy_balance_heat_in_equals_stored_plus_losses() -> None:
    hp = HeatPump(dhw_loss_wk=0.0)
    plant = Plant(B, hp, t_room=21.0, t_dhw=40.0)
    plant.run_for(PlantDrive(NORMAL, 0.0), 12 * 3600, 60, hour_of)
    stored = (plant.t_dhw - 40.0) * hp.c_dhw_wh_k
    assert plant.q_dhw_wh - plant.draw_wh == pytest.approx(stored, rel=0.01)


def test_off_state_has_standby_only() -> None:
    hp = HeatPump(dhw_l=0.0)
    plant = Plant(B, hp, t_room=25.0)
    dec = plant.decide(PlantDrive(NORMAL, 15.0))
    assert dec.mode == OFF and dec.p_el_w == hp.p_standby_w and dec.cop is None
