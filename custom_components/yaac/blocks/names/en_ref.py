"""Port and parameter names (English) of the ref blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "REF_IN_BOOL": {
        "OUT": "Output",
        "name": "Name",
        "default": "Default value",
    },
    "REF_IN_DATA": {
        "OUT": "Output",
        "name": "Name",
        "mode": "Mode",
        "gap_s": "Gap time",
        "max_queue": "Queue size",
    },
    "REF_IN_REAL": {
        "OUT": "Output",
        "name": "Name",
        "default": "Default value",
    },
    "REF_IN_TEXT": {
        "OUT": "Output",
        "name": "Name",
        "mode": "Mode",
        "gap_s": "Gap time",
        "max_queue": "Queue size",
    },
    "REF_OUT_BOOL": {
        "IN": "Input",
        "name": "Name",
    },
    "REF_OUT_DATA": {
        "IN": "Input",
        "name": "Name",
    },
    "REF_OUT_REAL": {
        "IN": "Input",
        "name": "Name",
    },
    "REF_OUT_TEXT": {
        "IN": "Input",
        "name": "Name",
    },
}
