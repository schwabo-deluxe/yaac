# ruff: noqa: E501  (text data)
"""English block texts of the family ``logic`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "AND": {
        "title": "AND",
        "text": "True if all inputs are true. Open inputs count as true.",
        "ports": {},
    },
    "OR": {
        "title": "OR",
        "text": "True if at least one input is true. Open inputs count as false.",
        "ports": {},
    },
    "NOT": {"title": "NOT", "text": "Inverts the input.", "ports": {}},
    "XOR": {
        "title": "Exclusive OR",
        "text": "True if an odd number of inputs is true (with two inputs: exactly one). Each change of any single input flips the output, so several switches can feed one TAPS. Open inputs count as false.",
        "ports": {},
    },
    "SR": {
        "title": "Latch, set dominant",
        "text": "S1 sets Q1, R resets it. If both are true, set wins.",
        "ports": {"S1": "Set (dominant)", "R": "Reset", "Q1": "Stored state"},
    },
    "RS": {
        "title": "Latch, reset dominant",
        "text": "S sets Q1, R1 resets it. If both are true, reset wins.",
        "ports": {"S": "Set", "R1": "Reset (dominant)", "Q1": "Stored state"},
    },
}
