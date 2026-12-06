# ruff: noqa: E501  (text data)
"""German block texts of the family ``math`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "ADD": {"title": "Addition", "text": "Summe aller Eingänge.", "ports": {}},
    "AVG": {"title": "Mittelwert", "text": "Arithmetisches Mittel aller Eingänge.", "ports": {}},
    "SUB": {"title": "Subtraktion", "text": "OUT = IN1 − IN2.", "ports": {}},
    "MUL": {
        "title": "Multiplikation",
        "text": "Produkt aller Eingänge. Offene Eingänge zählen als 1.",
        "ports": {},
    },
    "DIV": {
        "title": "Division",
        "text": "OUT = IN1 ÷ IN2. Bei Division durch 0 ist der Ausgang ungültig.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "MIN": {"title": "Minimum", "text": "Der kleinste aller Eingänge.", "ports": {}},
    "MAX": {"title": "Maximum", "text": "Der größte aller Eingänge.", "ports": {}},
    "LIMIT": {
        "title": "Begrenzer",
        "text": "Begrenzt IN auf den Bereich MIN … MAX. Ist MIN > MAX, ist der Ausgang ungültig.",
        "ports": {"MIN": "Untere Grenze", "MAX": "Obere Grenze"},
    },
    "ROUND": {
        "title": "Runden",
        "text": "Rundet IN auf ein Vielfaches von STEP (1 = ganze Zahl, 0,5 = halbe Schritte, 0,1 = eine Nachkommastelle); MODE: nearest (2,5 → 3), up oder down. HYST > 0 hält den Ausgang stabil, solange IN um eine Rundungsgrenze schwankt.",
        "ports": {
            "STEP": "Raster, z. B. 1, 0,5 oder 0,1 (≤ 0 = nicht runden)",
            "HYST": "Hysterese über den halben Schritt hinaus (0 = aus)",
            "MODE": "nearest, up oder down",
        },
    },
    "ABS": {"title": "Betrag", "text": "Betrag von IN (Vorzeichen entfernt).", "ports": {}},
}
