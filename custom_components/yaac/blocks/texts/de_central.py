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
    "CENTRAL_HEAT": {
        "title": "Zentrale Heizung",
        "text": "Eine zentrale Steuerung für die Heizung vieler Räume und Pläne: ein stufenloser Offset, ein erzwungener Betriebsmodus (Komfort, Eco, Schutz, auf Wunsch für einige Stunden) und ein Befehl, der alle Handpausen beendet. Sie erreicht die verknüpften SETPOINT_MODE- und HAND_OVERRIDE-Bausteine ohne Drähte; die Pläne der Ziele werden nicht geändert. Die Ausgänge zählen, was die Ziele melden.",
        "ports": {
            "OFS": "Zentraloffset in K, wird zum Sollwert jedes verknüpften Raums addiert (der Raum begrenzt die Summe auf sein max_ofs_k)",
            "FORCE": "Erzwungener Modus für alle verknüpften Räume: comfort, eco oder protect; leer = keiner. Er geht dem Hausmodus vor, ein lokaler Modus eines Raums geht ihm noch vor",
            "FORCE_H": "Dauer des erzwungenen Modus in Stunden; 0 = bis zur Rücknahme. Nach Ablauf bleibt der Modus aus, bis FORCE sich ändert",
            "RESET": "Steigende Flanke: beendet die Handpausen (HAND_OVERRIDE) aller laufenden verknüpften Räume",
            "N": "Anzahl der verknüpften Ziele",
            "N_ON": "Ziele, die laufen und antworten",
            "N_HAND": "Ziele in einer Handpause",
            "N_ECO": "Ziele im Eco-Modus",
            "N_PROTECT": "Ziele im Schutzmodus",
            "SP_MIN": "Niedrigster Sollwert der verknüpften Räume",
            "SP_MAX": "Höchster Sollwert der verknüpften Räume",
            "FAULT": "Ein Ziel fehlt oder ist gestört",
            "STATUS": "Statusbündel: Zähler, Offset, Modus und ein Eintrag je Ziel (Name, Raum, Plan, Zustand, Modus, Sollwert, Hand)",
            "WHY": "Zusammenfassung in Worten (Sprache nach lang)",
            "title": "Name des Zentralbausteins in Listen und Home-Assistant-Entitäten (leer = der Planname)",
            "targets": "Verknüpfte Bausteine als Liste aus Plan und Baustein (im Auswahldialog bearbeiten)",
            "expose": "Die Zentralfunktionen als Home-Assistant-Entitäten anbieten",
            "lang": "Sprache von WHY und der Auswahloptionen",
        },
    },
}
