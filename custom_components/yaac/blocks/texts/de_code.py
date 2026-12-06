# ruff: noqa: E501  (text data)
"""German block texts of the family ``code`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "PY": {
        "title": "Python-Code",
        "text": 'Einige Zeilen Python mit eigenen typisierten Ein- und Ausgängen (BOOL, REAL, INT, TEXT, DATA). Ein- und Ausgänge sind gleichnamige Variablen; ein Ausgang, den der Code nicht setzt, behält seinen letzten Wert. Läuft nur, wenn die Integrationsoption "Python-Code-Bausteine erlauben" an ist.',
        "ports": {
            "code": "Das Python-Programm",
            "ports": "Ein- und Ausgänge: Name, Typ und (Eingänge) was ein ungültiger Wert bewirkt",
            "limits": "Abweichungen von den Standardgrenzen (Zeit, Schleifendurchläufe; Länge und Anschlüsse ohne Maximum)",
        },
    },
}
