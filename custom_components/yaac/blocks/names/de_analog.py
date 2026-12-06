"""Port and parameter names (German) of the analog blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "HYST": {
        "IN": "Eingang",
        "HIGH": "Obere Schwelle",
        "LOW": "Untere Schwelle",
        "Q": "Ausgang",
    },
    "PT1": {
        "IN": "Eingang",
        "K": "Verstärkung",
        "T": "Zeitkonstante",
        "OUT": "Ausgang",
        "step_s": "Rechenschritt",
        "init": "Anfangswert",
    },
    "RAMP": {
        "IN": "Eingang",
        "UP": "Anstiegsgrenze",
        "T_UP": "Anstiegszeit",
        "DOWN": "Fallgrenze",
        "T_DOWN": "Fallzeit",
        "RESET": "Auf Ziel springen",
        "OUT": "Ausgang",
        "BUSY": "Rampe läuft",
        "step_s": "Rechenschritt",
    },
    "SCALE": {
        "IN": "Eingang",
        "IN_MIN": "Eingang min.",
        "IN_MAX": "Eingang max.",
        "OUT_MIN": "Ausgangsbereich unten",
        "OUT_MAX": "Ausgangsbereich oben",
        "OUT": "Ausgang",
        "clamp": "Ausgang begrenzen",
    },
    "SOLAR_TEMP": {
        "IN": "Eingang",
        "RAD": "Einstrahlung",
        "K": "Solargewinn",
        "MAX": "Max. Offset",
        "OUT": "Ausgang",
    },
}
