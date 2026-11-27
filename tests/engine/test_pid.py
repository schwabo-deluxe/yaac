"""PID closed-loop tests against a PT1 plant (PT1 block as simulation)."""

from __future__ import annotations

from typing import Any

import pytest

from .helpers import Rig, calc, plan

OVERSHOOT_LIMIT = 0.02  # 2 % of the step height


def loop(pid: dict[str, Any], plant: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [("sp", "IN_REAL"), ("man", "IN_BOOL"), ("mv", "IN_REAL"),
         ("c", "PID", pid), ("s", "PT1", plant or {"K": 1, "T": 10})],
        ["sp.OUT>c.SP", "man.OUT>c.MAN", "mv.OUT>c.MAN_VAL",
         "c.OUT>s.IN", "s.OUT>c.PV~"],
    )  # fmt: skip
    rig = Rig(p)
    rig.set(man=False, mv=0, sp=0)
    return rig


def run(rig: Rig, seconds: int) -> list[float]:
    trace = []
    for _ in range(seconds):
        rig.clock.advance(1)
        trace.append(float(rig.out("s") or 0))
    return trace


def test_pid_step_response_no_overshoot() -> None:
    rig = loop({"KP": 2, "TI": 10})
    rig.set(sp=50)
    trace = run(rig, 120)
    assert max(trace) <= 50 * (1 + OVERSHOOT_LIMIT)
    assert trace[-1] == pytest.approx(50, abs=0.5)
    assert trace[40] > 45  # reasonably fast


def test_pid_with_derivative_settles() -> None:
    rig = loop({"KP": 3, "TI": 15, "TD": 1}, {"K": 1, "T": 10})
    rig.set(sp=30)
    trace = run(rig, 200)
    assert max(trace) <= 30 * (1 + OVERSHOOT_LIMIT * 5)
    assert trace[-1] == pytest.approx(30, abs=0.3)


def test_pid_anti_windup() -> None:
    rig = loop({"KP": 2, "TI": 10, "OUT_MAX": 40})
    rig.set(sp=80)  # unreachable: output saturates at 40
    run(rig, 300)
    assert rig.out("c") == 40.0
    assert rig.rt.blocks["c"].i <= 40.0  # type: ignore[attr-defined]
    rig.set(sp=20)
    run(rig, 1)
    assert rig.out("c") < 40.0  # leaves saturation at once, no wind-down delay
    trace = run(rig, 150)
    assert trace[-1] == pytest.approx(20, abs=0.3)


def test_pid_manual_bumpless() -> None:
    rig = loop({"KP": 2, "TI": 10})
    rig.set(sp=50)
    run(rig, 60)
    rig.set(mv=70, man=True)
    assert rig.out("c") == 70.0
    run(rig, 30)
    before = rig.out("c")
    rig.set(man=False)
    assert rig.out("c") == pytest.approx(before, abs=1e-6)


def test_pid_reverse_action() -> None:
    p = plan([("pv", "IN_REAL"), ("c", "PID", {"SP": 20, "KP": 10, "reverse": True})],
             ["pv.OUT>c.PV"])  # fmt: skip
    rig = Rig(p)
    rig.set(pv=25)  # too warm -> cooling output rises
    assert rig.out("c") == 50.0
    rig.set(pv=15)
    assert rig.out("c") == 0.0


def test_pid_invalid_limits_and_idle_wakeups() -> None:
    assert calc("PID", {"OUT_MIN": 10, "OUT_MAX": 0}) is None
    rig = Rig(plan([("c", "PID", {"cycle_s": 2})], []))
    assert rig.clock.pending == 1  # samples while enabled
    rig.clock.advance(10)
    assert rig.clock.pending == 1
