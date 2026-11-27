from __future__ import annotations

import pytest

from custom_components.yaac.engine.graph import Plan, ValidationError, check, topo_sort, validate
from custom_components.yaac.engine.types import PortType, coerce, compatible, default_for

from .helpers import plan

EXAMPLE = {
    "id": "p1", "name": "Demo", "version": 1, "mode": "event", "cycle_ms": 1000, "enabled": True, "rev": 3,
    "blocks": [
        {"id": "b1", "type": "IN_REAL", "x": 40.0, "y": 80.0, "params": {"entity_id": "sensor.t"}},
        {"id": "b2", "type": "ADD", "x": 240.0, "y": 80.0, "params": {"IN2": 1.5}},
        {"id": "b3", "type": "OUT_REAL", "x": 480.0, "y": 80.0, "params": {}},
    ],
    "wires": [
        {"from": ["b1", "OUT"], "to": ["b2", "IN1"]},
        {"from": ["b2", "OUT"], "to": ["b3", "IN"]},
    ],
}  # fmt: skip


def test_roundtrip() -> None:
    p = Plan.from_dict(EXAMPLE)
    assert validate(p) == []
    assert p.to_dict() == EXAMPLE


def test_roundtrip_keeps_delay_flag() -> None:
    p = plan([("a", "OR"), ("n", "NOT")], ["a.OUT>n.IN", "n.OUT>a.IN1~"])
    assert p.to_dict()["wires"][1]["delay"] is True
    assert "delay" not in p.to_dict()["wires"][0]


def test_roundtrip_keeps_wire_layout_x() -> None:
    data = {
        "id": "x",
        "blocks": [{"id": "a", "type": "OR"}, {"id": "n", "type": "NOT"}],
        "wires": [{"from": ["a", "OUT"], "to": ["n", "IN"], "x": 130.0}],
    }
    p = Plan.from_dict(data)
    assert p.wires[0].x == 130.0
    assert p.to_dict()["wires"][0]["x"] == 130.0
    assert validate(p) == []


def test_defaults_disabled() -> None:
    p = Plan.from_dict({"id": "x"})
    assert (p.enabled, p.mode, p.cycle_ms, p.blocks, p.wires) == (False, "event", 1000, [], [])


@pytest.mark.parametrize(
    "data",
    [{}, {"id": "x", "blocks": [{"type": "AND"}]}, {"id": "x", "wires": [{"from": ["a"]}]},
     {"id": "x", "cycle_ms": "abc"}, {"id": "x", "wires": [{"from": ["a"], "to": ["b", "c"]}]}],
)  # fmt: skip
def test_malformed_plan(data: dict) -> None:  # type: ignore[type-arg]
    with pytest.raises(ValidationError, match="malformed"):
        Plan.from_dict(data)


def _errors(blocks: list, wires: list, **kw: object) -> str:  # type: ignore[type-arg]
    p = plan(blocks, wires)
    for key, val in kw.items():
        setattr(p, key, val)
    return "\n".join(validate(p))


def test_unknown_type() -> None:
    assert "unknown type 'NOPE'" in _errors([("a", "NOPE")], [])


def test_duplicate_id() -> None:
    assert "duplicate block id 'a'" in _errors([("a", "AND"), ("a", "OR")], [])


def test_unknown_param_and_bad_constant() -> None:
    err = _errors([("a", "ADD", {"foo": 1, "IN1": "abc"})], [])
    assert "unknown param 'foo'" in err
    assert "bad constant for 'IN1'" in err


def test_mode_and_cycle() -> None:
    err = _errors([], [], mode="weird", cycle_ms=1)
    assert "unknown mode" in err
    assert "cycle_ms" in err


def test_wire_errors() -> None:
    blocks = [("a", "ADD"), ("g", "GT"), ("n", "NOT"), ("x", "NOPE")]
    assert "unknown block" in _errors(blocks, ["zz.OUT>a.IN1"])
    assert "not an output" in _errors(blocks, ["a.IN1>g.IN1"])
    assert "not an input" in _errors(blocks, ["a.OUT>g.OUT"])
    assert "type mismatch REAL -> BOOL" in _errors(blocks, ["a.OUT>n.IN"])
    assert "type mismatch BOOL -> REAL" in _errors(blocks, ["g.OUT>a.IN1"])
    assert "already driven" in _errors(blocks + [("b", "ADD")], ["a.OUT>g.IN1", "b.OUT>g.IN1"])
    # wire to a block of unknown type: only the type error is reported
    assert _errors(blocks, ["a.OUT>x.IN"]).count("\n") == 0


def test_cycle_needs_delay_marker() -> None:
    blocks = [("a", "OR"), ("n", "NOT")]
    assert "cycle without delay marker" in _errors(blocks, ["a.OUT>n.IN", "n.OUT>a.IN1"])
    assert _errors(blocks, ["a.OUT>n.IN", "n.OUT>a.IN1~"]) == ""


def test_self_loop() -> None:
    assert "cycle" in _errors([("a", "OR")], ["a.OUT>a.IN1"])


def test_check_raises_with_all_errors() -> None:
    p = plan([("a", "NOPE"), ("b", "ADD", {"foo": 1})], [])
    with pytest.raises(ValidationError) as exc:
        check(p)
    assert len(exc.value.errors) == 2


def test_topo_sort_stable_and_cycle() -> None:
    assert topo_sort(["c", "b", "a"], [("a", "b")]) == (["c", "a", "b"], [])
    order, cyclic = topo_sort(["a", "b", "c"], [("a", "b"), ("b", "a")])
    assert order == ["c"]
    assert cyclic == ["a", "b"]


def test_types() -> None:
    assert default_for(PortType.BOOL) is False
    assert default_for(PortType.INT) == 0
    assert default_for(PortType.REAL) == 0.0
    assert coerce(PortType.REAL, None) is None
    assert coerce(PortType.REAL, float("nan")) is None
    assert coerce(PortType.REAL, 3) == 3.0
    assert coerce(PortType.INT, 3.9) == 3
    assert coerce(PortType.BOOL, 1) is True
    assert compatible(PortType.INT, PortType.REAL)
    assert not compatible(PortType.REAL, PortType.INT)
    assert not compatible(PortType.BOOL, PortType.REAL)
