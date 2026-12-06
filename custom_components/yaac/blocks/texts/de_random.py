# ruff: noqa: E501  (text data)
"""German block texts of the family ``random`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "RANDOM": {
        "title": "Zufallswert",
        "text": "Zufallszahl zwischen MIN und MAX (gleichverteilt), die bei aktivem EN alle PT Sekunden und bei jeder steigenden Flanke an TRIG neu gezogen wird; bei EN aus bleibt der letzte Wert stehen. Wert und Laufzeit überstehen einen Neustart.",
        "ports": {
            "EN": "Freigabe: neue Werte ziehen (aus = halten)",
            "MIN": "Kleinster Wert",
            "MAX": "Größter Wert",
            "PT": "Neuer Wert alle PT Sekunden (0 = nur bei TRIG)",
            "TRIG": "Steigende Flanke: sofort neuen Wert ziehen",
            "OUT": "Zufallswert",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
    "RANDOM_SWITCH": {
        "title": "Zufallsschalter",
        "text": "Anwesenheitssimulation: Solange EN an ist, schaltet Q von selbst ein und aus. Jede Einphase dauert zufällig zwischen ON_MIN und ON_MAX Sekunden, jede Ausphase zwischen OFF_MIN und OFF_MAX (mindestens 1 s); EN aus schaltet Q sofort aus.",
        "ports": {
            "EN": "Freigabe (z. B. abwesend und abends)",
            "ON_MIN": "Kürzeste Einzeit in Sekunden",
            "ON_MAX": "Längste Einzeit in Sekunden",
            "OFF_MIN": "Kürzeste Auszeit in Sekunden",
            "OFF_MAX": "Längste Auszeit in Sekunden",
            "Q": "Schaltausgang",
            "REMAIN": "Sekunden bis zum nächsten Umschalten",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
    "RANDOM_DELAY": {
        "title": "Zufallsverzögerung",
        "text": "Q folgt IN nach einer zufälligen Verzögerung zwischen DMIN und DMAX Sekunden, für jede Änderung neu gezogen (etwa Licht aus um 22:30 plus 0–40 min). Geht IN zurück, bevor die Verzögerung abgelaufen ist, bleibt Q wie es ist.",
        "ports": {
            "IN": "Eingang",
            "DMIN": "Kürzeste Verzögerung in Sekunden",
            "DMAX": "Längste Verzögerung in Sekunden",
            "Q": "Verzögerter Eingang",
            "REMAIN": "Sekunden, bis Q IN folgt (0 = nichts ausstehend)",
            "edges": "both = jede Änderung verzögern, rising = nur das Einschalten verzögern",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
}
