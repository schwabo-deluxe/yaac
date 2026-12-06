# ruff: noqa: E501  (text data)
"""English block texts of the family ``compare`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "GT": {"title": "Greater than", "text": "True if IN1 > IN2.", "ports": {}},
    "LT": {"title": "Less than", "text": "True if IN1 < IN2.", "ports": {}},
    "EQ": {
        "title": "Equal",
        "text": "True if IN1 and IN2 differ by at most eps.",
        "ports": {"eps": "Allowed difference (0 = exactly equal)"},
    },
}
