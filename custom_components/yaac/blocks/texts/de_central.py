# ruff: noqa: E501  (text data)
"""German block texts of the family ``central`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CENTRAL_SHADE": {
        "title": "Zentrale Beschattung",
        "text": "Eine zentrale Steuerung für die Jalousien vieler Räume und Pläne. Flanken an UP, DOWN, POS, AUTO und SHADE_NOW sind Befehle, die jeder laufende verknüpfte Baustein BLINDS einmal ausführt; LOCK, WIND und SHADE_OFF sind Zustände, die einen verknüpften Baustein bei jedem Start seines Plans wieder erreichen. Die Ausgänge zählen, was die Ziele melden.",
        "ports": {
            "UP": "Steigende Flanke: alle verknüpften Jalousien hoch (bleibt wie eine Handposition)",
            "DOWN": "Steigende Flanke: alle verknüpften Jalousien runter (bleibt wie eine Handposition)",
            "POS": "Ein neuer Wert 0..100 (0 = geschlossen): alle verknüpften Jalousien fahren dorthin (bleibt wie eine Handposition)",
            "AUTO": "Steigende Flanke: zurück zur Automatik, beendet Hand- und Zentralpositionen",
            "SHADE_NOW": "Steigende Flanke: jetzt beschatten in allen verknüpften Jalousien",
            "SHADE_OFF": "true = Sonnenschutz in allen verknüpften Jalousien aus (die übrigen Funktionen bleiben)",
            "LOCK": "true = die verknüpften Jalousien fahren gar nicht (auch nicht für den Schutz); endet nach lock_max_h",
            "WIND": "true = Windschutz: die verknüpften Jalousien fahren hoch (je Jalousie über einer Handposition oder nicht)",
            "FROST": "true = Frostschutz: die verknüpften Jalousien fahren nicht tiefer als ihre Frostposition (je Jalousie über einer Handposition oder nicht)",
            "RAIN": "true = Regenschutz: die verknüpften Jalousien, die bei Regen einfahren (rain_retract, z. B. Markisen), fahren auf ihre Regenposition (je Jalousie über einer Handposition oder nicht)",
            "N": "Anzahl der verknüpften Ziele",
            "N_ON": "Ziele, die laufen und antworten",
            "N_UP": "Ziele, die ganz oben sind",
            "N_DOWN": "Ziele, die ganz unten sind",
            "N_HAND": "Ziele in einer Handposition",
            "N_PROTECT": "Ziele im Schutz (Wind)",
            "N_LOCK": "Ziele, die gesperrt sind",
            "LOCKED": "Die Sperre ist an (false, wenn sie abgelaufen ist)",
            "FAULT": "Ein Ziel fehlt oder ist gestört",
            "STATUS": "Statusbündel: Zähler und ein Eintrag je Ziel (Name, Raum, Plan, Zustand, Position, Hand, Schutz)",
            "WHY": "Zusammenfassung in Worten (Sprache nach lang)",
            "title": "Name des Zentralbausteins in Listen und Home-Assistant-Entitäten (leer = der Plan-Name)",
            "targets": "Verknüpfte Bausteine als Liste aus Plan und Baustein (im Auswahldialog bearbeiten)",
            "lock_max_h": "Die Sperre endet nach so vielen Stunden",
            "protect_hold_min": "Wind- und Regenschutz bleiben so viele Minuten nach dem Ende von WIND / RAIN an",
            "central_hand_until": "rules: eine befohlene Position endet wie eine Handposition; day_end: am Tagesende",
            "expose": "Die Zentralfunktionen als Home-Assistant-Entitäten anbieten",
            "lang": "Sprache von WHY",
        },
    },
}
