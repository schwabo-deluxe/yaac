"""Port and parameter names (German) of the ref blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "REF_IN_BOOL": {
        "OUT": "Ausgang",
        "name": "Name",
        "default": "Standardwert",
    },
    "REF_IN_DATA": {
        "OUT": "Ausgang",
        "name": "Name",
        "mode": "Modus",
        "gap_s": "Abstandszeit",
        "max_queue": "Warteschlangengröße",
    },
    "REF_IN_REAL": {
        "OUT": "Ausgang",
        "name": "Name",
        "default": "Standardwert",
    },
    "REF_IN_TEXT": {
        "OUT": "Ausgang",
        "name": "Name",
        "mode": "Modus",
        "gap_s": "Abstandszeit",
        "max_queue": "Warteschlangengröße",
    },
    "REF_OUT_BOOL": {
        "IN": "Eingang",
        "name": "Name",
    },
    "REF_OUT_DATA": {
        "IN": "Eingang",
        "name": "Name",
    },
    "REF_OUT_REAL": {
        "IN": "Eingang",
        "name": "Name",
    },
    "REF_OUT_TEXT": {
        "IN": "Eingang",
        "name": "Name",
    },
}
