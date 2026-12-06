# ruff: noqa: E501  (text data)
"""German block texts of the family ``jump`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "JUMP_OUT_REAL": {
        "title": "Sprungmarke Ausgang (Zahl)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf; jeder Sprungmarken-Eingang dieses Plans mit demselben Namen liefert ihn, auf jedem Blatt. Er verhält sich genau wie ein Draht, auch bei der Schleifenprüfung. Der Name ist im Plan eindeutig.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_REAL": {
        "title": "Sprungmarke Eingang (Zahl)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_BOOL": {
        "title": "Sprungmarke Ausgang (Binär)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf; jeder Sprungmarken-Eingang dieses Plans mit demselben Namen liefert ihn, auf jedem Blatt. Er verhält sich genau wie ein Draht, auch bei der Schleifenprüfung. Der Name ist im Plan eindeutig.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_BOOL": {
        "title": "Sprungmarke Eingang (Binär)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_TEXT": {
        "title": "Sprungmarke Ausgang (Text)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf; jeder Sprungmarken-Eingang dieses Plans mit demselben Namen liefert ihn, auf jedem Blatt. Er verhält sich genau wie ein Draht, auch bei der Schleifenprüfung. Der Name ist im Plan eindeutig.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_TEXT": {
        "title": "Sprungmarke Eingang (Text)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_DATA": {
        "title": "Sprungmarke Ausgang (Daten)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf; jeder Sprungmarken-Eingang dieses Plans mit demselben Namen liefert ihn, auf jedem Blatt. Er verhält sich genau wie ein Draht, auch bei der Schleifenprüfung. Der Name ist im Plan eindeutig.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_DATA": {
        "title": "Sprungmarke Eingang (Daten)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
}
