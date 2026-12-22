# ruff: noqa: E501  (text data)
"""German block texts of the family ``calendar`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CALENDAR": {
        "title": "Kalender (Home Assistant)",
        "text": "Liest einen Home-Assistant-Kalender (calendar.*): ACTIVE ist wahr, solange ein Termin läuft, dessen Titel zum Filter passt, optional verlängert um Vor- und Nachlauf. Titel und Ende gehen an CAL und CAL_END von HOUSE_MODE. Termine lassen sich im Baustein-Dialog anlegen, ändern und löschen; empfohlen ist ein lokaler Kalender.",
        "ports": {
            "ACTIVE": "Ein zum Filter passender Termin läuft (inkl. Vor- und Nachlauf); ungültig, solange der Kalender nicht verfügbar ist",
            "TITLE": "Titel des laufenden Termins, leer = keiner; an CAL von HOUSE_MODE legen",
            "START": "Beginn des aktiven Fensters (Zeitstempel, Terminbeginn minus Vorlauf), 0 = keiner",
            "END": "Ende des aktiven Fensters (Zeitstempel, Terminende plus Nachlauf), 0 = keiner oder unbekannt; an CAL_END von HOUSE_MODE legen",
            "ALL_DAY": "Der laufende Termin dauert den ganzen Tag",
            "WHY": "Grund in Worten (Sprache nach lang)",
            "STATUS": "idle (nichts), before (Vorlauf), active, after (Nachlauf) oder invalid (Kalender nicht verfügbar)",
            "entity_id": "Kalender-Entität (calendar.*)",
            "match": "Stichwort oder regulärer Ausdruck auf den Titel, Groß-/Kleinschreibung egal; nicht passende Termine zählen als kein Termin, leer = alle Termine",
            "offset_before_min": "ACTIVE so viele Minuten vor dem Beginn eines Termins",
            "offset_after_min": "ACTIVE so viele Minuten nach dem Ende eines Termins",
            "lang": "Sprache von WHY",
        },
    },
    "DATE_PLAN": {
        "title": "Kalender (YAAC)",
        "text": "Ein Kalender im Plan, ohne Home-Assistant-Kalender: Termine mit Datum, Uhrzeiten und optionaler Wiederholung (täglich, wöchentlich, monatlich, jährlich). Q ist wahr, solange ein Termin läuft. Für einmalige oder wiederkehrende Zeiträume, z. B. die Nacht eines Heizungs-Schritttests.",
        "ports": {
            "Q": "Ein (zum Filter passender) Termin läuft; wahr, solange irgendeiner läuft, auch über zwei direkt aufeinanderfolgende Termine",
            "TITLE": "Titel des laufenden Termins, der zuletzt begonnen hat, leer = keiner",
            "START": "Beginn dieses Termins (Zeitstempel), 0 = keiner; unterscheidet sich bei zwei direkt aufeinanderfolgenden Terminen",
            "END": "Ende dieses Termins (Zeitstempel), 0 = keiner",
            "NEXT": "Beginn des nächsten Termins (Zeitstempel), 0 = kein weiterer Termin",
            "EVENTS": "Die Termine: Titel, Datum, von, bis, ganztägig, Wiederholung, bis, an/aus; im Baustein-Dialog bearbeitet, höchstens 200",
            "match": "Stichwort oder regulärer Ausdruck auf den Titel, Groß-/Kleinschreibung egal; nicht passende Termine zählen als kein Termin, leer = alle Termine",
        },
    },
}
