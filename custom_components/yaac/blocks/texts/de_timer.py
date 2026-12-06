# ruff: noqa: E501  (text data)
"""German block texts of the family ``timer`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CLOCK": {
        "title": "Uhrzeit",
        "text": "Aktuelle Ortszeit (Zeitzone aus Home Assistant) als Zahlen für eigene Vergleiche.",
        "ports": {
            "HOUR": "Uhrzeit in Stunden mit Nachkommastellen, 6,5 = 06:30",
            "WDAY": "Wochentag, 1 = Montag … 7 = Sonntag",
            "WEEKEND": "Wahr am Samstag und Sonntag",
            "step_s": "Aktualisierung in Sekunden",
        },
    },
    "TIME_WINDOW": {
        "title": "Zeitfenster",
        "text": "Q ist von EIN bis AUS wahr, nur an den gewählten Tagen. Liegt AUS vor EIN "
        "(z. B. 22:00–06:00), läuft das Fenster über Mitternacht; der Tag zählt ab EIN. "
        "EIN = AUS: ganzer Tag.",
        "ports": {
            "ON": "Einschaltzeit, z. B. 06:00",
            "OFF": "Ausschaltzeit, z. B. 22:00",
            "DAYS": "Tage, z. B. Mo-Fr oder Sa,So; leer = täglich",
        },
    },
    "SCHEDULE": {
        "title": "Wochenprogramm",
        "text": "Schaltpunkte „Tage Uhrzeit=Wert“, durch ; getrennt, z. B. "
        "Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,So 08:00=21. OUT hat den Wert des "
        "zuletzt erreichten Schaltpunkts, Q ist wahr bei Wert ≠ 0.",
        "ports": {
            "PROGRAM": "Schaltpunkte, z. B. Mo-Fr 06:30=21; 22:00=18 (ohne Tage = täglich)",
            "OUT": "Wert des zuletzt erreichten Schaltpunkts",
            "Q": "Wahr, wenn OUT ≠ 0",
        },
    },
    "SUN": {
        "title": "Sonne",
        "text": "Sonnenstand am Home-Assistant-Standort. DAY ist zwischen Sonnenaufgang "
        "und -untergang wahr, jeweils um den Versatz verschoben (negativ = früher).",
        "ports": {
            "DAY": "Wahr zwischen Sonnenaufgang und -untergang (mit Versatz)",
            "ELEV": "Sonnenhöhe in Grad (negativ = unter dem Horizont)",
            "AZ": "Sonnenazimut in Grad: 0 = Nord, 90 = Ost, 180 = Süd, 270 = West",
            "RISE": "Sonnenaufgang heute in Stunden (6,5 = 06:30)",
            "SET": "Sonnenuntergang heute in Stunden",
            "RISE_OFFSET_MIN": "Versatz des Aufgangs in Minuten",
            "SET_OFFSET_MIN": "Versatz des Untergangs in Minuten",
            "step_s": "Aktualisierung von ELEV/AZ in Sekunden",
        },
    },
    "TON": {
        "title": "Einschaltverzögerung",
        "text": "Q wird wahr, wenn IN ununterbrochen PT Sekunden "
        "wahr war. Fällt IN ab, wird Q sofort falsch.",
        "ports": {},
    },
    "TOF": {
        "title": "Ausschaltverzögerung",
        "text": "Q folgt einem steigenden IN sofort und bleibt nach "
        "dem Abfallen von IN noch PT Sekunden wahr.",
        "ports": {},
    },
    "TP": {
        "title": "Impuls",
        "text": "Eine steigende Flanke an IN erzeugt einen Impuls von PT Sekunden. "
        "Während des Impulses wird nicht neu gestartet.",
        "ports": {},
    },
    "R_TRIG": {
        "title": "Steigende Flanke",
        "text": "Q ist für einen Rechenschritt wahr, wenn IN von falsch auf wahr wechselt.",
        "ports": {},
    },
    "F_TRIG": {
        "title": "Fallende Flanke",
        "text": "Q ist für einen Rechenschritt wahr, wenn IN von wahr auf falsch wechselt.",
        "ports": {},
    },
    "TAPS": {
        "title": "Mehrfach-Tippen",
        "text": "Q pulst für eine Auswertung, wenn sich IN innerhalb von PT Sekunden N-mal geändert hat, zum Beispiel ein Wandschalter, der schnell ein-aus-ein geschaltet wird, oder ein dreimal gedrückter Taster. CNT zeigt die gezählten Wechsel.",
        "ports": {
            "IN": "Zustand des Schalters oder Tasters",
            "N": "Anzahl Wechsel, die Q auslösen",
            "PT": "Fenster in Sekunden: die N Wechsel müssen hineinfallen",
            "edges": "Gezählte Wechsel: both, rising (aus→an) oder falling (an→aus)",
            "Q": "Impuls, wenn das Muster vollständig ist",
            "CNT": "Gezählte Wechsel im Fenster",
        },
    },
    "SEQ": {
        "title": "Sequenz",
        "text": "Eine steigende Flanke an TRIG spielt die steps (Paare Wert:Sekunden) an OUT ab, danach geht OUT auf idle zurück und DONE pulst. Typische Anwendung: ein kurzer Tipp-Befehl für eine Jalousie.",
        "ports": {
            "TRIG": "Eine steigende Flanke startet die Sequenz",
            "EN": "Falsch: Schritte überspringen, DONE sofort",
            "INV": "Werte spiegeln (z. B. andere Richtung an einer Endlage)",
            "steps": "Wert:Sekunden, ... nacheinander abgespielt",
            "idle": "OUT außerhalb der Sequenz",
            "OUT": "Wert des aktuellen Schritts, sonst idle",
            "BUSY": "Die Sequenz läuft",
            "DONE": "Impuls am Ende der Sequenz (oder sofort, wenn übersprungen)",
        },
    },
    "CONFIRM_JOG": {
        "title": "Bestätigungsfahrt",
        "text": "Bestätigt eine Wandschalter-Geste mit dem Motor: eine steigende Flanke an TRIG spielt `steps` an MOVE ab (Standard: kurze Fahrt ab, Lamellen wackeln, zurück), danach pulst AUTO für einen Rechenschritt, um zurück auf Automatik zu gehen.",
        "ports": {
            "TRIG": "Eine steigende Flanke startet die Fahrt (die Geste)",
            "POS": "Position des Rollladens (%)",
            "BTN": "Taster: sofort zurück auf Automatik",
            "steps": "Wert:Sekunden, ... nacheinander abgespielt",
            "idle": "MOVE außerhalb der Fahrt",
            "below": "Unter dieser Position (%) gilt der Rollladen als unten",
            "hold_s": "So viele Sekunden nach dem Unten-Stehen gilt er noch als unten",
            "MOVE": "-1 ab, 1 auf, 0 Stopp (an einen Ausgang Zahl mit cover = move)",
            "BUSY": "Die Fahrt läuft",
            "AUTO": "Impuls am Ende der Fahrt und solange der Taster gedrückt ist",
        },
    },
}
