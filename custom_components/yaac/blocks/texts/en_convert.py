# ruff: noqa: E501  (text data)
"""English block texts of the family ``convert`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "UNPACK": {
        "title": "Unbundle",
        "text": "Takes a bundle apart (the opposite of PACK): one output per key. `keys` lists the keys to take out, separated by commas, optionally with a type (`pos_left, shade:BOOL, why:TEXT`). A missing key or a null is an invalid output.",
        "ports": {
            "IN": "The bundle {key: value}",
            "keys": "Keys to take out: name or name:TYPE, separated by commas",
        },
    },
    "PACK": {
        "title": "Bundle",
        "text": "Bundles several values into one DATA dict, so one wire carries them all (for example the room sensors of the blind template as its `env` input). `keys` names the inputs in order, separated by commas (`elev, az, sun`). An invalid input becomes its key with null.",
        "ports": {
            "IN1": "Value 1 (its key: the 1. name in keys)",
            "IN2": "Value 2 (its key: the 2. name in keys)",
            "IN3": "Value 3 (its key: the 3. name in keys)",
            "IN4": "Value 4 (its key: the 4. name in keys)",
            "IN5": "Value 5 (its key: the 5. name in keys)",
            "IN6": "Value 6 (its key: the 6. name in keys)",
            "IN7": "Value 7 (its key: the 7. name in keys)",
            "IN8": "Value 8 (its key: the 8. name in keys)",
            "IN9": "Value 9 (its key: the 9. name in keys)",
            "IN10": "Value 10 (its key: the 10. name in keys)",
            "IN11": "Value 11 (its key: the 11. name in keys)",
            "IN12": "Value 12 (its key: the 12. name in keys)",
            "IN13": "Value 13 (its key: the 13. name in keys)",
            "IN14": "Value 14 (its key: the 14. name in keys)",
            "IN15": "Value 15 (its key: the 15. name in keys)",
            "IN16": "Value 16 (its key: the 16. name in keys)",
            "OUT": "The values as {key: value}",
            "keys": "Names of the inputs in order, separated by commas, e.g. elev, az, sun",
        },
    },
    "B2R": {"title": "Binary → number", "text": "True becomes 1, false becomes 0.", "ports": {}},
    "R2B": {"title": "Number → binary", "text": "True if IN is not 0.", "ports": {}},
}
