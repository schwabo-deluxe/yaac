"""The debug recorder (``engine/trace.py``): thinning, coalescing, flattening, budget,
persistence. FakeClock only."""

from __future__ import annotations

import json
import math
from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.trace import (
    RecBatch,
    TraceRecorder,
    flatten,
    summarise,
)

T0 = 1_800_000_000.0
SUBJ = {"plan": "p", "block": "a"}


def meta(
    outs: dict[str, Any] | None = None,
    ins: dict[str, Any] | None = None,
    rev: int = 1,
    extra_blocks: dict[str, Any] | None = None,
    **entry: Any,
) -> dict[str, Any]:
    outs = outs if outs is not None else {"OUT": {"type": "REAL"}}
    blocks = {
        "a": {
            "type": "X",
            "title": "A",
            "sheet": None,
            "entity": None,
            "adapter": None,
            "in": ins or {},
            "out": outs,
            "hidden": {},
            **entry,
        },  # fmt: skip
        **(extra_blocks or {}),
    }
    return {"plan": "p", "name": "P", "rev": rev, "sheets": {}, "blocks": blocks}


class Rig:
    def __init__(self, m: dict[str, Any] | None = None, **kw: Any) -> None:
        self.clock = FakeClock(T0)
        self.rec = TraceRecorder(self.clock, **kw)
        self.rec.meta("p", m or meta())

    def put(self, v: Any, port: str = "OUT", bid: str = "a") -> None:
        self.rec.record("p", RecBatch(values=[(bid, port, v)]))

    def ports(self, bid: str = "a", **kw: Any) -> dict[str, dict[str, Any]]:
        res = self.rec.query({"plan": "p", "block": bid}, 0, 1e12, **kw)
        return {p["key"]: p for p in res["block"]["ports"]}

    def rows(self, port: str = "OUT", bid: str = "a") -> list[tuple[float, Any]]:
        p = self.ports(bid)[f"p/{bid}#{port}"]
        return list(zip(p["t"], p["v"], strict=True))

    def adv(self, s: float) -> None:
        self.clock.advance(s)


def test_real_deadband_default_and_unit() -> None:
    r = Rig()
    r.put(100.0)
    r.adv(10)
    r.put(100.1)  # 0.2 % of 100 = 0.2: inside
    r.adv(10)
    r.put(100.5)
    assert [v for _, v in r.rows()] == [100.0, 100.5]
    r2 = Rig(meta({"OUT": {"type": "REAL", "unit": "%"}}))
    r2.put(50.0)
    r2.adv(10)
    r2.put(50.19)
    r2.adv(10)
    r2.put(50.25)
    assert [v for _, v in r2.rows()] == [50.0, 50.25]
    r3 = Rig(meta({"OUT": {"type": "REAL", "unit": "W"}}))
    r3.put(1000.0)
    r3.adv(10)
    r3.put(1009.0)  # +-max(5, 1 %) = 10
    r3.adv(10)
    r3.put(1011.0)
    assert [v for _, v in r3.rows()] == [1000.0, 1011.0]


def test_real_min_interval_coalesces_until_sweep() -> None:
    r = Rig()
    r.put(1.0)
    r.adv(1)
    r.put(2.0)  # inside the 5 s window: pending
    r.adv(1)
    r.put(3.0)  # still pending, value and time replaced
    rows = r.rows()
    assert [v for _, v in rows] == [1.0, 3.0]  # the live query shows the pending tail
    first_pending_t = rows[-1][0]
    assert first_pending_t == T0 + 2
    p = r.rec.tracks["p/a#OUT"]
    assert len(p.t) == 1  # nothing committed yet
    r.adv(10)
    r.rec.sweep()
    assert len(p.t) == 2 and p.pend is None
    assert r.rows()[-1] == (first_pending_t, 3.0)


def test_real_back_to_committed_value_drops_the_pending_row() -> None:
    r = Rig()
    r.put(1.0)
    r.adv(1)
    r.put(2.0)
    r.adv(1)
    r.put(1.0)
    r.adv(10)
    r.rec.sweep()
    assert [v for _, v in r.rows()] == [1.0]


def test_invalid_is_recorded_at_once() -> None:
    r = Rig()
    r.put(1.0)
    r.adv(1)
    r.put(None)
    assert [v for _, v in r.rows()] == [1.0, None]


def test_bool_pulses_survive_and_burst_limit() -> None:
    r = Rig(meta({"OUT": {"type": "BOOL"}}))
    for v in (True, False, True):
        r.put(v)
        r.adv(0.3)
    assert [v for _, v in r.rows()] == [1, 0, 1]
    tr = r.rec.tracks["p/a#OUT"]
    for i in range(20):  # 20 changes within 2 s: at most 4 rows per second
        r.put(bool(i % 2))
        r.adv(0.1)
    assert tr.dropped > 0
    assert len(tr.t) < 3 + 20


def test_int_exact_no_deadband() -> None:
    r = Rig(meta({"OUT": {"type": "INT"}}))
    r.put(1000)
    r.adv(10)
    r.put(1001)
    r.adv(10)
    r.put(1001)
    assert [v for _, v in r.rows()] == [1000, 1001]


def test_text_change_only() -> None:
    r = Rig(meta({"OUT": {"type": "TEXT"}}))
    r.put("a")
    r.adv(10)
    r.put("a")
    r.adv(10)
    r.put("b" * 300)
    r.adv(10)
    r.put(None)
    v = [x for _, x in r.rows()]
    assert v == ["a", "b" * 200, None]
    assert r.ports()["p/a#OUT"]["enc"] == "text"


def test_flatten_limits() -> None:
    assert flatten({"a": 1, "b": {"c": "x", "d": {"e": 2}}}) == {"a": 1, "b.c": "x", "b.d.e": 2}
    deep = flatten({"a": {"b": {"c": {"d": 1}}}})
    assert deep == {"#rest": 1}  # depth 3 is the limit
    lst = flatten({"l": [1, 2, 3, 4, 5, 6], "n": []})
    assert lst["l.#len"] == 6 and lst["l.3"] == 4 and "l.4" not in lst and lst["n.#len"] == 0
    big = flatten({f"k{i}": i for i in range(55)})
    assert len([k for k in big if k != "#rest"]) == 40 and big["#rest"] == 15
    assert flatten([{"x": 1}, 2]) == {"#len": 2, "1": 2, "#rest": 1}
    assert flatten(5) == {"": 5}


def test_summarise_size_and_hash() -> None:
    a, b = summarise({"x": [1, 2]}), summarise({"x": [1, 3]})
    assert a["#size"] == b["#size"] and a["#hash"] != b["#hash"] and len(a["#hash"]) == 8


def test_data_port_leaves_become_tracks_and_vanish_as_invalid() -> None:
    r = Rig(meta({"OUT": {"type": "DATA"}}))
    r.put({"a": 1.5, "b": {"c": "x"}, "on": True})
    r.adv(10)
    r.put({"a": 1.5, "on": False})
    ports = r.ports()
    assert set(ports) == {"p/a#OUT.a", "p/a#OUT.b.c", "p/a#OUT.on"}
    assert ports["p/a#OUT.b.c"]["v"] == ["x", None]
    assert ports["p/a#OUT.on"]["v"] == [1, 0] and ports["p/a#OUT.on"]["type"] == "BOOL"
    assert ports["p/a#OUT.a"]["path"] == "a" and ports["p/a#OUT.a"]["port"] == "OUT"


def test_data_summary_and_off_modes() -> None:
    r = Rig(
        meta({"OUT": {"type": "DATA"}, "B": {"type": "DATA"}}, data={"OUT": "summary", "B": "off"})
    )
    r.put({"x": [1, 2, 3]})
    r.put({"y": 1}, port="B")
    ports = r.ports()
    assert set(ports) == {"p/a#OUT.#size", "p/a#OUT.#hash"}


def test_record_off_and_coarse() -> None:
    r = Rig(meta(record="off"))
    r.put(1.0)
    assert r.ports() == {}
    r = Rig(meta(record="coarse"))
    r.put(1.0)
    r.adv(10)
    r.put(2.0)  # coarse: at most one row a minute
    assert len(r.rec.tracks["p/a#OUT"].t) == 1
    assert r.ports()["p/a#OUT"]["coarse"] is True
    r.adv(60)
    r.rec.sweep()
    assert len(r.rec.tracks["p/a#OUT"].t) == 2


def test_coarse_ports_of_a_block() -> None:
    r = Rig(meta({"OUT": {"type": "REAL"}, "ET": {"type": "REAL"}}, coarse=["ET"]))
    r.put(1.0, "OUT")
    r.put(1.0, "ET")
    ports = r.ports()
    assert "coarse" not in ports["p/a#OUT"] and ports["p/a#ET"]["coarse"] is True


def test_prune_keeps_a_carry_in_row() -> None:
    r = Rig()
    r.put(1.0)
    r.adv(3600)
    r.put(2.0)
    r.adv(3600)
    r.put(3.0)
    r.adv(86400 - 3000)  # the first two rows are older than 24 h now
    r.rec.sweep()
    t = r.rec.tracks["p/a#OUT"]
    assert list(t.v) == [2.0, 3.0]  # one carry-in row before the horizon
    r.adv(90000)
    r.rec.sweep()
    assert list(r.rec.tracks["p/a#OUT"].v) == [3.0]  # the last value stays as the carry-in
    q = r.rec.query(SUBJ, r.rec.now() - 100, r.rec.now())["block"]["ports"][0]
    assert q["v"] == [3.0]


def test_decimation_keeps_min_max_and_sets_agg_t0() -> None:
    r = Rig(decimate_rows=50)
    for i in range(300):
        r.put(float(i % 7) * 10)
        r.adv(7)
    r.adv(3 * 3600)
    r.rec.sweep()
    tr = r.rec.tracks["p/a#OUT"]
    assert tr.agg_t0 is not None
    old = [v for t, v in zip(tr.t, tr.v, strict=True) if t < tr.agg_t0]
    assert min(old) == 0.0 and max(old) == 60.0
    assert len(tr.t) < 300
    assert r.ports()["p/a#OUT"]["agg_t0"] == tr.agg_t0


def test_cap_escalation_and_warning() -> None:
    r = Rig(max_bytes=4000, decimate_rows=10_000)
    for i in range(400):
        r.put(float(i))
        r.adv(6)
    r.adv(7 * 3600)
    r.rec.sweep()
    st = r.rec.stats()
    assert st["bytes"] <= 4000
    assert st["warnings"] and "memory cap" in st["warnings"][0]
    evs = [e for e in r.rec.events["p"] if e[1] == "stats"]
    assert len(evs) == 1


def test_meta_history_splits_inputs_at_a_rewire() -> None:
    src_meta = {
        "b": {"type": "X", "title": "B", "sheet": None, "entity": None, "adapter": None,
              "in": {}, "out": {"OUT": {"type": "REAL"}}, "hidden": {}},
        "c": {"type": "X", "title": "C", "sheet": None, "entity": None, "adapter": None,
              "in": {}, "out": {"OUT": {"type": "REAL"}}, "hidden": {}},
    }  # fmt: skip
    m1 = meta(ins={"IN": {"type": "REAL", "src": ["b", "OUT"]}}, extra_blocks=src_meta)
    r = Rig(m1)
    r.put(1.0, bid="b")
    r.put(100.0, bid="c")
    r.adv(100)
    r.put(2.0, bid="b")
    r.adv(100)
    r.rec.meta("p", None)
    r.adv(10)
    m2 = meta(ins={"IN": {"type": "REAL", "src": ["c", "OUT"]}}, extra_blocks=src_meta, rev=2)
    r.rec.meta("p", m2)
    r.adv(10)
    r.put(101.0, bid="c")
    ins = {k: p for k, p in r.ports().items() if p["dir"] == "in"}
    assert len(ins) == 2
    cur = ins["p/a#IN"]
    old = next(p for k, p in ins.items() if k != "p/a#IN")
    assert cur["source"]["block"] == "c" and cur["v"][-1] == 101.0
    assert old["source"]["block"] == "b" and old["v"] == [1.0, 2.0]
    assert old["key"].startswith("p/a#IN@")
    kinds = [e[1] for e in r.rec.events["p"]]
    assert kinds == ["start", "stop", "save", "start"]


def test_const_input_has_no_rows() -> None:
    r = Rig(meta(ins={"K": {"type": "REAL", "src": None, "const": 4.5}}))
    p = r.ports()["p/a#K"]
    assert p["const"] == 4.5 and p["t"] == [] and p["dir"] == "in" and "source" not in p


def test_stopped_meta_marks_a_gap_and_ignores_records() -> None:
    r = Rig()
    r.put(1.0)
    r.rec.meta("p", None)
    r.adv(5)
    r.put(2.0)  # the plan does not run: nothing recorded
    assert [v for _, v in r.rows()] == [1.0]
    res = r.rec.query(SUBJ, 0, 1e12)
    assert res["block"]["running"] is False
    assert [e[1] for e in res["events"]] == ["start", "stop"]


def test_since_returns_only_new_rows() -> None:
    r = Rig()
    r.put(1.0)
    seq = r.rec.seq
    r.adv(10)
    r.put(5.0)
    d = r.rec.since(SUBJ, seq)
    assert d["seq"] == r.rec.seq
    ports = {p["key"]: p for p in d["block"]["ports"]}
    assert ports["p/a#OUT"]["v"] == [5.0]
    assert r.rec.since(SUBJ, r.rec.seq)["block"]["ports"][0]["v"] == []
    # a pending value is sent as the last row, a later commit with the same t replaces it
    r.adv(1)
    r.put(9.0)
    s1 = r.rec.seq
    p1 = r.rec.since(SUBJ, seq)["block"]["ports"][0]
    r.adv(20)
    r.rec.sweep()
    p2 = r.rec.since(SUBJ, s1)["block"]["ports"][0]
    assert p1["v"][-1] == 9.0 and p2["v"] == [9.0] and p2["t"][-1] == p1["t"][-1]


def test_time_never_goes_backwards_and_is_rounded() -> None:
    r = Rig()
    r.clock._now = T0 + 100.04
    r.put(1.0)
    r.clock._now = T0 + 50  # the wall clock jumped back
    r.adv(10)
    r.put(2.0)
    ts = [t for t, _ in r.rows()]
    assert ts[0] == round(T0 + 100.04, 1) and ts == sorted(ts)


def test_status_and_error_columns() -> None:
    r = Rig()
    r.rec.record("p", RecBatch(status=[("a", "ok", None)]))
    r.adv(5)
    r.rec.record("p", RecBatch(status=[("a", "error", "boom")]))
    res = r.rec.query(SUBJ, 0, 1e12)["block"]
    assert res["status"]["v"] == ["ok", "error"] and res["errors"]["v"] == [
        "boom"
    ]  # no error track before the first error


def test_marks_become_plan_events() -> None:
    r = Rig()
    r.rec.record("p", RecBatch(marks=[("force", {"block": "a", "port": "OUT", "value": 1})]))
    r.rec.record("p", RecBatch(marks=[("hand", {"block": "zz", "port": "OUT"})]))
    ev = r.rec.query(SUBJ, 0, 1e12)["events"]
    assert [e[1] for e in ev] == ["start", "force"]  # the hand mark belongs to another block


def test_round_trip_snapshot_encode_restore() -> None:
    r = Rig(meta({"OUT": {"type": "REAL"}, "T": {"type": "TEXT"}, "D": {"type": "DATA"}}))
    r.put(123.456)
    r.put("hello", "T")
    r.put({"x": 1}, "D")
    r.rec.record("p", RecBatch(status=[("a", "ok", None)]))
    r.adv(10)
    r.put(130.0)
    r.adv(30)
    snap = r.rec.snapshot()
    data = TraceRecorder.encode(snap)
    assert isinstance(data, bytes)
    clock = FakeClock(T0 + 600)
    r2 = TraceRecorder(clock)
    assert r2.restore(data)
    q = r2.query(SUBJ, 0, 1e12)
    ports = {p["key"]: p for p in q["block"]["ports"]}
    assert ports["p/a#OUT"]["v"][0] == 123.5 and ports["p/a#OUT"]["v"][-1] == 130.0
    assert ports["p/a#T"]["v"] == ["hello"] and ports["p/a#D.x"]["v"] == [1]
    assert q["block"]["status"]["v"] == ["ok"]
    kinds = [e[1] for e in q["events"]]
    assert kinds == ["start", "restart"]
    assert q["block"]["running"] is False  # stopped until the manager starts it again
    # newer than the file: continues to record after a new meta
    r2.meta("p", meta())
    r2.record("p", RecBatch(values=[("a", "OUT", 140.0)]))
    assert r2.query(SUBJ, 0, 1e12)["block"]["ports"][0]["v"][-1] == 140.0


def test_restore_drops_what_is_older_than_the_horizon_and_rejects_garbage() -> None:
    r = Rig()
    r.put(1.0)
    r.adv(10)
    r.put(2.0)
    data = TraceRecorder.encode(r.rec.snapshot())
    r2 = TraceRecorder(FakeClock(T0 + 3 * 86400))
    assert r2.restore(data)
    tr = r2.tracks["p/a#OUT"]
    assert len(tr.t) == 1  # one carry-in row
    assert not TraceRecorder(FakeClock(T0)).restore(b"not gzip")


def test_adapter_fields_state_and_events() -> None:
    dfields = {
        "lvl": {"kind": "line", "group": "g", "label": "L", "window_s": 2.0, "db": 0.5},
        "col": {"kind": "colour", "group": "c", "label": "C"},
        "hand": {"kind": "lane", "group": "h", "label": "H"},
        "@state": {"volatile": ["claims.*.level"]},
    }
    r = Rig(meta(adapter="lamp", dfields=dfields, type="LAMP"))

    def sample(lvl: float, hand: bool, level: float, events: list[Any] | None = None) -> RecBatch:
        return RecBatch(
            samples=[
                (
                    "a",
                    "lamp",
                    {
                        "fields": {"lvl": lvl, "col": ["ct", 3000], "hand": hand},
                        "state": {"owner": "x", "claims": [{"level": {"bri": level}, "k": 1}]},
                        "events": events or [],
                    },
                )
            ]
        )

    r.rec.record("p", sample(10.0, False, 10.0))
    r.adv(10)
    r.rec.record("p", sample(10.2, False, 11.0))  # inside the field deadband, volatile state
    r.adv(10)
    r.rec.record("p", sample(40.0, True, 40.0, [{"kind": "learn", "scene": 3}]))
    ad = r.rec.query(SUBJ, 0, 1e12)["block"]["adapter"]
    f = {x["port"]: x for x in ad["fields"]}
    assert f["lvl"]["v"] == [10.0, 40.0]
    assert f["col"]["enc"] == "text" and f["col"]["v"] == ['["ct",3000]']
    assert f["hand"]["v"] == [0, 1]
    # the volatile level changed only: coalesced, the pending tail is shown (the first row stays)
    assert ad["state"]["v"][0]["claims"][0]["level"]["bri"] == 10.0
    kinds = [e[1] for e in ad["events"]]
    assert kinds == ["hand_on", "learn"] or kinds == ["learn", "hand_on"]
    st = r.rec.states["p/a"]
    assert len(st.t) == 1 and st.pend is not None  # only volatile fields changed: coalesced
    r.adv(310)
    r.rec.sweep()
    assert len(st.t) == 2 and json.loads(st.v[1])["claims"][0]["level"]["bri"] == 40.0


def test_clear_block_and_all() -> None:
    r = Rig()
    r.put(1.0)
    r.rec.clear(SUBJ)
    assert r.ports() == {}
    r.put(2.0)
    r.rec.clear()
    assert r.ports() == {} and r.rec.plan_meta("p") is not None


def test_stats_top_and_nan_handling() -> None:
    r = Rig()
    r.put(float("nan"))
    r.put(1.0)
    st = r.rec.stats()
    assert st["tracks"] == 1 and st["rows"] >= 1 and st["top"][0]["key"] == "p/a#OUT"
    assert not math.isnan(st["bytes"])


def test_sweep_loop_commits_pending_values_on_the_clock() -> None:
    r = Rig()
    r.rec.start()
    r.put(1.0)
    r.adv(1)
    r.put(2.0)  # pending
    tr = r.rec.tracks["p/a#OUT"]
    assert len(tr.t) == 1 and tr.pend is not None
    r.adv(10)  # the sweep ran on the clock
    assert len(tr.t) == 2 and tr.pend is None
    r.rec.close()
    assert r.rec._timer is None
    r.adv(30)  # no more sweeps, nothing fails
