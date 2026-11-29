"""Simulation session (engine/sim.py): pieces, steps, hand values, budget."""

from __future__ import annotations

import math

from custom_components.yaac.engine.sim import Budget, SimSession, replay

from .helpers import plan


def pid_plan():  # type: ignore[no-untyped-def]
    return plan(
        [
            ("pv", "IN_REAL"),
            ("c", "PID", {"SP": 21, "KP": 2, "TI": 600}),
            ("o", "OUT_REAL", {"deadband": 0.1}),
        ],
        ["pv.OUT>c.PV", "c.OUT>o.IN"],
        mode="cycle",
        cycle_ms=1000,
    )


TEMPS = [(m * 60.0, 20 + 1.5 * math.sin(m / 30)) for m in range(-1, 6 * 60)]


def timer_plan():  # type: ignore[no-untyped-def]
    return plan(
        [("b", "IN_BOOL"), ("t", "TON", {"PT": 10}), ("o", "OUT_BOOL")],
        ["b.OUT>t.IN", "t.Q>o.IN"],
    )


def test_run_in_pieces_equals_one_batch() -> None:
    one = replay(pid_plan(), {"pv": TEMPS}, 0, 6 * 3600)
    sim = SimSession(pid_plan(), {"pv": TEMPS}, 0, 6 * 3600)
    for h in range(1, 7):
        assert sim.run_until(h * 3600 - 0.5)
    assert sim.run_until(10 * 3600) and sim.done and sim.now == 6 * 3600  # capped at t1
    res = sim.close()
    assert res.series == one.series and res.writes == one.writes
    assert res.write_counts == {"o": len(one.writes["o"])} and not res.truncated


def test_budget_truncates_and_the_session_goes_on() -> None:
    one = replay(pid_plan(), {"pv": TEMPS}, 0, 6 * 3600)
    sim = SimSession(pid_plan(), {"pv": TEMPS}, 0, 6 * 3600)
    assert not sim.run_until(6 * 3600, Budget(executions=3000, seconds=None))
    assert sim.result.truncated and 0 < sim.now < 6 * 3600 and not sim.done
    stopped = sim.now
    assert 3000 <= sim.result.executions < 3100  # stops right after the run that hit it
    assert sim.run_until(6 * 3600)  # resumes where it stopped, same result as one batch
    res = sim.close()
    assert not res.truncated and res.t_end is None and stopped < res.t1
    assert res.series == one.series and res.writes == one.writes


def test_budget_on_a_batch_reports_where_it_ended() -> None:
    res = replay(pid_plan(), {"pv": TEMPS}, 0, 6 * 3600, budget=Budget(executions=1000))
    assert res.truncated and res.t_end is not None and 0 < res.t_end < 6 * 3600
    assert max(t for t, _ in res.series["c.OUT"]) <= res.t_end
    d = res.as_dict()
    assert d["truncated"] is True and d["t_end"] == res.t_end and d["executions"] >= 1000
    res = replay(pid_plan(), {"pv": TEMPS}, 0, 3600, budget=Budget(executions=None, seconds=0))
    assert res.truncated  # wall time: stops after the first run


def test_step_goes_to_the_next_input_or_timer() -> None:
    sim = SimSession(timer_plan(), {"b": [(0, False), (5, True), (50, False)]}, 0, 100)
    assert sim.step() and sim.now == 5 and sim.values()["t.Q"] is False
    assert sim.step() and sim.now == 15 and sim.values()["t.Q"] is True  # TON ran out
    assert sim.step() and sim.now == 50 and sim.values()["t.Q"] is False
    assert sim.step() and sim.now == 100 and sim.done
    assert sim.close().writes["o"] == [(0, False), (15, True), (50, False)]


def test_hand_values_are_recorded_as_overrides() -> None:
    sim = SimSession(timer_plan(), {"b": [(0, False)]}, 0, 100)
    sim.run_until(20)
    sim.set_input("b", True)
    sim.run_until(25)
    sim.force("t", "Q", False)
    sim.run_until(40)
    sim.release("t", "Q")
    sim.set_params("t", {"PT": 30})
    sim.run_until(100)
    res = sim.close()
    assert [(o["t"], o["kind"], o["key"]) for o in sim.overrides] == [
        (20, "input", "b"),
        (25, "force", "t.Q"),
        (40, "release", "t.Q"),
        (40, "params", "t"),
    ]
    # forced False when the TON ran out at 30; released at 40 with PT 30: runs out again at 60
    assert res.series["t.Q"] == [(0, False), (40, False), (60, True)]
    assert res.writes["o"] == [(0, False), (40, True), (40, False), (60, True)]


def test_keys_record_only_the_requested_series() -> None:
    res = replay(timer_plan(), {"b": [(0, False), (5, True)]}, 0, 100, keys=["o.IN"])
    assert set(res.series) == {"o.IN"} and res.series["o.IN"] == [(0, False), (15, True)]
    assert res.writes["o"] == [(0, False), (15, True)]  # writes are always kept
