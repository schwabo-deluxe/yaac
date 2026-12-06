"""Port and parameter names (English) of the analog blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "HYST": {
        "IN": "Input",
        "HIGH": "Upper threshold",
        "LOW": "Lower threshold",
        "Q": "Output",
    },
    "PT1": {
        "IN": "Input",
        "K": "Gain",
        "T": "Time constant",
        "OUT": "Output",
        "step_s": "Calculation step",
        "init": "Initial value",
    },
    "RAMP": {
        "IN": "Input",
        "UP": "Rising limit",
        "T_UP": "Rise time",
        "DOWN": "Falling limit",
        "T_DOWN": "Fall time",
        "RESET": "Jump to target",
        "OUT": "Output",
        "BUSY": "Ramp moving",
        "step_s": "Calculation step",
    },
    "SCALE": {
        "IN": "Input",
        "IN_MIN": "Input min.",
        "IN_MAX": "Input max.",
        "OUT_MIN": "Output range low",
        "OUT_MAX": "Output range high",
        "OUT": "Output",
        "clamp": "Clamp output",
    },
    "SOLAR_TEMP": {
        "IN": "Input",
        "RAD": "Irradiance",
        "K": "Solar gain",
        "MAX": "Max. offset",
        "OUT": "Output",
    },
}
