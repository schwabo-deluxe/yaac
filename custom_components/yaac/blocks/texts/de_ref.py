# ruff: noqa: E501  (text data)
"""German block texts of the family ``ref`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "REF_OUT_REAL": {
        "title": "Seitenverweis Ausgang (Zahl)",
        "text": "Stellt IN unter einem Namen bereit. Jeder Seitenverweis-Eingang mit gleichem Namen erhält den Wert, auf jedem Blatt und in jedem Plan. Ein unverbundenes IN stellt nichts bereit.",
        "ports": {
            "IN": "Bereitgestellter Wert",
            "name": "Name des Verweises, planübergreifend eindeutig",
        },
    },
    "REF_OUT_BOOL": {
        "title": "Seitenverweis Ausgang (Binär)",
        "text": "Stellt IN unter einem Namen bereit. Jeder Seitenverweis-Eingang mit gleichem Namen erhält den Wert, auf jedem Blatt und in jedem Plan. Ein unverbundenes IN stellt nichts bereit.",
        "ports": {
            "IN": "Bereitgestellter Wert",
            "name": "Name des Verweises, planübergreifend eindeutig",
        },
    },
    "REF_IN_REAL": {
        "title": "Seitenverweis Eingang (Zahl)",
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig, außer `default` ist gesetzt: dann ist OUT dieser Wert, solange die Quelle fehlt oder ungültig ist (z. B. 0 für einen optionalen Versatz, der auf einen Sollwert addiert wird).",
        "ports": {
            "OUT": "Wert des Verweises",
            "name": "Name des Verweises",
            "default": "Wert, solange keine gültige Quelle da ist (leer = OUT ungültig)",
        },
    },
    "REF_IN_BOOL": {
        "title": "Seitenverweis Eingang (Binär)",
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig, außer `default` ist gesetzt: dann ist OUT dieser Wert, solange die Quelle fehlt oder ungültig ist (z. B. false für ein Anwesenheitssignal). "
        "In einem Plan im Zyklusmodus wird ein Impuls, der vor dem nächsten Zyklus zurückgeht, trotzdem einen Zyklus lang gesehen.",
        "ports": {
            "OUT": "Wert des Verweises",
            "name": "Name des Verweises",
            "default": "Wert, solange keine gültige Quelle da ist (leer = OUT ungültig)",
        },
    },
    "REF_OUT_TEXT": {
        "title": "Nachrichtenkanal Ausgang (Text)",
        "text": "Sendet IN als Nachricht an jeden Nachrichten-Eingang mit demselben Namen, auf jedem Blatt und in jedem Plan. Mehrere Ausgänge dürfen sich einen Namen teilen. Gesendet werden nur Änderungen: nicht der Wert beim Planstart und nicht ein ungültiger Wert.",
        "ports": {"IN": "Nachricht", "name": "Name des Kanals"},
    },
    "REF_OUT_DATA": {
        "title": "Nachrichtenkanal Ausgang (Daten)",
        "text": "Sendet IN als Nachricht an jeden Nachrichten-Eingang mit demselben Namen, auf jedem Blatt und in jedem Plan. Mehrere Ausgänge dürfen sich einen Namen teilen. Gesendet werden nur Änderungen: nicht der Wert beim Planstart und nicht ein ungültiger Wert.",
        "ports": {"IN": "Nachricht", "name": "Name des Kanals"},
    },
    "REF_IN_TEXT": {
        "title": "Nachrichtenkanal Eingang (Text)",
        "text": "Liefert die Nachrichten, die ein Nachrichten-Ausgang gleichen Namens an diesen Kanal sendet, auf jedem Blatt und in jedem Plan. Der Modus bestimmt, was mit Nachrichten geschieht, die gleichzeitig oder während der Beschäftigtzeit des Eingangs eintreffen. Jede gelieferte Nachricht ist ein Ereignis.",
        "ports": {
            "OUT": "Zuletzt gelieferte Nachricht",
            "name": "Name des Kanals",
            "mode": "Was bei mehreren Nachrichten auf einmal oder bei Beschäftigtzeit geschieht: latest, fifo, pipeline, first oder last_pending",
            "gap_s": "Beschäftigtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline), 1–1000",
        },
    },
    "REF_IN_DATA": {
        "title": "Nachrichtenkanal Eingang (Daten)",
        "text": "Liefert die Nachrichten, die ein Nachrichten-Ausgang gleichen Namens an diesen Kanal sendet, auf jedem Blatt und in jedem Plan. Der Modus bestimmt, was mit Nachrichten geschieht, die gleichzeitig oder während der Beschäftigtzeit des Eingangs eintreffen. Jede gelieferte Nachricht ist ein Ereignis.",
        "ports": {
            "OUT": "Zuletzt gelieferte Nachricht",
            "name": "Name des Kanals",
            "mode": "Was bei mehreren Nachrichten auf einmal oder bei Beschäftigtzeit geschieht: latest, fifo, pipeline, first oder last_pending",
            "gap_s": "Beschäftigtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline), 1–1000",
        },
    },
}
