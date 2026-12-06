# ruff: noqa: E501  (text data)
"""German block texts of the family ``compare`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "GT": {"title": "Größer", "text": "Wahr, wenn IN1 > IN2.", "ports": {}},
    "LT": {"title": "Kleiner", "text": "Wahr, wenn IN1 < IN2.", "ports": {}},
    "EQ": {
        "title": "Gleich",
        "text": "Wahr, wenn IN1 und IN2 höchstens um eps voneinander abweichen.",
        "ports": {"eps": "Erlaubte Abweichung (0 = exakt gleich)"},
    },
}
