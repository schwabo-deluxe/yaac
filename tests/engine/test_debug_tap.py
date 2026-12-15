"""Debug recording hooks: the runtime tap, the manager's drain after each evaluation, the plan
meta, and that only live plans record (Manager + FakeIO + FakeClock, no Home Assistant)."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from custom_components.yaac.blocks.base import get_block_class
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.debug import entity_blocks, plan_meta, subject_index
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.trace import PlanMeta, RecBatch, TraceRecorder

from .helpers import plan
from .test_manager import FakeIO

START = 1_800_000_000.0
BIN = "input_boolean.yaac_test_b"
RIN = "input_number.yaac_test_in"
OUT = "input_boolean.yaac_test_o"
PRES = "input_boolean.yaac_test_pres"


def p_plan(**extra: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "P",
        "enabled": True,
        "blocks": [
            {"id": "b", "type": "IN_BOOL", "params": {"entity_id": BIN}},
            {"id": "n", "type": "NOT"},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": OUT}},
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": RIN}},
            {"id": "pt", "type": "PT1", "params": {}},
            {"id": "ton", "type": "TON", "params": {"PT": 5}},
            {"id": "note", "type": "NOTE", "params": {}},
            {"id": "pres", "type": "IN_BOOL", "params": {"entity_id": PRES}},
            {"id": "la", "type": "LAMP", "params": {"lamp": "a"}},
            {
                "id": "m",
                "type": "LIGHT_SCENE_MGR",
                "params": {
                    "title": "mgr",
                    "targets": [{"plan": "p", "block": "la"}],
                    "scenes": [
                        {"id": 1, "name": "Motion", "kind": "auto", "lamps": {"a": {"bri": 60}}}
                    ],
                    "t_run_on_s": 10,
                    "auto_scene": {"present": 1, "sleep": 0, "guests": 1, "away": 0, "vacation": 0},
                },
            },
        ],
        "wires": [
            {"from": ["b", "OUT"], "to": ["n", "IN"]},
            {"from": ["n", "OUT"], "to": ["o", "IN"]},
            {"from": ["i", "OUT"], "to": ["pt", "IN"]},
            {"from": ["b", "OUT"], "to": ["ton", "IN"]},
            {"from": ["pres", "OUT"], "to": ["m", "PRES"]},
        ],
        **extra,
    }


class Rig:
    def __init__(self, record: bool = True, with_recorder: bool = False) -> None:
        self.clock = FakeClock(START)
        self.io = FakeIO()
        self.io.set(BIN, "off")
        self.io.set(RIN, "10")
        self.io.set(PRES, "off")
        self.batches: list[tuple[str, RecBatch]] = []
        self.metas: list[tuple[str, PlanMeta | None]] = []
        self.rec = TraceRecorder(self.clock) if with_recorder else None
        kw: dict[str, Any] = {}
        if record:
            kw = {
                "on_record": self._record,
                "on_record_meta": self._meta,
            }
        self.mgr = Manager(self.clock, self.io, **kw)
        self.mgr.load([p_plan()])
        self.mgr.start()

    def _record(self, pid: str, batch: RecBatch) -> None:
        self.batches.append((pid, batch))
        if self.rec is not None:
            self.rec.record(pid, batch)

    def _meta(self, pid: str, meta: PlanMeta | None) -> None:
        self.metas.append((pid, meta))
        if self.rec is not None:
            self.rec.meta(pid, meta)

    @property
    def rt(self) -> Runtime:
        rt = self.mgr.plans["p"].runtime
        assert rt is not None
        return rt


def test_start_sends_the_meta_then_one_full_batch() -> None:
    r = Rig()
    assert [m is not None for _, m in r.metas] == [True]
    meta = r.metas[0][1]
    assert meta is not None and {"b", "n", "o", "la", "m", "note"} <= set(meta["blocks"])
    pid, first = r.batches[0]
    assert pid == "p" and first.full
    assert {(b, p) for b, p, _ in first.values} >= {("b", "OUT"), ("n", "OUT"), ("pt", "OUT")}
    assert {b for b, _, _ in first.status} >= {"b", "n", "la", "m"}
    assert {b for b, _, _ in first.samples} == {"la", "m"}
    assert r.rt.tap is not None and r.rt.tap.empty


def test_one_input_change_records_exactly_the_changed_keys() -> None:
    r = Rig()
    r.batches.clear()
    r.io.set(BIN, "on")
    assert len(r.batches) == 1
    b = r.batches[0][1]
    assert not b.full
    keys = {(bid, port) for bid, port, _ in b.values}
    assert keys == {("b", "OUT"), ("n", "OUT")}
    assert {(bid, port): v for bid, port, v in b.values}[("n", "OUT")] is False
    r.batches.clear()
    r.io.set(BIN, "on")  # no change: nothing
    assert r.batches == []


def test_status_changes_are_captured() -> None:
    r = Rig()
    r.batches.clear()
    r.io.set(BIN, "unavailable")
    st = {bid: (s, e) for _, bat in r.batches for bid, s, e in bat.status}
    assert st["n"][0] == "invalid" and st["b"][0] in ("ok", "invalid")


def test_force_and_hand_leave_marks() -> None:
    r = Rig()
    r.batches.clear()
    r.mgr.force("p", "n", "OUT", True)
    r.mgr.force("p", "n", "OUT", None)
    r.mgr.set_hand("p", "n", "OUT", on=True, value=False)
    marks = [m for _, bat in r.batches for m in bat.marks if m[0] in ("force", "hand")]
    assert [(k, d["block"], d["on"]) for k, d in marks] == [
        ("force", "n", True),
        ("force", "n", False),
        ("hand", "n", True),
    ]


def test_adapter_is_sampled_once_per_evaluation() -> None:
    r = Rig()
    r.batches.clear()
    r.io.set(PRES, "on")
    r.clock.advance(1)
    samples = [(bid, kind) for _, bat in r.batches for bid, kind, _ in bat.samples]
    assert ("m", "scene_mgr") in samples
    assert ("la", "lamp") in samples
    for _, bat in r.batches:
        assert len({bid for bid, _, _ in bat.samples}) == len(bat.samples)


def test_hidden_inputs_are_drained() -> None:
    r = Rig()
    r.batches.clear()
    r.io.set(PRES, "on")
    r.clock.advance(1)
    hidden = {(b, p) for _, bat in r.batches for b, p, _ in bat.hidden}
    assert ("la", "_central") in hidden


def test_without_a_callback_nothing_records() -> None:
    r = Rig(record=False)
    assert r.rt.tap is None
    r.io.set(BIN, "on")
    assert r.rt.tap is None


def test_stop_and_save_send_a_stopped_meta_then_a_new_one() -> None:
    r = Rig(with_recorder=True)
    assert r.rec is not None and r.rec.plan_meta("p") is not None
    r.mgr.stop()
    assert r.metas[-1] == ("p", None) and r.rec.plan_meta("p") is None
    r2 = Rig(with_recorder=True)
    r2.metas.clear()
    data = r2.mgr.plans["p"].data
    r2.mgr.save({**data, "name": "P2", "blocks": data["blocks"]}, int(data.get("rev", 0)))
    assert [m is None for _, m in r2.metas] == [True, False]
    assert r2.rec is not None
    assert [e[1] for e in r2.rec.events["p"]] == ["start", "stop", "save", "start"]


def test_runtimes_of_simulation_and_replay_never_record() -> None:
    assert Runtime(plan([("a", "IN_REAL")], []), FakeClock()).tap is None
    # the manager is the only place that sets a tap
    src = Path(__file__).parents[2] / "custom_components" / "yaac"
    users = {
        f.name
        for f in src.rglob("*.py")
        if re.search(r"\brt\.tap = RecTap\(", f.read_text("utf-8"))
    }
    assert users == {"manager.py"}


def test_recorder_honours_coarse_off_and_summary() -> None:
    r = Rig(with_recorder=True)
    assert r.rec is not None
    keys = set(r.rec.tracks)
    assert not any(k.startswith("p/note#") for k in keys)  # NOTE: off
    assert r.rec.tracks["p/pt#OUT"].coarse  # PT1: coarse
    r.io.set(BIN, "on")
    r.clock.advance(1)
    assert r.rec.tracks["p/ton#ET"].coarse and not r.rec.tracks["p/ton#Q"].coarse
    assert get_block_class("NET_HTTP").debug_data == {"*": "summary"}  # type: ignore[union-attr]
    assert get_block_class("FORECAST").debug_data == {"*": "summary"}  # type: ignore[union-attr]
    assert get_block_class("CENTRAL_SHADE").debug_data == {"_targets": "summary"}  # type: ignore[union-attr]


def test_values_and_adapter_state_reach_the_recorder() -> None:
    r = Rig(with_recorder=True)
    assert r.rec is not None
    r.io.set(PRES, "on")
    r.clock.advance(2)
    q = r.rec.query({"plan": "p", "block": "la"}, 0, 1e12)["block"]
    assert q["adapter"]["kind"] == "lamp" and q["adapter"]["state"]["v"]
    owners = next(f for f in q["adapter"]["fields"] if f["port"] == "owner")
    assert owners["v"][-1] == "p/m:1"
    lamp_out = next(p for p in q["ports"] if p["key"] == "p/la#OUT.brightness_pct")
    assert lamp_out["v"][-1] == 60


def test_plan_meta_structure_and_index() -> None:
    r = Rig()
    meta = plan_meta(r.mgr.plans["p"])
    b = meta["blocks"]
    assert b["n"]["in"]["IN"] == {"type": "BOOL", "src": ["b", "OUT"]}
    assert b["ton"]["in"]["PT"]["src"] is None and b["ton"]["in"]["PT"]["const"] == 5.0
    assert b["b"]["entity"] == BIN and b["la"]["adapter"] == "lamp"
    assert "_central" in b["la"]["hidden"] and "_central" not in b["la"]["in"]
    assert b["note"]["record"] == "off" and b["pt"]["record"] == "coarse"
    assert b["ton"]["coarse"] == ["ET"]
    assert b["la"]["dfields"]["cmd_bri"]["kind"] == "line"
    idx = subject_index(r.mgr)
    assert idx["plans"][0]["running"] is True
    assert {x["block"] for x in idx["entities"][BIN]} == {"b"}
    assert entity_blocks(r.mgr, OUT) == [
        {"plan": "p", "block": "o", "type": "OUT_BOOL", "dir": "out"}
    ]
    assert entity_blocks(r.mgr, BIN)[0]["dir"] == "in"
