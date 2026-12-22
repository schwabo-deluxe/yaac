# ruff: noqa: E501  (text data)
"""Dokumentation des Kalender-Bausteins (Deutsch); Englisch in ``en_calendar``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "CALENDAR": {
        "description": "CALENDAR liest einen Home-Assistant-Kalender (`calendar.*`) und sagt, ob ein Termin läuft. Er ist die Quelle für [[HOUSE_MODE]] (Urlaub, Gäste, ...) oder für jeden Plan, der von Terminen abhängt. Termine pflegt man im Baustein-Dialog (anlegen, ändern, löschen) oder in Home Assistant. Ein **lokaler Kalender** (die Home-Assistant-Integration *Local Calendar*) ist das empfohlene Ziel: Er ist beschreibbar, arbeitet offline und braucht kein Konto.",
        "function": [
            {
                "title": "Was gelesen wird",
                "text": "Eine Kalender-Entität ist *on*, solange ein Termin läuft; ihre Attribute beschreiben den laufenden Termin, sonst den nächsten: Titel (`message`), Beginn und Ende, Ganztags-Kennzeichen. Daraus bildet der Baustein `ACTIVE`, `TITLE`, `START`, `END` und `ALL_DAY`. Läuft nichts: `ACTIVE` falsch, `TITLE` leer, `START` und `END` 0. Ein nicht verfügbarer Kalender macht alle Ausgänge ungültig.",
            },
            {
                "title": "Filter",
                "text": "`match` ist ein Stichwort oder ein regulärer Ausdruck auf den Titel, Groß-/Kleinschreibung egal (`vacation|urlaub`). Termine, die nicht passen, zählen als kein Termin. Leer = jeder Termin. Beachten: Die Entität zeigt nur einen Termin; läuft ein nicht passender Termin, ist ein zeitgleich beginnender passender Termin evtl. nicht sichtbar.",
            },
            {
                "title": "Vor- und Nachlauf",
                "text": "`offset_before_min` macht `ACTIVE` so viele Minuten vor dem Beginn wahr, `offset_after_min` so viele Minuten nach dem Ende. `START` und `END` sind die Ränder dieses Fensters. Der Baustein merkt sich die gesehenen passenden Termine (remanent), der Nachlauf funktioniert also auch, nachdem die Entität zum nächsten Termin weitergesprungen ist.",
            },
            {
                "title": "Hausmodus",
                "text": "`TITLE` an `CAL` und `END` an `CAL_END` von [[HOUSE_MODE]] legen: Ein Termin mit dem Titel *Urlaub* (oder einem anderen Modusnamen, siehe `cal_map`) wählt dann bis zu seinem Ende diesen Modus.",
            },
            {
                "title": "Termine pflegen",
                "text": "Der Baustein-Dialog listet die Termine der nächsten 60 Tage und legt sie an, ändert und löscht sie (Titel, Beginn, Ende, ganztägig, Beschreibung). Das geht bei Kalendern, die Schreiben unterstützen (lokaler Kalender); bei schreibgeschützten Kalendern (Google, CalDAV) sind die Schaltflächen deaktiviert. Serientermine werden schreibgeschützt angezeigt.",
            },
            {
                "title": "Nicht enthalten",
                "text": "Die Entität zeigt nur den laufenden oder den nächsten Termin, deshalb gibt es keinen Ausgang für den Beginn des übernächsten Termins. Termine aus einem Plan heraus schreiben gehört nicht zum Baustein.",
            },
        ],
        "example": [
            {
                "text": "Lokaler Kalender *Home* mit dem Termin *Urlaub* vom 20.12.2026 bis 03.01.2027, `match` = `vacation|urlaub`, `offset_before_min` = 120:",
                "table": {
                    "head": ["Zeit", "ACTIVE", "TITLE", "STATUS"],
                    "rows": [
                        ["19.12.2026 12:00", "falsch", "", "idle"],
                        ["19.12.2026 22:00", "wahr", "Urlaub", "before"],
                        ["21.12.2026 10:00", "wahr", "Urlaub", "active"],
                        ["03.01.2027 00:00", "falsch", "", "idle"],
                    ],
                },
            }
        ],
        "invalid": "Eine nicht verfügbare oder fehlende Kalender-Entität macht jeden Ausgang ungültig (`STATUS` = invalid).",
        "start": "Der Zustand wird beim Planstart gelesen. Die gesehenen passenden Termine sind remanent, ein Nachlauf läuft also nach einem Neustart weiter.",
        "see": ["HOUSE_MODE", "IN_BOOL"],
    },
    "DATE_PLAN": {
        "description": "DATE_PLAN ist ein Kalender, der im Plan selbst liegt: Termine mit Datum trägt man im Baustein-Dialog ein, und der Baustein sagt, ob einer läuft. Ein Home-Assistant-Kalender und ein Konto sind nicht nötig, die Termine werden mit dem Plan gespeichert, exportiert und wiedergegeben. Typisch: die Nacht eines Heizungs-Schritttests ([[THERMAL_ID]] `STEP` und `WINDOW`), Ferienzeiträume, eine einmalige Feier oder ein monatlicher Wartungstermin.",
        "function": [
            {
                "title": "Termine",
                "text": "Jeder Termin hat einen Titel, ein Datum und entweder Uhrzeiten oder *ganztägig*:\n\n- `from` (von) und `to` (bis) als `HH:MM`. Ein `to`, das früher als `from` liegt oder gleich ist, endet am nächsten Tag (22:00 bis 06:00 ist eine Nacht, 08:00 bis 08:00 dauert 24 Stunden).\n- *Ganztägig* dauert von Mitternacht bis Mitternacht des Datums.\n- `repeat`: keine, täglich, wöchentlich (gleicher Wochentag), monatlich (gleicher Tag im Monat) oder jährlich (gleiches Datum), bis zum optionalen Datum `until` (eingeschlossen). Ein monatlicher Termin am 31. findet nur in Monaten mit 31. statt, ein jährlicher am 29. Februar nur in Schaltjahren.\n- `enabled` false lässt den Termin in der Liste, schaltet ihn aber ab.\n\nHöchstens 200 Termine. Fehlerhafte Termine (Datum, das es nicht gibt, fehlender Titel oder fehlende Zeit) werden bei der Plan-Prüfung gemeldet.",
            },
            {
                "title": "Ausgänge",
                "text": '- `Q` ist wahr, solange mindestens ein gezählter Termin läuft.\n- `TITLE`, `START` und `END` (Zeitstempel wie bei [[CALENDAR]]) gehören zum laufenden Termin, der zuletzt begonnen hat; `""` und 0, solange nichts läuft.\n- `NEXT` ist der Beginn des nächsten Termins, der noch nicht begonnen hat (von allen gezählten Terminen), 0 wenn es keinen gibt.\n- Zwei Termine, die ohne Lücke aufeinander folgen (A endet um 11:00, B beginnt um 11:00): `Q` bleibt wahr, zwischen ihnen gibt es keine Flanke. Unterscheiden lassen sie sich an `START` (oder `TITLE`), das sich um 11:00 ändert.',
            },
            {
                "title": "Filter",
                "text": "`match` ist ein Stichwort oder ein regulärer Ausdruck auf den Titel, Groß-/Kleinschreibung egal (`step|test`), dieselbe Regel wie bei [[CALENDAR]]. Termine, die nicht passen, zählen als kein Termin; leer = jeder Termin. So lassen sich mehrere Aufgaben aus einem Kalender bedienen.",
            },
            {
                "title": "Zeiten",
                "text": "Die Zeiten sind Ortszeit der Zeitzone von Home Assistant. An einem Tag mit Zeitumstellung behält der Termin seine Ortszeiten: 00:00 bis 06:00 dauert 5 Stunden bei der Umstellung auf Sommerzeit und 7 Stunden bei der Umstellung zurück. Eine Zeit, die es an dem Tag nicht gibt, gilt unmittelbar nach der Lücke.",
            },
            {
                "title": "Editor",
                "text": "Der Baustein-Dialog listet die Termine nach ihrem nächsten Auftreten (beendete einmalige Termine getrennt und abgeblendet) mit einer Vorschau der nächsten drei Auftreten und einer Zeile wie *Nächster: Do 24. Dez., 00:00-03:00*. Termine lassen sich anlegen, bearbeiten, duplizieren, ausschalten und löschen (mit Rückgängig). Die Änderungen gelten mit dem Dialog.",
            },
            {
                "title": "Aufwand",
                "text": "Der Baustein berechnet die Antwort einmal und behält sie bis zum nächsten Beginn oder Ende eines Termins (mindestens einmal pro Stunde); er rechnet nicht in jedem Zyklus neu.",
            },
        ],
        "example": [
            {
                "text": "Ein Termin *Step test*, 2026-12-24, 00:00 bis 03:00, ohne Wiederholung, dazu ein täglicher Termin *Night* 22:00 bis 06:00 ab 2026-12-01 (kein `match`). Am 24. Dezember:",
                "table": {
                    "head": ["Zeit", "Q", "TITLE", "NEXT"],
                    "rows": [
                        ["23.12., 12:00", "false", "", "23.12., 22:00"],
                        ["23.12., 23:00", "true", "Night", "24.12., 00:00"],
                        ["24.12., 01:00", "true", "Step test", "24.12., 22:00"],
                        ["24.12., 03:00", "true", "Night", "24.12., 22:00"],
                        ["24.12., 06:00", "false", "", "24.12., 22:00"],
                    ],
                },
            }
        ],
        "invalid": "Die Ausgänge sind nie ungültig. Eine EVENTS-Liste mit fehlerhaften Terminen wird bei der Plan-Prüfung gemeldet; fehlerhafte Termine zählen im laufenden Plan nicht.",
        "start": "Der Baustein hat keinen eigenen Zustand: beim Start ergibt sich die Antwort aus den Terminen und der Uhr. Es wird nichts gespeichert.",
        "see": ["CALENDAR", "TIME_WINDOW", "SCHEDULE", "THERMAL_ID"],
    },
}
