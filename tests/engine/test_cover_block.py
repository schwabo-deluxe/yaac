"""COVER device block: expansion into input/output blocks, reading, writing with limits, the
start rule, the dev rule and the simulation with write-back. FakeClock only, no HA."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import catalog
from custom_components.yaac.engine.composite import TypeDef, expand, validate_type
from custom_components.yaac.engine.graph import Plan, check
from custom_components.yaac.engine.io import COVER_TILT, entity_value
from custom_components.yaac.engine.sim import SimSession
from custom_components.yaac.engine.types import PortType, Value

from .test_manager import FakeIO, setup

BLIND = "cover.yaac_test_blind"
H = "input_number.yaac_test_h"
T = "input_number.yaac_test_t"
R, TX = PortType.REAL, PortType.TEXT


class CoverIO(FakeIO):
    """FakeIO with real entity states: ``states[entity] = (state, attributes)`` for covers."""

    def read(self, entity_id: str, attribute: str, port_type: PortType, match: str = "") -> Value:
        raw = self.states.get(entity_id)
        if isinstance(raw, tuple):
            return entity_value(entity_id, raw[0], raw[1], attribute, port_type, match)
        return super().read(entity_id, attribute, port_type, match)

    def write(self, entity_id: str, service: str, port_type: PortType, value: Value, *a: Any, **k: Any) -> None:  # fmt: skip
        self.writes.append((entity_id, service, value))
        if entity_id.startswith("cover.") and isinstance(self.states.get(entity_id), tuple):
            state, attrs = self.states[entity_id]
            key = "current_tilt_position" if service == COVER_TILT else "current_position"
            self.set(entity_id, (state, {**attrs, key: value}))
        else:
            self.set(entity_id, value)


def cover_plan(entity: str = BLIND, tilt: bool = True, **params: Any) -> dict[str, Any]:
    wires = [{"from": ["h", "OUT"], "to": ["c", "POS"]}]
    if tilt:
        wires.append({"from": ["t", "OUT"], "to": ["c", "TILT"]})
    return {
        "id": "p",
        "name": "Blind",
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": H}},
            {"id": "t", "type": "IN_REAL", "params": {"entity_id": T}},
            {"id": "c", "type": "COVER", "params": {"entity_id": entity, **params}},
            {"id": "k", "type": "MUL", "params": {}},
        ],
        "wires": [*wires, {"from": ["c", "POS"], "to": ["k", "IN1"]}],
    }


def started(entity: str = BLIND, state: str = "open", **kw: Any) -> tuple[Any, CoverIO, Any]:
    mgr, _io, clock, _ = setup()
    io = CoverIO()
    mgr.io = io
    io.states.update(
        {
            H: "40",
            T: "70",
            entity: (state, {"current_position": 40, "current_tilt_position": 70}),
        }
    )
    mgr.start()
    mgr.save(cover_plan(entity, **kw))
    mgr.set_enabled("p", True)
    return mgr, io, clock


def test_catalog_lists_cover_but_not_its_internal_reader() -> None:
    types = {e["type"]: e for e in catalog()}
    assert "COVER_STATE" not in types
    e = types["COVER"]
    assert e["inputs"] == {"POS": "REAL", "TILT": "REAL", "SAFE": "BOOL"}
    assert e["outputs"] == {"STATE": "TEXT", "POS": "REAL", "TILT": "REAL", "AVAILABLE": "BOOL"}
    assert e["meta"]["entity_id"]["domains"] == ["cover"]


def test_expansion_into_input_and_output_blocks() -> None:
    plan = Plan.from_dict(cover_plan(tilt=False, deadband=2, min_interval_s=5))
    exp = expand(plan, {})
    check(exp.flat)
    blocks = {b.id: b for b in exp.flat.blocks}
    assert "c" not in blocks and "c/set_tilt" not in blocks  # TILT unwired: never written
    assert blocks["c/state"].type == "COVER_STATE"
    assert blocks["c/tilt"].params["attribute"] == "current_tilt_position"
    out = blocks["c/set_pos"]
    assert out.type == "OUT_REAL"
    assert out.params == {
        "entity_id": BLIND, "cover": "position", "deadband": 2, "min_interval_s": 5,
    }  # fmt: skip
    wires = {(w.src, w.src_port, w.dst, w.dst_port) for w in exp.flat.wires}
    assert ("h", "OUT", "c/set_pos", "IN") in wires
    assert ("c/pos", "OUT", "k", "IN1") in wires
    assert exp.resolve("c", "AVAILABLE", "out") == ("c/state", "AVAILABLE")
    assert exp.owner("c/pos") == "c"


def test_cover_is_not_allowed_in_a_block_type() -> None:
    t = TypeDef.from_dict(
        {
            "id": "x",
            "name": "X",
            "inputs": ["i"],
            "outputs": [],
            "blocks": [
                {"id": "i", "type": "AREA_IN_REAL", "params": {"name": "i"}},
                {"id": "c", "type": "COVER", "params": {"entity_id": BLIND}},
            ],
            "wires": [{"from": ["i", "OUT"], "to": ["c", "POS"]}],
        }
    )
    assert any("COVER is not allowed" in e for e in validate_type(t, {}))


def test_reads_state_position_tilt_and_availability() -> None:
    mgr, io, _clock = started(state="opening")
    v = lambda port: mgr.value("p", "c", port)  # noqa: E731
    assert (v("STATE"), v("POS"), v("TILT"), v("AVAILABLE")) == ("opening", 40.0, 70.0, True)
    assert mgr.value("p", "k", "OUT") is not None  # wired on from the device output
    io.set(BLIND, ("unavailable", {}))
    assert (v("STATE"), v("POS"), v("AVAILABLE")) == (None, None, False)
    io.set(BLIND, ("closed", {"current_position": 0, "current_tilt_position": 0}))
    assert (v("STATE"), v("POS"), v("AVAILABLE")) == ("closed", 0.0, True)


def test_writes_position_and_tilt_with_limits_and_never_on_start() -> None:
    mgr, io, clock = started(deadband=2, min_interval_s=10)
    assert io.writes == []  # a start never moves a cover
    io.set(H, "60")
    assert io.writes == [(BLIND, "", 60.0)]  # position: by domain (set_cover_position)
    io.set(H, "61")  # within the deadband
    io.set(T, "30")
    assert io.writes[1:] == [(BLIND, COVER_TILT, 30.0)]
    io.writes.clear()
    clock.advance(1)
    io.set(H, "20")  # min_interval_s: put off until 10 s after the last position write
    assert io.writes == []
    clock.advance(9)
    assert io.writes == [(BLIND, "", 20.0)]
    assert mgr.value("p", "c", "POS") == 20.0  # read back from the entity


def test_dev_rule_blocks_other_covers() -> None:
    mgr, io, _clock = started(entity="cover.living_room")
    io.set(H, "10")
    io.set(T, "10")
    assert io.writes == []
    blocked = mgr.log.query(kind="write_blocked")
    assert {e["block"] for e in blocked} == {"c/set_pos", "c/set_tilt"}
    assert mgr.value("p", "c", "POS") == 40.0  # reading is allowed


def test_hand_value_on_a_device_output() -> None:
    data = cover_plan()
    data["blocks"][2]["hand"] = {"POS": {"on": True, "value": 5}}
    exp = expand(Plan.from_dict(data), {})
    h = next(b for b in exp.flat.blocks if b.id == "c/pos").hand["OUT"]
    assert h["on"] is True and h["value"] == 5


@pytest.mark.parametrize("tilt", [True, False])
def test_sim_write_back(tilt: bool) -> None:
    flat = expand(Plan.from_dict(cover_plan(tilt=tilt)), {}).flat
    start = {
        "h": [(0, 30.0)],
        "t": [(0, 70.0)],
        "c/pos": [(0, 30.0)],
        "c/tilt": [(0, 10.0)],
        "c/state": [(0, "open")],
    }
    sim = SimSession(flat, start, 0, 3600, keys=[], write_back=True)
    sim.run_until(1)
    sim.set_input("h", 0)
    sim.run_until(2)
    v = sim.values()
    assert v["c/pos.OUT"] == 0.0 and v["c/state.OUT"] == "closed"
    assert v["c/state.AVAILABLE"] is True
    assert v["c/tilt.OUT"] == (70.0 if tilt else 10.0)
    assert sim.result.writes["c/set_pos"][-1][1] == 0.0


def test_text_states() -> None:
    assert entity_value(BLIND, "closing", {}, "", TX) == "closing"
    assert entity_value(BLIND, "unavailable", {}, "", TX) is None
    assert entity_value("sensor.x", " on ", {}, "", TX) == "on"
    assert entity_value(BLIND, "open", {"current_position": 3}, "", R) == 3.0
