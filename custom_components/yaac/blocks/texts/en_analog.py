# ruff: noqa: E501  (text data)
"""English block texts of the family ``analog`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "HYST": {
        "title": "Hysteresis (on/off)",
        "text": "Q switches on at IN ≥ HIGH and off at IN ≤ LOW, "
        "in between it keeps its state. Typical for heating or fans.",
        "ports": {"HIGH": "Switch-on threshold", "LOW": "Switch-off threshold"},
    },
    "SCALE": {
        "title": "Scaling",
        "text": "Maps IN linearly from the range IN_MIN … IN_MAX to "
        "OUT_MIN … OUT_MAX (e.g. 0–255 → 0–100 %).",
        "ports": {
            "IN_MIN": "Input range low",
            "IN_MAX": "Input range high",
            "OUT_MIN": "Output range low",
            "OUT_MAX": "Output range high",
            "clamp": "Limit the output to the output range",
        },
    },
    "SOLAR_TEMP": {
        "title": "Solar-corrected temperature",
        "text": "Adds a solar gain to a temperature: OUT = IN + K × RAD, with RAD the global irradiance in W/m² (e.g. from a radiation sensor or a FORECAST block). MAX limits the added offset; if RAD is unavailable, OUT equals IN.",
        "ports": {
            "IN": "Temperature in °C",
            "RAD": "Global irradiance in W/m²",
            "K": "Kelvin per W/m²",
            "MAX": "Maximum offset in K (0 = no limit)",
            "OUT": "Temperature including the solar gain",
        },
    },
    "RAMP": {
        "title": "Time ramp",
        "text": "OUT follows IN at a limited speed: rising at most UP within T_UP seconds, "
        "falling at most DOWN within T_DOWN seconds, e.g. for smooth dimming or setpoint "
        "ramps. 0 = jump immediately.",
        "ports": {
            "IN": "Target value",
            "UP": "Max. rise within T_UP",
            "T_UP": "Time for the rise UP in seconds",
            "DOWN": "Max. fall within T_DOWN",
            "T_DOWN": "Time for the fall DOWN in seconds",
            "RESET": "Jump to the target value immediately",
            "OUT": "Current ramp value",
            "BUSY": "True while the ramp is moving",
        },
    },
    "PT1": {
        "title": "First-order lag (PT1)",
        "text": "Smooths IN with time constant T and gain K. "
        "Also useful as a simple process model, e.g. room temperature.",
        "ports": {
            "K": "Gain",
            "T": "Time constant in seconds (63 % reached after T)",
            "init": "Initial output value (empty = first input value)",
        },
    },
}
