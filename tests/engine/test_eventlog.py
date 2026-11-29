"""Event log: ring buffer, counters, persistence and what the manager records."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.eventlog import MAX_ENTRIES, EventLog
from custom_components.yaac.engine.manager import GOOD_AFTER

from .test_composite import delay_type
from .test_manager import DST, SRC, loop_plan, ramp_plan, setup


def _log(maxlen: int = MAX_ENTRIES) -> tuple[EventLog, FakeClock]:
    clock = FakeClock()
    return EventLog(clock.wall, maxlen=maxlen), clock


def kinds(entries: list[dict[str, Any]]) -> list[str]:
    return [e["kind"] for e in entries]


# -- EventLog -------------------------------------------------------------
def test_ring_buffer_and_query_filters() -> None:
    log, clock = _log(maxlen=5)
    for i in range(7):
        clock.advance(1)
        log.add("write", plan="a" if i % 2 else "b", entity=f"e.{i % 3}", new=i)
    assert [e["seq"] for e in log.entries] == [3, 4, 5, 6, 7]
    assert [e["seq"] for e in log.query(plan="a")] == [4, 6]
    assert [e["seq"] for e in log.query(entity="e.0")] == [4, 7]
    assert [e["seq"] for e in log.query(after_seq=5)] == [6, 7]
    assert [e["seq"] for e in log.query(limit=2)] == [6, 7]  # newest, oldest first
    assert log.query(kind="hand") == []
    assert [e["seq"] for e in log.query(kind=["write", "hand"], limit=0)] == []
    assert log.entries[-1]["ts"] == pytest.approx(clock.wall())


def test_counters_survive_wraparound_and_hour_window() -> None:
    log, clock = _log(maxlen=3)
    for _ in range(10):
        log.add("write", plan="p", entity="e.x")
        clock.advance(30)
    log.add("hand", plan="p")  # not a write
    assert log.counts_for_plan("p") == {"total": 10, "hour": 10}
    assert log.counts_for_plan("other") == {"total": 0, "hour": 0}
    clock.advance(3600)
    counts = log.write_counts()
    assert counts["plans"]["p"] == {"total": 10, "hour": 0}
    assert counts["entities"]["e.x"] == {"total": 10, "hour": 0}


def test_write_loop_keeps_memory_bounded() -> None:
    log, clock = _log(maxlen=100)
    for _ in range(20000):
        log.add("write", plan="p", entity="e.x")
        clock.advance(1)
    assert len(log.entries) == 100
    counter = log._plans["p"]
    assert counter.total == 20000
    assert len(counter.buckets) <= 61  # one per minute of the last hour


def test_listeners_and_clear() -> None:
    log, _ = _log()
    seen: list[int] = []
    unsub = log.add_listener(lambda e: seen.append(e["seq"]))
    log.add("plan", plan="p", text="started")
    unsub()
    unsub()  # twice is harmless
    log.add("plan", plan="p", text="stopped")
    assert seen == [1]
    log.add("write", plan="p", entity="e.x")
    log.clear()
    assert list(log.entries) == [] and log.write_counts() == {"plans": {}, "entities": {}}
    assert log.add("plan", plan="p")["seq"] == 4  # seq keeps counting


def test_export_restore_and_cap() -> None:
    log, clock = _log()
    for i in range(5):
        log.add("write", plan="p", entity="e.x", old=i, new=i + 1, trigger="cycle")
    data = log.export()
    small, _ = _log(maxlen=3)
    small.restore(data)
    assert [e["seq"] for e in small.entries] == [3, 4, 5]
    assert small.seq == 5 and small.counts_for_plan("p")["total"] == 5
    assert small.add("plan")["seq"] == 6
    again, _ = _log()
    again.restore({"entries": [{"seq": 9, "kind": "x"}, "junk"], "counters": "junk"})
    assert again.seq == 9 and len(again.entries) == 1
    again.restore({"counters": {"plans": {"p": {"total": "x"}, "q": "junk"}}})
    assert again.counts_for_plan("p") == {"total": 0, "hour": 0}
    again.restore(None)  # ignored
    again.restore({"counters": {"plans": {"p": {"total": 2, "buckets": "junk"}}}})
    assert again.counts_for_plan("p")["total"] == 2


# -- manager --------------------------------------------------------------
def test_write_records_trigger_and_old_value() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "10"
    mgr.load([{**ramp_plan(), "enabled": True}])
    mgr.start()
    assert kinds(mgr.log.entries) == ["plan", "write"]  # started, then the first write
    first = mgr.log.query(kind="write")
    assert first[-1] | {"seq": 0, "ts": 0} == {
        "seq": 0, "ts": 0, "kind": "write", "plan": "p", "block": "o", "port": "",
        "entity": DST, "old": None, "new": 10.0, "trigger": "start", "text": "",
    }  # fmt: skip
    io.set(SRC, "14")  # the ramp follows on its timer, 2/s
    clock.advance(1)
    clock.advance(1)
    last = mgr.log.query(kind="write")[-1]
    assert (last["old"], last["new"], last["trigger"]) == (12.0, 14.0, "timer:r")
    assert io.origins[-1] == {"plan_id": "p", "plan": "Ramp", "block": "o", "trigger": "timer:r"}
    assert mgr.log.counts_for_plan("p")["total"] == len(io.writes)
    assert kinds(mgr.log.query(kind="plan")) == ["plan"]
    assert mgr.log.query(kind="plan")[0]["text"] == "started"


def test_deferred_write_keeps_its_trigger() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "1"
    plan = ramp_plan()
    plan["blocks"][2]["params"]["min_interval_s"] = 10
    del plan["blocks"][1]  # IN straight to OUT
    plan["wires"] = [{"from": ["i", "OUT"], "to": ["o", "IN"]}]
    mgr.load([{**plan, "enabled": True}])
    mgr.start()
    io.set(SRC, "5")  # deferred by min_interval
    assert io.writes == [(DST, "", 1.0)]
    clock.advance(10)
    last = mgr.log.query(kind="write")[-1]
    assert (last["old"], last["new"], last["trigger"]) == (1.0, 5.0, f"entity:{SRC}")


def test_blocked_and_failed_writes() -> None:
    mgr, io, _, _ = setup()
    data = ramp_plan()
    data["blocks"][2]["params"]["entity_id"] = "light.kitchen"
    io.states[SRC] = "1"
    mgr.load([{**data, "enabled": True}])
    mgr.start()
    blocked = mgr.log.query(kind="write_blocked")
    assert [(e["entity"], e["new"]) for e in blocked] == [("light.kitchen", 1.0)]
    assert mgr.log.query(kind="write") == []
    mgr2, io2, _, _ = setup()
    io2.states[SRC] = "1"
    io2.refuse[DST] = "entity not found"
    mgr2.load([{**ramp_plan(), "enabled": True}])
    mgr2.start()
    assert kinds(mgr2.log.query(kind=["write", "write_failed"])) == ["write", "write_failed"]
    assert mgr2.log.query(kind="write_failed")[0]["text"] == "entity not found"


def test_force_hand_tune_save_and_plan_kinds() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "3"
    mgr.start()
    mgr.save(ramp_plan())
    mgr.set_enabled("p", True)
    mgr.force("p", "r", "OUT", 50)
    assert mgr.log.query(kind="write")[-1]["trigger"] == "force"
    mgr.force("p", "r", "OUT", None)
    forces = mgr.log.query(kind="force")
    assert [(e["old"], e["new"], e["text"]) for e in forces] == [
        (None, 50.0, "forced"),
        (50.0, None, "released"),
    ]
    mgr.set_hand("p", "r", "OUT", on=True, value=20)
    mgr.set_hand("p", "r", "OUT", ha=True)  # only the HA switch: no hand entry
    mgr.set_hand("p", "r", "OUT", on=False)
    hands = mgr.log.query(kind="hand")
    assert [(e["old"], e["new"], e["text"]) for e in hands] == [
        (None, 20.0, "on"),
        (20.0, None, "off"),
    ]
    assert "hand" in [e["trigger"] for e in mgr.log.query(kind="write")]
    rev = mgr.get("p").data["rev"]
    mgr.tune("p", "r", {"params": {"UP": 5, "DOWN": 5}, "comment": "c"}, rev)
    tune = mgr.log.query(kind="tune")[-1]
    assert (tune["block"], tune["text"], tune["new"]) == ("r", "params, comment", rev + 1)
    clock.advance(GOOD_AFTER + 1)
    mgr.set_enabled("p", False)
    mgr.delete("p")
    plan_texts = [e["text"] for e in mgr.log.query(kind="plan")]
    assert plan_texts == ["started", "promoted", "stopped", "deleted"]
    assert [(e["plan"], e["new"]) for e in mgr.log.query(kind="save")] == [("p", 1)]


def test_type_save_and_error_kinds() -> None:
    mgr, io, _, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "off"
    mgr.save_type({**delay_type(), "id": "t1"})
    assert (mgr.log.query(kind="save")[-1]["block"], mgr.log.query(kind="save")[-1]["text"]) == (
        "t1",
        "type",
    )
    mgr.load([loop_plan()])
    mgr.start()
    io.set("input_boolean.yaac_test_a", "on")
    err = mgr.log.query(kind="plan")[-1]
    assert err["text"].startswith("error: ") and "converge" in err["text"]


def test_fallback_kind() -> None:
    mgr, io, _, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "off"
    mgr.load([{**loop_plan(), "rev": 2}])
    mgr.last_good["loop"] = {**ramp_plan(id="loop"), "enabled": True, "rev": 1}
    mgr.start()
    io.set("input_boolean.yaac_test_a", "on")
    entry = mgr.log.query(kind="plan")[-1]
    assert entry["text"].startswith("fallback: ") and entry["new"] == 1
    assert [e["text"] for e in mgr.log.query(kind="plan")][:-1] == ["started"]


def test_block_error_logged_once_per_transition(monkeypatch: pytest.MonkeyPatch) -> None:
    mgr, io, _, _ = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True}])
    mgr.start()
    block = mgr.get("p").runtime.blocks["r"]  # type: ignore[union-attr]

    def boom(*_a: Any) -> dict[str, Any]:
        raise RuntimeError("bad")

    monkeypatch.setattr(block, "execute", boom)
    io.set(SRC, "4")
    io.set(SRC, "5")
    errors = mgr.log.query(kind="block_error")
    assert [(e["block"], e["text"], e["trigger"]) for e in errors] == [
        ("r", "RuntimeError: bad", f"entity:{SRC}")
    ]


def test_limits_entries_and_bytes_whichever_first() -> None:
    log, _ = _log(maxlen=10)
    log.set_limits(10, 10_000_000)
    for i in range(15):
        log.add("write", plan="p", entity="e.x", new=i)
    assert len(log.entries) == 10 and log.entries[0]["seq"] == 6  # count limit
    last4 = sum(list(log._sizes)[-4:])
    log.set_limits(10, last4)  # shrinking trims at once, the oldest first
    assert [e["seq"] for e in log.entries] == [12, 13, 14, 15]
    assert log.size <= log.max_bytes
    assert log.counts_for_plan("p")["total"] == 15  # counters are not affected
    log.set_limits(50, 10_000_000)  # growing keeps what is there
    assert len(log.entries) == 4
    log.add("text", text="x" * 50)
    assert len(log.entries) == 5
    log.set_limits(50, 10)  # a single entry larger than the limit is not kept either
    assert list(log.entries) == [] and log.size == 0


def test_restore_respects_the_byte_limit() -> None:
    big, _ = _log()
    for _ in range(20):
        big.add("write", plan="p", text="y" * 100)
    small = EventLog(FakeClock().wall, maxlen=1000, max_bytes=big.size // 2)
    small.restore(big.export())
    assert 0 < len(small.entries) < 20 and small.entries[-1]["seq"] == 20
    assert small.size <= small.max_bytes
    small.clear()
    assert small.size == 0
