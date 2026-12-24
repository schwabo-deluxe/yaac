# ruff: noqa: E501  (text data)
"""Leaf names, formats and value labels of THERMAL_ID, FORECAST, SUN, CALENDAR, DATE_PLAN, DIST_MODE, ASK, TOF
(data of ``leaf_names``). PID and HYST have no DATA leaves and no text codes."""

from __future__ import annotations

# THERMAL_ID, FORECAST and CALENDAR record their DATA bundles as a summary (``debug_data``): the debug view only sees
# ``#size`` / ``#hash``; the names below cover the whole bundle for users of UNPACK and for the manual.
_SUMMARY = {
    "#size": ("Number of entries", "Anzahl Einträge"),
    "#hash": ("Checksum", "Prüfsumme"),
}

LEAVES: dict[str, dict[str, tuple[str, ...]]] = {
    "THERMAL_ID": {
        **{f"{p}.{k}": v for p in ("STATUS", "MODEL") for k, v in _SUMMARY.items()},
        # STATUS
        "STATUS.state": ("Step test state", "Stufentest-Zustand"),
        "STATUS.samples": ("Samples", "Messwerte"),
        "STATUS.days": ("Days of data", "Tage mit Daten", "d"),
        "STATUS.source": ("Model source", "Modellquelle"),
        "STATUS.ok": ("Fit accepted", "Anpassung akzeptiert"),
        "STATUS.floor_ok": ("Floor fit accepted", "Bodenanpassung akzeptiert"),
        "STATUS.fitting": ("Fit running", "Anpassung läuft"),
        "STATUS.tau": ("Room time constant", "Zeitkonstante Raum", "h"),
        "STATUS.tau_floor": ("Floor time constant", "Zeitkonstante Boden", "h"),
        "STATUS.rmse": ("Room model error", "Fehler des Raummodells", "K"),
        "STATUS.last_fit": ("Last fit", "Letzte Anpassung", "ts"),
        "STATUS.next_fit": ("Next fit", "Nächste Anpassung", "ts"),
        "STATUS.failed": ("Last fit failed", "Letzte Anpassung fehlgeschlagen"),
        "STATUS.retry_at": ("Retry at", "Neuer Versuch ab", "ts"),
        "STATUS.fit": ("Fit details", "Anpassungsdetails"),
        "STATUS.step": ("Step test", "Stufentest"),
        "STATUS.seed_floor": ("Floor start value", "Startwert Boden", "h"),
        "STATUS.seed_tau": ("Room start value", "Startwert Raum", "h"),
        "STATUS.note": ("Note", "Hinweis"),
        # MODEL
        "MODEL.tau": ("Room time constant", "Zeitkonstante Raum", "h"),
        "MODEL.tau_floor": ("Floor time constant", "Zeitkonstante Boden", "h"),
        "MODEL.k_h": ("Heating gain", "Heizverstärkung", "K"),
        "MODEL.k_s": ("Sun gain", "Sonnenverstärkung"),
        "MODEL.k_0": ("Offset", "Grundwert"),
        "MODEL.k_g": ("Internal gain factor", "Faktor Fremdwärme"),
        "MODEL.k_gf": ("Fast internal gain factor", "Faktor schnelle Fremdwärme"),
        "MODEL.tau_gain": ("Gain time constant", "Zeitkonstante Fremdwärme", "h"),
        "MODEL.gain_used": ("Internal gain used", "Fremdwärme genutzt"),
        "MODEL.ok": ("Model accepted", "Modell akzeptiert"),
        "MODEL.floor_ok": ("Floor model accepted", "Bodenmodell akzeptiert"),
    },
    "FORECAST": {f"SERIES.{k}": v for k, v in _SUMMARY.items()},
}

PORTS: dict[str, dict[str, str]] = {
    # verified: _hours() = local decimal hours of the day (cal.local, site time zone)
    "SUN": {"RISE": "clock", "SET": "clock", "ELEV": "°", "AZ": "°"},
    # verified: epoch seconds, 0 = none (CALENDAR with offsets, DATE_PLAN)
    "CALENDAR": {"START": "ts", "END": "ts"},
    "DATE_PLAN": {"START": "ts", "END": "ts", "NEXT": "ts"},
    # verified in the block code: seconds
    "TOF": {"PT": "s", "ET": "s"},
    # verified (pid.py): TRACK -1 = not wired (clamping only), shown as "not set"
    "PID": {"TRACK": "unwired"},
    # the stages compare the distance with ``far_km`` / ``near_km``
    "DIST_MODE": {"DIST": "km"},
    "FORECAST": {"SUN": "K"},
}

VALUES: dict[str, dict[str, dict[str, tuple[str, str]]]] = {
    "ASK": {
        "ANSWER": {
            "yes": ("Yes", "Ja"),
            "no": ("No", "Nein"),
            "alt": ("Third option", "Dritte Option"),
            "alt2": ("Fourth option", "Vierte Option"),
            "alt3": ("Fifth option", "Fünfte Option"),
            "timeout": ("No answer (timed out)", "Keine Antwort (Zeit abgelaufen)"),
            "cancel": ("Withdrawn", "Zurückgezogen"),
        }
    },
    "DIST_MODE": {
        "STATUS": {
            "idle": ("No stage active", "Keine Stufe aktiv"),
            "active": ("Stage active", "Stufe aktiv"),
            "pending": ("Waiting for delay", "Wartet auf Verzögerung"),
            "hold": ("Distance invalid, held", "Entfernung ungültig, gehalten"),
        }
    },
    "CALENDAR": {
        "STATUS": {
            "idle": ("No event", "Kein Termin"),
            "active": ("Event running", "Termin läuft"),
            "before": ("Lead time", "Vorlauf"),
            "after": ("Follow-up time", "Nachlauf"),
            "invalid": ("Calendar unavailable", "Kalender nicht verfügbar"),
        }
    },
    "THERMAL_ID": {
        "STATUS.state": {
            "idle": ("Idle", "Ruhe"),
            "wait": ("Waiting", "Wartet"),
            "heat": ("Heating step", "Heizstufe"),
            "cool": ("Cooling step", "Kühlstufe"),
        },
        "STATUS.source": {"fit": ("Fitted", "Angepasst"), "default": ("Default", "Standardwert")},
        "STATUS.step.result": {
            "waiting": ("Waiting", "Wartet"),
            "running": ("Running", "Läuft"),
            "done": ("Done", "Fertig"),
            "timeout": ("Timed out", "Zeit abgelaufen"),
            "aborted": ("Aborted", "Abgebrochen"),
        },
    },
}
