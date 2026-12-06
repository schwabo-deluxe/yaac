# ruff: noqa: E501  (text data)
"""German block texts of the family ``analog`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "HYST": {
        "title": "Hysterese (Zweipunkt)",
        "text": "Q schaltet ein bei IN ≥ HIGH und aus bei IN ≤ LOW, "
        "dazwischen bleibt der Zustand. Typisch für Heizung/Lüfter.",
        "ports": {"HIGH": "Einschaltschwelle", "LOW": "Ausschaltschwelle"},
    },
    "SCALE": {
        "title": "Skalierung",
        "text": "Rechnet IN linear vom Bereich IN_MIN … IN_MAX auf "
        "OUT_MIN … OUT_MAX um (z. B. 0–255 → 0–100 %).",
        "ports": {
            "IN_MIN": "Eingangsbereich unten",
            "IN_MAX": "Eingangsbereich oben",
            "OUT_MIN": "Ausgangsbereich unten",
            "OUT_MAX": "Ausgangsbereich oben",
            "clamp": "Ausgang auf den Ausgangsbereich begrenzen",
        },
    },
    "SOLAR_TEMP": {
        "title": "Temperatur mit Sonnenzuschlag",
        "text": "Addiert einen Sonnenzuschlag zu einer Temperatur: OUT = IN + K × RAD, mit RAD der Globalstrahlung in W/m² (z. B. von einem Strahlungssensor oder einem FORECAST-Block). MAX begrenzt den Zuschlag; ist RAD nicht verfügbar, gilt OUT = IN.",
        "ports": {
            "IN": "Temperatur in °C",
            "RAD": "Globalstrahlung in W/m²",
            "K": "Kelvin pro W/m²",
            "MAX": "Maximaler Zuschlag in K (0 = unbegrenzt)",
            "OUT": "Temperatur inklusive Sonnenzuschlag",
        },
    },
    "RAMP": {
        "title": "Zeitrampe",
        "text": "OUT läuft IN mit begrenzter Geschwindigkeit hinterher: aufwärts höchstens "
        "UP in T_UP Sekunden, abwärts höchstens DOWN in T_DOWN Sekunden, z. B. für sanftes "
        "Dimmen oder Sollwertrampen. 0 = springt sofort.",
        "ports": {
            "IN": "Zielwert",
            "UP": "Max. Anstieg innerhalb von T_UP",
            "T_UP": "Zeit für den Anstieg UP in Sekunden",
            "DOWN": "Max. Abfall innerhalb von T_DOWN",
            "T_DOWN": "Zeit für den Abfall DOWN in Sekunden",
            "RESET": "Springt sofort auf den Zielwert",
            "OUT": "Aktueller Rampenwert",
            "BUSY": "Wahr, solange die Rampe läuft",
        },
    },
    "PT1": {
        "title": "Verzögerung 1. Ordnung (PT1)",
        "text": "Glättet IN mit der Zeitkonstante T und dem "
        "Faktor K. Eignet sich auch als einfaches Streckenmodell, z. B. Raumtemperatur.",
        "ports": {
            "K": "Verstärkung",
            "T": "Zeitkonstante in Sekunden (nach T sind 63 % erreicht)",
            "init": "Startwert des Ausgangs (leer = erster Eingangswert)",
        },
    },
}
