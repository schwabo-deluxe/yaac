"""Sheets switched off: their blocks stop as with a stopped plan (no computing, no timers, no
sends, values invalid elsewhere); switching on starts them as a plan start does."""

from __future__ import annotations

import copy
from typing import Any

import pytest

from custom_components.yaac.engine.graph import Plan, off_blocks
from custom_components.yaac.engine.runtime import EngineError
from custom_components.yaac.engine.sim import SimSession, replay

from .test_manager import DST, SRC, setup
from .test_net import CODE, net_plan
from .test_net import setup as net_setup

DST2 = "input_number.yaac_test_out2"
DATA = "input_text.yaac_test_data"


def two_sheets(off: bool = False, **out2: Any) -> dict[str, Any]:
    """Sheet a: IN -> OUT_REAL (DST); sheet b: the same input -> OUT_REAL (DST2)."""
    return {
        "id": "p",
        "name": "Sheets",
        "enabled": True,
        "rev": 1,
        "sheets": [
            {"id": "a", "name": "Main"},
            {"id": "b", "name": "Extra", **({"enabled": False} if off else {})},
        ],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}, "sheet": "a"},
            {"id": "o1", "type": "OUT_REAL", "params": {"entity_id": DST}, "sheet": "a"},
            {"id": "o2", "type": "OUT_REAL", "params": {"entity_id": DST2, **out2}, "sheet": "b"},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["o1", "IN"]},
            {"from": ["i", "OUT"], "to": ["o2", "IN"]},
        ],
    }


def sheets(data: dict[str, Any], off: bool, index: int = 1) -> list[dict[str, Any]]:
    out = copy.deepcopy(data["sheets"])
    out[index].pop("enabled", None)
    if off:
        out[index]["enabled"] = False
    return out


def writes_to(io: Any, entity: str) -> list[Any]:
    return [v for e, _s, v in io.writes if e == entity]


# -- data -----------------------------------------------------------------
def test_enabled_is_stored_only_when_off() -> None:
    p = Plan.from_dict(two_sheets(off=True))
    assert p.to_dict()["sheets"] == [
        {"id": "a", "name": "Main"},
        {"id": "b", "name": "Extra", "enabled": False},
    ]
    on = two_sheets()
    on["sheets"][1]["enabled"] = True
    assert Plan.from_dict(on).to_dict()["sheets"][1] == {"id": "b", "name": "Extra"}
    assert off_blocks(p) == {"o2"}
    assert off_blocks(Plan.from_dict(on)) == set()


def test_blocks_without_known_sheet_belong_to_the_first_sheet() -> None:
    data = two_sheets()
    data["sheets"][0]["enabled"] = False
    data["blocks"][1]["sheet"] = "gone"
    del data["blocks"][0]["sheet"]
    assert off_blocks(Plan.from_dict(data)) == {"i", "o1"}


# -- manager --------------------------------------------------------------
def test_off_sheet_does_not_run_and_writes_nothing() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets(off=True)])
    mgr.start()
    io.set(SRC, "6")
    assert writes_to(io, DST) == [5.0, 6.0]
    assert writes_to(io, DST2) == []
    rt = mgr.get("p").runtime
    assert rt is not None and rt.get_output("i", "OUT") == 6.0
    assert "o2" not in rt.status  # not run, like a block of a stopped plan


def ticker(off: bool) -> dict[str, Any]:
    """Sheet b: IN_BOOL -> TON (30 s) -> OUT_BOOL; sheet a stays empty."""
    a, o = "input_boolean.yaac_test_a", "input_boolean.yaac_test_o"
    return {
        "id": "p", "name": "Ticker", "enabled": True, "rev": 1,
        "sheets": [
            {"id": "a", "name": "Main"},
            {"id": "b", "name": "Blink", **({"enabled": False} if off else {})},
        ],
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": a}, "sheet": "b"},
            {"id": "t", "type": "TON", "params": {"PT": 30}, "sheet": "b"},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": o}, "sheet": "b"},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["t", "IN"]},
            {"from": ["t", "Q"], "to": ["o", "IN"]},
        ],
    }  # fmt: skip


def test_switch_off_stops_timers_and_inputs_and_keeps_the_retained_state() -> None:
    a, o = "input_boolean.yaac_test_a", "input_boolean.yaac_test_o"
    mgr, io, clock, _ = setup()
    io.states.update({a: "on", o: "off"})
    mgr.load([ticker(off=False)])
    mgr.start()
    clock.advance(10)
    state = mgr.get("p")
    rt = state.runtime
    assert rt is not None and rt.timers()
    mgr.set_sheets("p", sheets(state.data, off=True), 1)
    assert state.runtime is rt and rt.timers() == {}  # no timer left, no restart
    assert mgr.value("p", "t", "Q") is None and mgr.value("p", "t", "ET") is None
    assert io.subs[a] == []  # the input is not watched any more
    assert mgr.retained["p"]["t"]["dt"] == pytest.approx(10.0)  # as a plan stop reports it
    clock.advance(100)  # time while off does not count, as for a stopped plan
    io.set(a, "off")
    io.set(a, "on")
    assert writes_to(io, o) == []
    mgr.set_sheets("p", sheets(state.data, off=False), 2)
    assert mgr.value("p", "t", "Q") is False and mgr.value("p", "t", "ET") == pytest.approx(10)
    clock.advance(19)
    assert writes_to(io, o) == []
    clock.advance(2)
    assert writes_to(io, o) == [True]


def test_switch_on_starts_like_a_plan_start() -> None:
    calls: list[tuple[Any, Any, str]] = []
    mgr, io, _clock, _ = setup(on_version=lambda o, n, k: calls.append((o, n, k)))
    io.states[SRC] = "5"
    mgr.load([two_sheets(off=True)])
    mgr.start()
    state = mgr.get("p")
    rt = state.runtime
    io.set(SRC, "7")
    mgr.set_sheets("p", sheets(state.data, off=False), 1)
    assert state.runtime is rt  # no restart of the rest of the plan
    assert writes_to(io, DST2) == [7.0]
    assert state.data["rev"] == 2 and "enabled" not in state.data["sheets"][1]
    assert calls[-1][2] == "sheet"
    assert calls[-1][0]["sheets"][1]["enabled"] is False
    io.set(SRC, "8")
    assert writes_to(io, DST2) == [7.0, 8.0]
    # the write after switching on is a start write, one plan entry per switch
    write = [e for e in mgr.log.query(plan="p", kind="write") if e["entity"] == DST2][0]
    assert write["trigger"] == "start"
    plan_entries = [e["text"] for e in mgr.log.query(plan="p", kind="plan")]
    assert plan_entries.count("sheet on: Extra") == 1
    # off again: no writes, one entry
    mgr.set_sheets("p", sheets(state.data, off=True), 2)
    io.set(SRC, "9")
    assert writes_to(io, DST2) == [7.0, 8.0]
    assert writes_to(io, DST)[-1] == 9.0
    plan_entries = [e["text"] for e in mgr.log.query(plan="p", kind="plan")]
    assert plan_entries.count("sheet off: Extra") == 1
    # the same sheet list again: nothing to log, nothing written
    mgr.set_sheets("p", sheets(state.data, off=True), 3)
    assert [e["text"] for e in mgr.log.query(plan="p", kind="plan")] == plan_entries


def test_switch_on_skips_a_value_the_entity_already_has() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    io.states[DST2] = "5"
    mgr.load([two_sheets(off=True)])
    mgr.start()
    mgr.set_sheets("p", sheets(mgr.get("p").data, off=False), 1)
    assert writes_to(io, DST2) == []


def test_switch_on_gets_a_fresh_output_gate() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets(min_interval_s=10)])
    mgr.start()
    assert writes_to(io, DST2) == [5.0]
    state = mgr.get("p")
    mgr.set_sheets("p", sheets(state.data, off=True), 1)
    clock.advance(2)
    io.set(SRC, "6")
    mgr.set_sheets("p", sheets(state.data, off=False), 2)
    assert writes_to(io, DST2) == [5.0, 6.0]  # as at a plan start
    io.set(SRC, "7")
    assert writes_to(io, DST2) == [5.0, 6.0]  # min_interval from the start write
    clock.advance(10)
    assert writes_to(io, DST2) == [5.0, 6.0, 7.0]


def test_switch_off_drops_a_deferred_write() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets(min_interval_s=10)])
    mgr.start()
    io.set(SRC, "6")  # deferred by min_interval
    mgr.set_sheets("p", sheets(mgr.get("p").data, off=True), 1)
    clock.advance(20)
    assert writes_to(io, DST2) == [5.0]


def test_switch_on_sends_a_hand_value() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets(off=True)])
    mgr.start()
    mgr.set_hand("p", "i", "OUT", on=True, value=42)
    state = mgr.get("p")
    mgr.set_sheets("p", sheets(state.data, off=False), state.data["rev"])
    assert writes_to(io, DST2) == [42.0]


def test_force_on_an_off_sheet_is_refused() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets(off=True)])
    mgr.start()
    with pytest.raises(EngineError, match="switched-off sheet"):
        mgr.force("p", "o2", "OUT", 3)
    assert mgr.get("p").status == "running"


def test_save_with_only_sheet_changes_does_not_restart() -> None:
    calls: list[str] = []
    mgr, io, _clock, _ = setup(on_version=lambda o, n, k: calls.append(k))
    io.states[SRC] = "5"
    mgr.load([two_sheets()])
    mgr.start()
    state = mgr.get("p")
    rt = state.runtime
    data = copy.deepcopy(state.data)
    data["sheets"][1]["enabled"] = False
    data["sheets"][1]["name"] = "Spare"
    new = mgr.save(data, 1)
    assert new is state and state.runtime is rt and state.data["rev"] == 2
    assert calls == ["save"]
    texts = [e["text"] for e in mgr.log.query(plan="p", kind="plan")]
    assert [t for t in texts if t.startswith("sheet")] == ["sheet off: Spare"]
    io.set(SRC, "6")
    assert writes_to(io, DST2) == [5.0]
    # a real change restarts; the sheet stays off
    data = copy.deepcopy(state.data)
    data["blocks"][2]["params"]["deadband"] = 0.5
    mgr.save(data, 2)
    assert mgr.get("p").runtime is not rt
    io.set(SRC, "8")
    assert writes_to(io, DST2) == [5.0]
    assert writes_to(io, DST)[-1] == 8.0


def test_sheets_conflict_and_unique_ids() -> None:
    from custom_components.yaac.engine.graph import ValidationError
    from custom_components.yaac.engine.manager import ConflictError

    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([two_sheets()])
    with pytest.raises(ConflictError):
        mgr.set_sheets("p", [], 7)
    with pytest.raises(ValidationError):
        mgr.set_sheets("p", [{"id": "a", "name": "x"}, {"id": "a", "name": "y"}], 1)


def test_disabled_plan_keeps_the_flag_for_its_next_start() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    data = two_sheets()
    data["enabled"] = False
    mgr.load([data])
    mgr.start()
    mgr.set_sheets("p", sheets(mgr.get("p").data, off=True), 1)
    mgr.set_enabled("p", True)
    assert writes_to(io, DST) == [5.0] and writes_to(io, DST2) == []


# -- values crossing sheets -------------------------------------------------
def cross_sheets(off: bool) -> dict[str, Any]:
    """Sheet a: IN -> ADD (+1); sheet b: that sum -> OUT_REAL (DST) and -> ADD (+0)."""
    return {
        "id": "p", "name": "Cross", "enabled": True, "rev": 1,
        "sheets": [
            {"id": "a", "name": "Calc", **({"enabled": False} if off else {})},
            {"id": "b", "name": "Out"},
        ],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}, "sheet": "a"},
            {"id": "add", "type": "ADD", "params": {"IN2": 1}, "sheet": "a"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}, "sheet": "b"},
            {"id": "m", "type": "ADD", "params": {"IN2": 0}, "sheet": "b"},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["add", "IN1"]},
            {"from": ["add", "OUT"], "to": ["o", "IN"]},
            {"from": ["add", "OUT"], "to": ["m", "IN1"]},
        ],
    }  # fmt: skip


def test_values_from_an_off_sheet_are_invalid_on_other_sheets() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([cross_sheets(off=False)])
    mgr.start()
    assert writes_to(io, DST) == [6.0] and mgr.value("p", "m", "OUT") == 6.0
    state = mgr.get("p")
    mgr.set_sheets("p", sheets(state.data, off=True, index=0), 1)
    assert mgr.value("p", "add", "OUT") is None
    assert mgr.value("p", "m", "OUT") is None  # recomputed with the invalid value
    io.set(SRC, "9")
    assert writes_to(io, DST) == [6.0]
    mgr.set_sheets("p", sheets(state.data, off=False, index=0), 2)
    assert writes_to(io, DST) == [6.0, 10.0] and mgr.value("p", "m", "OUT") == 10.0


def ref_plans(off: bool) -> list[dict[str, Any]]:
    src = {
        "id": "g",
        "name": "Global",
        "enabled": True,
        "rev": 1,
        "sheets": [
            {"id": "s1", "name": "Value", **({"enabled": False} if off else {})},
            {"id": "s2", "name": "Messages"},
        ],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}, "sheet": "s1"},
            {"id": "ro", "type": "REF_OUT_REAL", "params": {"name": "sp"}, "sheet": "s1"},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}],
    }
    dst = {
        "id": "r", "name": "Room", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "ri", "type": "REF_IN_REAL", "params": {"name": "sp"}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [{"from": ["ri", "OUT"], "to": ["o", "IN"]}],
    }  # fmt: skip
    return [src, dst]


def test_reference_output_on_an_off_sheet_is_invalid() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "21"
    mgr.load(ref_plans(off=False))
    mgr.start()
    assert writes_to(io, DST) == [21.0]
    g = mgr.get("g")
    mgr.set_sheets("g", [{"id": "s1", "name": "Value", "enabled": False}, g.data["sheets"][1]], 1)
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") is None  # no running source, as for a stopped plan
    io.set(SRC, "22")
    clock.advance(0)
    assert writes_to(io, DST) == [21.0] and mgr.value("r", "ri", "OUT") is None
    mgr.set_sheets("g", [{"id": "s1", "name": "Value"}, g.data["sheets"][1]], 2)
    clock.advance(0)
    assert writes_to(io, DST) == [21.0, 22.0] and mgr.value("r", "ri", "OUT") == 22.0


def test_reference_off_from_the_start_publishes_nothing() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "21"
    mgr.load(ref_plans(off=True))
    mgr.start()
    clock.advance(0)
    assert writes_to(io, DST) == [] and mgr.value("r", "ri", "OUT") is None


def channel_plans() -> list[dict[str, Any]]:
    src = net_plan("NET_UDP")  # IN_REAL -> PY (d = x, DATA) -> ...
    src["blocks"][2] = {"id": "ro", "type": "REF_OUT_DATA", "params": {"name": "push"}}
    src["wires"][1]["to"] = ["ro", "IN"]
    src |= {"id": "g", "rev": 1, "sheets": [{"id": "s1", "name": "Push", "enabled": False}]}
    dst = {
        "id": "r", "name": "Receiver", "enabled": True, "rev": 1,
        "blocks": [{"id": "ri", "type": "REF_IN_DATA", "params": {"name": "push"}}],
        "wires": [],
    }  # fmt: skip
    return [src, dst]


def test_message_channel_is_silent_while_off() -> None:
    mgr, io, clock, _ = setup(policy=CODE)
    io.states[SRC] = "1"
    mgr.load(channel_plans())
    mgr.start()
    io.set(SRC, "2")
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") is None
    mgr.set_sheets("g", [{"id": "s1", "name": "Push"}], 1)
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") is None  # a channel sends nothing at the start
    io.set(SRC, "3")
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") == 3.0


# -- PY blocks ----------------------------------------------------------------
GUARD = """
sent = state.get("sent")
if sent is not None and fb is not None and abs(fb - sent) > 0.01:
    state["bad"] = state.get("bad", 0) + 1
state["sent"] = x
y = x
bad = state.get("bad", 0)
"""


def guard_plan(off: bool) -> dict[str, Any]:
    """A PY block writes x to DST2 and counts read-backs of DST2 that differ from what it sent
    (a hand change on the device); everything on sheet b."""
    ports = {
        "in": [{"name": "x", "type": "REAL"}, {"name": "fb", "type": "REAL"}],
        "out": [{"name": "y", "type": "REAL"}, {"name": "bad", "type": "REAL"}],
    }
    return {
        "id": "p", "name": "Guard", "enabled": True, "rev": 1,
        "sheets": [
            {"id": "a", "name": "Main"},
            {"id": "b", "name": "Guard", **({"enabled": False} if off else {})},
        ],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}, "sheet": "a"},
            {"id": "fb", "type": "IN_REAL", "params": {"entity_id": DST2}, "sheet": "b"},
            {"id": "c", "type": "PY", "params": {"code": GUARD, "ports": ports}, "sheet": "b"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST2}, "sheet": "b"},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["c", "x"]},
            {"from": ["fb", "OUT"], "to": ["c", "fb"]},
            {"from": ["c", "y"], "to": ["o", "IN"]},
        ],
    }  # fmt: skip


def test_py_state_stays_clean_after_off_and_on() -> None:
    mgr, io, _clock, _ = setup(policy=CODE)
    io.states.update({SRC: "5", DST2: "5"})
    mgr.load([guard_plan(off=False)])
    mgr.start()
    io.set(SRC, "6")
    assert writes_to(io, DST2) == [6.0] and mgr.value("p", "c", "bad") == 0
    state = mgr.get("p")
    mgr.set_sheets("p", sheets(state.data, off=True), 1)
    io.set(SRC, "7")  # while off the PY block does not run: its state still says 6 was sent
    io.set(SRC, "8")
    assert mgr.retained["p"]["c"]["__state"]["state"]["sent"] == 6.0
    mgr.set_sheets("p", sheets(state.data, off=False), 2)
    assert writes_to(io, DST2) == [6.0, 8.0]
    assert mgr.value("p", "c", "bad") == 0
    io.set(SRC, "9")
    assert mgr.value("p", "c", "bad") == 0
    io.set(DST2, "3")  # a real change on the device is still seen
    assert mgr.value("p", "c", "bad") == 1


# -- network blocks -------------------------------------------------------------
def net_sheets(off: bool, trig: bool = False, **params: Any) -> dict[str, Any]:
    data = net_plan("NET_UDP", trig, **params)
    data["rev"] = 1
    data["sheets"] = [{"id": "1", "name": "Net", **({"enabled": False} if off else {})}]
    return data


def test_network_block_on_an_off_sheet_has_no_link() -> None:
    mgr, io, _clock = net_setup(net_sheets(off=True))
    io.states[SRC] = "1"
    mgr.start()
    assert io.links == []
    io.set(SRC, "2")
    mgr.set_sheets("p", [{"id": "1", "name": "Net"}], 1)
    link = io.links[0]
    assert link.sent == [2.0]  # start send
    io.set(SRC, "3")
    assert link.sent == [2.0, 3.0]
    mgr.set_sheets("p", [{"id": "1", "name": "Net", "enabled": False}], 2)
    assert link.closed
    io.set(SRC, "4")
    assert link.sent == [2.0, 3.0]
    mgr.set_sheets("p", [{"id": "1", "name": "Net"}], 3)
    assert io.links[1].sent == [4.0]


def test_network_trigger_mode_sends_nothing_on_switch_on() -> None:
    mgr, io, _clock = net_setup(net_sheets(off=True, trig=True, mode="trigger"))
    io.states[SRC] = "1"
    io.states["input_boolean.yaac_test_t"] = "off"
    mgr.start()
    io.set("input_boolean.yaac_test_t", "on")  # edge while off: not seen
    mgr.set_sheets("p", [{"id": "1", "name": "Net"}], 1)
    link = io.links[0]
    assert link.sent == []
    io.set("input_boolean.yaac_test_t", "off")
    io.set("input_boolean.yaac_test_t", "on")
    assert link.sent == [1.0]


# -- unwired outputs -------------------------------------------------------------
@pytest.mark.parametrize(
    ("btype", "params"),
    [
        ("OUT_DATA", {"service": "light.turn_on", "entity_id": "light.yaac_test_lamp"}),
        ("OUT_REAL", {"entity_id": DST}),
        ("OUT_BOOL", {"entity_id": "input_boolean.yaac_test_o"}),
    ],
)
def test_unwired_output_never_writes(btype: str, params: dict[str, Any]) -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    data = {
        "id": "p", "name": "Unwired", "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "o", "type": btype, "params": params},
        ],
        "wires": [],
    }  # fmt: skip
    mgr.load([data])
    mgr.start()
    io.set(SRC, "6")
    assert io.writes == []
    assert mgr.log.query(plan="p", kind="write") == []


def test_out_data_whose_wire_was_removed_sends_nothing_at_the_restart() -> None:
    lamp = "light.yaac_test_lamp"
    mgr, io, _clock, _ = setup()
    data = {
        "id": "p", "name": "Lamp", "enabled": True,
        "blocks": [
            {"id": "k", "type": "CONST_DATA", "params": {"value": {"brightness_pct": 30}}},
            {"id": "o", "type": "OUT_DATA", "params": {"service": "light.turn_on", "entity_id": lamp}},
        ],
        "wires": [{"from": ["k", "OUT"], "to": ["o", "IN"]}],
    }  # fmt: skip
    mgr.load([data])
    mgr.start()
    assert writes_to(io, lamp) == [{"brightness_pct": 30}]
    state = mgr.get("p")
    new = copy.deepcopy(state.data)
    new["wires"] = []
    mgr.save(new, int(state.data.get("rev", 0)))  # restarts the running plan
    assert writes_to(io, lamp) == [{"brightness_pct": 30}]
    starts = [e for e in mgr.log.query(plan="p", kind="write") if e.get("trigger") == "start"]
    assert [e["new"] for e in starts] == [{"brightness_pct": 30}]  # no start call with {}


def test_unwired_network_and_reference_outputs_send_nothing() -> None:
    data = net_plan("NET_UDP", trig=True)
    data["wires"] = [w for w in data["wires"] if w["to"][0] != "n" or w["to"][1] != "IN"]
    data["blocks"].append({"id": "ro", "type": "REF_OUT_REAL", "params": {"name": "loose"}})
    mgr, io, _clock = net_setup(data)
    io.states.update({SRC: "1", "input_boolean.yaac_test_t": "off"})
    mgr.start()
    io.set("input_boolean.yaac_test_t", "on")
    assert io.links[0].sent == []
    assert mgr.ref_values.get("loose") is None


# -- simulation and backtest --------------------------------------------------
def test_replay_and_simulation_respect_off_sheets() -> None:
    samples = {"i": [(0.0, 1.0), (60.0, 2.0)]}
    res = replay(two_sheets(off=True), samples, 0, 120)
    assert [v for _t, v in res.writes["o1"]] == [1.0, 2.0]
    assert res.writes.get("o2", []) == []
    sim = SimSession(Plan.from_dict(two_sheets(off=True)), samples, 0, 120)
    sim.run_until(120)
    assert sim.result.writes.get("o2", []) == []
    assert [v for _t, v in sim.result.writes["o1"]] == [1.0, 2.0]
    assert "o2" not in sim.rt.status  # not run at all
