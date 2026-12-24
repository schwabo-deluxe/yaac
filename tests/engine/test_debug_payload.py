"""Debug payloads (``engine/debug.py``) from a running manager and its recorder: the block trace
with source rows, constants and neighbours, entity subjects, adapters, deltas and the export."""

from __future__ import annotations

import json

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.debug import (
    build_delta,
    build_payload,
    delta_empty,
    export_payload,
    meta_view,
    neighbours,
    subject_blocks,
)

from .test_debug_tap import BIN, OUT, PRES, START, Rig

SUBJ = {"kind": "block", "plan": "p", "block": "n"}


def rig() -> Rig:
    cal.configure(None, 52.5, 13.4)
    r = Rig(with_recorder=True)
    r.io.set(BIN, "on")
    r.clock.advance(10)
    r.io.set(BIN, "off")
    return r


def test_block_payload_has_source_rows_const_and_neighbours() -> None:
    r = rig()
    assert r.rec is not None
    p = build_payload(r.mgr, r.rec, SUBJ)
    json.dumps(p)  # plain JSON, NaN-free
    assert p["format"] == "yaac-debug/1" and p["subject"] == SUBJ and p["start"] < p["end"]
    (b,) = p["blocks"]
    ports = {x["key"]: x for x in b["ports"]}
    assert ports["p/n#OUT"]["v"] == [1, 0, 1] or ports["p/n#OUT"]["v"][-1] == 1
    assert ports["p/n#IN"]["source"] == {"plan": "p", "block": "b", "port": "OUT"}
    assert ports["p/n#IN"]["v"][-1] == 0 and ports["p/n#IN"]["dir"] == "in"
    assert b["neighbours"]["in"][0]["from"] == {
        "plan": "p", "block": "b", "port": "OUT", "title": "b", "type": "IN_BOOL",
        "pname": "Output", "tname": "Binary input",
    }  # fmt: skip
    assert b["neighbours"]["out"][0]["to"][0]["block"] == "o"
    assert b["status"]["v"][0] == "ok" and b["sheet"] is None and b["plan_name"] == "P"
    assert len(p["sun"]) >= 1 and all(len(x) == 2 for x in p["sun"])
    ton = build_payload(r.mgr, r.rec, {**SUBJ, "block": "ton"})["blocks"][0]
    pt = next(x for x in ton["ports"] if x["port"] == "PT")
    assert pt["const"] == 5.0 and pt["t"] == []


def test_entity_subject_and_window() -> None:
    r = rig()
    assert r.rec is not None
    p = build_payload(r.mgr, r.rec, {"kind": "entity", "entity": BIN}, start=START + 5)
    assert [b["block"] for b in p["blocks"]] == ["b"]
    out = next(x for x in p["blocks"][0]["ports"] if x["port"] == "OUT")
    assert out["t"][0] <= START + 5 and out["v"][-1] == 0  # a carry-in row before the start
    assert build_payload(r.mgr, r.rec, {"kind": "entity", "entity": "light.none"})["blocks"] == []


def test_blocks_subject_stacks_blocks_dedups_and_caps() -> None:
    r = rig()
    assert r.rec is not None
    items = [{"plan": "p", "block": "n"}, {"plan": "p", "block": "o"}, {"plan": "p", "block": "n"}]
    subj = {"kind": "blocks", "items": items}
    p = build_payload(r.mgr, r.rec, subj)
    json.dumps(p)
    assert [b["block"] for b in p["blocks"]] == ["n", "o"]
    many = {"kind": "blocks", "items": [{"plan": "p", "block": f"x{i}"} for i in range(9)]}
    assert len(subject_blocks(r.mgr, many)) == 6
    d = build_delta(r.mgr, r.rec, subj, 0)
    assert {b["block"] for b in d["blocks"]} == {"n", "o"}
    assert export_payload(r.mgr, r.rec, subj, "en", "1")["log"] is not None


def test_adapter_payload_has_meta_rendered_state_and_current() -> None:
    r = rig()
    assert r.rec is not None
    r.io.set(PRES, "on")
    r.clock.advance(2)
    p = build_payload(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "la"}, lang="de")
    ad = p["blocks"][0]["adapter"]
    assert ad["kind"] == "lamp" and ad["v"] == 1
    f = {x["port"]: x for x in ad["fields"]}
    assert f["cmd_bri"]["meta"] == {
        "kind": "line",
        "group": "bri",
        "label": "Set",
        "unit": "%",
    }
    assert f["cmd_col"]["enc"] == "text" and f["owner"]["meta"]["kind"] == "lane"
    assert "why_text" in ad["state"]["v"][-1] and ad["current"]["owner"] == "p/m:1"
    assert (
        ad["current"]["why_text"].startswith("Anspruch") or "Priorität" in ad["current"]["why_text"]
    )
    m = build_payload(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "m"})["blocks"][0]
    assert m["adapter"]["kind"] == "scene_mgr" and "time" in m["adapter"]["current"]
    assert (
        m["neighbours"]["links"]
        == [{"plan": "p", "block": "la", "title": "p / la", "domain": "lamp", "dir": "target"}]
        or m["neighbours"]["links"][0]["dir"] == "target"
    )
    la = build_payload(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "la"})["blocks"][0]
    assert (
        la["neighbours"]["links"][0]["dir"] == "source"
        and la["neighbours"]["links"][0]["block"] == "m"
    )


def test_delta_has_only_new_rows_and_current() -> None:
    r = rig()
    assert r.rec is not None
    seq = r.rec.seq
    r.io.set(BIN, "on")
    d = build_delta(r.mgr, r.rec, SUBJ, seq)
    assert d["delta"] is True and d["seq"] == r.rec.seq > seq
    (b,) = d["blocks"]
    assert [p["key"] for p in b["ports"]] == ["p/n#IN", "p/n#OUT"] or {
        p["key"] for p in b["ports"]
    } == {
        "p/n#IN",
        "p/n#OUT",
    }
    assert b["adapter"] is None
    assert build_delta(r.mgr, r.rec, SUBJ, r.rec.seq)["blocks"][0]["ports"] == []
    dl = build_delta(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "la"}, 0)
    assert dl["blocks"][0]["adapter"]["current"] is not None


def test_meta_view_strips_the_rows() -> None:
    r = rig()
    assert r.rec is not None
    b = build_payload(r.mgr, r.rec, SUBJ)["blocks"][0]
    v = meta_view(b)
    assert all(p["t"] == [] and p["v"] == [] for p in v["ports"]) and v["status"] == {
        "t": [],
        "v": [],
    }
    assert [p["key"] for p in v["ports"]] == [p["key"] for p in b["ports"]]


def test_export_adds_metas_log_and_version() -> None:
    r = rig()
    assert r.rec is not None
    e = export_payload(r.mgr, r.rec, SUBJ, "en", "9.9.9")
    assert e["version"] == "9.9.9" and e["exported"] == r.rec.now() and "p" in e["metas"]
    assert e["metas"]["p"][0][1]["blocks"]["n"]["type"] == "NOT"
    json.dumps(e)
    o = export_payload(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "o"}, "en", "1")
    assert isinstance(o["log"], list)


def test_writes_are_markers_of_the_recording() -> None:
    """The writes of a block are plan events of the recording (24 h), not read from the
    event log (2000 entries of all plans)."""
    r = rig()
    assert r.rec is not None
    r.clock.advance(10)
    r.io.set(BIN, "on")
    r.clock.advance(10)
    r.io.set(BIN, "off")
    kinds = [
        e
        for e in build_payload(r.mgr, r.rec, {"kind": "block", "plan": "p", "block": "o"})["events"]
        if e[1] == "write"
    ]
    assert kinds and all(e[2]["block"] == "o" and e[2]["entity"] == OUT for e in kinds)
    # the entity subject shows the same markers once (no second copy from the event log)
    ent = build_payload(r.mgr, r.rec, {"kind": "entity", "entity": OUT})["events"]
    assert [e for e in ent if e[1] == "write"] == kinds
    # another block does not see them
    other = build_payload(r.mgr, r.rec, SUBJ)["events"]
    assert not [e for e in other if e[1] == "write"]


def test_delta_empty_tells_a_delta_without_news() -> None:
    r = rig()
    assert r.rec is not None
    d = build_delta(r.mgr, r.rec, SUBJ, r.rec.seq)
    assert delta_empty(d)
    seq = r.rec.seq
    r.io.set(BIN, "on")
    assert not delta_empty(build_delta(r.mgr, r.rec, SUBJ, seq))


def test_neighbours_of_an_unknown_block_are_empty() -> None:
    r = rig()
    assert neighbours(r.mgr, None, "p", "zz") == {"in": [], "out": [], "links": [], "refs": []}


def test_neighbour_without_title_gets_a_readable_name() -> None:
    from custom_components.yaac.engine.debug import _ref

    meta = {"blocks": {"a": {"type": "PID", "title": ""}, "j": {"type": "JUMP_IN", "title": "", "mark": "pvg_out"},
                            "t": {"type": "PID", "title": "Valve"}}}  # fmt: skip
    assert _ref(meta, "p", "a", "OUT", "de")["tname"] == "PID-Regler"
    assert _ref(meta, "p", "a", "OUT", "en")["tname"] == "PID controller"
    assert _ref(meta, "p", "j", "OUT", "de")["tname"] == "pvg_out"
    assert "tname" not in _ref(meta, "p", "t", "OUT", "de")  # a titled block keeps its title
