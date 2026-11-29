from __future__ import annotations

import pytest

from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import EngineError

from .helpers import Rig, plan


def test_negated_inputs() -> None:
    p = plan(
        [("i", "IN_BOOL"), ("a", "AND", {"neg": ["IN1", "IN2"], "IN2": True})],
        ["i.OUT>a.IN1"],
    )
    rig = Rig(p)
    rig.set(i=False)
    assert rig.out("a") is False  # IN2 constant true, negated
    p2 = plan([("i", "IN_BOOL"), ("a", "AND", {"neg": ["IN1"]})], ["i.OUT>a.IN1"])
    rig = Rig(p2)
    rig.set(i=False)
    assert rig.out("a") is True
    rig.set(i=None)
    assert rig.out("a") is None  # invalid stays invalid


def test_neg_validation_and_roundtrip() -> None:
    bad = plan([("a", "ADD", {"neg": ["IN1"]}), ("b", "NOT", {"neg": ["X"]})], [])
    errors = validate(bad)
    assert any("'IN1'" in e for e in errors)
    assert any("'X'" in e for e in errors)
    p = plan([("a", "NOT", {"neg": ["IN"]}), ("b", "NOT")], [])
    data = p.to_dict()
    assert data["blocks"][0]["neg"] == ["IN"]
    assert "neg" not in data["blocks"][1]
    assert Plan.from_dict(data) == p


def test_force_and_release() -> None:
    p = plan(
        [("i", "IN_REAL"), ("a", "ADD", {"IN2": 1}), ("o", "OUT_REAL")],
        ["i.OUT>a.IN1", "a.OUT>o.IN"],
    )
    rig = Rig(p)
    rig.set(i=1)
    rig.rt.force("a", "OUT", 99)
    assert rig.out("a") == 99.0
    assert rig.writes[-1] == ("o", 99.0)
    rig.set(i=5)  # block keeps computing, output stays forced
    assert rig.out("a") == 99.0
    assert rig.rt.forces == {("a", "OUT"): 99.0}
    rig.rt.release("a")
    assert rig.out("a") == 6.0
    assert rig.writes[-1] == ("o", 6.0)
    assert rig.rt.forces == {}
    rig.rt.release("a")  # no-op


def test_force_invalid_block_and_forced_invalid_input() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("a", "ADD")], ["i.OUT>a.IN1"]))
    with pytest.raises(EngineError):
        rig.rt.force("a", "NOPE", 1)
    with pytest.raises(EngineError):
        rig.rt.force("x", "OUT", 1)
    rig.rt.force("a", "OUT", 3)  # input invalid, force still wins
    assert rig.out("a") == 3.0
    rig.rt.force("a", "OUT", 4)
    rig.rt.release("a", "OUT")
    assert rig.out("a") is None


def test_cycle_mode() -> None:
    p = plan(
        [("i", "IN_REAL"), ("a", "ADD", {"IN2": 1}), ("o", "OUT_REAL")],
        ["i.OUT>a.IN1", "a.OUT>o.IN"],
        mode="cycle",
        cycle_ms=500,
    )
    rig = Rig(p)
    rig.set(i=1)
    assert rig.out("a") is None  # sampled at the next cycle
    rig.clock.advance(0.5)
    assert rig.out("a") == 2.0
    rig.set(i=2)
    rig.clock.advance(0.49)
    assert rig.out("a") == 2.0
    rig.clock.advance(0.01)
    assert rig.out("a") == 3.0
    assert rig.clock.pending == 1
    rig.rt.stop()
    assert rig.clock.pending == 0


def test_cycle_mode_timers_still_work() -> None:
    p = plan([("i", "IN_BOOL"), ("t", "TON", {"PT": 2.3})], ["i.OUT>t.IN"],
             mode="cycle", cycle_ms=1000)  # fmt: skip
    rig = Rig(p)
    rig.set(i=True)
    rig.clock.advance(1)
    rig.clock.advance(2.3)
    assert rig.out("t", "Q") is True


def test_cycle_mode_wake_between_cycles_and_none_on_a_cycle() -> None:
    """A wake-up due between two cycles fires on time; one due on a cycle is left to the
    cycle (the block runs once there, not twice)."""
    p = plan([("i", "IN_BOOL"), ("t", "TON", {"PT": 2.3}), ("c", "PID", {"SP": 1})],
             ["i.OUT>t.IN"], mode="cycle", cycle_ms=1000)  # fmt: skip
    rig = Rig(p)
    rig.set(i=True)
    rig.clock.advance(1)  # cycle 1 samples i: TON starts, due at 3.3
    rig.clock.advance(2.29)
    assert rig.out("t", "Q") is False
    rig.clock.advance(0.01)  # 3.3: the wake-up between cycles 3 and 4
    assert rig.out("t", "Q") is True
    n = rig.rt.executions
    rig.clock.advance(10)  # 10 cycles; the PID wakes every 1 s = on each cycle
    assert rig.rt.executions - n == 10 * 3


def test_cycle_mode_skips_pure_blocks_with_unchanged_inputs() -> None:
    p = plan([("i", "IN_REAL"), ("a", "ADD", {"IN2": 1}), ("g", "GT"), ("o", "OUT_BOOL")],
             ["i.OUT>a.IN1", "a.OUT>g.IN1", "g.OUT>o.IN"],
             mode="cycle", cycle_ms=1000)  # fmt: skip
    rig = Rig(p)
    rig.set(i=1.0)
    rig.clock.advance(1)
    assert rig.out("a") == 2.0 and rig.out("g") is True
    n = rig.rt.executions
    rig.clock.advance(5)  # nothing changes: only i and o run
    assert rig.rt.executions - n == 5 * 2
    rig.set(i=-5.0)
    rig.clock.advance(1)
    assert rig.out("a") == -4.0 and rig.out("g") is False
    assert rig.writes[-1] == ("o", False)


def _osc(on_error: object = None) -> Rig:
    p = plan([("i", "IN_BOOL"), ("x", "XOR")], ["i.OUT>x.IN1", "x.OUT>x.IN2~"],
             mode="cycle", cycle_ms=100)  # fmt: skip
    rig = Rig(p)
    rig.rt._on_error = on_error  # type: ignore[assignment]
    rig.set(i=True)  # cycle mode: only stored
    return rig


def test_timer_engine_error_goes_to_on_error() -> None:
    errors: list[EngineError] = []
    rig = _osc(errors.append)
    rig.clock.advance(0.1)
    assert len(errors) == 1
    assert rig.clock.pending == 0  # runtime stopped


def test_timer_engine_error_without_handler_raises() -> None:
    rig = _osc()
    with pytest.raises(EngineError):
        rig.clock.advance(0.1)
