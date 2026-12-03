"""Jump marks (JUMP_OUT_*/JUMP_IN_*): a named wire inside one plan, resolved when the plan is
expanded; and page references inside one plan in the simulation/backtest (FakeClock)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import catalog
from custom_components.yaac.engine.composite import TypeDef, expand, validate_type
from custom_components.yaac.engine.graph import ValidationError, check
from custom_components.yaac.engine.jumps import link_jumps, local_refs
from custom_components.yaac.engine.replay import replay
from custom_components.yaac.engine.sim import SimSession

from .helpers import Rig, plan
from .test_manager import DST, SRC, setup


def flat(p: Any) -> Any:
    out = expand(p, {}).flat
    check(out)
    return out


def test_jump_in_is_shown_without_its_wired_input() -> None:
    entries = {e["type"]: e for e in catalog()}
    assert entries["JUMP_IN_REAL"]["inputs"] == {}
    assert entries["JUMP_IN_REAL"]["outputs"] == {"OUT": "REAL"}
    assert entries["JUMP_OUT_DATA"]["inputs"] == {"IN": "DATA"}
    assert entries["JUMP_OUT_DATA"]["outputs"] == {}


def test_jump_mark_acts_like_a_wire_in_the_same_computation() -> None:
    p = plan(
        [
            ("i", "IN_REAL"),
            ("jo", "JUMP_OUT_REAL", {"name": "x"}),
            ("ji", "JUMP_IN_REAL", {"name": "x"}),
            ("ji2", "JUMP_IN_REAL", {"name": "x"}),
            ("s", "SUB"),
        ],
        ["i.OUT>jo.IN", "ji.OUT>s.IN1", "i.OUT>s.IN2"],
    )
    rig = Rig(flat(p))
    rig.set(i=4.0)
    assert rig.out("ji") == 4.0 and rig.out("ji2") == 4.0
    seen: list[Any] = []
    rig.rt.on_idle = lambda: seen.append(rig.out("s"))  # type: ignore[assignment]
    rig.set(i=7.0)
    # never a mixed state (old jump value with new wire value): both arrive together
    assert rig.out("s") == 0.0
    assert all(v == 0.0 for v in seen)


def test_data_and_text_keep_their_value_from_the_start() -> None:
    p = plan(
        [
            ("c", "CONST_DATA", {"value": {"a": 1}}),
            ("jo", "JUMP_OUT_DATA", {"name": "cfg"}),
            ("ji", "JUMP_IN_DATA", {"name": "cfg"}),
        ],
        ["c.OUT>jo.IN"],
    )
    rig = Rig(flat(p))
    assert rig.out("ji") == {"a": 1}


def test_constant_and_negation_at_the_source_carry_over() -> None:
    p = plan(
        [
            ("jo", "JUMP_OUT_BOOL", {"name": "b", "IN": True, "neg": ["IN"]}),
            ("ji", "JUMP_IN_BOOL", {"name": "b"}),
        ],
        [],
    )
    assert Rig(flat(p)).out("ji") is False


def test_bool_source_feeds_a_real_mark() -> None:
    p = plan(
        [
            ("i", "IN_BOOL"),
            ("jo", "JUMP_OUT_BOOL", {"name": "b"}),
            ("ji", "JUMP_IN_REAL", {"name": "b"}),
        ],
        ["i.OUT>jo.IN"],
    )
    rig = Rig(flat(p))
    rig.set(i=True)
    assert rig.out("ji") == 1.0


@pytest.mark.parametrize(
    ("blocks", "match"),
    [
        ([("ji", "JUMP_IN_REAL", {"name": "x"})], "jump mark 'x' has no source in this plan"),
        (
            [("a", "JUMP_OUT_REAL", {"name": "x"}), ("b", "JUMP_OUT_REAL", {"name": "x"})],
            "jump mark 'x' has more than one source: a, b",
        ),
        ([("a", "JUMP_OUT_REAL", {"name": " "})], "jump mark without a name"),
        (
            [("a", "JUMP_OUT_REAL", {"name": "x"}), ("b", "JUMP_IN_BOOL", {"name": "x"})],
            "jump mark 'x' is BOOL, its source is REAL",
        ),
    ],
)
def test_broken_marks_are_errors(blocks: list[Any], match: str) -> None:
    with pytest.raises(ValidationError, match=match):
        link_jumps(plan(blocks, []))


def test_loop_check_sees_the_mark() -> None:
    blocks = [
        ("i", "IN_REAL"),
        ("s", "ADD"),
        ("jo", "JUMP_OUT_REAL", {"name": "fb"}),
        ("ji", "JUMP_IN_REAL", {"name": "fb"}),
    ]
    loop = plan(blocks, ["i.OUT>s.IN1", "s.OUT>jo.IN", "ji.OUT>s.IN2"])
    with pytest.raises(ValidationError, match="cycle without delay marker"):
        flat(loop)
    # a delay marker on either side of the mark breaks the loop
    flat(plan(blocks, ["i.OUT>s.IN1", "s.OUT>jo.IN", "ji.OUT>s.IN2~"]))
    flat(plan(blocks, ["i.OUT>s.IN1", "s.OUT>jo.IN~", "ji.OUT>s.IN2"]))


def test_marks_are_not_allowed_in_a_block_type() -> None:
    t = TypeDef.from_dict(
        {
            "id": "t",
            "name": "T",
            "inputs": ["a"],
            "outputs": [],
            "blocks": [
                {"id": "a", "type": "AREA_IN_REAL", "params": {"name": "a"}},
                {"id": "j", "type": "JUMP_OUT_REAL", "params": {"name": "x"}},
            ],
            "wires": [{"from": ["a", "OUT"], "to": ["j", "IN"]}],
        }
    )
    assert any("JUMP_OUT_REAL is not allowed" in e for e in validate_type(t, {}))


def test_replay_runs_jump_marks() -> None:
    p = plan(
        [
            ("i", "IN_BOOL"),
            ("jo", "JUMP_OUT_BOOL", {"name": "x"}),
            ("ji", "JUMP_IN_BOOL", {"name": "x"}),
            ("o", "OUT_BOOL"),
        ],
        ["i.OUT>jo.IN", "ji.OUT>o.IN"],
    )
    r = replay(flat(p), {"i": [(-5, False), (100, True)]}, 0, 200)
    assert r.series["ji.OUT"] == [(0, False), (100, True)]


def test_page_reference_inside_the_plan_is_routed_in_a_replay() -> None:
    """A replayed plan has no reference routing: REF_IN fed by a REF_OUT of the same plan
    stayed invalid. Now it runs as a wire (simulation too)."""
    p = plan(
        [
            ("i", "IN_BOOL"),
            ("ro", "REF_OUT_BOOL", {"name": "wz_x"}),
            ("ri", "REF_IN_BOOL", {"name": "wz_x"}),
            ("n", "NOT"),
            ("rd", "REF_OUT_DATA", {"name": "ch"}),
            ("c", "CONST_DATA", {"value": {"k": 2}}),
            ("rdi", "REF_IN_DATA", {"name": "ch", "mode": "fifo"}),
            ("other", "REF_IN_REAL", {"name": "elsewhere"}),
        ],
        ["i.OUT>ro.IN", "ri.OUT>n.IN", "c.OUT>rd.IN"],
    )
    r = replay(p, {"i": [(-5, False), (100, True)]}, 0, 200)
    assert r.series["ri.OUT"] == [(0, False), (100, True)]
    assert r.series["n.OUT"] == [(0, True), (100, False)]
    assert r.series["rdi.OUT"] == [(0, {"k": 2})]
    assert r.series["other.OUT"] == [(0, None)]  # source in another plan: input as before
    sim = SimSession(p, {"i": [(0, True)]}, 0, 100)
    sim.run_until(1)
    assert sim.rt.get_output("ri") is True


def test_local_refs_keeps_channels_with_several_senders() -> None:
    p = plan(
        [
            ("a", "REF_OUT_TEXT", {"name": "m"}),
            ("b", "REF_OUT_TEXT", {"name": "m"}),
            ("r", "REF_IN_TEXT", {"name": "m"}),
        ],
        [],
    )
    assert local_refs(p) is p


def jump_plan(**extra: Any) -> dict[str, Any]:
    return {
        "id": "j",
        "name": "Jumps",
        "enabled": True,
        "sheets": [{"id": "1", "name": "A"}, {"id": "2", "name": "B"}],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "jo", "type": "JUMP_OUT_REAL", "params": {"name": "v"}},
            {"id": "ji", "type": "JUMP_IN_REAL", "params": {"name": "v"}, "sheet": "2"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}, "sheet": "2"},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["jo", "IN"]},
            {"from": ["ji", "OUT"], "to": ["o", "IN"]},
        ],
        **extra,
    }


def test_manager_runs_marks_and_rejects_a_missing_source() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "3"
    mgr.load([jump_plan()])
    mgr.start()
    assert io.writes[-1] == (DST, "", 3.0)
    io.set(SRC, "5")
    assert io.writes[-1] == (DST, "", 5.0)
    assert mgr.value("j", "ji", "OUT") == 5.0
    data = mgr.get("j").data
    broken = {**data, "blocks": [b for b in data["blocks"] if b["id"] != "jo"], "wires": []}
    with pytest.raises(ValidationError, match="has no source in this plan"):
        mgr.save(broken, data.get("rev", 0))
    # renaming a mark live (tune) rewires: the plan is saved and restarted
    blocks = [
        {**b, "params": {"name": "w"}} if b["id"] in ("jo", "ji") else b for b in data["blocks"]
    ]
    mgr.save({**data, "blocks": blocks}, data.get("rev", 0))
    clock.advance(0)
    assert mgr.value("j", "ji", "OUT") == 5.0
