# ruff: noqa: E501  (text data)
"""English block texts of the family ``math_adv`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "SIGN": {"title": "Sign", "text": "−1, 0 or 1 depending on the sign of IN.", "ports": {}},
    "SQRT": {"title": "Square root", "text": "Square root of IN. IN < 0 → invalid.", "ports": {}},
    "EXP": {"title": "Exponential", "text": "e to the power of IN.", "ports": {}},
    "LN": {"title": "Natural logarithm", "text": "ln(IN). IN ≤ 0 → invalid.", "ports": {}},
    "LOG10": {"title": "Common logarithm", "text": "log₁₀(IN). IN ≤ 0 → invalid.", "ports": {}},
    "SIN": {"title": "Sine", "text": "Sine of IN in degrees.", "ports": {}},
    "COS": {"title": "Cosine", "text": "Cosine of IN in degrees.", "ports": {}},
    "POW": {
        "title": "Power",
        "text": "IN1 to the power of IN2. Invalid if undefined (e.g. negative base with a fractional exponent).",
        "ports": {"IN1": "Base", "IN2": "Exponent"},
    },
    "MOD": {
        "title": "Modulo (remainder)",
        "text": "Remainder of IN1 / IN2 with the sign of IN2 (−1 mod 24 = 23). IN2 = 0 → invalid.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "HYPOT": {
        "title": "Vector length",
        "text": "√(IN1² + IN2²), e.g. wind speed from two components.",
        "ports": {},
    },
    "ATAN2": {
        "title": "Angle",
        "text": "Angle of the vector (X, Y) in degrees 0…360 (0 = +X, 90 = +Y). X = Y = 0 → invalid.",
        "ports": {"Y": "Y component", "X": "X component"},
    },
    "INTERP": {
        "title": "Characteristic curve",
        "text": "Linear interpolation between 2 to 20 points x:y; outside them OUT holds the "
        "end value or continues the end segment (OUTSIDE). The dialog has a curve editor. "
        "Heating curve example: -10:55; 0:45; 10:35; 20:25.",
        "ports": {
            "POINTS": "2 to 20 points x:y separated by ;, x ascending",
            "OUTSIDE": "Outside the points: hold = first/last value, extrapolate = continue the end segment",
        },
    },
    "DEWPOINT": {
        "title": "Dew point",
        "text": "Dew point in °C from temperature and relative humidity (Magnus formula). RH outside 0…100 % → invalid.",
        "ports": {
            "T": "Temperature in °C",
            "RH": "Relative humidity in %",
            "OUT": "Dew point in °C",
        },
    },
}
