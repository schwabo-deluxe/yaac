# ruff: noqa: E501  (text data)
"""German block texts of the family ``math_adv`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "SIGN": {"title": "Vorzeichen", "text": "−1, 0 oder 1 je nach Vorzeichen von IN.", "ports": {}},
    "SQRT": {"title": "Wurzel", "text": "Quadratwurzel von IN. IN < 0 → ungültig.", "ports": {}},
    "EXP": {"title": "Exponentialfunktion", "text": "e hoch IN.", "ports": {}},
    "LN": {"title": "Natürlicher Logarithmus", "text": "ln(IN). IN ≤ 0 → ungültig.", "ports": {}},
    "LOG10": {"title": "Zehnerlogarithmus", "text": "log₁₀(IN). IN ≤ 0 → ungültig.", "ports": {}},
    "SIN": {"title": "Sinus", "text": "Sinus von IN in Grad.", "ports": {}},
    "COS": {"title": "Kosinus", "text": "Kosinus von IN in Grad.", "ports": {}},
    "POW": {
        "title": "Potenz",
        "text": "IN1 hoch IN2. Ungültig, wenn nicht definiert (z. B. negative Basis mit gebrochenem Exponenten).",
        "ports": {"IN1": "Basis", "IN2": "Exponent"},
    },
    "MOD": {
        "title": "Modulo (Rest)",
        "text": "Rest von IN1 / IN2 mit dem Vorzeichen von IN2 (−1 mod 24 = 23). IN2 = 0 → ungültig.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "HYPOT": {
        "title": "Vektorlänge",
        "text": "√(IN1² + IN2²), z. B. Windgeschwindigkeit aus zwei Komponenten.",
        "ports": {},
    },
    "ATAN2": {
        "title": "Winkel",
        "text": "Winkel des Vektors (X, Y) in Grad 0…360 (0 = +X, 90 = +Y). X = Y = 0 → ungültig.",
        "ports": {"Y": "Y-Komponente", "X": "X-Komponente"},
    },
    "INTERP": {
        "title": "Kennlinie",
        "text": "Lineare Interpolation zwischen 2 bis 20 Stützpunkten x:y; außerhalb hält OUT "
        "den Endwert oder setzt das Endsegment fort (OUTSIDE). Der Dialog hat einen Kennlinien-Editor. "
        "Beispiel Heizkurve: -10:55; 0:45; 10:35; 20:25.",
        "ports": {
            "POINTS": "2 bis 20 Stützpunkte x:y, durch ; getrennt, x aufsteigend",
            "OUTSIDE": "Außerhalb der Stützpunkte: hold = erster/letzter Wert, extrapolate = Endsegment fortsetzen",
        },
    },
    "DEWPOINT": {
        "title": "Taupunkt",
        "text": "Taupunkt in °C aus Temperatur und relativer Feuchte (Magnus-Formel). RH außerhalb 0…100 % → ungültig.",
        "ports": {"T": "Temperatur in °C", "RH": "Relative Feuchte in %", "OUT": "Taupunkt in °C"},
    },
}
