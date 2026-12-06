# ruff: noqa: E501  (text data)
"""German block texts of the family ``convert`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "UNPACK": {
        "title": "Entbündeln",
        "text": "Nimmt ein Bündel auseinander (das Gegenstück zu PACK): ein Ausgang je Schlüssel. `keys` listet die herauszunehmenden Schlüssel durch Kommas getrennt auf, wahlweise mit Typ (`pos_links, shade:BOOL, why:TEXT`). Ein fehlender Schlüssel oder null ist ein ungültiger Ausgang.",
        "ports": {
            "IN": "Das Bündel {Schlüssel: Wert}",
            "keys": "Herauszunehmende Schlüssel: Name oder Name:TYP, durch Kommas getrennt",
        },
    },
    "PACK": {
        "title": "Bündeln",
        "text": "Bündelt mehrere Werte zu einem DATA-Dict, sodass ein Draht sie alle trägt (zum Beispiel die Raumsensoren der Jalousie-Vorlage als deren Eingang `env`). `keys` benennt die Eingänge der Reihe nach, durch Kommas getrennt (`elev, az, sun`). Ein ungültiger Eingang wird zum Schlüssel mit null.",
        "ports": {
            "IN1": "Wert 1 (sein Schlüssel: der 1. Name in keys)",
            "IN2": "Wert 2 (sein Schlüssel: der 2. Name in keys)",
            "IN3": "Wert 3 (sein Schlüssel: der 3. Name in keys)",
            "IN4": "Wert 4 (sein Schlüssel: der 4. Name in keys)",
            "IN5": "Wert 5 (sein Schlüssel: der 5. Name in keys)",
            "IN6": "Wert 6 (sein Schlüssel: der 6. Name in keys)",
            "IN7": "Wert 7 (sein Schlüssel: der 7. Name in keys)",
            "IN8": "Wert 8 (sein Schlüssel: der 8. Name in keys)",
            "IN9": "Wert 9 (sein Schlüssel: der 9. Name in keys)",
            "IN10": "Wert 10 (sein Schlüssel: der 10. Name in keys)",
            "IN11": "Wert 11 (sein Schlüssel: der 11. Name in keys)",
            "IN12": "Wert 12 (sein Schlüssel: der 12. Name in keys)",
            "IN13": "Wert 13 (sein Schlüssel: der 13. Name in keys)",
            "IN14": "Wert 14 (sein Schlüssel: der 14. Name in keys)",
            "IN15": "Wert 15 (sein Schlüssel: der 15. Name in keys)",
            "IN16": "Wert 16 (sein Schlüssel: der 16. Name in keys)",
            "OUT": "Die Werte als {Schlüssel: Wert}",
            "keys": "Namen der Eingänge der Reihe nach, durch Kommas getrennt, z. B. elev, az, sun",
        },
    },
    "B2R": {"title": "Binär → Zahl", "text": "Wahr wird 1, falsch wird 0.", "ports": {}},
    "R2B": {"title": "Zahl → Binär", "text": "Wahr, wenn IN ungleich 0 ist.", "ports": {}},
}
