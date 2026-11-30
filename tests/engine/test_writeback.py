"""Simulation write-back (engine/writeback.py, SimSession(write_back=True)) on a FakeClock."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine import sim as sim_module
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.sim import SimSession, replay
from custom_components.yaac.engine.sim_live import LiveSim
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.engine.writeback import Effect, EntityModel, write_effect

from .helpers import plan

R, B, D = PortType.REAL, PortType.BOOL, PortType.DATA
LAMP = "light.yaac_test_lamp"


def read_after(entity: str, effect: Effect | None, attribute: str = "", port: PortType = R) -> Any:
    assert effect is not None
    model = EntityModel()
    model.apply(entity, effect)
    known, value = model.read(entity, attribute, port)
    return value if known else "unknown"


def test_light_data_calls() -> None:
    on40 = write_effect(
        LAMP, "light.turn_on", D, {"brightness_pct": 40, "rgbww_color": [1, 2, 3, 4, 5]}
    )
    assert on40 == Effect("on", {"brightness": 102})
    assert read_after(LAMP, on40) == 40.0  # state of a light as REAL: brightness in %
    assert read_after(LAMP, on40, "brightness") == 102
    assert read_after(LAMP, on40, port=B) is True
    assert read_after(LAMP, write_effect(LAMP, "light.turn_on", D, {"brightness": 255})) == 100.0
    off = write_effect(LAMP, "light.turn_off", D, {})
    assert read_after(LAMP, off) == 0.0
    assert read_after(LAMP, off, "brightness") is None  # like HA: no brightness while off
    assert read_after(LAMP, write_effect(LAMP, "light.turn_on", D, {"brightness_pct": 0})) == 0.0
    # on without a brightness: the state is known, the brightness is not
    plain_on = write_effect(LAMP, "light.turn_on", D, {"rgb_color": [255, 0, 0]})
    assert read_after(LAMP, plain_on, port=B) is True
    assert read_after(LAMP, plain_on) == "unknown"
    assert read_after(LAMP, plain_on, "rgb_color") == "unknown"
    # not derivable: relative steps, toggles, other domains, several entities, no dict
    assert write_effect(LAMP, "light.turn_on", D, {"brightness_step_pct": 10}) is None
    assert write_effect(LAMP, "light.toggle", D, {}) is None
    assert write_effect(LAMP, "script.turn_on", D, {}) is None
    assert write_effect(f"{LAMP},light.other", "light.turn_on", D, {"brightness": 9}) is None
    assert write_effect(LAMP, "light.turn_on", D, None) is None


def test_number_bool_and_climate_writes() -> None:
    n = "input_number.yaac_test_x"
    assert read_after(n, write_effect(n, "", R, 21.5)) == 21.5
    assert read_after(n, write_effect(n, "input_number.set_value", R, 3)) == 3.0
    assert write_effect(n, "script.set_value", R, 3) is None
    sw = "input_boolean.yaac_test_b"
    assert read_after(sw, write_effect(sw, "", B, True), port=B) is True
    assert read_after(sw, write_effect(sw, "", B, False), port=B) is False
    assert write_effect("sensor.yaac_test_s", "", R, 1) is None  # a sensor cannot be written
    assert read_after(LAMP, write_effect(LAMP, "", R, 40)) == 40.0  # OUT_REAL to a light
    assert read_after(LAMP, write_effect(LAMP, "", R, 0)) == 0.0
    c = "climate.yaac_test_c"
    temp = write_effect(c, "", R, 19)
    assert read_after(c, temp, "temperature") == 19.0
    assert read_after(c, temp) == "unknown"  # the hvac mode was not written
    mode = write_effect(c, "climate.set_temperature", D, {"temperature": 20, "hvac_mode": "heat"})
    assert read_after(c, mode, "temperature") == 20.0
    model = EntityModel()
    model.apply(c, mode)  # type: ignore[arg-type]
    assert model.read(c, "", B, "heat") == (True, True)
    assert model.read(c, "current_temperature", R) == (False, None)


def lamp_plan() -> Plan:
    """``in`` sets the brightness of the lamp through RGBWW + OUT_DATA; ``bri`` reads the
    brightness attribute, ``pct`` the state (in %), ``is_on`` whether it is on."""
    return plan(
        [
            ("in", "IN_REAL", {"entity_id": "input_number.yaac_test_bri"}),
            ("c", "RGBWW"),
            ("o", "OUT_DATA", {"entity_id": LAMP, "service": "light.turn_on"}),
            ("bri", "IN_REAL", {"entity_id": LAMP, "attribute": "brightness"}),
            ("pct", "IN_REAL", {"entity_id": LAMP}),
            ("is_on", "IN_BOOL", {"entity_id": LAMP}),
        ],
        ["in.OUT>c.BRI", "c.LIGHT>o.IN"],
    )


def lamp_session(write_back: bool = True) -> SimSession:
    p = lamp_plan()
    start = {"in": [(0, 30.0)], "bri": [(0, 10.0)], "pct": [(0, 4.0)], "is_on": [(0, False)]}
    return SimSession(p, start, 0, 86400, keys=[], write_back=write_back)


def test_inputs_follow_the_plans_own_writes() -> None:
    sim = lamp_session()
    sim.run_until(1)
    v = sim.values()
    # 30 % = brightness 76 (of 255), read back as 29.8 %
    assert v["bri.OUT"] == 76 and v["pct.OUT"] == 29.8 and v["is_on.OUT"] is True
    sim.set_input("in", 60)
    sim.run_until(2)
    assert sim.values()["bri.OUT"] == 153 and sim.values()["pct.OUT"] == 60.0
    assert sim.fed_back == 5  # is_on did not change the second time


def test_hand_set_inputs_hold_until_the_next_write() -> None:
    sim = lamp_session()
    sim.run_until(1)
    sim.set_input("bri", 200)  # "changed by hand": holds while the plan does not write
    sim.run_until(2)
    assert sim.values()["bri.OUT"] == 200
    sim.set_input("in", 80)  # the plan writes the lamp again: the input follows
    sim.run_until(3)
    v = sim.values()
    assert v["bri.OUT"] == 204 and v["pct.OUT"] == 80.0
    # a hand change after a write, before its value arrives, wins over that write
    sim.set_input("in", 40)
    sim.set_input("bri", 7)
    sim.run_until(4)
    assert sim.values()["bri.OUT"] == 7 and sim.values()["pct.OUT"] == 40.0
    sim.set_input("in", 50)
    sim.run_until(5)
    assert sim.values()["bri.OUT"] == 128
    # a test signal is left alone while it runs
    sim.set_signal("pct", {"kind": "constant", "value": 5})
    sim.set_input("in", 10)
    sim.run_until(6)
    assert sim.values()["pct.OUT"] == 5.0
    sim.set_signal("pct", None)  # back: follows the writes again
    sim.set_input("in", 20)
    sim.run_until(7)
    assert sim.values()["pct.OUT"] == 20.0


def test_write_back_is_off_by_default_and_in_backtests() -> None:
    sim = lamp_session(write_back=False)
    sim.run_until(10)
    assert sim.values()["bri.OUT"] == 10.0 and sim.fed_back == 0
    res = replay(lamp_plan(), {"in": [(0, 30.0), (5, 60.0)], "bri": [(0, 10.0)]}, 0, 10)
    assert res.series["bri.OUT"] == [(0, 10.0)]
    assert len(res.writes["o"]) == 2


def test_live_sim_reports_write_back() -> None:
    live = LiveSim(lamp_session(), budget=10.0, playing=False)
    live.control("jump", seconds=60)
    live.tick(0.1)
    info = live.info()
    assert info["write_back"] is True and info["fed_back"] == 3


def test_scenario_changes_win_over_write_back() -> None:
    """A scenario's set inputs count as set by hand (until the next write), its signals and
    forces hold while they run."""
    scenario = [
        {"dt": 0, "kind": "input", "key": "bri", "value": 200},
        {"dt": 0, "kind": "signal", "key": "pct", "value": {"kind": "constant", "value": 5}},
        {"dt": 2, "kind": "force", "key": "is_on.OUT", "value": False},
    ]
    start = {"in": [(0, 30.0)], "bri": [(0, 10.0)], "pct": [(0, 4.0)], "is_on": [(0, False)]}
    sim = SimSession(lamp_plan(), start, 0, 86400, keys=[], scenario=scenario, write_back=True)
    sim.run_until(1)
    v = sim.values()
    assert v["bri.OUT"] == 200 and v["pct.OUT"] == 5.0 and v["is_on.OUT"] is True
    sim.set_input("in", 0)
    sim.run_until(2.5)
    sim.set_input("in", 60)
    sim.run_until(3)
    v = sim.values()
    assert v["bri.OUT"] == 153 and v["pct.OUT"] == 5.0 and v["is_on.OUT"] is False
    sim.release("is_on", "OUT")  # the force ends: the input shows what the lamp is now
    sim.run_until(4)
    assert sim.values()["is_on.OUT"] is True


def loop_plan() -> Plan:
    """``x`` reads the entity ``o`` writes ``x + 1`` to: the plan feeds its own output back."""
    n = "input_number.yaac_test_x"
    return plan(
        [
            ("i", "IN_REAL", {"entity_id": n}),
            ("a", "ADD", {"IN2": 1}),
            ("o", "OUT_REAL", {"entity_id": n}),
        ],
        ["i.OUT>a.IN1", "a.OUT>o.IN"],
    )


def test_write_back_arrives_after_a_delay_so_a_loop_moves_the_clock() -> None:
    sim = SimSession(loop_plan(), {"i": [(0, 0.0)]}, 0, 86400, keys=[], write_back=True)
    assert sim.run_until(1.05) is True
    assert sim.result.error is None and sim.now == 1.05
    # one update per WRITE_BACK_DELAY (0.1 s): 0 -> 1 at 0.1 s, ..., 10 at 1.0 s
    assert sim.values()["i.OUT"] == 10.0 and sim.fed_back == 10


def test_write_back_loop_at_one_instant_ends_with_an_error(monkeypatch: Any) -> None:
    monkeypatch.setattr(sim_module, "WRITE_BACK_DELAY", 0.0)
    sim = SimSession(loop_plan(), {"i": [(0, 0.0)]}, 0, 86400, keys=[], write_back=True)
    assert sim.run_until(1) is False
    assert sim.result.error == "write-back loop on input_number.yaac_test_x"
    assert sim.result.error_t == 0 and sim.fed_back == sim_module.MAX_FEEDS_PER_INSTANT


def test_hand_change_while_paused_settles_the_write_back() -> None:
    n = "input_number.yaac_test_x"
    p = plan(
        [("h", "IN_REAL"), ("i", "IN_REAL", {"entity_id": n}), ("o", "OUT_REAL", {"entity_id": n})],
        ["h.OUT>o.IN"],
    )
    sim = SimSession(p, {"h": [(0, 1.0)], "i": [(0, 1.0)]}, 0, 86400, keys=[], write_back=True)
    live = LiveSim(sim, playing=False, budget=10.0)
    live.tick(0.1)
    live.apply("set_input", "h", value=7)
    assert sim.values()["i.OUT"] == 7.0
    assert sim.now == sim_module.WRITE_BACK_DELAY and live.target is None and not live.playing
    live.apply("set_input", "i", value=3)  # nothing pending: the clock stays
    assert sim.now == sim_module.WRITE_BACK_DELAY


def history_plan() -> Plan:
    """``h`` (hand) drives ``o``, which writes the entity ``i`` reads from the history."""
    n = "input_number.yaac_test_x"
    return plan(
        [("h", "IN_REAL"), ("i", "IN_REAL", {"entity_id": n}), ("o", "OUT_REAL", {"entity_id": n})],
        ["h.OUT>o.IN"],
    )


def test_write_back_waits_for_the_end_of_the_history() -> None:
    history = {"h": [(0, 7.0)], "i": [(0, 5.0), (60, 2.0)]}
    sim = SimSession(
        history_plan(), history, 0, 86400, keys=["i.OUT"], write_back=True, write_back_from=100
    )
    sim.run_until(99)
    # the recorded history plays as it was, the plan's write of 7 does not overwrite it
    assert sim.result.series["i.OUT"] == [(0, 5.0), (60, 2.0)] and sim.fed_back == 0
    sim.run_until(101)  # from the end of the history on: the entity state the writes left
    assert sim.values()["i.OUT"] == 7.0 and sim.fed_back == 1
    sim.set_input("h", 9)
    sim.run_until(102)
    assert sim.values()["i.OUT"] == 9.0
    assert LiveSim(sim).info()["write_back_from"] == 100


def test_output_gates_start_at_the_entity_state() -> None:
    p = history_plan()
    # the input reads the entity at 7: writing 7 again is no write (like live)
    sim = SimSession(p, {"h": [(0, 7.0)], "i": [(0, 7.0)]}, 0, 3600, keys=[])
    assert sim.result.writes["o"] == []
    sim.set_input("h", 8)
    assert sim.result.writes["o"] == [(0, 8.0)]
    # given by the caller (the current HA state)
    sim = SimSession(p, {"h": [(0, 3.0)]}, 0, 3600, keys=[], outputs={"o": 3})
    assert sim.result.writes["o"] == []
    # unknown: the first value is written
    sim = SimSession(p, {"h": [(0, 3.0)]}, 0, 3600, keys=[])
    assert sim.result.writes["o"] == [(0, 3.0)]


def test_param_changes_reach_the_gates_and_the_readers() -> None:
    p = history_plan()
    sim = SimSession(p, {"h": [(0, 1.0)], "i": [(0, 1.0)]}, 0, 3600, keys=[], write_back=True)
    sim.set_params("o", {"entity_id": "input_number.yaac_test_x", "deadband": 5})
    sim.set_input("h", 3)  # within the new deadband: not written
    assert sim.result.writes["o"] == []
    sim.set_input("h", 7)
    assert sim.result.writes["o"] == [(0, 7.0)]
    # the input reads another entity now: the writes no longer reach it
    sim.set_params("i", {"entity_id": "input_number.yaac_test_y"})
    sim.set_input("h", 20)
    sim.run_until(1)
    assert sim.values()["i.OUT"] == 7.0
    sim.set_params("i", {"entity_id": "input_number.yaac_test_x"})
    sim.set_input("h", 30)
    sim.run_until(2)
    assert sim.values()["i.OUT"] == 30.0
