from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import REGISTRY, catalog, register
from custom_components.yaac.blocks.base import Block

from .helpers import calc

PHASE1 = {
    "CONST", "CONST_BOOL", "IN_BOOL", "IN_REAL", "OUT_BOOL", "OUT_REAL",
    "AND", "OR", "NOT", "XOR", "ADD", "SUB", "MUL", "DIV",
    "GT", "LT", "EQ", "MIN", "MAX", "LIMIT", "SEL",
}  # fmt: skip


def test_registry_complete() -> None:
    assert PHASE1 <= set(REGISTRY)


def test_catalog_metadata() -> None:
    entry = next(c for c in catalog() if c["type"] == "LIMIT")
    assert entry["inputs"] == {"IN": "REAL", "MIN": "REAL", "MAX": "REAL"}
    assert entry["outputs"] == {"OUT": "REAL"}
    assert entry["input_defaults"] == {"MIN": 0.0, "MAX": 100.0}


def test_register_duplicate_rejected() -> None:
    with pytest.raises(ValueError):
        register("AND")(Block)


def test_base_execute_not_implemented() -> None:
    with pytest.raises(NotImplementedError):
        Block("x").execute({}, 0.0)
    Block("x").schedule(1.0)  # no scheduler: no-op


@pytest.mark.parametrize(
    ("block", "params", "expected"),
    [
        ("AND", {}, True),  # unwired inputs are neutral
        ("AND", {"IN1": True, "IN2": False}, False),
        ("AND", {"IN1": True, "IN2": True, "IN3": True, "IN4": True, "n_inputs": 4}, True),
        ("OR", {}, False),
        ("OR", {"IN3": True, "n_inputs": 3}, True),
        ("NOT", {}, True),
        ("NOT", {"IN": True}, False),
        ("XOR", {"IN1": True}, True),
        ("XOR", {"IN1": True, "IN2": True}, False),
        ("XOR", {"n_inputs": 3, "IN1": True, "IN2": True, "IN3": True}, True),
        ("XOR", {"n_inputs": 4, "IN1": True, "IN2": False, "IN3": True, "IN4": False}, False),
        ("ADD", {"IN1": 2, "IN2": 3.5}, 5.5),
        ("SUB", {"IN1": 2, "IN2": 3.5}, -1.5),
        ("MUL", {"IN1": 4}, 4.0),  # unwired factor is 1
        ("MUL", {"IN1": 4, "IN2": -2}, -8.0),
        ("DIV", {"IN1": 9, "IN2": 3}, 3.0),
        ("DIV", {"IN1": 9, "IN2": 0}, None),
        ("GT", {"IN1": 2, "IN2": 1}, True),
        ("GT", {"IN1": 1, "IN2": 1}, False),
        ("LT", {"IN1": 0, "IN2": 1}, True),
        ("LT", {"IN1": 1, "IN2": 1}, False),
        ("EQ", {"IN1": 1, "IN2": 1}, True),
        ("EQ", {"IN1": 1, "IN2": 1.05}, False),
        ("EQ", {"IN1": 1, "IN2": 1.05, "eps": 0.1}, True),
        ("MIN", {"IN1": 3, "IN2": -1}, -1.0),
        ("MAX", {"IN1": 3, "IN2": -1}, 3.0),
        ("ABS", {"IN": -3}, 3.0),
        ("SIGN", {"IN": -0.2}, -1.0),
        ("SQRT", {"IN": 9}, 3.0),
        ("SQRT", {"IN": -1}, None),
        ("LN", {"IN": 0}, None),
        ("LOG10", {"IN": 1000}, 3.0),
        ("EXP", {"IN": 1000}, None),
        ("SIN", {"IN": 90}, 1.0),
        ("POW", {"IN1": 2, "IN2": 10}, 1024.0),
        ("POW", {"IN1": -8, "IN2": 0.5}, None),
        ("MOD", {"IN1": -1, "IN2": 24}, 23.0),
        ("MOD", {"IN1": 5, "IN2": 0}, None),
        ("HYPOT", {"IN1": 3, "IN2": 4}, 5.0),
        ("ATAN2", {"Y": 1, "X": 0}, 90.0),
        ("ATAN2", {"Y": -1, "X": 0}, 270.0),
        ("ATAN2", {"Y": 0, "X": 0}, None),
        ("INTERP", {"IN": -20}, 55.0),
        ("INTERP", {"IN": 5}, 40.0),
        ("INTERP", {"IN": 30}, 25.0),
        ("ROUND", {"IN": 2.5}, 3.0),
        ("ROUND", {"IN": -2.5}, -3.0),
        ("ROUND", {"IN": 21.26, "STEP": 0.5}, 21.5),
        ("ROUND", {"IN": 21.26, "STEP": 0.1}, 21.3),
        ("ROUND", {"IN": 0.15, "STEP": 0.1}, 0.2),
        ("ROUND", {"IN": 21.01, "STEP": 0.5, "MODE": "up"}, 21.5),
        ("ROUND", {"IN": 21.49, "STEP": 0.5, "MODE": "down"}, 21.0),
        ("ROUND", {"IN": 7.0, "STEP": 0}, 7.0),
        ("LIMIT", {"IN": 150}, 100.0),
        ("LIMIT", {"IN": -5}, 0.0),
        ("LIMIT", {"IN": 5, "MIN": 10, "MAX": 20}, 10.0),
        ("LIMIT", {"IN": 15, "MIN": 10, "MAX": 20}, 15.0),
        ("LIMIT", {"IN": 5, "MIN": 20, "MAX": 10}, None),
        ("SEL", {"K": 0, "IN0": 1, "IN1": 2}, 1.0),
        ("SEL", {"K": 1, "IN0": 1, "IN1": 2}, 2.0),
        ("SEL", {"K": 7, "IN0": 1, "IN1": 2}, 2.0),
        ("CONST", {"value": 7}, 7.0),
        ("CONST", {}, 0.0),
        ("CONST_BOOL", {"value": True}, True),
    ],
)
def test_block_truth_table(block: str, params: dict[str, Any], expected: Any) -> None:
    result = calc(block, params)
    assert result == expected
    assert type(result) is type(expected)


@pytest.mark.parametrize(
    ("block", "params", "expected"),
    [
        ("ADD", {"n_inputs": 4, "IN1": 1, "IN2": 2, "IN3": 3, "IN4": 4}, 10.0),
        ("ADD", {"n_inputs": 3, "IN1": 1, "IN2": 2}, 3.0),  # open IN3 counts 0
        ("MUL", {"n_inputs": 3, "IN1": 2, "IN2": 3, "IN3": 4}, 24.0),
        ("MUL", {"n_inputs": 3, "IN1": 2, "IN2": 3}, 6.0),  # open IN3 counts 1
        ("MIN", {"n_inputs": 3, "IN1": 5, "IN2": 7, "IN3": -2}, -2.0),
        ("MAX", {"n_inputs": 5, "IN1": 5, "IN2": 7, "IN5": 9}, 9.0),
        ("MAX", {"IN1": -5, "IN2": -7}, -5.0),  # default: two inputs, no hidden 0
        ("AND", {"n_inputs": 3, "IN3": False}, False),
        ("OR", {"n_inputs": 8, "IN8": True}, True),
    ],
)
def test_variadic_blocks(block: str, params: dict[str, Any], expected: Any) -> None:
    assert calc(block, params) == expected


def test_variadic_ports_and_catalog() -> None:
    cls = REGISTRY["MIN"]
    assert list(cls.input_ports({})) == ["IN1", "IN2"]
    assert list(cls.input_ports({"n_inputs": 4})) == ["IN1", "IN2", "IN3", "IN4"]
    assert cls.input_count({"n_inputs": 99}) == 8  # clamped, validate reports it
    assert cls.input_count({"n_inputs": "x"}) == 2
    entry = next(c for c in catalog() if c["type"] == "ADD")
    assert entry["variadic"] == {"min": 2, "max": 8}
    assert "variadic" not in next(c for c in catalog() if c["type"] == "SUB")
    assert "n_inputs" not in entry["params"]


def test_note_block_is_inert() -> None:
    from custom_components.yaac.engine.clock import FakeClock
    from custom_components.yaac.engine.graph import Plan
    from custom_components.yaac.engine.runtime import Runtime

    plan = Plan.from_dict(
        {
            "id": "n",
            "blocks": [{"id": "n1", "type": "NOTE", "params": {"width": 300}, "comment": "Hallo"}],
            "wires": [],
        }
    )
    clock = FakeClock()
    rt = Runtime(plan, clock)
    rt.start()
    clock.advance(10)
    assert rt.values == {}
    assert rt.status == {"n1": "ok"}
    entry = next(c for c in catalog() if c["type"] == "NOTE")
    assert (entry["inputs"], entry["outputs"], entry["category"]) == ({}, {}, "note")


def test_frame_has_no_ports_and_computes_nothing() -> None:
    from custom_components.yaac.engine.clock import FakeClock
    from custom_components.yaac.engine.graph import Plan, validate
    from custom_components.yaac.engine.runtime import Runtime

    plan = Plan.from_dict(
        {
            "id": "f",
            "blocks": [
                {
                    "id": "f1",
                    "type": "FRAME",
                    "params": {"width": 600, "height": 300},
                    "comment": "Outdoor temperature",
                },
                {"id": "c", "type": "CONST", "params": {"value": 1.5}},
            ],
            "wires": [],
        }
    )
    assert validate(plan) == []
    clock = FakeClock()
    rt = Runtime(plan, clock)
    rt.start()
    clock.advance(10)
    assert "f1" not in {k[0] if isinstance(k, tuple) else k for k in rt.values}
    assert rt.status["f1"] == "ok"
    entry = next(c for c in catalog() if c["type"] == "FRAME")
    assert (entry["inputs"], entry["outputs"], entry["category"]) == ({}, {}, "note")
    assert entry["params"] == {"width": 400, "height": 240, "collapsed": False}


def test_dewpoint_and_interp_params() -> None:
    from custom_components.yaac.engine.graph import Plan, validate

    assert abs(calc("DEWPOINT", {"T": 20, "RH": 50}) - 9.26) < 0.05  # type: ignore[operator]
    assert calc("DEWPOINT", {"T": 20, "RH": 0}) is None
    bad = Plan.from_dict(
        {"id": "p", "blocks": [{"id": "k", "type": "INTERP", "params": {"POINTS": "1:2; 0:3"}}]}
    )
    assert any("increase" in e for e in validate(bad))


@pytest.mark.parametrize("kind", ["AREA_IN", "AREA_OUT"])
def test_area_connections_pass_the_value_through(kind: str) -> None:
    from .helpers import Rig, plan

    rig = Rig(
        plan(
            [("i", "IN_REAL"), ("a", f"{kind}_REAL", {"name": "temp"}), ("o", "OUT_REAL"),
             ("ib", "IN_BOOL"), ("ab", f"{kind}_BOOL"), ("ob", "OUT_BOOL")],
            ["i.OUT>a.IN", "a.OUT>o.IN", "ib.OUT>ab.IN", "ab.OUT>ob.IN"],
        )
    )  # fmt: skip
    rig.set(i=21.5, ib=True)
    rig.clock.advance(1)
    assert (rig.out("a"), rig.out("ab")) == (21.5, True)
    rig.set(i=None)
    rig.clock.advance(1)
    assert rig.out("a") is None  # invalid stays invalid
    entry = next(c for c in catalog() if c["type"] == f"{kind}_REAL")
    assert (entry["inputs"], entry["outputs"], entry["params"]) == (
        {"IN": "REAL"},
        {"OUT": "REAL"},
        {"name": ""},
    )


PURE = {
    "ABS", "ADD", "AND", "AREA_IN_BOOL", "AREA_IN_REAL", "AREA_OUT_BOOL", "AREA_OUT_REAL", "AREA_IN_TEXT", "AREA_IN_DATA", "AREA_OUT_TEXT", "AREA_OUT_DATA", "JUMP_IN_BOOL", "JUMP_IN_DATA", "JUMP_IN_REAL", "JUMP_IN_TEXT",
    "ATAN2", "AVG", "B2R", "COLOR", "CONST", "CONST_BOOL", "CONST_DATA", "FACADE", "CFG", "PACK", "UNPACK", "COS", "DEWPOINT", "DIV",
    "EQ", "EXP", "FRAME", "GT", "HYPOT", "INTERP", "LIGHT_SCENES", "LIMIT", "LN", "LOG10", "LT", "MAX",
    "MIN", "MOD", "MUL", "NOT", "NOTE", "OR", "POW", "R2B", "RGBWW", "SCALE", "SEL",
    "SEL_DATA", "SIGN", "SIN", "SOLAR_TEMP", "SQRT", "SUB", "XOR",
}  # fmt: skip


def test_pure_blocks() -> None:
    """Pure blocks (skipped by a cycle while their inputs stay the same): no state, no
    wake-ups, no I/O; the same inputs give the same outputs."""
    from custom_components.yaac.blocks.inout import _In
    from custom_components.yaac.engine.types import default_for

    assert {n for n, c in REGISTRY.items() if c.pure} == PURE
    for name in PURE:
        cls = REGISTRY[name]
        assert not (cls.retain or cls.is_code or cls.is_output or issubclass(cls, _In)), name

        def no_wake(seconds: float, name: str = name) -> None:
            raise AssertionError(f"{name} schedules a wake-up")

        block = cls("b", {}, no_wake)
        inp = {p: default_for(t) for p, t in block.in_ports.items()}
        before = dict(vars(block))
        first = block.execute(dict(inp), 1.0)
        assert block.execute(dict(inp), 5.0) == first, name
        assert vars(block) == before, name


def test_round_hysteresis_holds_near_edge() -> None:
    blk = REGISTRY["ROUND"]("r", {})

    def run(x: float, hyst: float = 0.1) -> Any:
        return blk.execute({"IN": x, "STEP": 0.5, "HYST": hyst}, 0.0)["OUT"]

    xs = (22.87, 22.74, 22.80, 22.66, 22.49, 22.60, 22.90, 23.11, 22.95)
    # 22.87 -> 23.0, held until IN < 22.65; 22.49 -> 22.5, back up only beyond 22.85
    assert [run(x) for x in xs] == [23.0, 23.0, 23.0, 23.0, 22.5, 22.5, 23.0, 23.0, 23.0]
    blk.set_state({"last": 21.5})
    assert run(21.7) == 21.5
    assert run(21.8, 0.0) == 22.0  # HYST 0 = plain rounding
    assert blk.get_state() == {"last": 22.0}
