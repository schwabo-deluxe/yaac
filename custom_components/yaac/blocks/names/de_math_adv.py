"""Port and parameter names (German) of the math_adv blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "ATAN2": {
        "Y": "Y-Komponente",
        "X": "X-Komponente",
        "OUT": "Ausgang",
    },
    "COS": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "DEWPOINT": {
        "T": "Temperatur",
        "RH": "Relative Feuchte",
        "OUT": "Ausgang",
    },
    "EXP": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "HYPOT": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "OUT": "Ausgang",
    },
    "INTERP": {
        "IN": "Eingang",
        "OUT": "Ausgang",
        "POINTS": "Kurvenpunkte",
        "OUTSIDE": "Außerhalb Bereich",
    },
    "LN": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "LOG10": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "MOD": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "OUT": "Ausgang",
    },
    "POW": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "OUT": "Ausgang",
    },
    "SIGN": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "SIN": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "SQRT": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
}
