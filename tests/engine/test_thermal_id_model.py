"""THERMAL_ID: MODEL output, setpoint actuator (SP_STEP) and the radiator preset (FakeClock)."""

from __future__ import annotations

import json
from typing import Any

import pytest

from custom_components.yaac.blocks.energy_thermal_id import ThermalId

from .test_thermal_id_block import (  # noqa: F401  (fixtures and helpers of the block tests)
    H,
    Q,
    Rig,
    at,
    fitted,
    new_room,
    site,
)


def test_model_output_after_the_fit_and_retained(fitted: dict[str, Any]) -> None:  # noqa: F811
    r: Rig = fitted["rig"]
    m = r.out("MODEL")
    assert isinstance(m, dict) and m["ok"] is True
    assert abs(m["tau"] - 60.0) <= 6.0 and abs(m["tau_floor"] - 2.3) <= 0.5
    assert abs(m["k_h"] - 6.0) <= 1.0 and m["k_s"] is not None and m["k_0"] is not None
    assert m["k_h"] == pytest.approx(r.block.k_h, abs=1e-3)
    assert r.out("K_H") == r.block.k_h
    state = json.loads(json.dumps(r.block.get_state()))
    assert {"k_h", "k_s", "k_0"} <= state.keys()
    r2 = Rig(state=state, start=r.clock.now())
    assert r2.out("MODEL") == m and r2.out("K_H") == r.out("K_H")


def test_model_before_a_fit_is_not_ok_and_old_state_loads() -> None:
    r = Rig()
    m = r.out("MODEL")
    assert isinstance(m, dict) and m["ok"] is False and m["k_h"] is None
    assert m["tau"] == 60.0 and r.out("K_H") is None
    # state of an older version: no gains, only k_h inside fit_info
    old = {
        "t0": None, "t": [], "out": [], "sun": [], "u": [], "tau": 50.0, "tau_floor": 2.0,
        "rmse": 0.2, "ok": True, "fit_info": {"accepted": True, "k_h": 7.5},
    }  # fmt: skip
    r2 = Rig(state=old)
    m2 = r2.out("MODEL")
    assert isinstance(m2, dict) and m2["tau"] == 50.0 and m2["k_h"] == 7.5
    assert m2["ok"] is False  # k_0 is missing until the next fit


def test_setpoint_actuator_forces_the_setpoint_and_only_measures_the_valve() -> None:
    r, room = new_room({"actuator": "setpoint", "step_h": 2.0})
    room.run(at(0, 22.5))
    assert r.out("SP_STEP") is None
    r.set(st=True)
    room.run(at(1, 1.25))
    assert r.status()["state"] == "heat" and r.out("STEP_ACTIVE") is True
    assert r.out("SP_STEP") == 30.0
    r.set(v=64.0)  # the measured duty of the TRV passes through unchanged
    assert r.out("VALVE_OUT") == 64.0
    room.run(at(1, 3.25), cmd=64.0)
    assert r.status()["state"] == "cool" and r.out("SP_STEP") == 5.0
    assert r.out("VALVE_OUT") == 64.0
    room.run(at(1, 7.5), cmd=64.0)
    assert r.status()["state"] == "idle" and r.out("SP_STEP") is None
    i = int((at(1, 1.5) - r.block.t0) / Q)
    assert r.block.c_u[i] == 64.0  # the measured duty is recorded


def test_valve_actuator_has_no_setpoint_output() -> None:
    r, room = new_room()
    room.run(at(0, 22.5))
    r.set(st=True)
    room.run(at(1, 1.25))
    assert r.out("STEP_ACTIVE") is True and r.out("SP_STEP") is None


def test_radiator_preset_changes_the_defaults_not_explicit_values() -> None:
    r = Rig({"preset": "radiator"})
    assert r.out("TAU_FLOOR") == 0.3  # tau_floor_default of a radiator
    b = r.block
    assert b._f("step_h") == 0.5 and b._f("step_max_rise_k") == 1.5
    assert b._f("step_wait_h") == 2.0 and b._f("step_min_wait_h") == 0.5
    assert b._auto_on() is False
    r2 = Rig({"preset": "radiator", "step_h": 1.0, "tau_floor_default": 0.5})
    assert r2.block._f("step_h") == 1.0 and r2.out("TAU_FLOOR") == 0.5
    assert Rig().block._f("step_h") == 2.0  # floor preset unchanged


def test_radiator_preset_makes_no_automatic_step_request() -> None:
    r = Rig({"preset": "radiator", "step_auto": True}, start=at(0, 22.0), sun=False)
    r.to(at(0, 23.0) + 0 * H)
    assert r.status()["state"] == "idle"


def test_check_params_actuator_and_preset() -> None:
    assert ThermalId.check_params({}) == []
    assert ThermalId.check_params({"actuator": "x"}) != []
    assert ThermalId.check_params({"preset": "x"}) != []
    assert ThermalId.check_params({"step_sp_hi": 20.0, "step_sp_lo": 20.0}) != []


def test_radiator_step_auto_true_is_ignored_with_a_note() -> None:
    r = Rig({"preset": "radiator", "step_auto": True})
    note = r.status()["note"]
    assert isinstance(note, str) and "step_auto ignored" in note
    assert Rig({"preset": "radiator"}).status()["note"] is None
    assert Rig({"step_auto": True}).status()["note"] is None
