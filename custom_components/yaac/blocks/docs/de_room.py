# ruff: noqa: E501  (text data)
"""Dokumentation der Raumbausteine (Deutsch); Englisch in ``en_room``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "SETPOINT_MODE": {
        "description": "SETPOINT_MODE entscheidet, welcher Sollwert in einem Raum gilt: der Basissollwert `SP` des Raums, verändert durch die Betriebsart des Hauses ([[HOUSE_MODE]]), zentrale Heizungsbefehle, einen lokalen Modus und Offsets. Er ersetzt die handverdrahtete Kette aus Basissollwert und Zentralkorrektur im Raumplan und rechnet nur: das Thermostat schreiben die Bausteine dahinter.",
        "function": [
            {
                "title": "Ebenen",
                "text": "Die erste Ebene, die entscheidet, gewinnt, höchste zuerst:\n\n1. lokaler Modus `off` (Eingang `MODE`): die Frostgrenze `frost_c`\n2. lokaler Modus `comfort`, `eco` oder `protect`\n3. Zentralbefehl (Zwang) eines zentralen Heizungsbausteins\n4. der Hausmodus, abgebildet über `mode_map` und `defaults_map` (siehe unten)\n5. Vorheizen für die Rückkehr aus dem Urlaub\n6. das Programm (Eingang `COMFORT`), nur wo die Zuordnung `schedule` sagt\n\nDanach werden die Offsets auf Komfort und Eco addiert: `OFS` (lokal) und der Zentraloffset (begrenzt auf `max_ofs_k`, gewichtet mit `ofs_gain`). Schutz und Aus bekommen keinen Offset. Das Ergebnis wird immer auf `frost_c` .. `heat_c` begrenzt.",
            },
            {
                "title": "Zuordnung der Hausmodi",
                "text": "Jeder Hausmodus hat eine id (zum Beispiel `guests`) und eine Klasse (`present`, `away`, `sleep`, `vacation`). Das Verhalten wird in dieser Reihenfolge gesucht: die genaue Modus-id in `mode_map`, die Klasse in `mode_map`, die Klasse in `defaults_map` (das Preset), der Standard von `present`. Mögliche Verhalten: `comfort`, `eco`, `protect`, `off`, `schedule` (Komfort oder Eco nach dem Eingang `COMFORT`; unverdrahtet = Komfort). Ein Modus, den der Raum nicht kennt, fällt auf seine Klasse zurück, neue Hausmodi brauchen also keine Änderung in den Räumen. Ohne Hauszustand arbeitet der Raum, als wären alle anwesend.",
                "table": {
                    "head": ["Klasse", "radiator", "floor"],
                    "rows": [
                        ["present", "schedule", "comfort"],
                        ["away", "eco, 3 K tiefer", "comfort (keine Änderung)"],
                        ["sleep", "eco, 2 K tiefer", "eco, 0,5 K tiefer"],
                        ["vacation", "protect 16 °C", "protect 17 °C"],
                    ],
                },
            },
            {
                "title": "Fußbodenheizung",
                "text": "Eine Fußbodenheizung ist träge, deshalb senkt das Preset `floor` wenig: Abwesend ändert nichts, Schlafen und Eco höchstens 0,5 K, und nur ein Urlaub geht auf Gebäudeschutz (17 °C, nie über dem Komfortsollwert, nie unter der harten Grenze von 5 °C). Vor der geplanten Rückkehr (`until` des Urlaubs im Hauszustand) heizt der Raum wieder auf: die Vorlaufzeit ist `pre_min_per_k_min` Minuten je K zwischen Schutz und Komfort, höchstens `pre_max_lead_h` Stunden. Der Eingang `PRE` startet das Vorheizen von außen (zum Beispiel durch eine Ankunftsschätzung). Ist die Rückkehrzeit erreicht, bleibt der Raum auf Komfort, solange der Urlaub andauert.",
            },
            {
                "title": "Heizen und Kühlen",
                "text": "Der Hauszustand kann die Gebäudebetriebsart (Heizen / Kühlen / Aus, von [[HVAC_MODE]]) tragen. Sagt er Kühlen, ist der Komfortsollwert `SP_COOL` (unverdrahtet oder 0: `SP + cool_delta_k`), Eco hebt ihn um `eco_cool_k`, Schutz nutzt `protect_cool_c`, und `COOL` ist true. Gebäudemodus Aus löscht `HEAT` und `COOL`, behält aber den Sollwert: das Abschalten der Heizung ist Aufgabe der Bausteine dahinter. Ohne Hauszustand heizt der Raum.",
            },
            {
                "title": "Zentrale Heizungsbefehle",
                "text": "Der Baustein kann Ziel eines zentralen Heizungsbausteins sein: er bekommt einen Offset (K, über die Zentralbausteine summiert, begrenzt durch `max_ofs_k` und gewichtet mit `ofs_gain`, zum Beispiel 0 in einem Nordraum) und einen Zwang (`comfort`, `eco`, `protect`). Der Ausgang `OFS_C` zeigt den wirksamen Offset.",
            },
            {
                "title": "Umstellung ohne Änderung",
                "text": 'Mit `mode_map` = `{"present": "comfort", "away": "comfort", "sleep": "comfort", "vacation": "comfort"}` (oder dasselbe für jede Modus-id) und ohne Zentralbaustein ist die Ausgabe genau `SP + OFS` (innerhalb der harten Grenzen). Ein Raumplan kann so ohne Änderung eines Schreibwerts umstellen und die Hausmodi später Raum für Raum übernehmen.',
            },
        ],
        "example": [
            {
                "title": "Urlaub mit Vorheizen",
                "text": "Preset `floor`, `SP` 21 °C. Der Hausmodus ist `vacation` bis Sonntag 18:00: der Raum hält 17 °C (Schutz). Die Vorlaufzeit ist 4 K x 150 min = 10 h, begrenzt auf 6 h: ab Sonntag 12:00 ist der Sollwert 21 °C (WHY: Komfort: Vorheizen für die Rückkehr). Nach einem Neustart von Home Assistant wird dieselbe Zeit aus dem gespeicherten Hauszustand neu berechnet.",
            },
            {
                "title": "Gästezimmer",
                "text": '`mode_map` = `{"guests": "comfort", "present": "protect"}`: der Raum wird nur geheizt, solange Gäste im Haus sind; sonst bleibt er auf Gebäudeschutz.',
            },
        ],
        "port_notes": {
            "mode_map": 'Beispiel: `{"guests": "comfort", "present": "protect"}`. Schlüssel sind Modus-ids oder Klassen (`present`, `away`, `sleep`, `vacation`).',
        },
        "invalid": "Ohne gültiges `SP` ist der Ausgang `OUT` ungültig. Ein ungültiges `OFS` zählt als 0, ein ungültiger oder unbekannter `MODE` als leer (dem Haus folgen).",
        "start": "Der Baustein speichert keinen Zustand; nach einem Start oder Neustart wird der Sollwert aus den Eingängen und dem Hauszustand des Zentralbusses neu berechnet (auch der Vorheizstart).",
        "see": ["SETPOINT_LEARN", "PREHEAT", "HVAC_MODE"],
    },
}
