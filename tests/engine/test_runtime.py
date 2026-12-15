from __future__ import annotations

import asyncio

import pytest

from custom_components.yaac.blocks.base import Block, Inputs, Outputs, register
from custom_components.yaac.engine.clock import FakeClock, SystemClock
from custom_components.yaac.engine.graph import ValidationError
from custom_components.yaac.engine.runtime import EngineError, Runtime
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, plan

EXEC: list[str] = []


@register("T_COUNT")
class _Count(Block):
    """Pass-through that records every execution."""

    inputs = {"IN": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        EXEC.append(self.id)
        return {"OUT": inp["IN"]}


@register("T_PULSE")
class _Pulse(Block):
    """OUT true for ``t`` seconds after a rising IN; records dt."""

    inputs = {"IN": PortType.BOOL}
    outputs = {"OUT": PortType.BOOL}
    params = {"t": 5.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        self.dts = [*getattr(self, "dts", []), dt]
        if inp["IN"] and not getattr(self, "armed", False):
            self.armed = True
            self.schedule(self.p["t"])
            return {"OUT": True}
        if getattr(self, "armed", False) and dt >= self.p["t"]:
            return {"OUT": False}
        return {"OUT": getattr(self, "armed", False)}


@register("T_BOOM")
class _Boom(Block):
    inputs = {"IN": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        raise RuntimeError("boom")


@register("T_INC")
class _Inc(Block):
    inputs = {"IN": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": float(inp["IN"] or 0) + 1}


CHAIN = plan(
    [("i", "IN_REAL"), ("a", "ADD", {"IN2": 10}), ("g", "GT", {"IN2": 15}), ("o", "OUT_BOOL"),
     ("or", "OUT_REAL")],
    ["i.OUT>a.IN1", "a.OUT>g.IN1", "g.OUT>o.IN", "a.OUT>or.IN"],
)  # fmt: skip


def test_invalid_plan_rejected() -> None:
    with pytest.raises(ValidationError):
        Runtime(plan([("a", "NOPE")], []), FakeClock())


def test_propagation_chain() -> None:
    rig = Rig(CHAIN)
    assert rig.out("i") is None  # no value yet: invalid
    assert rig.rt.status["a"] == "invalid"
    assert rig.writes == [("or", None), ("o", None)]
    rig.set(i=3)
    assert rig.out("a") == 13.0
    assert rig.out("g") is False
    rig.set(i=7)
    assert rig.out("g") is True
    assert rig.writes[2:] == [("or", 13.0), ("o", False), ("or", 17.0), ("o", True)]
    assert rig.rt.status == {"i": "ok", "a": "ok", "g": "ok", "o": "ok", "or": "ok"}


def test_no_propagation_without_change() -> None:
    p = plan(
        [("i", "IN_REAL"), ("l", "LIMIT", {"MAX": 10}), ("c", "T_COUNT"), ("o", "OUT_REAL")],
        ["i.OUT>l.IN", "l.OUT>c.IN", "c.OUT>o.IN"],
    )
    rig = Rig(p)
    rig.set(i=50)
    EXEC.clear()
    writes = len(rig.writes)
    rig.set(i=60)  # LIMIT output stays 10 -> downstream untouched
    rig.set(i=60)  # same input again
    assert EXEC == []
    assert len(rig.writes) == writes
    rig.set(i=5)
    assert EXEC == ["c"]
    assert rig.writes[-1] == ("o", 5.0)


def test_diamond_executes_once_in_topo_order() -> None:
    p = plan(
        [("s", "ADD"), ("i", "IN_REAL"), ("a", "T_COUNT"), ("b", "T_COUNT"), ("o", "T_COUNT")],
        ["i.OUT>a.IN", "i.OUT>b.IN", "a.OUT>s.IN1", "b.OUT>s.IN2", "s.OUT>o.IN"],
    )
    rig = Rig(p)
    EXEC.clear()
    rig.set(i=2)
    assert EXEC == ["a", "b", "o"]
    assert rig.out("o") == 4.0


def test_only_dependent_subgraph_runs() -> None:
    p = plan(
        [("i1", "IN_REAL"), ("i2", "IN_REAL"), ("a", "T_COUNT"), ("b", "T_COUNT")],
        ["i1.OUT>a.IN", "i2.OUT>b.IN"],
    )
    rig = Rig(p)
    EXEC.clear()
    rig.set(i1=1)
    assert EXEC == ["a"]


def test_invalid_propagates_and_recovers() -> None:
    rig = Rig(CHAIN)
    rig.set(i=20)
    rig.set(i=None)  # entity unavailable
    assert rig.out("a") is None
    assert rig.out("g") is None
    assert rig.rt.status["g"] == "invalid"
    assert rig.writes[-2:] == [("or", None), ("o", None)]
    rig.set(i=1)
    assert rig.out("g") is False


def test_div_by_zero_marks_invalid() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("d", "DIV", {"IN1": 1})], ["i.OUT>d.IN2"]))
    rig.set(i=0)
    assert rig.out("d") is None
    assert rig.rt.status["d"] == "invalid"
    rig.set(i=4)
    assert rig.out("d") == 0.25


def test_block_exception_is_isolated() -> None:
    p = plan([("i", "IN_REAL"), ("x", "T_BOOM"), ("o", "OUT_REAL")], ["i.OUT>x.IN", "x.OUT>o.IN"])
    rig = Rig(p)
    rig.set(i=1)
    assert rig.rt.status["x"] == "error"
    assert rig.out("x") is None


def test_input_coercion_and_bool_input() -> None:
    p = plan([("i", "IN_BOOL"), ("n", "NOT"), ("o", "OUT_BOOL")], ["i.OUT>n.IN", "n.OUT>o.IN"])
    rig = Rig(p)
    rig.set(i=1)
    assert rig.out("i") is True
    assert rig.writes[-1] == ("o", False)


def test_set_input_on_non_input() -> None:
    rig = Rig(CHAIN)
    with pytest.raises(EngineError):
        rig.rt.set_input("a", 1)
    with pytest.raises(KeyError):
        rig.rt.set_input("zz", 1)


def test_scheduler_wakes_block_with_dt() -> None:
    p = plan([("i", "IN_BOOL"), ("p", "T_PULSE"), ("o", "OUT_BOOL")], ["i.OUT>p.IN", "p.OUT>o.IN"])
    rig = Rig(p)
    rig.clock.advance(2)
    rig.set(i=True)
    assert rig.out("p") is True
    assert rig.clock.pending == 1
    rig.clock.advance(4.9)
    assert rig.out("p") is True
    rig.clock.advance(0.2)
    assert rig.out("p") is False
    assert rig.writes[-1] == ("o", False)
    assert rig.clock.pending == 0  # idle: no load
    block = rig.rt.blocks["p"]
    assert block.dts == [2.0, 5.0]  # not executed while IN was invalid  # type: ignore[attr-defined]


def test_reschedule_replaces_timer_and_stop_cancels() -> None:
    p = plan([("i", "IN_BOOL"), ("p", "T_PULSE")], ["i.OUT>p.IN"])
    rig = Rig(p)
    rig.set(i=True)
    rig.rt.blocks["p"].schedule(1)
    rig.rt.blocks["p"].schedule(3)
    assert rig.clock.pending == 1
    rig.rt.stop()
    assert rig.clock.pending == 0


def test_feedback_latch_with_delay() -> None:
    # SR-like latch: q = set OR (q AND NOT reset)
    p = plan(
        [("s", "IN_BOOL"), ("r", "IN_BOOL"), ("nr", "NOT"), ("hold", "AND"), ("q", "OR"),
         ("o", "OUT_BOOL")],
        ["s.OUT>q.IN1", "r.OUT>nr.IN", "nr.OUT>hold.IN1", "q.OUT>hold.IN2~", "hold.OUT>q.IN2",
         "q.OUT>o.IN"],
    )  # fmt: skip
    rig = Rig(p)
    rig.set(s=False, r=False)
    assert rig.out("q") is False
    rig.set(s=True)
    assert rig.out("q") is True
    rig.set(s=False)
    assert rig.out("q") is True  # held via delayed feedback
    rig.set(r=True)
    assert rig.out("q") is False
    rig.set(r=False)
    assert rig.out("q") is False


def test_diverging_feedback_raises() -> None:
    p = plan([("a", "T_INC")], ["a.OUT>a.IN~"])
    with pytest.raises(EngineError, match="converge"):
        Rig(p)


def test_reentrant_set_input_from_callback() -> None:
    p = plan(
        [("i", "IN_REAL"), ("o", "OUT_REAL"), ("j", "IN_REAL"), ("c", "T_COUNT")],
        ["i.OUT>o.IN", "j.OUT>c.IN"],
    )
    clock = FakeClock()
    holder: list[Runtime] = []

    def on_output(bid: str, value: object) -> None:
        if value is not None:
            holder[0].set_input("j", value)

    rt = Runtime(p, clock, on_output)
    holder.append(rt)
    rt.start()
    rt.set_input("i", 4)
    assert rt.get_output("c") == 4.0


def test_runtime_without_callback() -> None:
    rt = Runtime(CHAIN, FakeClock())
    rt.start()
    rt.set_input("i", 1)
    assert rt.get_output("a") == 11.0


def test_fake_clock_order_and_cancel() -> None:
    clock = FakeClock(10)
    seen: list[tuple[str, float]] = []
    clock.call_later(2, lambda: seen.append(("b", clock.now())))
    clock.call_later(1, lambda: seen.append(("a", clock.now())))
    clock.call_later(-1, lambda: seen.append(("neg", clock.now())))
    clock.call_later(1.5, lambda: seen.append(("x", clock.now()))).cancel()
    clock.advance(5)
    assert seen == [("neg", 10), ("a", 11), ("b", 12)]
    assert clock.now() == 15


def test_system_clock() -> None:
    async def run() -> list[int]:
        clock = SystemClock()
        fired: list[int] = []
        t0 = clock.now()
        clock.call_later(0.01, lambda: fired.append(1))
        clock.call_later(0.01, lambda: fired.append(2)).cancel()
        await asyncio.sleep(0.05)
        assert clock.now() > t0
        return fired

    assert asyncio.run(run()) == [1]


def test_load_stats() -> None:
    from custom_components.yaac.engine.runtime import LoadStats

    s = LoadStats()
    s.add(0.002)
    s.add(0.004)
    d = s.as_dict()
    assert d["total_runs"] == 2 and d["max_ms"] == 4.0 and d["avg_ms"] == 3.0


def test_load_stats_window(monkeypatch: pytest.MonkeyPatch) -> None:
    """10 s windows scaled to a minute; idle for two windows reads 0."""
    from custom_components.yaac.engine import runtime as rt_mod

    now = [1000.0]
    monkeypatch.setattr(rt_mod.time, "monotonic", lambda: now[0])
    s = rt_mod.LoadStats()
    now[0] -= 0.5
    for _ in range(10):
        now[0] += 1.0
        s.add(0.01)  # 10 ms per second = 1 %
    now[0] += 1.0
    s.add(0.01)  # starts the next window, the first one is complete
    d = s.as_dict()
    assert d["runs_per_min"] == 60.0 and d["cpu_pct"] == 1.0 and d["ms_per_min"] == 600.0
    now[0] += 25
    assert s.as_dict()["cpu_pct"] == 0.0


@register("T_STATUS_IGNORE")
class _StatusIgnore(Block):
    status_ignore = frozenset({"MSG"})
    inputs = {"IN": PortType.REAL}
    outputs = {"OUT": PortType.REAL, "MSG": PortType.REAL, "OTHER": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": 1.0, "MSG": None, "OTHER": 2.0}


@register("T_STATUS_NOIGNORE")
class _StatusNoIgnore(_StatusIgnore):
    status_ignore = frozenset()


def test_status_ignore_ports_do_not_invalidate() -> None:
    rig = Rig(plan([("a", "T_STATUS_IGNORE"), ("b", "T_STATUS_NOIGNORE")], []))
    assert rig.rt.status["a"] == "ok"
    assert rig.rt.status["b"] == "invalid"
