"""Reusable block types: expansion of instances and their use in the manager (FakeClock)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.composite import (
    TypeDef,
    expand,
    interface,
    validate_type,
)
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.manager import (
    GOOD_AFTER,
    ConflictError,
    Manager,
    TypeImpactError,
)
from custom_components.yaac.engine.types import PortType

from .helpers import Rig
from .test_manager import DST, SRC, FakeIO

EN = "input_boolean.yaac_test_en"
SW = "input_boolean.yaac_test_sw"


def delay_type(pt: float = 5, rev: int = 1) -> dict[str, Any]:
    """On-delay with a hold value: en -> TON -> q, and a REAL pass-through x -> y."""
    return {
        "id": "delay",
        "name": "Delay",
        "rev": rev,
        "inputs": ["en", "x"],
        "outputs": ["q", "y"],
        "blocks": [
            {"id": "F", "type": "FRAME", "params": {"width": 400, "height": 200}},
            {"id": "n", "type": "NOTE", "comment": "explains it"},
            {"id": "en", "type": "AREA_IN_BOOL", "params": {"name": "enable"}},
            {"id": "x", "type": "AREA_IN_REAL", "params": {"name": "x", "IN": 4}},
            {"id": "t", "type": "TON", "params": {"PT": pt}},
            {"id": "q", "type": "AREA_OUT_BOOL", "params": {"name": "q"}},
            {"id": "y", "type": "AREA_OUT_REAL", "params": {"name": "y"}},
        ],
        "wires": [
            {"from": ["en", "OUT"], "to": ["t", "IN"]},
            {"from": ["t", "Q"], "to": ["q", "IN"]},
            {"from": ["x", "OUT"], "to": ["y", "IN"]},
        ],
    }


def types(*defs: dict[str, Any]) -> dict[str, TypeDef]:
    return {d["id"]: TypeDef.from_dict(d) for d in defs}


def two_delays(**extra: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "Two delays",
        "enabled": True,
        "blocks": [
            {"id": "e", "type": "IN_BOOL", "params": {"entity_id": EN}},
            {"id": "a", "type": "USER:delay"},
            {"id": "b", "type": "USER:delay", "params": {"x": 7}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": SW}},
            {"id": "or", "type": "OR"},
            {"id": "r", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [
            {"from": ["e", "OUT"], "to": ["a", "en"]},
            {"from": ["e", "OUT"], "to": ["b", "en"]},
            {"from": ["a", "q"], "to": ["or", "IN1"]},
            {"from": ["b", "q"], "to": ["or", "IN2"]},
            {"from": ["or", "OUT"], "to": ["o", "IN"]},
            {"from": ["b", "y"], "to": ["r", "IN"]},
        ],
        **extra,
    }


# -- expansion ------------------------------------------------------------------
def test_interface_from_area_connections() -> None:
    iface, errors = interface(TypeDef.from_dict(delay_type()))
    assert errors == []
    assert iface.inputs == {"en": PortType.BOOL, "x": PortType.REAL}
    assert iface.outputs == {"q": PortType.BOOL, "y": PortType.REAL}
    assert iface.labels == {"en": "enable", "x": "x", "q": "q", "y": "y"}


def test_expand_ids_wires_and_constants() -> None:
    plan = Plan.from_dict(two_delays())
    exp = expand(plan, types(delay_type()))
    flat = exp.flat
    ids = [b.id for b in flat.blocks]
    assert "a/t" in ids and "b/t" in ids and "a" not in ids
    assert not any(i.endswith(("/F", "/n")) for i in ids)  # frame and note dropped
    wires = {(w.src, w.src_port, w.dst, w.dst_port) for w in flat.wires}
    assert ("e", "OUT", "a/en", "IN") in wires
    assert ("b/q", "OUT", "or", "IN2") in wires
    assert ("b/t", "Q", "b/q", "IN") in wires
    spec = {b.id: b for b in flat.blocks}
    assert spec["b/x"].params["IN"] == 7  # instance constant wins
    assert spec["a/x"].params["IN"] == 4  # type default stays
    assert exp.resolve("b", "y", "out") == ("b/y", "OUT")
    assert exp.resolve("or", "OUT", "out") == ("or", "OUT")
    assert set(exp.used) == {"delay"}
    check(flat)
    # the plan itself is unchanged
    assert [b.id for b in plan.blocks][:2] == ["e", "a"]


def test_plan_without_instances_is_unchanged() -> None:
    plan = Plan.from_dict({"id": "x", "blocks": [{"id": "a", "type": "AND"}]})
    assert expand(plan, {}).flat is plan


def test_text_and_data_type_ports() -> None:
    """A block type takes and gives TEXT and DATA (settings, facade and text bundles)."""
    t = {
        "id": "bundle",
        "name": "Bundle",
        "inputs": ["cfg", "msg"],
        "outputs": ["cfg_out", "msg_out"],
        "blocks": [
            {"id": "cfg", "type": "AREA_IN_DATA", "params": {"name": "cfg"}},
            {"id": "msg", "type": "AREA_IN_TEXT", "params": {"name": "msg", "IN": "default"}},
            {"id": "cfg_out", "type": "AREA_OUT_DATA", "params": {"name": "cfg out"}},
            {"id": "msg_out", "type": "AREA_OUT_TEXT", "params": {"name": "msg out"}},
        ],
        "wires": [
            {"from": ["cfg", "OUT"], "to": ["cfg_out", "IN"]},
            {"from": ["msg", "OUT"], "to": ["msg_out", "IN"]},
        ],
    }
    iface, errors = interface(TypeDef.from_dict(t))
    assert errors == []
    assert iface.inputs == {"cfg": PortType.DATA, "msg": PortType.TEXT}
    assert iface.outputs == {"cfg_out": PortType.DATA, "msg_out": PortType.TEXT}
    assert validate_type(TypeDef.from_dict(t), {}) == []
    plan = Plan.from_dict(
        {
            "id": "p",
            "name": "P",
            "blocks": [
                {"id": "c", "type": "CFG", "params": {"kind": "blind"}},
                {"id": "a", "type": "USER:bundle"},
                {"id": "b", "type": "USER:bundle", "params": {"msg": "hi"}},
                {"id": "d", "type": "CONST_DATA", "params": {"value": {"x": 1}}},
            ],
            "wires": [
                {"from": ["c", "OUT"], "to": ["a", "cfg"]},
                {"from": ["d", "OUT"], "to": ["b", "cfg"]},
            ],
        }
    )
    exp = expand(plan, types(t))
    check(exp.flat)
    rig = Rig(exp.flat)
    assert rig.out("b/cfg_out") == {"x": 1}
    assert isinstance(rig.out("a/cfg_out"), dict)
    assert rig.out("a/msg_out") == "default"
    assert rig.out("b/msg_out") == "hi"


def test_nested_types() -> None:
    outer = {
        "id": "outer",
        "name": "Outer",
        "inputs": ["i"],
        "outputs": ["o"],
        "blocks": [
            {"id": "i", "type": "AREA_IN_BOOL", "params": {"name": "in"}},
            {"id": "d", "type": "USER:delay"},
            {"id": "o", "type": "AREA_OUT_BOOL", "params": {"name": "out"}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["d", "en"]},
            {"from": ["d", "q"], "to": ["o", "IN"]},
        ],
    }
    plan = Plan.from_dict(
        {
            "id": "p",
            "blocks": [{"id": "z", "type": "USER:outer"}, {"id": "k", "type": "NOT"}],
            "wires": [{"from": ["z", "o"], "to": ["k", "IN"]}],
        }
    )
    exp = expand(plan, types(delay_type(), outer))
    ids = {b.id for b in exp.flat.blocks}
    assert {"z/i", "z/d/t", "z/d/en", "z/o"} <= ids
    wires = {(w.src, w.dst) for w in exp.flat.wires}
    assert {("z/i", "z/d/en"), ("z/d/q", "z/o"), ("z/o", "k")} <= wires
    assert set(exp.used) == {"outer", "delay"}
    check(exp.flat)


def test_recursion_and_unknown_type_and_port() -> None:
    selfish = {
        "id": "a",
        "name": "A",
        "inputs": ["i"],
        "outputs": [],
        "blocks": [
            {"id": "i", "type": "AREA_IN_BOOL", "params": {"name": "i"}},
            {"id": "b", "type": "USER:b"},
        ],
    }
    other = {**selfish, "id": "b", "name": "B", "blocks": [selfish["blocks"][0], {"id": "a", "type": "USER:a"}]}  # fmt: skip
    plan = Plan.from_dict({"id": "p", "blocks": [{"id": "x", "type": "USER:a"}]})
    with pytest.raises(ValidationError, match="contains itself: a > b > a"):
        expand(plan, types(selfish, other))
    with pytest.raises(ValidationError, match="unknown type"):
        expand(Plan.from_dict({"id": "p", "blocks": [{"id": "x", "type": "USER:nope"}]}), {})
    bad = two_delays()
    bad["wires"].append({"from": ["a", "nope"], "to": ["r", "IN"]})
    with pytest.raises(ValidationError, match="'nope' is not an output of block 'a'"):
        expand(Plan.from_dict(bad), types(delay_type()))
    bad = two_delays()
    bad["blocks"][1]["params"] = {"q": 1}
    bad["blocks"][2]["neg"] = ["x"]
    with pytest.raises(ValidationError) as err:
        expand(Plan.from_dict(bad), types(delay_type()))
    assert "unknown param 'q'" in str(err.value) and "cannot negate 'x'" in str(err.value)


def test_feedback_loop_through_instance_needs_delay() -> None:
    plan = two_delays()
    plan["blocks"].append({"id": "n", "type": "NOT"})
    plan["wires"] = [w for w in plan["wires"] if w["to"] != ["a", "en"]]
    plan["wires"] += [
        {"from": ["a", "q"], "to": ["n", "IN"]},
        {"from": ["n", "OUT"], "to": ["a", "en"]},
    ]
    exp = expand(Plan.from_dict(plan), types(delay_type()))
    with pytest.raises(ValidationError, match="(?i)loop|cycle"):
        check(exp.flat)
    plan["wires"][-1]["delay"] = True
    check(expand(Plan.from_dict(plan), types(delay_type())).flat)


def test_validate_type() -> None:
    assert validate_type(TypeDef.from_dict(delay_type()), {}) == []
    bad = delay_type()
    bad["id"] = "bad id"
    bad["name"] = " "
    bad["blocks"] += [
        {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
        {"id": "w", "type": "OUT_BOOL", "params": {"entity_id": SW}},
        {"id": "rf", "type": "REF_OUT_REAL", "params": {"name": "r"}},
        {"id": "fc", "type": "FORECAST", "params": {"entity_id": "weather.x"}},
    ]
    bad["blocks"][3]["params"]["name"] = "enable"  # x gets the name of en
    bad["outputs"].append("t")
    errors = "\n".join(validate_type(TypeDef.from_dict(bad), {}))
    for part in (
        "letters, digits",
        "name missing",
        "port 't' is not an area output",
        "names used twice: enable",
        "IN_REAL is not allowed",
        "OUT_BOOL is not allowed",
        "REF_OUT_REAL is not allowed",
        "FORECAST is not allowed",
    ):
        assert part in errors, part
    empty = {"id": "e", "name": "E", "blocks": [{"id": "a", "type": "AND"}]}
    assert "at least one" in "\n".join(validate_type(TypeDef.from_dict(empty), {}))


def test_typedef_roundtrip() -> None:
    t = TypeDef.from_dict(delay_type())
    assert TypeDef.from_dict(t.to_dict()) == t
    with pytest.raises(ValidationError):
        TypeDef.from_dict({"name": "no id"})


# -- manager --------------------------------------------------------------------
def setup(*plans: dict[str, Any], pt: float = 5) -> tuple[Manager, FakeIO, FakeClock]:
    clock, io = FakeClock(), FakeIO()
    io.states.update({EN: "off", SW: "off", DST: "0"})
    mgr = Manager(clock, io)
    mgr.load(list(plans), [delay_type(pt)])
    mgr.start()
    return mgr, io, clock


def test_instances_have_independent_timers() -> None:
    plan = two_delays()
    plan["blocks"][2]["params"] = {"x": 7, "en": False}  # b's en is a constant ...
    plan["wires"] = [w for w in plan["wires"] if w["to"] != ["b", "en"]]  # ... not wired
    mgr, io, clock = setup(plan)
    assert mgr.get("p").status == "running"
    assert io.writes[-1] == (DST, "", 7.0)
    io.set(EN, "on")
    clock.advance(4.9)
    assert mgr.value("p", "a", "q") is False
    clock.advance(0.2)
    assert mgr.value("p", "a", "q") is True and mgr.value("p", "b", "q") is False
    assert io.writes[-1][0] == SW and io.writes[-1][2] is True
    snap = mgr.snapshot("p")
    assert snap["values"]["a.q"] is True and snap["values"]["b.y"] == 7.0
    assert snap["blocks"]["a"] == "ok"


def test_force_hand_neg_and_exposure_on_instance_ports() -> None:
    plan = two_delays()
    plan["blocks"][1]["neg"] = ["en"]
    plan["blocks"][2]["expose"] = {"y": {"name": "Hold"}}
    mgr, io, clock = setup(plan)
    clock.advance(6)
    assert mgr.value("p", "a", "q") is True  # en negated: off -> on
    mgr.force("p", "b", "y", 30)
    assert io.writes[-1] == (DST, "", 30.0)
    assert mgr.snapshot("p")["forces"]["b.y"] == 30.0
    mgr.force("p", "b", "y", None)
    assert io.writes[-1] == (DST, "", 7.0)
    exp = {e["key"]: e for e in mgr.exposures()}
    assert exp["p.b.y"]["type"] == "REAL" and exp["p.b.y"]["name"] == "Hold"
    state = mgr.set_hand("p", "b", "y", on=True, value=12)
    assert io.writes[-1] == (DST, "", 12.0)
    since = state.data["blocks"][2]["hand"]["y"].pop("since")  # when it was set (hand_max_h)
    assert isinstance(since, float)
    assert state.data["blocks"][2]["hand"] == {"y": {"on": True, "value": 12.0, "ha": False}}
    state.data["blocks"][2]["hand"]["y"]["since"] = since
    assert mgr.snapshot("p")["hands"]["b.y"] == 12.0
    with pytest.raises(ValidationError):
        mgr.set_hand("p", "b", "en", on=True)
    # stored hand value survives a restart
    mgr.reload(mgr.dump())
    assert mgr.value("p", "b", "y") == 12.0


def test_tune_instance_restarts_and_other_blocks_tune_live() -> None:
    mgr, io, clock = setup(two_delays())
    state, live = mgr.tune("p", "b", {"params": {"x": 9}}, 0)
    assert not live and io.writes[-1] == (DST, "", 9.0)  # an instance is saved (restart)
    io.set(EN, "on")
    clock.advance(3)
    state, live = mgr.tune("p", "or", {"comment": "either"}, state.data["rev"])
    assert live  # the plan keeps running: the timers inside the instances go on
    clock.advance(2.1)
    assert mgr.value("p", "a", "q") is True
    assert "a/t" in {b.id for b in state.runtime.plan.blocks}


def test_retained_state_keyed_by_inner_id() -> None:
    plan = {
        "id": "m",
        "name": "Hold",
        "enabled": True,
        "blocks": [
            {"id": "x", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "e", "type": "IN_BOOL", "params": {"entity_id": EN}},
            {"id": "h", "type": "USER:hold"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [
            {"from": ["x", "OUT"], "to": ["h", "x"]},
            {"from": ["e", "OUT"], "to": ["h", "en"]},
            {"from": ["h", "y"], "to": ["o", "IN"]},
        ],
    }
    hold = {
        "id": "hold",
        "name": "Hold",
        "rev": 1,
        "inputs": ["x", "en"],
        "outputs": ["y"],
        "blocks": [
            {"id": "x", "type": "AREA_IN_REAL", "params": {"name": "x"}},
            {"id": "en", "type": "AREA_IN_BOOL", "params": {"name": "en"}},
            {"id": "mem", "type": "MOVE"},
            {"id": "y", "type": "AREA_OUT_REAL", "params": {"name": "y"}},
        ],
        "wires": [
            {"from": ["x", "OUT"], "to": ["mem", "IN"]},
            {"from": ["en", "OUT"], "to": ["mem", "EN"]},
            {"from": ["mem", "OUT"], "to": ["y", "IN"]},
        ],
    }
    io = FakeIO()
    io.states.update({SRC: "21", EN: "off"})
    mgr = Manager(FakeClock(), io)
    mgr.load([plan], [hold])
    mgr.start()
    io.set(EN, "on")
    assert mgr.retained == {"m": {"h/mem": 21.0}}
    mgr.stop()
    # restart, and the type got a comment (new rev): the state stays
    hold2 = {**hold, "rev": 2}
    hold2["blocks"] = [
        *hold["blocks"][:2],
        {**hold["blocks"][2], "comment": "c"},
        hold["blocks"][3],
    ]
    io2 = FakeIO()
    io2.states.update({SRC: "10", EN: "on"})
    mgr2 = Manager(FakeClock(), io2)
    mgr2.load(mgr.dump(), [hold2])
    mgr2.retained = dict(mgr.retained)
    mgr2.start()
    assert mgr2.value("m", "h", "y") == 21.0


def test_save_checks_instances_and_dumps_types() -> None:
    mgr, _, _ = setup()
    bad = two_delays(id="q")
    bad["blocks"][1]["type"] = "USER:gone"
    with pytest.raises(ValidationError, match="unknown type"):
        mgr.save(bad)
    state = mgr.save(two_delays(id="q"))
    assert state.data["blocks"][1]["type"] == "USER:delay"
    assert [t["id"] for t in mgr.dump_types()] == ["delay"]
    mgr2 = Manager(FakeClock(), FakeIO())
    mgr2.load([], [{"name": "broken"}, delay_type()])
    assert len(mgr2.dump_types()) == 2  # the broken type is kept


def test_last_working_version_freezes_types() -> None:
    mgr, io, clock = setup(two_delays(rev=3))
    clock.advance(GOOD_AFTER + 1)
    good = mgr.last_good["p"]
    assert good["rev"] == 3 and good["types"]["delay"]["rev"] == 1
    # the type changes in a way that breaks the plan (q is gone): the old version keeps running
    broken = delay_type(rev=2)
    broken["outputs"] = ["y"]
    mgr.types["delay"] = TypeDef.from_dict(broken)
    state = mgr.get("p")
    mgr._start_plan(state)
    assert (state.status, state.fallback_rev) == ("fallback", 3)
    io.set(EN, "on")
    clock.advance(6)
    assert mgr.value("p", "a", "q") is True  # frozen type rev 1
    # a compatible type edit runs and becomes the next working version
    mgr.types["delay"] = TypeDef.from_dict(delay_type(pt=2, rev=3))
    mgr._start_plan(state)
    assert state.status == "running"
    clock.advance(GOOD_AFTER + 1)
    assert mgr.last_good["p"]["types"]["delay"]["rev"] == 3


# -- block type API (P2) ----------------------------------------------------------
def test_save_type_new_conflict_and_invalid() -> None:
    saved: list[int] = []
    mgr = Manager(FakeClock(), FakeIO(), on_types=lambda: saved.append(1))
    t = mgr.save_type({**delay_type(), "id": "d2", "rev": 7})
    assert t.rev == 1 and saved == [1]  # a new type starts at rev 1
    with pytest.raises(ConflictError):
        mgr.save_type({**delay_type(), "id": "d2"}, rev=0)
    assert mgr.save_type({**delay_type(), "id": "d2", "name": "Delay 2"}, rev=1).rev == 2
    bad = delay_type()
    bad["blocks"].append({"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}})
    with pytest.raises(ValidationError, match="not allowed"):
        mgr.save_type(bad)
    assert "delay" not in mgr.types


def test_compatible_type_change_restarts_the_plans_using_it() -> None:
    mgr, io, clock = setup(two_delays(), {**two_delays(), "id": "other", "blocks": [], "wires": []})
    assert mgr.type_users("delay") == (["p"], [])
    io.set(EN, "on")
    clock.advance(2)
    assert mgr.type_impact(delay_type(pt=1)) == {"plans": {}, "types": {}}
    mgr.save_type(delay_type(pt=1), rev=1)
    assert mgr.get("p").status == "running"
    clock.advance(1.1)  # the new delay applies (and the plan restarted)
    assert mgr.value("p", "a", "q") is True


def test_breaking_type_change_refused_unless_forced() -> None:
    mgr, io, clock = setup(two_delays(rev=3))
    clock.advance(GOOD_AFTER + 1)
    broken = delay_type()
    broken["outputs"] = ["y"]  # q is wired in plan p
    impact = mgr.type_impact(broken)
    assert list(impact["plans"]) == ["p"] and "'q'" in impact["plans"]["p"][0]
    with pytest.raises(TypeImpactError) as err:
        mgr.save_type(broken, rev=1)
    assert err.value.impact == impact
    assert mgr.types["delay"].rev == 1 and mgr.types["delay"].outputs == ["q", "y"]
    mgr.save_type(broken, rev=1, force=True)
    state = mgr.get("p")
    assert (state.status, state.fallback_rev) == ("fallback", 3)
    io.set(EN, "on")
    clock.advance(6)
    assert mgr.value("p", "a", "q") is True  # the last working version with the old type


def test_breaking_change_through_a_nested_type_and_delete() -> None:
    outer = {
        "id": "outer",
        "name": "Outer",
        "inputs": ["i"],
        "outputs": ["o"],
        "blocks": [
            {"id": "i", "type": "AREA_IN_BOOL", "params": {"name": "in"}},
            {"id": "d", "type": "USER:delay"},
            {"id": "o", "type": "AREA_OUT_BOOL", "params": {"name": "out"}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["d", "en"]},
            {"from": ["d", "q"], "to": ["o", "IN"]},
        ],
    }
    plan = {"id": "z", "name": "Z", "blocks": [{"id": "u", "type": "USER:outer"}], "wires": []}
    mgr, _, _ = setup(plan)
    mgr.save_type(outer)
    assert mgr.type_users("delay") == (["z"], ["outer"])
    broken = delay_type()
    broken["outputs"] = ["y"]
    impact = mgr.type_impact(broken)
    assert list(impact["types"]) == ["outer"] and list(impact["plans"]) == ["z"]
    with pytest.raises(ValidationError, match="used by plan z, type outer"):
        mgr.delete_type("delay")
    with pytest.raises(ValidationError, match="contains itself"):
        mgr.save_type({**delay_type(), "blocks": [*delay_type()["blocks"], {"id": "o", "type": "USER:outer"}]}, rev=1)  # fmt: skip
    mgr.delete("z")
    mgr.delete_type("outer")
    mgr.delete_type("delay")
    assert mgr.types == {} and mgr.dump_types() == []
    with pytest.raises(ValidationError, match="unknown block type"):
        mgr.delete_type("delay")
