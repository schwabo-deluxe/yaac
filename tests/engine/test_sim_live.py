"""Interactive simulation (engine/sim_live.py): ticks, controls, hand values, messages."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.composite import expand
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.runtime import live_diff
from custom_components.yaac.engine.sim import MAX_OVERRIDES, SimSession
from custom_components.yaac.engine.sim_live import MAX_STEP, LiveSim

from .helpers import plan
from .test_composite import delay_type, two_delays, types
from .test_manager import DST, SRC, FakeIO, ramp_plan, setup


def timer_plan() -> Plan:
    return plan(
        [("b", "IN_BOOL"), ("t", "TON", {"PT": 10}), ("o", "OUT_BOOL")],
        ["b.OUT>t.IN", "t.Q>o.IN"],
    )


def session(p: Plan | None = None, **kw: Any) -> LiveSim:
    sim = SimSession(p or timer_plan(), {"b": [(0, False)]}, 0, 31 * 86400, keys=[])
    return LiveSim(sim, budget=10.0, **kw)


def test_snapshot_has_the_live_shape_and_sim_info() -> None:
    live = session()
    snap = live.snapshot()
    assert set(snap) >= {"values", "blocks", "forces", "hands", "timers", "errors", "sim"}
    assert snap["status"] == "running" and snap["error"] is None
    assert snap["values"]["t.Q"] is False and snap["blocks"]["t"] == "ok"
    info = snap["sim"]
    assert info["now"] == 0 and info["playing"] and info["speed"] == 1
    assert info["t1"] - info["t0"] == 31 * 86400 and not info["done"]


def test_play_pause_speed() -> None:
    live = session()
    live.tick(0.5)
    assert live.sim.now == pytest.approx(0.5)
    live.control("speed", speed=60)
    live.tick(0.1)
    assert live.sim.now == pytest.approx(6.5)
    live.tick(30)  # a long gap catches up at most one second
    assert live.sim.now == pytest.approx(66.5)
    live.control("pause")
    live.tick(0.1)
    assert live.sim.now == pytest.approx(66.5) and not live.info()["playing"]
    live.control("play")
    assert live.info()["playing"]
    with pytest.raises(ValueError, match="speed"):
        live.control("speed", speed=7)
    with pytest.raises(ValueError, match="unknown"):
        live.control("rewind")


def test_demo_speeds_up_to_720_times() -> None:
    from custom_components.yaac.engine.sim_live import SPEEDS

    assert SPEEDS[0] == 1 and SPEEDS[-1] == 720 and list(SPEEDS) == sorted(SPEEDS)
    live = session()
    live.control("speed", speed=720)
    live.tick(0.1)
    assert live.sim.now == pytest.approx(72)
    live.tick(1.0)  # one second of wall time = 12 minutes
    assert live.sim.now == pytest.approx(72 + 720)


def test_step_runs_to_the_next_timer_and_pauses() -> None:
    live = session()
    live.apply("set_input", "b", value=True)
    assert live.sim.values()["b.OUT"] is True and live.snapshot()["timers"]["t"]["due"] == 10
    live.control("step")
    assert live.sim.now == pytest.approx(10) and live.sim.values()["t.Q"] is True
    assert not live.playing and live.target is None
    live.control("step")  # nothing pending: one hour
    assert live.sim.now == pytest.approx(10 + MAX_STEP)


def test_jump_is_driven_by_the_ticks_within_the_budget() -> None:
    live = session(playing=False)
    live.control("jump", seconds=3 * 86400)
    assert live.sim.now == 0 and live.info()["target"] == 3 * 86400
    live.tick(0.1)
    assert live.sim.now == pytest.approx(3 * 86400) and live.target is None
    with pytest.raises(ValueError, match="jump"):
        live.control("jump", seconds=30 * 86400)


def test_run_chunk_drives_a_jump_with_its_own_budget() -> None:
    p = plan([("x", "IN_REAL"), ("c", "PID", {"SP": 21})], ["x.OUT>c.PV"], cycle_ms=100)
    sim = SimSession(p, {"x": [(0, 20.0)]}, 0, 31 * 86400, keys=[])
    live = LiveSim(sim, playing=False, budget=1e-9)  # the ticks get nowhere
    assert not live.jumping
    live.control("jump", seconds=600)
    assert live.jumping
    live.run_chunk(budget=1e-9)  # a chunk ends at its budget, the jump goes on
    assert live.jumping and sim.now < 600
    chunks = 0
    while live.jumping:
        live.run_chunk(budget=10.0)
        chunks += 1
    assert chunks == 1 and sim.now == pytest.approx(600) and live.target is None
    live.run_chunk()  # no target: nothing happens
    assert sim.now == pytest.approx(600)


def test_jumps_while_one_runs_add_up() -> None:
    live = session(playing=False)
    for _ in range(3):  # quick clicks on "+1 h" before a tick ran
        live.control("jump", seconds=3600)
    assert live.info()["target"] == 3 * 3600
    live.tick(0.1)
    assert live.sim.now == pytest.approx(3 * 3600) and live.target is None
    live.control("jump", seconds=600)  # nothing running: from now
    assert live.info()["target"] == pytest.approx(3 * 3600 + 600)
    for _ in range(6):  # never beyond the end of the span (31 days)
        live.control("jump", seconds=7 * 86400)
    assert live.info()["target"] == 31 * 86400


def test_slow_when_the_budget_is_hit() -> None:
    p = plan([("x", "IN_REAL"), ("c", "PID", {"SP": 21})], ["x.OUT>c.PV"], cycle_ms=100)
    sim = SimSession(p, {"x": [(0, 20.0)]}, 0, 86400, keys=[])
    live = LiveSim(sim, speed=600, budget=0.0)
    live.tick(1.0)
    assert live.info()["slow"] and 0 < live.sim.now < 600


def test_a_slow_tick_is_made_up_by_the_next_ones() -> None:
    p = plan([("x", "IN_REAL"), ("c", "PID", {"SP": 21})], ["x.OUT>c.PV"], cycle_ms=100)
    sim = SimSession(p, {"x": [(0, 20.0)]}, 0, 86400, keys=[])
    live = LiveSim(sim, speed=600, budget=0.0)
    live.tick(0.1)  # no time to compute: 60 s are owed
    assert (
        live.info()["slow"] and live.sim.now < 60 and live.lag == pytest.approx(60 - live.sim.now)
    )
    live.budget = 10.0
    live.tick(0.1)  # the next tick runs its own 60 s and the owed ones
    assert live.sim.now == pytest.approx(120) and live.lag == 0 and not live.info()["slow"]
    live.budget = 0.0
    live.tick(0.1)
    live.control("pause")
    assert live.lag == 0  # nothing is owed after a pause


def test_hand_values_forces_and_params() -> None:
    live = session()
    live.apply("set_input", "b", value="on")  # coerced like an entity state
    assert live.sim.values()["b.OUT"] is True
    live.apply("force", "t", "Q", 1)
    snap = live.snapshot()
    assert snap["forces"] == {"t.Q": True} and snap["values"]["t.Q"] is True
    live.apply("release", "t", "Q")
    assert live.snapshot()["forces"] == {}
    live.apply("set_params", "t", params={"PT": 3})
    live.control("step")
    assert live.sim.now == pytest.approx(3)
    for args, match in [
        (("set_input", "t"), "not an input"),
        (("force", "t", "NOPE", 1), "not an output"),
        (("force", "zz", "Q", 1), "unknown block"),
        (("force", "t", "ET", "abc"), "bad value"),
        (("set_params", "zz"), "zz"),
        (("explode", "t"), "unknown action"),
    ]:
        with pytest.raises(ValueError, match=match):
            live.apply(*args)
    assert not live.sim.done and live.sim.result.error is None  # the session goes on


def test_forecast_input_takes_a_number() -> None:
    p = plan([("f", "FORECAST", {"entity_id": "weather.x"})], [])
    live = LiveSim(SimSession(p, {}, 0, 3600, keys=[]))
    live.apply("set_input", "f", value=12.5)
    assert live.sim.values()["f.OUT"] == 12.5 and live.sim.values()["f.VALID"] is True


def test_params_that_change_ports_are_refused() -> None:
    p = plan([("a", "IN_REAL"), ("s", "ADD", {"n_inputs": 2})], ["a.OUT>s.IN1"])
    live = LiveSim(SimSession(p, {"a": [(0, 1.0)]}, 0, 3600, keys=[]))
    with pytest.raises(ValueError):
        live.apply("set_params", "s", params={"n_inputs": 3})
    assert not live.sim.done


def test_never_writes_only_counts() -> None:
    live = session()
    live.apply("set_input", "b", value=True)
    live.control("step")
    live.apply("set_input", "b", value=False)
    assert live.info()["writes"] == {"o": 3}  # start value, timer, reset
    assert live.sim.result.writes["o"] == []  # dropped after counting
    assert not hasattr(live.sim, "io")


def test_messages_are_diffs() -> None:
    live = session()
    first = live.message()
    assert first is not None and "values" in first and "sim" in first
    live.control("pause")
    diff = live.message()
    assert diff == {"sim": {**first["sim"], "playing": False}}
    assert live.message() is None  # nothing changed
    live.apply("set_input", "b", value=True)
    diff = live.message()
    assert diff is not None and diff["values"] == {"b.OUT": True}
    assert "t" in diff["timers"]


def test_live_diff_removed_keys() -> None:
    old = {"values": {"a": 1, "b": 2}, "status": "running", "timers": {"t": {"due": 1}}}
    new = {"values": {"a": 1, "b": 3}, "status": "running", "timers": {}}
    assert live_diff(old, new) == {"values": {"b": 3}, "removed": {"timers": ["t"]}}


def test_random_blocks_are_reproducible() -> None:
    p = plan([("r", "RANDOM", {"MIN": 0, "MAX": 100, "PT": 5})], [])

    def run() -> list[Any]:
        live = LiveSim(SimSession(p, {}, 0, 3600, keys=[]), playing=False)
        out = []
        for _ in range(5):
            live.control("step")
            out.append(live.sim.values()["r.OUT"])
        return out

    assert run() == run()
    assert len(set(run())) > 1


def test_instance_outputs_resolve_to_their_blocks() -> None:
    flat = expand(Plan.from_dict(two_delays()), types(delay_type()))
    sim = SimSession(flat.flat, {"e": [(0, False)]}, 0, 3600, keys=[])
    live = LiveSim(sim, flat)
    live.apply("force", "b", "y", 42)
    snap = live.snapshot()
    assert snap["forces"]["b.y"] == 42 and snap["values"]["b.y"] == 42
    assert snap["blocks"]["b"] == "ok"
    live.apply("release", "b", "y")
    assert "b.y" not in live.snapshot()["forces"]


def test_instance_params_set_its_area_inputs() -> None:
    flat = expand(Plan.from_dict(two_delays()), types(delay_type()))
    sim = SimSession(flat.flat, {"e": [(0, False)]}, 0, 3600, keys=[])
    live = LiveSim(sim, flat, playing=False)
    assert live.snapshot()["values"]["b.y"] == 7
    live.apply("set_params", "b", params={"x": 9})
    assert live.snapshot()["values"]["b.y"] == 9
    assert sim.overrides[-1]["kind"] == "params" and sim.overrides[-1]["key"] == "b/x"
    live.apply("set_params", "a", params={"x": 2})  # an instance without params so far
    assert live.sim.values()["a/y.OUT"] == 2
    with pytest.raises(ValueError, match="unknown param nope"):
        live.apply("set_params", "b", params={"nope": 1})
    with pytest.raises(ValueError, match="unknown block"):
        live.apply("set_params", "zz", params={})


def test_paused_session_builds_no_messages_and_keeps_alive() -> None:
    live = session(playing=False)
    assert live.message() is not None
    calls = []
    live.snapshot = lambda: calls.append(1) or {}  # type: ignore[method-assign]
    for _ in range(5):
        live.tick()
        assert live.message() is None
    live.control("keepalive")
    assert live.message() is None and calls == []  # nothing changed, nothing built
    live.control("play")
    live.message()
    assert calls == [1]


def test_overrides_are_capped() -> None:
    live = session(playing=False)
    for i in range(MAX_OVERRIDES + 5):
        live.apply("set_input", "b", value=i % 2 == 1)
    assert len(live.sim.overrides) == MAX_OVERRIDES
    assert live.info()["overrides_full"] is True
    assert live.sim.values()["b.OUT"] is False  # still applied


def test_ended_session_refuses_controls() -> None:
    live = LiveSim(SimSession(timer_plan(), {"b": [(0, False)]}, 0, 5, keys=[]))
    live.control("jump", seconds=60)
    live.tick()
    assert live.info()["done"] and not live.playing
    with pytest.raises(ValueError, match="ended"):
        live.control("play")
    with pytest.raises(ValueError, match="ended"):
        live.apply("set_input", "b", value=True)
    live.control("pause")  # harmless
    live.control("keepalive")  # harmless too


def test_manager_sim_inputs_reads_states_and_reports_missing() -> None:
    mgr, io, _clock, _ = setup()
    io.set(SRC, "12.5")
    p = Plan.from_dict(
        {
            **ramp_plan(),
            "blocks": [
                *ramp_plan()["blocks"],
                {"id": "n", "type": "IN_REAL"},
                {"id": "g", "type": "IN_REAL", "params": {"entity_id": "input_number.gone"}},
                {"id": "fc", "type": "FORECAST", "params": {"entity_id": "weather.x"}},
            ],
        }
    )
    values, missing = mgr.sim_inputs(p)
    assert values == {"i": 12.5}
    assert sorted(missing) == ["fc", "g", "n"]
    assert io.writes == [] and DST not in io.states
    assert isinstance(io, FakeIO)
