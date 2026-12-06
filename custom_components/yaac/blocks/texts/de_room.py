# ruff: noqa: E501  (text data)
"""Deutsche Bausteintexte der Familie ``room`` (von ``texts.load`` gemischt)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "SETPOINT_MODE": {
        "title": "Raumsollwert nach Betriebsart",
        "text": "Der Sollwert eines Raums aus dem Basissollwert SP, dem Hausmodus (HOUSE_MODE), zentralen Heizungsbefehlen und einem lokalen Modus. Jeder Hausmodus wird auf comfort, eco, protect, off oder schedule abgebildet; die Presets radiator und floor bringen die Standardwerte (Fußbodenheizung: Abwesend ändert nichts, Schutz nur im Urlaub, zur Rückkehr vorgeheizt). Die harten Grenzen gelten immer.",
        "ports": {
            "SP": "Basissollwert = Komfort-Heizsollwert des Raums (°C)",
            "SP_COOL": "Komfort-Kühlsollwert (°C); unverdrahtet oder 0 = SP + cool_delta_k",
            "OFS": "Lokaler Offset in K (z. B. von SETPOINT_LEARN), wirkt auf Komfort und Eco",
            "MODE": "Lokaler Modus: comfort, eco, protect oder off; leer = dem Haus folgen",
            "COMFORT": "Programm: true = Komfort, false = Eco (nur wo die Zuordnung schedule sagt); unverdrahtet = Komfort",
            "PRE": "Vorheizanforderung (z. B. von ETA / PREHEAT): heizt auf Komfort, obwohl der Hausmodus im Urlaub Schutz oder Eco sagt",
            "OUT": "Sollwert (°C), ungültig ohne SP",
            "OS": "Betriebszustand: comfort, eco, protect oder off",
            "HEAT": "Heizbetrieb (true, außer das Haus sagt Kühlen oder Aus)",
            "COOL": "Kühlbetrieb (das Haus sagt Kühlen)",
            "OFS_C": "Wirksamer Zentraloffset (K, 0 bei Schutz und Aus)",
            "WHY": "Grund des Sollwerts: Ebene, Hausmodus, Offsets, Grenzen",
            "STATUS": "Bündel: Zustand, Ebene, Hausmodus und Klasse, Basis, Offsets, Rohwert, Vorheizstart",
            "preset": "Standardwerte für das Heizsystem: radiator oder floor (Fußbodenheizung)",
            "eco_k": "Eco-Absenkung in K beim Heizen (leer = Preset)",
            "eco_cool_k": "Eco-Anhebung in K beim Kühlen (leer = Preset)",
            "away_k": "Absenkung in K, wenn die Hausklasse away auf eco abgebildet wird (leer = Preset)",
            "sleep_k": "Absenkung in K, wenn die Hausklasse sleep auf eco abgebildet wird (leer = Preset)",
            "protect_c": "Gebäudeschutz-Sollwert (°C), nie über dem Komfortsollwert (leer = Preset)",
            "protect_cool_c": "Gebäudeschutz-Sollwert beim Kühlen (°C, leer = Preset)",
            "frost_c": "Harte Untergrenze (°C), auch der Sollwert im Modus off (leer = Preset, Standard 5)",
            "heat_c": "Harte Obergrenze (°C, leer = Preset)",
            "max_ofs_k": "Grenze des Zentraloffsets in K (leer = Preset)",
            "cool_delta_k": "Komfort-Kühlen = SP + dieser Wert in K, ohne SP_COOL (leer = Preset)",
            "ofs_gain": "Gewicht des Zentraloffsets (0 = ignorieren, z. B. für Nordräume; leer = 1)",
            "preheat": "Zur Rückkehr aus dem Urlaub rechtzeitig aufheizen (leer = an)",
            "pre_max_lead_h": "Längste Vorheizzeit in Stunden (leer = Preset)",
            "pre_min_per_k_min": "Vorheizminuten je K zwischen Schutz und Komfort (leer = Preset)",
            "mode_map": "Verhalten je Hausmodus-id oder Klasse: comfort, eco, protect, off oder schedule; eine genaue Modus-id gewinnt vor ihrer Klasse",
            "defaults_map": "Verhalten je Hausklasse; leer = das Preset (je Schlüssel zusammengeführt)",
            "lang": "Sprache von WHY",
        },
    },
}
