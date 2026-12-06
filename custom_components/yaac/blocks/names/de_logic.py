"""Port and parameter names (German) of the logic blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "AND": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "IN3": "Eingang 3",
        "IN4": "Eingang 4",
        "IN5": "Eingang 5",
        "IN6": "Eingang 6",
        "IN7": "Eingang 7",
        "IN8": "Eingang 8",
        "OUT": "Ausgang",
    },
    "NOT": {
        "IN": "Eingang",
        "OUT": "Ausgang",
    },
    "OR": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "IN3": "Eingang 3",
        "IN4": "Eingang 4",
        "IN5": "Eingang 5",
        "IN6": "Eingang 6",
        "IN7": "Eingang 7",
        "IN8": "Eingang 8",
        "OUT": "Ausgang",
    },
    "RS": {
        "S": "Setzen",
        "R1": "Rücksetzen",
        "Q1": "Gespeicherter Zustand",
    },
    "SR": {
        "S1": "Setzen",
        "R": "Rücksetzen",
        "Q1": "Gespeicherter Zustand",
    },
    "XOR": {
        "IN1": "Eingang 1",
        "IN2": "Eingang 2",
        "IN3": "Eingang 3",
        "IN4": "Eingang 4",
        "IN5": "Eingang 5",
        "IN6": "Eingang 6",
        "IN7": "Eingang 7",
        "IN8": "Eingang 8",
        "OUT": "Ausgang",
    },
}
