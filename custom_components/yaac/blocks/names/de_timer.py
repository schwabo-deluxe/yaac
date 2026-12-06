"""Port and parameter names (German) of the timer blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "CLOCK": {
        "HOUR": "Stunde",
        "WDAY": "Wochentag",
        "WEEKEND": "Wochenende",
        "step_s": "Aktualisierungsintervall",
    },
    "CONFIRM_JOG": {
        "TRIG": "Auslöser",
        "POS": "Position",
        "BTN": "Taster",
        "MOVE": "Fahrbefehl",
        "BUSY": "Rüttelbewegung läuft",
        "AUTO": "Zurück zu Automatik",
        "steps": "Schritte",
        "idle": "Ruhewert",
        "below": "Unten unterhalb",
        "hold_s": "Haltezeit",
    },
    "F_TRIG": {
        "IN": "Eingang",
        "Q": "Ausgang",
    },
    "R_TRIG": {
        "IN": "Eingang",
        "Q": "Ausgang",
    },
    "SCHEDULE": {
        "OUT": "Ausgang",
        "Q": "Ausgang",
        "PROGRAM": "Programm",
    },
    "SEQ": {
        "TRIG": "Auslöser",
        "EN": "Freigabe",
        "INV": "Invertieren",
        "OUT": "Ausgang",
        "BUSY": "Sequenz läuft",
        "DONE": "Fertig",
        "steps": "Schritte",
        "idle": "Ruhewert",
    },
    "SUN": {
        "DAY": "Tag",
        "ELEV": "Höhenwinkel",
        "AZ": "Azimut",
        "RISE": "Sonnenaufgang",
        "SET": "Sonnenuntergang",
        "RISE_OFFSET_MIN": "Sonnenaufgang-Versatz",
        "SET_OFFSET_MIN": "Sonnenuntergang-Versatz",
        "step_s": "Schrittweite",
    },
    "TAPS": {
        "IN": "Eingang",
        "N": "Anzahl Wechsel",
        "PT": "Zeitfenster",
        "Q": "Ausgang",
        "CNT": "Anzahl",
        "edges": "Flanken",
    },
    "TIME_WINDOW": {
        "Q": "Ausgang",
        "ON": "Einschaltzeit",
        "OFF": "Ausschaltzeit",
        "DAYS": "Tage",
    },
    "TOF": {
        "IN": "Eingang",
        "PT": "Vorgabezeit",
        "Q": "Ausgang",
        "ET": "Abgelaufene Zeit",
    },
    "TON": {
        "IN": "Eingang",
        "PT": "Vorgabezeit",
        "Q": "Ausgang",
        "ET": "Abgelaufene Zeit",
    },
    "TP": {
        "IN": "Eingang",
        "PT": "Vorgabezeit",
        "Q": "Ausgang",
        "ET": "Abgelaufene Zeit",
    },
}
