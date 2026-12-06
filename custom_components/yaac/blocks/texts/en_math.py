# ruff: noqa: E501  (text data)
"""English block texts of the family ``math`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "ADD": {"title": "Addition", "text": "Sum of all inputs.", "ports": {}},
    "AVG": {"title": "Average", "text": "Arithmetic mean of all inputs.", "ports": {}},
    "SUB": {"title": "Subtraction", "text": "OUT = IN1 − IN2.", "ports": {}},
    "MUL": {
        "title": "Multiplication",
        "text": "Product of all inputs. Open inputs count as 1.",
        "ports": {},
    },
    "DIV": {
        "title": "Division",
        "text": "OUT = IN1 ÷ IN2. Division by 0 makes the output invalid.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "MIN": {"title": "Minimum", "text": "The smallest of all inputs.", "ports": {}},
    "MAX": {"title": "Maximum", "text": "The largest of all inputs.", "ports": {}},
    "LIMIT": {
        "title": "Limiter",
        "text": "Limits IN to the range MIN … MAX. If MIN > MAX, the output is invalid.",
        "ports": {"MIN": "Lower limit", "MAX": "Upper limit"},
    },
    "ROUND": {
        "title": "Round",
        "text": "Rounds IN to a multiple of STEP (1 = integer, 0.5 = half steps, 0.1 = one decimal); MODE: nearest (2.5 → 3), up or down. HYST > 0 keeps the output stable while IN hovers around a rounding limit.",
        "ports": {
            "STEP": "Step, e.g. 1, 0.5 or 0.1 (≤ 0 = no rounding)",
            "HYST": "Hysteresis beyond half a step (0 = off)",
            "MODE": "nearest, up or down",
        },
    },
    "ABS": {"title": "Absolute value", "text": "Absolute value of IN (sign removed).", "ports": {}},
}
