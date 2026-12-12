"""Plan checks across blocks (``engine/plan_checks.py``): echo tolerance and offsets behind
HAND_OVERRIDE, ACT vs written entity, learner SP source, IN blocks relayed through jump marks."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.builtin_snippets import load_builtin_snippets
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.plan_checks import control_warnings

from .test_manager import SRC, setup

CLIMATE = "climate.room"


def plan(blocks: list[tuple[str, str, dict[str, Any]]], wires: list[tuple[str, str]]) -> Plan:
    """Blocks (id, type, params); wires "a.PORT" -> "b.PORT"."""
    return Plan.from_dict({
        "id": "p",
        "blocks": [{"id": i, "type": t, "params": p} for i, t, p in blocks],
        "wires": [
            {"from": a.split("."), "to": b.split(".")} for a, b in wires
        ],
    })  # fmt: skip


def heating(
    mid: list[tuple[str, str, dict[str, Any]]] | None = None,
    ho: dict[str, Any] | None = None,
    out: dict[str, Any] | None = None,
    act: str = CLIMATE,
    freeze: bool = False,
) -> Plan:
    """AUTO -> HAND_OVERRIDE -> (mid blocks, in a chain) -> OUT_REAL; ACT from IN_REAL."""
    mid = mid or []
    blocks = [
        ("auto", "IN_REAL", {"entity_id": SRC}),
        ("act", "IN_REAL", {"entity_id": act, "attribute": "temperature"}),
        ("ho", "HAND_OVERRIDE", ho or {}),
        *mid,
        ("out", "OUT_REAL", {"entity_id": CLIMATE, **(out or {})}),
    ]
    wires = [("auto.OUT", "ho.AUTO"), ("act.OUT", "ho.ACT")]
    prev = "ho.OUT"
    for bid, _t, _p in mid:
        wires.append((prev, f"{bid}.IN"))
        prev = f"{bid}.OUT"
    wires.append((prev, "out.IN"))
    if freeze:
        blocks.append(("fr", "IN_BOOL", {"entity_id": "binary_sensor.x"}))
        wires.append(("fr.OUT", "ho.FREEZE"))
    return plan(blocks, wires)


def texts(p: Plan, key: str) -> list[str]:
    return [w for w in control_warnings(p, p) if key in w]


# -- 1: echo tolerance -----------------------------------------------------------------
def test_round_up_after_small_tol_warns() -> None:
    p = heating([("r", "ROUND", {"STEP": 0.5, "MODE": "up"})], ho={"tol": 0.3})
    assert len(texts(p, "tol 0.3")) == 1
    assert control_warnings(p, p)[0].startswith("ho: ")


def test_round_nearest_below_tol_is_fine() -> None:
    p = heating([("r", "ROUND", {"STEP": 0.5})], ho={"tol": 0.3})
    assert texts(p, "tol") == []


def test_deadband_adds_to_the_echo() -> None:
    mid = [("r", "ROUND", {"STEP": 0.5})]
    assert texts(heating(mid, ho={"tol": 0.3}, out={"deadband": 0.04}), "tol") == []
    # a ROUND with STEP >= deadband in front: the deadband adds nothing
    assert texts(heating(mid, ho={"tol": 0.3}, out={"deadband": 0.2}), "tol") == []
    fine = [("r", "ROUND", {"STEP": 0.1})]
    assert len(texts(heating(fine, ho={"tol": 0.1}, out={"deadband": 0.2}), "tol")) == 1


def test_live_path_tol_boundary() -> None:
    mid = [("r", "ROUND", {"STEP": 0.5, "MODE": "nearest", "HYST": 0.05})]
    out = {"deadband": 0.2}
    assert texts(heating(mid, ho={"tol": 0.3}, out=out), "tol") == []
    assert len(texts(heating(mid, ho={"tol": 0.25}, out=out), "tol")) == 1


def test_pid_path_is_not_judged() -> None:
    mid = [("pid", "PID", {}), ("r", "ROUND", {"STEP": 1.0})]
    assert texts(heating(mid, ho={"tol": 0.4}), "tol") == []


def test_no_rounding_no_echo_warning() -> None:
    assert texts(heating(ho={"tol": 0.3}), "tol") == []


# -- 2: offset behind the block ----------------------------------------------------------
def test_offset_without_freeze_warns() -> None:
    p = heating([("add", "ADD", {})])
    assert len(texts(p, "FREEZE is not wired")) == 1


def test_offset_with_freeze_is_fine() -> None:
    assert texts(heating([("add", "ADD", {})], freeze=True), "FREEZE") == []


def test_no_offset_no_freeze_warning() -> None:
    assert texts(heating([("r", "ROUND", {"STEP": 0.1})]), "FREEZE") == []


# -- 3: ACT is not the written entity ----------------------------------------------------
def test_act_of_another_entity_warns() -> None:
    assert len(texts(heating(act="sensor.room_temp"), "ACT reads sensor.room_temp")) == 1


def test_act_of_the_written_entity_is_fine() -> None:
    assert texts(heating(), "ACT reads") == []


# -- 4: learner SP --------------------------------------------------------------------------
def learner(sp_from: str) -> Plan:
    return plan(
        [
            ("auto", "IN_REAL", {"entity_id": SRC}),
            ("raw", "IN_REAL", {"entity_id": "input_number.yaac_test_raw"}),
            ("act", "IN_REAL", {"entity_id": CLIMATE, "attribute": "temperature"}),
            ("r", "ROUND", {"STEP": 0.5}),
            ("out", "OUT_REAL", {"entity_id": CLIMATE}),
            ("sl", "SETPOINT_LEARN", {}),
        ],
        [("auto.OUT", "r.IN"), ("r.OUT", "out.IN"), ("act.OUT", "sl.ACT"), (sp_from, "sl.SP")],
    )


def test_learner_sp_before_rounding_warns() -> None:
    assert len(texts(learner("auto.OUT"), "SP should be the value at the input of out")) == 1


def test_learner_sp_at_out_input_is_fine() -> None:
    assert texts(learner("r.OUT"), "SP should be") == []


# -- 5: IN relayed through jump marks ---------------------------------------------------------
def jumps(extra_reader: bool) -> Plan:
    blocks = [
        ("i", "IN_REAL", {"entity_id": SRC}),
        ("jo", "JUMP_OUT_REAL", {"name": "m"}),
        ("o", "OUT_REAL", {"entity_id": "input_number.yaac_test_other"}),
    ]
    wires = [("i.OUT", "jo.IN")]
    if extra_reader:
        wires.append(("i.OUT", "o.IN"))
    return plan(blocks, wires)


def test_in_only_read_by_jump_marks_warns() -> None:
    assert len(texts(jumps(False), "only jump marks read")) == 1
    assert control_warnings(jumps(False), jumps(False))[0].startswith("i: ")


def test_in_with_another_reader_is_fine() -> None:
    assert texts(jumps(True), "only jump marks") == []


# -- wired into the manager; built-ins stay clean ------------------------------------------------
def test_manager_shows_the_warning() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    p = heating([("r", "ROUND", {"STEP": 0.5, "MODE": "up"})], ho={"tol": 0.3})
    data = {
        "id": "p", "name": "P", "enabled": True, "rev": 1,
        "blocks": [
            {"id": b.id, "type": b.type, "params": b.params} for b in p.blocks
        ],
        "wires": [{"from": [w.src, w.src_port], "to": [w.dst, w.dst_port]} for w in p.wires],
    }  # fmt: skip
    mgr.load([data])
    mgr.start()
    assert any(w.startswith("ho: the rounding") for w in mgr.get("p").warnings)


def test_builtin_snippets_have_no_control_warnings() -> None:
    for snip in load_builtin_snippets():
        p = Plan.from_dict({"id": "p", "blocks": snip["blocks"], "wires": snip["wires"]})
        assert control_warnings(p, p) == [], snip["id"]
