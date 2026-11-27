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
        ("AND", {"IN1": True, "IN2": True, "IN3": True, "IN4": True}, True),
        ("OR", {}, False),
        ("OR", {"IN3": True}, True),
        ("NOT", {}, True),
        ("NOT", {"IN": True}, False),
        ("XOR", {"IN1": True}, True),
        ("XOR", {"IN1": True, "IN2": True}, False),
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
        ("LIMIT", {"IN": 150}, 100.0),
        ("LIMIT", {"IN": -5}, 0.0),
        ("LIMIT", {"IN": 5, "MIN": 10, "MAX": 20}, 10.0),
        ("LIMIT", {"IN": 15, "MIN": 10, "MAX": 20}, 15.0),
        ("LIMIT", {"IN": 5, "MIN": 20, "MAX": 10}, None),
        ("SEL", {"G": False, "IN0": 1, "IN1": 2}, 1.0),
        ("SEL", {"G": True, "IN0": 1, "IN1": 2}, 2.0),
        ("CONST", {"value": 7}, 7.0),
        ("CONST", {}, 0.0),
        ("CONST_BOOL", {"value": True}, True),
    ],
)
def test_block_truth_table(block: str, params: dict[str, Any], expected: Any) -> None:
    result = calc(block, params)
    assert result == expected
    assert type(result) is type(expected)
