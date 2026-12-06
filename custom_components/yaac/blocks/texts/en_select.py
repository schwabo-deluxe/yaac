# ruff: noqa: E501  (text data)
"""English block texts of the family ``select`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "MOVE": {
        "title": "Move (sample and hold)",
        "text": "Copies IN to OUT and keeps it there: in mode edge on a rising edge of EN, in mode level while EN is on (holds while it is off). The stored value survives a Home Assistant restart.",
        "ports": {
            "IN": "Value to store",
            "EN": "Copy trigger (edge) or enable (level)",
            "OUT": "Stored value",
            "mode": "edge = copy when EN turns on, level = follow IN while EN is on",
        },
    },
    "SEL": {
        "title": "Selector",
        "text": "OUT = input number K (IN0, IN1, …); K is rounded and limited to the existing inputs. Only K and the selected input must be valid. Add more inputs with +.",
        "ports": {
            "K": "Index of the selected input (0 = IN0); connect a binary value via B→R",
            **{f"IN{i}": f"Value at K = {i}" for i in range(8)},
        },
    },
    "SEL_DATA": {
        "title": "Selector (data)",
        "text": "OUT = DATA input number K (IN0, IN1, …), e.g. one scene per input; the scenes "
        "can be typed into the unwired inputs as JSON or YAML. K is rounded and limited to the "
        "existing inputs. Add more inputs with +.",
        "ports": {
            "K": "Index of the selected input (0 = IN0)",
            **{f"IN{i}": f"Data at K = {i}" for i in range(8)},
        },
    },
}
