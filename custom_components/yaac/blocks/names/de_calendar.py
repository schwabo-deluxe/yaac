"""Port- und Parameternamen (Deutsch) des Kalender-Bausteins."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "CALENDAR": {
        "ACTIVE": "Aktiv",
        "TITLE": "Titel",
        "START": "Beginn",
        "END": "Ende",
        "ALL_DAY": "Ganztägig",
        "WHY": "Grund",
        "STATUS": "Status",
        "entity_id": "Kalender",
        "match": "Titelfilter",
        "offset_before_min": "Vorlauf",
        "offset_after_min": "Nachlauf",
        "lang": "Sprache",
    },
    "DATE_PLAN": {
        "Q": "Termin läuft",
        "TITLE": "Titel",
        "START": "Beginn",
        "END": "Ende",
        "NEXT": "Nächster Beginn",
        "EVENTS": "Termine",
        "match": "Titelfilter",
    },
}
