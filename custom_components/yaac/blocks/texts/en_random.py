# ruff: noqa: E501  (text data)
"""English block texts of the family ``random`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "RANDOM": {
        "title": "Random value",
        "text": "Random number between MIN and MAX (evenly distributed), drawn anew every PT seconds and on every rising edge of TRIG while EN is on; with EN off it holds the last value. Value and running time survive a restart.",
        "ports": {
            "EN": "Enable: draw new values (off = hold)",
            "MIN": "Lowest value",
            "MAX": "Highest value",
            "PT": "New value every PT seconds (0 = only on TRIG)",
            "TRIG": "Rising edge: draw a new value now",
            "OUT": "Random value",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
    "RANDOM_SWITCH": {
        "title": "Random switch",
        "text": "Presence simulation: while EN is on, Q switches on and off by itself. Each on phase lasts a random time between ON_MIN and ON_MAX seconds, each off phase between OFF_MIN and OFF_MAX (at least 1 s); EN off switches Q off at once.",
        "ports": {
            "EN": "Enable (e.g. away and evening)",
            "ON_MIN": "Shortest on time in seconds",
            "ON_MAX": "Longest on time in seconds",
            "OFF_MIN": "Shortest off time in seconds",
            "OFF_MAX": "Longest off time in seconds",
            "Q": "Switch output",
            "REMAIN": "Seconds until the next switch",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
    "RANDOM_DELAY": {
        "title": "Random delay",
        "text": "Q follows IN after a random delay between DMIN and DMAX seconds, drawn anew for every change (e.g. lights off at 22:30 plus 0-40 min). If IN goes back before the delay has run out, Q stays as it is.",
        "ports": {
            "IN": "Input",
            "DMIN": "Shortest delay in seconds",
            "DMAX": "Longest delay in seconds",
            "Q": "Delayed input",
            "REMAIN": "Seconds until Q follows IN (0 = nothing pending)",
            "edges": "both = delay every change, rising = only delay switching on",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
}
