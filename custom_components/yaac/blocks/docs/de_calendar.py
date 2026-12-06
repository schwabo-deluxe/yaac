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
}
