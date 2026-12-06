# ruff: noqa: E501  (text data)
"""German block texts of the family ``logic`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "AND": {
        "title": "UND",
        "text": "Wahr, wenn alle Eingänge wahr sind. Offene Eingänge zählen als wahr.",
        "ports": {},
    },
    "OR": {
        "title": "ODER",
        "text": "Wahr, wenn mindestens ein Eingang wahr ist. Offene Eingänge zählen als falsch.",
        "ports": {},
    },
    "NOT": {"title": "NICHT", "text": "Kehrt den Eingang um.", "ports": {}},
    "XOR": {
        "title": "Exklusiv-ODER",
        "text": "Wahr, wenn eine ungerade Anzahl Eingänge wahr ist (bei zwei Eingängen: genau einer). Jede Änderung eines einzelnen Eingangs kippt den Ausgang, so können mehrere Schalter auf ein TAPS gehen. Offene Eingänge zählen als falsch.",
        "ports": {},
    },
    "SR": {
        "title": "Speicher, Setzen dominant",
        "text": "S1 setzt Q1, R setzt zurück. Sind beide wahr, gewinnt Setzen.",
        "ports": {"S1": "Setzen (dominant)", "R": "Rücksetzen", "Q1": "Gespeicherter Zustand"},
    },
    "RS": {
        "title": "Speicher, Rücksetzen dominant",
        "text": "S setzt Q1, R1 setzt zurück. Sind beide wahr, gewinnt Rücksetzen.",
        "ports": {"S": "Setzen", "R1": "Rücksetzen (dominant)", "Q1": "Gespeicherter Zustand"},
    },
}
