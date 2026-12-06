"""Port and parameter names (English) of the random blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "RANDOM": {
        "EN": "Enable",
        "MIN": "Lowest value",
        "MAX": "Highest value",
        "PT": "Update period",
        "TRIG": "Trigger",
        "OUT": "Output",
        "seed": "Random seed",
    },
    "RANDOM_DELAY": {
        "IN": "Input",
        "DMIN": "Shortest delay",
        "DMAX": "Longest delay",
        "Q": "Output",
        "REMAIN": "Time until change",
        "edges": "Edges",
        "seed": "Random seed",
    },
    "RANDOM_SWITCH": {
        "EN": "Enable",
        "ON_MIN": "Shortest on time",
        "ON_MAX": "Longest on time",
        "OFF_MIN": "Shortest off time",
        "OFF_MAX": "Longest off time",
        "Q": "Output",
        "REMAIN": "Time until switch",
        "seed": "Random seed",
    },
}
