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
from custom_components.yaac.engine.sim import SimSession, replay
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
        "scenario 'a': override 1: kind must be one of input, force, release, params, signal",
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
