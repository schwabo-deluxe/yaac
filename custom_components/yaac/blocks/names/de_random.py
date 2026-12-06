"""Port and parameter names (German) of the random blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "RANDOM": {
        "EN": "Freigabe",
        "MIN": "Niedrigster Wert",
        "MAX": "Höchster Wert",
        "PT": "Aktualisierungsperiode",
        "TRIG": "Auslöser",
        "OUT": "Ausgang",
        "seed": "Zufallsstartwert",
    },
    "RANDOM_DELAY": {
        "IN": "Eingang",
        "DMIN": "Kürzeste Verzögerung",
        "DMAX": "Längste Verzögerung",
        "Q": "Ausgang",
        "REMAIN": "Zeit bis Wechsel",
        "edges": "Flanken",
        "seed": "Zufallsstartwert",
    },
    "RANDOM_SWITCH": {
        "EN": "Freigabe",
        "ON_MIN": "Kürzeste Ein-Zeit",
        "ON_MAX": "Längste Ein-Zeit",
        "OFF_MIN": "Kürzeste Aus-Zeit",
        "OFF_MAX": "Längste Aus-Zeit",
        "Q": "Ausgang",
        "REMAIN": "Zeit bis Umschaltung",
        "seed": "Zufallsstartwert",
    },
}
