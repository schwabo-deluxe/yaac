# ruff: noqa: E501  (text data)
"""German block texts of the family ``select`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "MOVE": {
        "title": "Übernehmen (Speicher)",
        "text": "Kopiert IN nach OUT und hält den Wert dort: im Modus edge bei steigender Flanke von EN, im Modus level, solange EN an ist (sonst hält er). Der gespeicherte Wert bleibt über einen Home-Assistant-Neustart erhalten.",
        "ports": {
            "IN": "Zu speichernder Wert",
            "EN": "Auslöser (edge) bzw. Freigabe (level)",
            "OUT": "Gespeicherter Wert",
            "mode": "edge = kopieren, wenn EN einschaltet; level = IN folgen, solange EN an ist",
        },
    },
    "SEL": {
        "title": "Auswahl",
        "text": "OUT = Eingang Nummer K (IN0, IN1, …); K wird gerundet und auf die vorhandenen Eingänge begrenzt. Nur K und der gewählte Eingang müssen gültig sein. Mit + weitere Eingänge hinzufügen.",
        "ports": {
            "K": "Index des gewählten Eingangs (0 = IN0); Binärwert über B→R anschließen",
            **{f"IN{i}": f"Wert bei K = {i}" for i in range(8)},
        },
    },
    "SEL_DATA": {
        "title": "Auswahl (Daten)",
        "text": "OUT = DATA-Eingang Nummer K (IN0, IN1, …), z. B. eine Szene pro Eingang; die Szenen "
        "lassen sich als JSON oder YAML direkt in die unverdrahteten Eingänge schreiben. K wird "
        "gerundet und auf die vorhandenen Eingänge begrenzt. Mit + weitere Eingänge hinzufügen.",
        "ports": {
            "K": "Index des gewählten Eingangs (0 = IN0)",
            **{f"IN{i}": f"Daten bei K = {i}" for i in range(8)},
        },
    },
}
