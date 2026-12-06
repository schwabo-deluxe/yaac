"""Port- und Parameternamen (Deutsch) der Raumbausteine."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "SETPOINT_MODE": {
        "SP": "Basissollwert",
        "SP_COOL": "Kühlsollwert",
        "OFS": "Lokaler Offset",
        "MODE": "Lokaler Modus",
        "COMFORT": "Komfortprogramm",
        "PRE": "Vorheizanforderung",
        "OUT": "Sollwert",
        "OS": "Betriebszustand",
        "HEAT": "Heizen",
        "COOL": "Kühlen",
        "OFS_C": "Zentraloffset",
        "WHY": "Grund",
        "STATUS": "Status",
        "preset": "Preset",
        "eco_k": "Eco-Absenkung",
        "eco_cool_k": "Eco-Anhebung (Kühlen)",
        "away_k": "Absenkung bei Abwesenheit",
        "sleep_k": "Absenkung beim Schlafen",
        "protect_c": "Schutzsollwert",
        "protect_cool_c": "Schutzsollwert (Kühlen)",
        "frost_c": "Frostgrenze",
        "heat_c": "Obergrenze",
        "max_ofs_k": "Grenze Zentraloffset",
        "cool_delta_k": "Kühl-Abstand zu SP",
        "ofs_gain": "Gewicht Zentraloffset",
        "preheat": "Vorheizen zur Rückkehr",
        "pre_max_lead_h": "Längste Vorheizzeit",
        "pre_min_per_k_min": "Vorheizminuten je K",
        "mode_map": "Modus-Zuordnung",
        "defaults_map": "Klassen-Standard",
        "lang": "Sprache",
    },
}
