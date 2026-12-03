"""Simulation scenarios (engine/scenarios.py, SimSession scenario): check, record, replay."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.graph import Plan, ValidationError, validate
from custom_components.yaac.engine.scenarios import (
    check_scenarios,
    plan_scenarios,
    scenario_overrides,
)
from custom_components.yaac.engine.sim import MAX_OVERRIDES, SimSession, replay
from custom_components.yaac.engine.sim_live import LiveSim

from .helpers import plan

T0 = 1_000_000.0


def scenario_plan(**extra: Any) -> Plan:
    return plan(
        [
            ("x", "IN_REAL"),
            ("r", "RAMP", {"UP": 1}),
            ("o", "OUT_REAL"),
            ("b", "IN_BOOL"),
            ("t", "TON", {"PT": 10}),
            ("q", "OUT_BOOL"),
        ],
        ["x.OUT>r.IN", "r.OUT>o.IN", "b.OUT>t.IN", "t.Q>q.IN"],
        **extra,
    )


INPUTS = {"x": [(T0, 0.0), (T0 + 300, 5.0)], "b": [(T0, False)]}


def test_plan_keeps_and_checks_scenarios() -> None:
    entry = {"dt": 5, "kind": "input", "key": "b", "value": True}
    p = scenario_plan(sim={"scenarios": [{"name": "door", "overrides": [entry]}]})
    data = p.to_dict()
    assert data["sim"] == {"scenarios": [{"name": "door", "overrides": [entry]}]}
    assert validate(p) == []
    assert "sim" not in scenario_plan(sim={"scenarios": []}).to_dict()  # empty: dropped
    assert plan_scenarios(p.sim) == [{"name": "door", "overrides": [entry]}]
    assert scenario_overrides(p.sim, "door") == [entry]
    assert scenario_overrides(p.sim, "nope") is None
    assert scenario_overrides(None, "door") is None
    # a block that is gone is no error (left over from an edit)
    gone = {"dt": 0, "kind": "force", "key": "zz.OUT", "value": 1}
    assert check_scenarios({"scenarios": [{"name": "a", "overrides": [gone]}]}) == []

    assert check_scenarios({"scenarios": {}}) == ["sim.scenarios must be a list"]
    bad = {
        "scenarios": [
            {"name": "a", "overrides": [{"dt": -1, "kind": "input", "key": "b"}]},
            {"name": "a", "overrides": [{"dt": 1, "kind": "boom", "key": "b"}]},
            {"name": " "},
            {"name": "c", "overrides": [{"dt": 1, "kind": "params", "key": "r", "value": 3}]},
            "x",
        ]
    }
    assert check_scenarios(bad) == [
        "scenario 'a': override 1: dt must be a number >= 0",
        "scenario 'a': name used twice",
        "scenario 'a': override 1: kind must be one of input, force, release, params, signal, answer",
        "scenario 3: name missing",
        "scenario 'c': override 1: params need an object as value",
        "scenario 5 must be an object",
    ]
    with pytest.raises(ValidationError, match="name used twice"):
        SimSession(scenario_plan(sim=bad), INPUTS, T0, T0 + 60)


def test_recorded_hand_changes_replay_to_the_same_values() -> None:
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[])
    live = LiveSim(sim, playing=False)
    live.apply("set_input", "b", value=True)
    live.control("jump", seconds=4.5)
    live.tick(0.1)
    live.apply("set_params", "t", params={"PT": 20})
    live.apply("force", "r", "OUT", value=42)
    live.control("jump", seconds=100)
    live.tick(0.1)
    live.apply("release", "r", "OUT")
    live.apply("set_signal", "x", value={"kind": "step", "from": 1, "to": 9, "at": 200})
    live.control("jump", seconds=400)
    live.tick(0.1)
    live.apply("release", "r")
    recorded = sim.scenario()
    assert [o["kind"] for o in recorded] == [
        "input",
        "params",
        "force",
        "release",
        "signal",
        "release",
    ]
    assert recorded[0]["dt"] == 0 and recorded[1]["dt"] == pytest.approx(4.5)
    end = sim.now

    again = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[], scenario=recorded)
    again.run_until(end)
    assert again.values() == sim.values()
    assert again.scenario() == recorded

    res = replay(scenario_plan(), INPUTS, T0, end, scenario=recorded)
    assert res.series["t.Q"][-1][1] is True and res.series["r.OUT"][-1][1] == sim.values()["r.OUT"]


def test_scripted_changes_come_after_inputs_of_the_same_time_and_skip_gone_blocks() -> None:
    script = [
        {"dt": 300, "kind": "input", "key": "x", "value": 1.0},  # after the series step to 5
        {"dt": 0, "kind": "force", "key": "gone.OUT", "value": 1},
        {"dt": 0, "kind": "params", "key": "t", "value": {"PT": "boom"}},
        {"dt": 0, "kind": "input", "key": "t", "value": True},  # no input block
        {"dt": 0, "kind": "input", "key": "b", "value": True},
        {"dt": 5000, "kind": "input", "key": "b", "value": False},  # not reached yet
    ]
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[], scenario=script)
    assert sim.values()["b.OUT"] is True  # dt 0: applied at the start
    assert sim.next_due() == T0 + 10  # the timer
    sim.run_until(T0 + 300)
    assert sim.values()["x.OUT"] == 1.0
    assert sim.result.error is None
    kept = sim.scenario()
    assert [(o["dt"], o["key"]) for o in kept] == [(0, "b"), (300, "x"), (5000, "b")]


def test_a_scripted_value_that_does_not_fit_is_skipped() -> None:
    script = [
        {"dt": 10, "kind": "force", "key": "r.OUT", "value": "abc"},
        {"dt": 10, "kind": "input", "key": "x", "value": {"no": "number"}},
        {"dt": 20, "kind": "force", "key": "r.OUT", "value": 7},
    ]
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[], scenario=script)
    assert sim.run_until(T0 + 50) is True
    assert sim.result.error is None and not sim.done
    assert [o["value"] for o in sim.overrides] == [7.0]  # the bad ones were not recorded
    assert sim.values()["r.OUT"] == 7.0 and sim.values()["x.OUT"] == 0.0
    res = replay(scenario_plan(), INPUTS, T0, T0 + 50, scenario=script)
    assert res.error is None


def test_bad_hand_values_change_and_record_nothing() -> None:
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[])
    with pytest.raises(ValueError, match="bad value 'abc' for REAL"):
        sim.force("r", "OUT", "abc")
    with pytest.raises(ValueError, match="bad value"):
        sim.set_input("x", [1, 2])
    with pytest.raises(ValueError, match="is not an input block"):
        sim.set_input("r", 1)
    assert sim.overrides == [] and sim.rt.forces == {} and sim.result.error is None
    sim.set_input("x", "3")  # converted like a value from HA
    assert sim.overrides[-1]["value"] == 3.0


def test_forecast_hand_values_are_checked() -> None:
    p = plan([("f", "FORECAST", {"entity_id": "weather.x"}), ("o", "OUT_REAL")], ["f.OUT>o.IN"])
    sim = SimSession(p, {}, T0, T0 + 3600, keys=[])
    sim.set_input("f", 4)
    assert sim.values()["f.OUT"] == 4.0
    sim.set_input("f", [1, 3])
    assert sim.values()["f.OUT"] == 2.0
    for bad in ("abc", ["x"], {"a": 1}):
        with pytest.raises(ValueError, match="bad value"):
            sim.set_input("f", bad)
    assert len(sim.overrides) == 2 and sim.result.error is None


def test_scenario_is_capped_and_replayed_entries_do_not_count() -> None:
    script = [{"dt": 1000 + i, "kind": "input", "key": "x", "value": float(i)} for i in range(900)]
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 86400, keys=[], scenario=script)
    for i in range(200):
        sim.set_input("b", i % 2 == 1)
    assert sim.overrides_full is True  # 1100 entries: the scenario is cut
    out = sim.scenario()
    assert len(out) == MAX_OVERRIDES
    assert validate(scenario_plan(sim={"scenarios": [{"name": "s", "overrides": out}]})) == []
    sim.run_until(T0 + 5000)  # the scripted entries are applied and recorded ...
    assert len(sim.overrides) == 1100
    for i in range(800):  # ... without using up the hand changes
        sim.set_input("b", i % 2 == 0)
    assert len(sim.overrides) == 1900 and sim._dropped is False
    sim.set_input("b", True)
    assert sim._dropped is True and len(sim.scenario()) == MAX_OVERRIDES


def test_small_scenario_is_not_full() -> None:
    script = [{"dt": 10, "kind": "input", "key": "x", "value": 2.0}]
    sim = SimSession(scenario_plan(), INPUTS, T0, T0 + 3600, keys=[], scenario=script)
    sim.set_input("b", True)
    sim.run_until(T0 + 20)
    assert sim.overrides_full is False and len(sim.scenario()) == 2
