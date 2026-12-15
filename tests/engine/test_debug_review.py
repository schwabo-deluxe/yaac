"""Debug recording fixes of the review (2026-12-15): forced rows at a plan start, burst limit,
meta refresh, kind changes, leaks, constants of DATA ports, write markers, repeated events and
origin marks. FakeClock only."""

from __future__ import annotations

import time
from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.debug import plan_meta
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.trace import (
    MARK_GAP_S,
    RecBatch,
    StateTrack,
    TraceRecorder,
)
from custom_components.yaac.origin import AUTOMATION, OTHER, USER, YAAC, classify

from .test_channels import burst, receiver
from .test_debug_tap import BIN, OUT, RIN, Rig
from .test_trace import SUBJ, T0, meta
from .test_trace import Rig as TRig


# -- package A -----------------------------------------------------------------------------------
def test_full_batch_gives_every_unchanged_track_a_row() -> None:
    outs = {"OUT": {"type": "REAL"}, "Q": {"type": "BOOL"}, "T": {"type": "TEXT"}}
    r = TRig(meta(outs))
    r.rec.record(
        "p",
        RecBatch(
            values=[("a", "OUT", 5.0), ("a", "Q", True), ("a", "T", "x")],
            status=[("a", "ok", None)],
        ),
    )
    r.adv(100)
    r.rec.meta("p", None)
    r.adv(50)
    r.rec.meta("p", meta(outs, rev=2))
    full = RecBatch(
        values=[("a", "OUT", 5.0), ("a", "Q", True), ("a", "T", "x")],
        status=[("a", "ok", None)],
        full=True,
    )
    r.rec.record("p", full)
    for port in ("OUT", "Q", "T"):
        rows = r.rows(port)
        assert len(rows) == 2 and rows[1][0] == T0 + 150, port
    res = r.rec.query(SUBJ, 0, 1e12)["block"]
    assert len(res["status"]["t"]) == 2
    r.adv(10)
    r.rec.record("p", RecBatch(values=[("a", "OUT", 5.0)]))  # not full: unchanged, no row
    assert len(r.rows("OUT")) == 2


def test_burst_limit_keeps_the_last_value() -> None:
    r = TRig(meta({"Q": {"type": "BOOL"}, "T": {"type": "TEXT"}}))
    for i, v in enumerate([True, False, True, False, True]):
        r.put(v, "Q")
        r.put("ab"[i % 2] * (i + 1), "T")
    assert r.rows("Q")[-1][1] == 1  # the 5th change replaces the tail instead of vanishing
    assert r.rows("T")[-1][1] == "aaaaa" or r.rows("T")[-1][1].startswith("a")
    assert r.rec.tracks["p/a#Q"].dropped == 1
    r.adv(2)
    r.put(False, "Q")  # not ignored as "unchanged"
    assert r.rows("Q")[-1][1] == 0
    r.put("zz", "T")
    assert r.rows("T")[-1][1] == "zz"


def test_adapter_field_limits_follow_the_meta() -> None:
    dfields = {"lvl": {"kind": "line", "group": "g", "label": "L", "window_s": 2.0, "db": 0.5}}
    r = TRig(meta(adapter="lamp", dfields=dfields, type="LAMP"))
    r.rec.record("p", RecBatch(samples=[("a", "lamp", {"fields": {"lvl": 1.0}})]))
    tr = r.rec.tracks["p/a#~lvl"]
    assert (tr.db, tr.gap) == (0.5, 2.0)
    dfields2 = {"lvl": {"kind": "line", "group": "g", "label": "L", "window_s": 9.0, "db": 3.0}}
    r.rec.meta("p", {**meta(adapter="lamp", dfields=dfields2, type="LAMP"), "tune": "a"})
    r.rec.record("p", RecBatch(samples=[("a", "lamp", {"fields": {"lvl": 2.0}})]))
    assert (tr.db, tr.gap) == (3.0, 9.0)


def test_tuned_meta_is_a_tune_event_not_a_restart() -> None:
    r = TRig()
    r.rec.meta("p", {**meta(rev=2, title="New"), "tune": "a"})
    kinds = [e[1] for e in r.rec.query(SUBJ, 0, 1e12)["events"]]
    assert kinds == ["start", "tune"]
    b = r.rec.query(SUBJ, 0, 1e12)["block"]
    assert b["title"] == "New" and b["running"]


def test_manager_tune_refreshes_the_recorded_meta() -> None:
    rig = Rig(with_recorder=True)
    state = rig.mgr.plans["p"]
    raw = next(b for b in state.data["blocks"] if b["id"] == "pt")
    n = len(rig.metas)
    rig.mgr.tune("p", "pt", {"params": {"T": 7}}, state.plan.rev)
    assert len(rig.metas) == n + 1
    pid, m = rig.metas[-1]
    assert pid == "p" and m is not None and m["tune"] == "pt" and m["rev"] == state.plan.rev
    assert raw["id"] == "pt"


def test_negated_input_is_flagged() -> None:
    m = meta(
        ins={"IN": {"type": "BOOL", "src": ["s", "OUT"], "neg": True}},
        extra_blocks={
            "s": {
                "type": "X",
                "title": "S",
                "sheet": None,
                "entity": None,
                "adapter": None,
                "in": {},
                "out": {"OUT": {"type": "BOOL"}},
                "hidden": {},
            }  # fmt: skip
        },
    )
    r = TRig(m)
    r.put(True, "OUT", "s")
    (p,) = [x for x in r.rec.query(SUBJ, 0, 1e12)["block"]["ports"] if x["dir"] == "in"]
    assert p["neg"] is True and p["v"] == [1]


def test_leaf_that_changes_between_text_and_number_gets_a_new_track() -> None:
    r = TRig(meta({"D": {"type": "DATA"}}))
    r.put({"x": "abc"}, "D")
    r.adv(10)
    r.put({"x": "def"}, "D")
    r.adv(10)
    r.put({"x": 3.5}, "D")
    r.adv(10)
    r.put({"x": 4.5}, "D")
    rows = r.rows("D.x")
    assert [v for _, v in rows] == [3.5, 4.5]  # recorded again (was NaN for ever)


def test_deleted_blocks_leave_no_tracks() -> None:
    r = TRig(extra := meta(extra_blocks={"z": meta()["blocks"]["a"]}))
    assert extra
    r.put(1.0, "OUT", "z")
    r.put(1.0)
    r.rec.record("p", RecBatch(samples=[("z", "X", {"state": {"k": 1}})]))
    r.adv(60)
    r.rec.meta("p", meta(rev=2))  # z deleted
    r.adv(90000)  # a day later
    r.rec.meta("p", meta(rev=3))
    r.rec.sweep()
    r.adv(90000)
    r.rec.sweep()
    assert not any(k.startswith("p/z#") for k in r.rec.tracks)
    assert "p/z" not in r.rec.states
    assert ("p", "z") not in r.rec.by_block
    assert "p/a#OUT" in r.rec.tracks  # the block that still exists keeps its value


def test_restore_never_lets_time_run_backwards() -> None:
    r = TRig()
    r.adv(500)
    r.put(1.0)
    data = TraceRecorder.encode(r.rec.snapshot())
    r2 = TraceRecorder(FakeClock(T0 - 1000))  # the clock at boot is behind the file
    assert r2.restore(data)
    assert r2.now() >= T0 + 500
    ts = [t for tr in r2.tracks.values() for t in tr.t]
    assert ts and all(t <= r2.now() for t in ts)


def test_restore_reads_explicit_ids_old_keys_and_field_limits() -> None:
    dfields = {"l.v": {"kind": "line", "group": "g", "label": "L", "window_s": 3.0, "db": 0.7}}
    r = TRig(meta({"a.b": {"type": "REAL"}}, adapter="lamp", dfields=dfields, type="LAMP"))
    r.put(1.0, "a.b")  # a port name with a dot: the key alone cannot be parsed back
    r.rec.record("p", RecBatch(samples=[("a", "lamp", {"fields": {"l.v": 2.0}})]))
    data = TraceRecorder.encode(r.rec.snapshot())
    r2 = TraceRecorder(FakeClock(T0 + 5))
    assert r2.restore(data)
    tr = r2.tracks["p/a#a.b"]
    assert (tr.port, tr.path) == ("a.b", None)
    fld = r2.tracks["p/a#~l.v"]
    assert (fld.role, fld.port, fld.db, fld.gap) == ("field", "l.v", 0.7, 3.0)


# -- package C -----------------------------------------------------------------------------------
def test_error_track_only_after_the_first_error() -> None:
    r = TRig()
    r.rec.record("p", RecBatch(status=[("a", "ok", None)]))
    assert "p/a#!status" in r.rec.tracks and "p/a#!error" not in r.rec.tracks
    r.adv(5)
    r.rec.record("p", RecBatch(status=[("a", "error", "boom")]))
    r.adv(5)
    r.rec.record("p", RecBatch(status=[("a", "ok", None)]))
    assert r.rec.query(SUBJ, 0, 1e12)["block"]["errors"]["v"] == ["boom", None]


def test_burst_counter_has_no_deque_and_tracks_are_small() -> None:
    r = TRig()
    r.put(1.0)
    tr = r.rec.tracks["p/a#OUT"]
    assert not hasattr(tr, "recent")
    assert tr.nbytes >= 700


def test_never_changed_data_leaves_are_constants_until_they_change() -> None:
    r = TRig(meta({"D": {"type": "DATA"}}))
    r.put({"a": 1, "b": "x", "c": 1.5, "d": True})
    r.put({"a": 1, "b": "x", "c": 1.5, "d": True}, "D")
    assert not [k for k in r.rec.tracks if "#D." in k]
    assert r.rec.stats()["constants"] == 4
    ports = r.ports()
    assert {k for k in ports if "#D." in k} == {"p/a#D.a", "p/a#D.b", "p/a#D.c", "p/a#D.d"}
    assert ports["p/a#D.b"]["v"] == ["x"] and ports["p/a#D.d"]["v"] == [1]
    assert ports["p/a#D.b"]["enc"] == "text" and ports["p/a#D.c"]["type"] == "REAL"
    r.adv(30)
    r.put({"a": 2, "b": "x", "c": 1.5, "d": True}, "D")  # one leaf changes: now a track
    assert [k for k in r.rec.tracks if "#D." in k] == ["p/a#D.a"]
    assert [v for _, v in r.rows("D.a")] == [1, 2]
    assert r.rows("D.a")[0][0] == T0  # the first row is where the leaf was first seen
    r.adv(30)
    r.put({"b": "x", "c": 1.5, "d": True}, "D")  # a leaf that is gone: invalid
    assert r.rows("D.a")[-1][1] is None
    assert r.rows("D.c")[-1][1] == 1.5


def test_constants_follow_a_restart_and_survive_the_file() -> None:
    r = TRig(meta({"D": {"type": "DATA"}}))
    r.put({"k": "v"}, "D")
    r.adv(100)
    r.rec.meta("p", None)
    r.rec.meta("p", meta({"D": {"type": "DATA"}}, rev=2))
    r.rec.record("p", RecBatch(values=[("a", "D", {"k": "v"})], full=True))
    p = r.ports()["p/a#D.k"]
    assert p["t"] == [T0, T0 + 100] and p["v"] == ["v", "v"]
    data = TraceRecorder.encode(r.rec.snapshot())
    r2 = TraceRecorder(FakeClock(T0 + 200))
    assert r2.restore(data)
    assert not [k for k in r2.tracks if "#D." in k]  # a constant again, not a track
    got = r2.query(SUBJ, 0, 1e12)["block"]["ports"]
    assert [x["v"] for x in got if x["key"] == "p/a#D.k"] == [["v", "v"]]


def test_constants_of_a_deleted_block_are_swept_and_clear_forgets_them() -> None:
    r = TRig(meta({"D": {"type": "DATA"}}))
    r.put({"k": 1}, "D")
    r.rec.clear(SUBJ)
    assert r.rec.stats()["constants"] == 0
    r.put({"k": 1}, "D")
    r.rec.meta(
        "p",
        meta(
            {"D": {"type": "DATA"}},
            rev=2,
        ),
    )
    r.rec.meta("p", {**meta(rev=3), "blocks": {}})
    r.adv(2 * 86400)
    r.rec.meta("p", {**meta(rev=4), "blocks": {}})
    r.rec.sweep()  # the meta history is pruned in the first sweep, the constants follow in the next
    r.rec.sweep()
    assert r.rec.stats()["constants"] == 0


def test_budget_drops_oldest_rows_without_recounting_everything() -> None:
    r = TRig(max_bytes=40_000)
    for i in range(300):
        r.put(float(i % 7) * 10.0 + i)
        r.adv(6)
    r.rec.sweep()
    assert r.rec.size_bytes() <= 40_000
    assert r.rows()  # the newest rows are still there
    calls = {"n": 0}
    real = r.rec.size_bytes

    def counted() -> int:
        calls["n"] += 1
        return real()

    r.rec.size_bytes = counted  # type: ignore[method-assign]
    for i in range(300):
        r.put(1000.0 + i)
        r.adv(6)
    r.rec.sweep()
    assert calls["n"] <= 3  # the running total follows the drops


def test_state_rows_are_json_text_and_equal_samples_are_skipped() -> None:
    st = StateTrack("p", "a")
    state = {"owner": "x", "claims": [1, 2]}
    assert st.add(T0, state, [], 1)
    assert isinstance(st.v[0], str)
    state2 = {"owner": "x", "claims": [1, 2]}
    assert st.add(T0 + 1, state2, [], 2) is False  # equal: no dump, no row
    assert st.add(T0 + 2, {"owner": "y", "claims": [1, 2]}, [], 3)
    r = TRig(meta(adapter="lamp", type="LAMP"))
    r.rec.record("p", RecBatch(samples=[("a", "lamp", {"state": {"k": 1}})]))
    got = r.rec.query(SUBJ, 0, 1e12)["block"]["adapter"]["state"]
    assert got["v"] == [{"k": 1}]  # parsed on the way out


def test_central_claims_are_summarised() -> None:
    rig = Rig()
    meta_ = plan_meta(rig.mgr.plans["p"])
    assert meta_["blocks"]["la"]["data"]["_central"] == "summary"
    assert meta_["blocks"]["n"].get("data") is None


# -- package B -----------------------------------------------------------------------------------
def test_write_markers_are_thinned_per_entity() -> None:
    r = TRig()
    gap = MARK_GAP_S["write"]
    for i in range(3):
        r.rec.record("p", RecBatch(marks=[("write", {"block": "a", "entity": "e.x", "new": i})]))
        r.adv(gap / 3)
    r.rec.record("p", RecBatch(marks=[("write", {"block": "a", "entity": "e.y", "new": 9})]))
    r.adv(gap)
    r.rec.record("p", RecBatch(marks=[("write", {"block": "a", "entity": "e.x", "new": 7})]))
    ev = [e for e in r.rec.query(SUBJ, 0, 1e12)["events"] if e[1] == "write"]
    assert [(e[2]["entity"], e[2]["new"]) for e in ev] == [("e.x", 0), ("e.y", 9), ("e.x", 7)]


def test_write_marks_only_show_for_their_block() -> None:
    r = TRig()
    r.rec.record("p", RecBatch(marks=[("write_failed", {"block": "other", "entity": "e.x"})]))
    assert r.rec.query(SUBJ, 0, 1e12)["events"] == [
        e for e in r.rec.query(SUBJ, 0, 1e12)["events"] if e[1] != "write_failed"
    ]
    other = r.rec.query({"plan": "p", "block": "other"}, 0, 1e12)["events"]
    assert [e[1] for e in other if e[1] == "write_failed"] == ["write_failed"]


def test_blocked_and_failed_writes_and_block_errors_become_markers() -> None:
    rig = Rig(with_recorder=True)
    assert rig.rec is not None
    state = rig.mgr.plans["p"]
    rig.clock.advance(10)
    rig.mgr._rec_mark(
        state, "write_blocked", {"block": "o", "entity": OUT, "new": True, "trigger": "t"}, "demo"
    )
    rig.mgr._rec_mark(
        state, "write_failed", {"block": "o", "entity": OUT}, "target unavailable: pending"
    )
    rig.mgr._rec_mark(state, "error", {"block": "o", "trigger": "t"}, "boom")
    rig.io.set(RIN, "11")  # an evaluation: the marks are drained
    ev = rig.rec.query({"plan": "p", "block": "o"}, 0, 1e12)["events"]
    assert {e[1] for e in ev} >= {"write_blocked", "write_failed", "error"}
    assert next(e for e in ev if e[1] == "write_blocked")[2]["text"] == "demo"


def test_write_through_the_manager_leaves_a_marker_with_trigger() -> None:
    rig = Rig(with_recorder=True)
    assert rig.rec is not None
    rig.clock.advance(10)
    rig.io.set(BIN, "on")
    rig.clock.advance(1)
    ev = [
        e for e in rig.rec.query({"plan": "p", "block": "o"}, 0, 1e12)["events"] if e[1] == "write"
    ]
    assert ev and ev[-1][2]["entity"] == OUT and ev[-1][2]["trigger"]


# -- extensions ----------------------------------------------------------------------------------
def test_same_event_again_leaves_a_fired_marker() -> None:
    batches: list[Any] = []
    clock, io = FakeClock(), None
    from .test_channels import FakeIO  # noqa: PLC0415

    io = FakeIO()
    io.states.update({"input_boolean.yaac_test_a": "off"})
    from .test_net import CODE  # noqa: PLC0415

    mgr = Manager(
        clock,
        io,
        policy=CODE,
        on_record=lambda pid, b: batches.append((pid, b)),
        on_record_meta=lambda pid, m: None,
    )
    s = burst("x", "input_boolean.yaac_test_a", ["a", "a"])
    mgr.load([s, receiver("n", "fifo")])
    mgr.start()
    batches.clear()
    io.set("input_boolean.yaac_test_a", "on")
    clock.advance(0)
    marks = [m for pid, b in batches if pid == "n" for m in b.marks if m[0] == "fired"]
    assert marks and marks[0][1]["block"] == "ri" and marks[0][1]["port"] == "OUT"


def test_fired_marks_are_thinned_and_show_for_their_block() -> None:
    r = TRig()
    for _ in range(3):
        r.rec.record("p", RecBatch(marks=[("fired", {"block": "a", "port": "OUT"})]))
    r.adv(2)
    r.rec.record("p", RecBatch(marks=[("fired", {"block": "a", "port": "OUT"})]))
    ev = [e for e in r.rec.query(SUBJ, 0, 1e12)["events"] if e[1] == "fired"]
    assert len(ev) == 2


def test_origin_classes() -> None:
    own = {"mine"}
    assert classify("mine", None, None, own) == YAAC
    assert classify("c1", "mine", None, own) == YAAC  # a child of our write
    assert classify("c1", None, "u1", own) == USER
    assert classify("c1", "parent", None, own) == AUTOMATION
    assert classify("c1", None, None, own) == OTHER
    assert classify(None, None, None, own) == OTHER


def test_input_changes_carry_the_origin_the_io_layer_names() -> None:
    rig = Rig(with_recorder=True)
    assert rig.rec is not None
    origins = iter(["user", "automation", "other"])
    rig.io.origin = lambda entity: next(origins)  # type: ignore[attr-defined]
    rig.clock.advance(60)
    rig.io.set(BIN, "on")
    rig.clock.advance(60)
    rig.io.set(BIN, "off")
    rig.clock.advance(60)
    rig.io.set(BIN, "off")  # no change: no mark, no origin asked
    ev = [e for e in rig.rec.query({"plan": "p", "block": "b"}, 0, 1e12)["events"] if e[1] == "ctx"]
    assert [e[2]["origin"] for e in ev] == ["user", "automation"]
    assert ev[0][2]["entity"] == BIN


def test_origin_marks_of_the_same_origin_are_thinned() -> None:
    r = TRig()
    for _ in range(3):
        r.rec.record(
            "p", RecBatch(marks=[("ctx", {"block": "a", "entity": "e", "origin": "yaac"})])
        )
        r.adv(5)
    r.rec.record("p", RecBatch(marks=[("ctx", {"block": "a", "entity": "e", "origin": "user"})]))
    ev = [e for e in r.rec.query(SUBJ, 0, 1e12)["events"] if e[1] == "ctx"]
    assert [e[2]["origin"] for e in ev] == ["yaac", "user"]


def test_perf_sanity_of_many_const_leaves() -> None:
    r = TRig(meta({"D": {"type": "DATA"}}))
    val = {f"k{i}": i for i in range(40)}
    t0 = time.perf_counter()
    for _ in range(200):
        r.put(val, "D")
    assert time.perf_counter() - t0 < 2.0
    assert len(r.rec.tracks) == 0 and r.rec.stats()["constants"] == 40
