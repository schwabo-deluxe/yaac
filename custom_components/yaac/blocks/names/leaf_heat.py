"""Debug view names, formats and value labels of the heating blocks (data of ``leaf_names``).

SETPOINT_MODE, HOUSE_MODE, CENTRAL_HEAT, HVAC_MODE, HAND_OVERRIDE, SETPOINT_LEARN, ROOM_RAISE,
PREHEAT. Wording: *Handpause* = manual pause, *Ist-Wert* = actual value, *Entscheidung durch* =
which layer decided.
"""

from __future__ import annotations

# the house mode ids and the classes are shared by SETPOINT_MODE, HOUSE_MODE, CENTRAL_HEAT
_MODE: dict[str, tuple[str, str]] = {
    "present": ("At home", "Zu Hause"),
    "away": ("Away", "Abwesend"),
    "away_far": ("Away (far)", "Abwesend (weit)"),
    "sleep": ("Sleeping", "Schlafen"),
    "vacation": ("Vacation", "Urlaub"),
    "guests": ("Guests", "Gäste"),
}
_CLASS: dict[str, tuple[str, str]] = {k: _MODE[k] for k in ("present", "away", "sleep", "vacation")}
_OS: dict[str, tuple[str, str]] = {
    "comfort": ("Comfort", "Komfort"),
    "eco": ("Eco", "Eco"),
    "protect": ("Protection", "Schutz"),
    "off": ("Off (frost limit)", "Aus (Frostgrenze)"),
}
_FORCE: dict[str, tuple[str, str]] = {k: _OS[k] for k in ("comfort", "eco", "protect")}
_HVAC_MODE: dict[str, tuple[str, str]] = {
    "0": ("Off", "Aus"),
    "1": ("Heating", "Heizen"),
    "2": ("Cooling", "Kühlen"),
}
_SOURCE: dict[str, tuple[str, str]] = {
    "manual": ("Manual", "Von Hand"),
    "calendar": ("Calendar", "Kalender"),
    "period": ("Period", "Zeitraum"),
    "dist": ("Distance", "Entfernung"),
    "presence": ("Presence", "Anwesenheit"),
    "sleep": ("Sleep time", "Schlafenszeit"),
    "default": ("Default", "Standard"),
}
_TARGET_STATE: dict[str, tuple[str, str]] = {
    "ok": ("Running", "Läuft"),
    "off": ("Offline", "Offline"),
    "missing": ("Missing", "Fehlt"),
    "error": ("Faulty", "Gestört"),
}

LEAVES: dict[str, dict[str, tuple[str, ...]]] = {
    "SETPOINT_MODE": {
        "STATUS.os": ("Operating state", "Betriebszustand"),
        "STATUS.layer": ("Decided by", "Entscheidung durch"),
        "STATUS.where": ("House mapping by", "Hauszuordnung nach"),
        "STATUS.preset": ("Preset", "Preset"),
        "STATUS.house_mode": ("House mode", "Hausmodus"),
        "STATUS.house_class": ("House class", "Hausklasse"),
        "STATUS.house_known": ("House state known", "Hauszustand bekannt"),
        "STATUS.house_stale": ("House state stale", "Hauszustand veraltet"),
        "STATUS.base": ("Base setpoint", "Basissollwert", "°C"),
        "STATUS.ofs": ("Local offset", "Lokaler Offset", "K"),
        "STATUS.ofs_c": ("Central offset", "Zentraloffset", "K"),
        "STATUS.reduction": ("Eco reduction", "Eco-Absenkung", "K"),
        "STATUS.raw": ("Setpoint before limit", "Sollwert vor Begrenzung", "°C"),
        "STATUS.clamped": ("Limited", "Begrenzt"),
        "STATUS.preheat_at": ("Preheat start", "Vorheizbeginn", "ts"),
        "STATUS.cooling": ("Cooling setpoint in use", "Kühlsollwert aktiv"),
    },
    "HOUSE_MODE": {
        "HOUSE.mode": ("Mode", "Modus"),
        "HOUSE.class": ("Class", "Klasse"),
        "HOUSE.source": ("Source", "Quelle"),
        "HOUSE.since": ("Since", "Seit", "ts"),
        "HOUSE.until": ("Until", "Bis", "ts"),
        "HOUSE.seq": ("Change counter", "Änderungszähler"),
        "HOUSE.flags.present": ("Class At home", "Klasse Zu Hause"),
        "HOUSE.flags.away": ("Class Away", "Klasse Abwesend"),
        "HOUSE.flags.sleep": ("Class Sleeping", "Klasse Schlafen"),
        "HOUSE.flags.vacation": ("Class Vacation", "Klasse Urlaub"),
        "HOUSE.flags.guests": ("Guests", "Gäste"),
        "HOUSE.hvac.mode": ("Heating mode", "Betriebsart Heizung"),
        "HOUSE.hvac.heat": ("Heating", "Heizen"),
        "HOUSE.hvac.cool": ("Cooling", "Kühlen"),
        "HOUSE.hvac.manual": ("Manual mode", "Handbetrieb"),
        "HOUSE.hvac.t_avg": ("Average outdoor temperature", "Mittlere Außentemperatur", "°C"),
        "HVAC.mode": ("Heating mode", "Betriebsart Heizung"),
        "HVAC.heat": ("Heating", "Heizen"),
        "HVAC.cool": ("Cooling", "Kühlen"),
        "HVAC.manual": ("Manual mode", "Handbetrieb"),
        "HVAC.t_avg": ("Average outdoor temperature", "Mittlere Außentemperatur", "°C"),
    },
    "HVAC_MODE": {
        "HVAC.mode": ("Mode", "Betriebsart"),
        "HVAC.heat": ("Heating", "Heizen"),
        "HVAC.cool": ("Cooling", "Kühlen"),
        "HVAC.manual": ("Manual mode", "Handbetrieb"),
        "HVAC.t_avg": ("Average outdoor temperature", "Mittlere Außentemperatur", "°C"),
    },
    "CENTRAL_HEAT": {
        "STATUS.n": ("Targets", "Ziele"),
        "STATUS.on": ("Targets running", "Ziele laufen"),
        "STATUS.hand": ("Targets in manual pause", "Ziele in Handpause"),
        "STATUS.eco": ("Targets in eco", "Ziele im Eco"),
        "STATUS.protect": ("Targets in protection", "Ziele im Schutz"),
        "STATUS.offline": ("Targets offline", "Ziele offline"),
        "STATUS.fault": ("Targets faulty", "Ziele gestört"),
        "STATUS.sp_min": ("Lowest setpoint", "Niedrigster Sollwert", "°C"),
        "STATUS.sp_max": ("Highest setpoint", "Höchster Sollwert", "°C"),
        "STATUS.ofs": ("Central offset", "Zentraloffset", "K"),
        "STATUS.force": ("Central command", "Zentralbefehl"),
        "STATUS.targets": ("Target list", "Zielliste"),
        "STATUS.targets.*.name": ("Target {i} name", "Ziel {i} Name"),
        "STATUS.targets.*.block": ("Target {i} block", "Ziel {i} Baustein"),
        "STATUS.targets.*.plan": ("Target {i} plan", "Ziel {i} Plan"),
        "STATUS.targets.*.plan_name": ("Target {i} plan name", "Ziel {i} Planname"),
        "STATUS.targets.*.room": ("Target {i} room", "Ziel {i} Raum"),
        "STATUS.targets.*.state": ("Target {i} state", "Ziel {i} Zustand"),
        "STATUS.targets.*.os": ("Target {i} operating state", "Ziel {i} Betriebszustand"),
        "STATUS.targets.*.sp": ("Target {i} setpoint", "Ziel {i} Sollwert", "°C"),
        "STATUS.targets.*.hand": ("Target {i} manual pause", "Ziel {i} Handpause"),
    },
    "PREHEAT": {
        "STATUS.state": ("State", "Zustand"),
        "STATUS.source": ("Started by", "Gestartet durch"),
        "STATUS.arrival": ("Target time", "Zielzeit", "ts"),
        "STATUS.model": ("Room model in use", "Raummodell in Nutzung"),
        "STATUS.gain_w": ("Internal heat gain", "Interne Wärmegewinne", "W"),
        "STATUS.lead_min": ("Lead time", "Vorlaufzeit", "min"),
        "STATUS.start_in_min": ("Minutes to start", "Minuten bis Start", "min"),
        "STATUS.factor": ("Learned factor", "Gelernter Faktor"),
        "STATUS.runs": ("Learned runs", "Gelernte Läufe"),
        "STATUS.why": ("Reason", "Grund"),
        "STATUS.last_run.t": ("Last run ended", "Letzter Lauf beendet", "ts"),
        "STATUS.last_run.took_min": ("Last run took", "Letzter Lauf dauerte", "min"),
        "STATUS.last_run.r": ("Last run vs. forecast", "Letzter Lauf zur Prognose"),
        "STATUS.last_run.missed": ("Last run missed target", "Letzter Lauf verfehlte Ziel"),
    },
}

PORTS: dict[str, dict[str, str]] = {
    "HOUSE_MODE": {"UNTIL": "ts", "CAL_END": "ts"},
    "SETPOINT_MODE": {"OFS_C": "K"},
    "CENTRAL_HEAT": {"SP_MIN": "°C", "SP_MAX": "°C"},
}

VALUES: dict[str, dict[str, dict[str, dict[str, tuple[str, str]]]]] = {}
VALUES["SETPOINT_MODE"] = {
    "OS": _OS,
    "STATUS.os": _OS,
    "MODE": _OS,
    "STATUS.layer": {
        "off": ("Local mode off", "Lokaler Modus Aus"),
        "local": ("Local mode", "Lokaler Modus"),
        "force": ("Central command", "Zentralbefehl"),
        "house": ("House mode", "Hausmodus"),
        "preheat": ("Preheating", "Vorheizen"),
        "program": ("Program", "Zeitprogramm"),
        "default": ("Default", "Standard"),
    },
    "STATUS.where": {
        "map_mode": ("House mode", "Hausmodus"),
        "map_class": ("House class", "Hausklasse"),
        "default": ("Preset default", "Preset-Standard"),
    },
    "STATUS.preset": {
        "radiator": ("Radiator", "Heizkörper"),
        "floor": ("Floor heating", "Fußbodenheizung"),
    },
    "STATUS.house_mode": _MODE,
    "STATUS.house_class": _CLASS,
}
VALUES["HOUSE_MODE"] = {
    "MODE": _MODE,
    "SET": _MODE,
    "AUTO_MODE": _MODE,
    "HOUSE.mode": _MODE,
    "CLASS": _CLASS,
    "HOUSE.class": _CLASS,
    "SOURCE": _SOURCE,
    "HOUSE.source": _SOURCE,
    "HOUSE.hvac.mode": _HVAC_MODE,
    "HVAC.mode": _HVAC_MODE,
}
VALUES["HVAC_MODE"] = {"MODE": _HVAC_MODE, "HVAC.mode": _HVAC_MODE}
VALUES["CENTRAL_HEAT"] = {
    "FORCE": _FORCE,
    "STATUS.force": _FORCE,
    "STATUS.targets.*.os": _OS,
    "STATUS.targets.*.state": _TARGET_STATE,
}
VALUES["PREHEAT"] = {
    "STATUS.state": {"pre": ("Preheating", "Vorheizen"), "idle": ("Idle", "Bereit")},
    "STATUS.source": {"prog": ("Program", "Programm"), "eta": ("Phone ETA", "Telefon-Ankunft")},
}
VALUES["HAND_OVERRIDE"] = {
    "phase": {
        "auto": ("Automatic", "Automatik"),
        "deviating": ("Deviation", "Abweichung"),
        "paused": ("Hand pause", "Handpause"),
        "frozen": ("Frozen", "Eingefroren"),
        "off": ("Off", "Aus"),
    },
}
# WHY of ROOM_RAISE is a code that plans may compare: only the display is translated
VALUES["ROOM_RAISE"] = {
    "WHY": {
        "off": ("No boost", "Kein Boost"),
        "raise": ("Raising", "Anhebung läuft"),
        "max": ("Raise limited by max. setpoint", "Anhebung durch Maximum begrenzt"),
        "short": ("Boost too short", "Boost zu kurz"),
        "sun": ("Too much sun", "Zu viel Sonne"),
        "warm": ("Room already warm", "Raum schon warm"),
        "cool_off": ("Cooling boost off", "Kühl-Boost aus"),
        "no_raise": ("No raise set", "Keine Anhebung eingestellt"),
    },
}
