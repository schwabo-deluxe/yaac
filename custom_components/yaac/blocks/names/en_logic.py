"""Port and parameter names (English) of the logic blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "AND": {
        "IN1": "Input 1",
        "IN2": "Input 2",
        "IN3": "Input 3",
        "IN4": "Input 4",
        "IN5": "Input 5",
        "IN6": "Input 6",
        "IN7": "Input 7",
        "IN8": "Input 8",
        "OUT": "Output",
    },
    "NOT": {
        "IN": "Input",
        "OUT": "Output",
    },
    "OR": {
        "IN1": "Input 1",
        "IN2": "Input 2",
        "IN3": "Input 3",
        "IN4": "Input 4",
        "IN5": "Input 5",
        "IN6": "Input 6",
        "IN7": "Input 7",
        "IN8": "Input 8",
        "OUT": "Output",
    },
    "RS": {
        "S": "Set",
        "R1": "Reset",
        "Q1": "Stored state",
    },
    "SR": {
        "S1": "Set",
        "R": "Reset",
        "Q1": "Stored state",
    },
    "XOR": {
        "IN1": "Input 1",
        "IN2": "Input 2",
        "IN3": "Input 3",
        "IN4": "Input 4",
        "IN5": "Input 5",
        "IN6": "Input 6",
        "IN7": "Input 7",
        "IN8": "Input 8",
        "OUT": "Output",
    },
}
