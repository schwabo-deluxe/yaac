from __future__ import annotations

import pytest

from custom_components.yaac.engine.graph import (
    Plan,
    ValidationError,
    check,
    migrate,
    topo_sort,
    validate,
)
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


def test_origin_is_kept_and_validated() -> None:
    data = {**EXAMPLE, "origin": {"template": "base_fbh_t2", "rev": 3}}
    p = Plan.from_dict(data)
    assert p.origin == {"template": "base_fbh_t2", "rev": 3}
    assert p.to_dict()["origin"] == {"template": "base_fbh_t2", "rev": 3}
    assert "origin" not in Plan.from_dict(EXAMPLE).to_dict()
    assert Plan.from_dict({**EXAMPLE, "origin": {"template": "", "rev": 1}}).origin == {}
    assert Plan.from_dict({**EXAMPLE, "origin": None}).origin == {}
    for bad in ("x", {"template": "t", "rev": -1}, {"template": "t", "rev": "a"}):
        with pytest.raises(ValidationError):
            Plan.from_dict({**EXAMPLE, "origin": bad})


def test_roundtrip_keeps_delay_flag() -> None:
    p = plan([("a", "OR"), ("n", "NOT")], ["a.OUT>n.IN", "n.OUT>a.IN1~"])
    assert p.to_dict()["wires"][1]["delay"] is True
    assert "delay" not in p.to_dict()["wires"][0]


def test_roundtrip_keeps_wire_layout_x() -> None:
    data = {
        "id": "x",
        "blocks": [{"id": "a", "type": "OR"}, {"id": "n", "type": "NOT"}],
        "wires": [
            {"from": ["a", "OUT"], "to": ["n", "IN"], "x": 130.0, "y": 40.0, "xa": 60.0, "xb": 20.0}
        ],
    }
    p = Plan.from_dict(data)
    assert (p.wires[0].x, p.wires[0].y) == (130.0, 40.0)
    assert p.to_dict()["wires"][0]["x"] == 130.0
    assert p.to_dict()["wires"][0]["y"] == 40.0
    assert (p.to_dict()["wires"][0]["xa"], p.to_dict()["wires"][0]["xb"]) == (60.0, 20.0)
    assert validate(p) == []


def test_roundtrip_keeps_block_comment() -> None:
    data = {
        "id": "x",
        "blocks": [
            {"id": "a", "type": "OR", "comment": "Fenster offen?"},
            {"id": "n", "type": "NOT"},
        ],
    }
    p = Plan.from_dict(data)
    assert validate(p) == []
    blocks = p.to_dict()["blocks"]
    assert blocks[0]["comment"] == "Fenster offen?"
    assert "comment" not in blocks[1]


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
    assert "type mismatch" not in _errors(blocks, ["g.OUT>a.IN1"])  # BOOL is read as 0/1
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
    assert compatible(PortType.BOOL, PortType.REAL)  # read as 0/1
    assert not compatible(PortType.REAL, PortType.BOOL)
    assert coerce(PortType.REAL, True) == 1.0


def test_variadic_inputs_validated() -> None:
    from custom_components.yaac.engine.graph import migrate

    ok = plan([("c", "CONST"), ("m", "MAX", {"n_inputs": 3})], ["c.OUT>m.IN3"])
    assert validate(ok) == []
    errs = validate(plan([("c", "CONST"), ("m", "MAX")], ["c.OUT>m.IN3"]))
    assert errs == ["wire c.OUT -> m.IN3: 'IN3' is not an input of MAX"]
    assert validate(plan([("m", "MAX", {"IN3": 1})], [])) == ["block 'm': unknown param 'IN3'"]
    for bad in (1, 9, 2.5, True, "3"):
        assert validate(plan([("m", "ADD", {"n_inputs": bad})], [])) == [
            "block 'm': n_inputs must be an integer 2..8"
        ]
    assert validate(plan([("s", "SUB", {"n_inputs": 3})], [])) == [
        "block 's': unknown param 'n_inputs'"
    ]
    # v1 AND/OR had four inputs: migration keeps the used ones
    v1 = {
        "id": "p",
        "blocks": [
            {"id": "a", "type": "AND", "params": {}},
            {"id": "o", "type": "OR", "params": {"IN4": True}},
            {"id": "c", "type": "CONST_BOOL"},
        ],
        "wires": [{"from": ["c", "OUT"], "to": ["a", "IN3"]}],
    }
    data = migrate(v1)
    assert data["version"] == 4
    assert [b.get("params") for b in data["blocks"]] == [
        {"n_inputs": 3},
        {"IN4": True, "n_inputs": 4},
        None,
    ]
    assert validate(Plan.from_dict(data)) == []
    assert v1["blocks"][0]["params"] == {}  # input not mutated


def test_migrate_v3_ramp_rates_become_step_per_time() -> None:
    data = migrate(
        {
            "id": "p",
            "version": 2,
            "blocks": [
                {"id": "c", "type": "CONST", "params": {"value": 3}},
                {"id": "r", "type": "RAMP", "params": {"RATE_UP": 2, "RATE_DOWN": 5}},
            ],
            "wires": [{"from": ["c", "OUT"], "to": ["r", "RATE_UP"]}],
        }
    )
    assert data["version"] == 4
    assert data["blocks"][1]["params"] == {"UP": 2, "DOWN": 5}
    assert data["wires"][0]["to"] == ["r", "UP"]


def test_migrate_v3_sel_switch_becomes_index() -> None:
    data = migrate(
        {
            "id": "p",
            "version": 2,
            "blocks": [
                {"id": "b", "type": "CONST_BOOL", "params": {"value": True}},
                {"id": "s", "type": "SEL", "x": 200, "y": 0, "params": {"IN0": 1}},
            ],
            "wires": [{"from": ["b", "OUT"], "to": ["s", "G"]}],
        }
    )
    assert data["blocks"][2]["type"] == "B2R"
    assert {"from": ["s_g", "OUT"], "to": ["s", "K"]} in data["wires"]
    assert {"from": ["b", "OUT"], "to": ["s_g", "IN"]} in data["wires"]
    assert validate(Plan.from_dict(data)) == []


def test_sel_variadic_picks_index() -> None:
    from custom_components.yaac.blocks.base import REGISTRY

    sel = REGISTRY["SEL"]
    assert list(sel.input_ports({"n_inputs": 4})) == ["K", "IN0", "IN1", "IN2"]
