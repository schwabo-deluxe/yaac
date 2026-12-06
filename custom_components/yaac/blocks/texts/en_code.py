# ruff: noqa: E501  (text data)
"""English block texts of the family ``code`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "PY": {
        "title": "Python code",
        "text": 'A few lines of Python with your own typed inputs and outputs (BOOL, REAL, INT, TEXT, DATA). Inputs and outputs are variables of the same name; an output the code does not assign keeps its last value. Runs only when the integration option "Allow Python code blocks" is on.',
        "ports": {
            "code": "The Python program",
            "ports": "Inputs and outputs: name, type and (inputs) what an invalid value does",
            "limits": "Deviations from the default limits (time, loop iterations; length and ports without a maximum)",
        },
    },
}
