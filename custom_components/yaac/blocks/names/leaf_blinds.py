# ruff: noqa: E501  (text data)
"""Leaf names, formats and value labels of the blind blocks (BLINDS, FACADE, COVER_STATE, SHADE_LEARN, CENTRAL_SHADE).

Data of ``blocks/leaf_names.py``; every meaning checked in ``blind.py`` / ``blind_core.py`` / ``facade.py`` /
``shade_learn.py`` / ``central.py``. The covers of a BLINDS block carry user names (``links``, ``rechts``): a leaf
``<base>_<cover>`` is named by its base (``STATUS.pos``); the side is added by the debug view. The un-suffixed
``STATUS.shade`` ... leaves are the group values (any cover).
"""

from __future__ import annotations

Entry = tuple[str, ...]

_STATUS: dict[str, Entry] = {
    # base of the per-cover leaves (``pos_links`` ...); the un-suffixed ones marked (*) are also group values
    "status.pos": ("Position", "Position", "%"),
    "status.tilt": ("Slat position", "Lamellenstellung", "%"),
    "status.lit": ("Sunlit share", "Sonnenanteil", "frac"),
    "status.why": ("Reason", "Grund"),
    "status.move": ("Wind twitch", "Wind-Ruckeln"),
    "status.shade": ("Shading", "Beschattung"),  # (*)
    "status.privacy": ("Privacy", "Sichtschutz"),  # (*)
    "status.privacy_hand": ("Privacy by hand", "Sichtschutz von Hand"),  # (*)
    "status.cinema": ("Cinema", "Kino"),  # (*)
    "status.wind": ("Wind guard", "Windwächter"),  # (*)
    "status.hand": ("Hand pause", "Handpause"),  # (*)
    "status.tilted": ("Slats tilted", "Lamellen gekippt"),  # (*)
    "status.ask_auto": ("Ask to resume automatic", "Frage Automatik"),  # (*)
    # only of the whole block
    "status.frost": ("Frost protection", "Frostschutz"),
    "status.rain": ("Rain protection", "Regenschutz"),
    "status.ice": ("Icing protection", "Eisschutz"),
    "status.down": ("Lowered", "Heruntergefahren"),
    "status.open": ("Open", "Offen"),
    "status.dark": ("Dark", "Dunkel"),
    "status.now": ("Shade now", "Jetzt beschatten"),
    "status.profile": ("Profile number", "Profilnummer"),
    "status.profile_name": ("Profile", "Profil"),
    "status.profile_manual": ("Profile by hand", "Profil von Hand"),
    "status.profile_end": ("Profile ended", "Profil beendet"),
    "status.central": ("Central control", "Zentrale Steuerung"),
    "@status": ("Blind status", "Jalousiestatus"),
}

#: BLINDS ``env`` (room sensors; ``pos``, ``gust``, ``wind_ok``, ``door`` may be per cover: ``pos_links``) and ``cfg``
_ENV: dict[str, Entry] = {
    "env.elev": ("Sun elevation", "Sonnenhöhe", "°"),
    "env.az": ("Sun azimuth", "Sonnenrichtung", "°"),
    "env.presence": ("Presence in room", "Anwesenheit im Raum", "bool"),
    "env.anyone": ("Somebody at home", "Jemand zu Hause", "bool"),
    "env.home": ("People at home", "Personen zu Hause"),
    "env.t_max": ("Highest temperature next hours", "Höchsttemperatur kommende Stunden", "°C"),
    "env.t_room": ("Room temperature", "Raumtemperatur", "°C"),
    "env.t_out": ("Outdoor temperature", "Außentemperatur", "°C"),
    "env.sun": ("Solar radiation", "Sonneneinstrahlung", "W/m²"),
    "env.gust": ("Gusts", "Windböen", "km/h"),
    "env.wind_ok": ("Wind data valid", "Winddaten gültig", "bool"),
    "env.heating": ("Heating active", "Heizung aktiv", "bool"),
    "env.day": ("Daytime", "Tag", "bool"),
    "env.dark": ("Dark", "Dunkel", "bool"),
    "env.rain": ("Rain", "Regen", "bool"),
    "env.wet": ("Wet", "Nässe", "bool"),
    "env.door": ("Door open", "Tür offen", "bool"),
    "env.pos": ("Position", "Position", "%"),
    "env.ankunft": ("Arrival", "Ankunft"),
}

_CFG: dict[str, Entry] = {
    "cfg.facade_az": ("Facade azimuth", "Fassadenazimut", "°"),
    "cfg.tilt_deg": ("Glass inclination", "Scheibenneigung", "°"),
    "cfg.az_from": ("Sun on facade from azimuth", "Sonne auf Fassade ab Azimut", "°"),
    "cfg.az_to": ("Sun on facade to azimuth", "Sonne auf Fassade bis Azimut", "°"),
    "cfg.elev_min": ("Minimum sun elevation", "Mindest-Sonnenhöhe", "°"),
    "cfg.sun_min": ("Shade from radiation", "Beschatten ab Einstrahlung", "W/m²"),
    "cfg.sun_light_min": (
        "Light shading from radiation",
        "Leichte Beschattung ab Einstrahlung",
        "W/m²",
    ),
    "cfg.t_max_min": ("Shade from highest temperature", "Beschatten ab Höchsttemperatur", "°C"),
    "cfg.t_room_min": ("Shade from room temperature", "Beschatten ab Raumtemperatur", "°C"),
    "cfg.sunlit_min": ("Minimum sunlit share", "Mindest-Sonnenanteil", "frac"),
    "cfg.t_on_min": ("Delay before shading", "Verzögerung vor Beschatten", "min"),
    "cfg.t_off_min": ("Delay before shading ends", "Verzögerung Ende Beschattung", "min"),
    "cfg.pos_shade": ("Position while shading", "Position beim Beschatten", "%"),
    "cfg.tilt_track": ("Slats follow the sun", "Lamellen folgen der Sonne"),
    "cfg.tilt_shade": ("Slats while shading", "Lamellen beim Beschatten", "%"),
    "cfg.tilt_light": ("Slats in light shading", "Lamellen bei leichter Beschattung", "%"),
    "cfg.slat_ratio": ("Slat spacing to width", "Lamellenabstand zu Breite"),
    "cfg.slat_deg_closed": ("Slat angle closed", "Lamellenwinkel geschlossen", "°"),
    "cfg.slat_deg_open": ("Slat angle open", "Lamellenwinkel offen", "°"),
    "cfg.tilt_margin": ("Slat safety margin", "Lamellen-Sicherheitsabstand", "°"),
    "cfg.tilt_min": ("Slats at least", "Lamellen mindestens", "%"),
    "cfg.tilt_max": ("Slats at most open", "Lamellen höchstens offen", "%"),
    "cfg.tilt_step": ("Smallest slat step", "Kleinster Lamellenschritt", "%"),
    "cfg.t_tilt_min": ("Slat update interval", "Lamellen-Nachführintervall", "min"),
    "cfg.t_heat_min": ("Heat mode from temperature", "Hitzemodus ab Temperatur", "°C"),
    "cfg.tilt_heat": ("Slats in heat mode", "Lamellen im Hitzemodus", "%"),
    "cfg.heat_gain": ("Winter mode opening share", "Wintermodus Öffnungsanteil", "frac"),
    "cfg.t_heating_min": ("Heating counts as active for", "Heizen gilt als aktiv für", "min"),
    "cfg.wind_max_present": ("Wind limit, somebody present", "Windgrenze bei Anwesenheit", "km/h"),
    "cfg.wind_max_absent": ("Wind limit, nobody present", "Windgrenze bei Abwesenheit", "km/h"),
    "cfg.wind_present_by": ("Presence for wind limit", "Anwesenheit für Windgrenze"),
    "cfg.t_wind_presence_min": ("Presence counts for", "Anwesenheit zählt für", "min"),
    "cfg.t_wind_min": ("Wind guard off delay", "Windwächter Aus-Verzögerung", "min"),
    "cfg.t_wind_on_min": ("Wind guard on delay", "Windwächter Ein-Verzögerung", "min"),
    "cfg.t_wind_fail_min": ("Wind data failure time", "Ausfallzeit Winddaten", "min"),
    "cfg.wind_pos": ("Position in wind", "Position bei Wind", "%"),
    "cfg.hand_wind_max_h": ("Manual hold against wind", "Handhaltung gegen Wind", "h"),
    "cfg.wind_hard_max": ("Hard gust limit", "Harte Böengrenze", "km/h"),
    "cfg.t_frost": ("Frost protection below", "Frostschutz unter", "°C"),
    "cfg.pos_frost": ("Position in frost", "Position bei Frost", "%"),
    "cfg.ice_hold": ("Hold while icing", "Halten bei Eisgefahr"),
    "cfg.t_ice_min": ("Icing risk time", "Dauer Eisgefahr", "min"),
    "cfg.rain_retract": ("Retract in rain", "Bei Regen einfahren"),
    "cfg.pos_rain": ("Position in rain", "Position bei Regen", "%"),
    "cfg.t_rain_min": ("Retracted after rain for", "Eingefahren nach Regen", "min"),
    "cfg.t_door_min": ("Up after door for", "Oben nach Tür für", "min"),
    "cfg.t_release_min": (
        "Release without presence after",
        "Freigabe ohne Anwesenheit nach",
        "min",
    ),
    "cfg.t_away_min": ("Nobody home for", "Niemand zu Hause seit", "min"),
    "cfg.hand_day_end": ("Hand pause until day end", "Handpause bis Tagesende"),
    "cfg.auto_on_end": ("Fully open ends manual pause", "Ganz offen beendet Handpause"),
    "cfg.keep_hand_on_shade_end": (
        "Keep manual pause after shading",
        "Handpause nach Beschattung behalten",
    ),
    "cfg.hand_end_on_leave": ("Leaving ends manual pause", "Weggehen beendet Handpause"),
    "cfg.hold_after_shade": ("Stay down after shading", "Nach Beschattung unten bleiben"),
    "cfg.tilt_after": ("Slats after shading", "Lamellen nach Beschattung", "%"),
    "cfg.elev_night": ("Night below sun elevation", "Nacht unter Sonnenhöhe", "°"),
    "cfg.hold_closed": ("Hold closed", "Geschlossen halten"),
    "cfg.hold_pos": ("Position while held closed", "Position bei Geschlossen-Halten", "%"),
    "cfg.hold_tilt": ("Slats while held closed", "Lamellen bei Geschlossen-Halten", "%"),
}

_FACADE: dict[str, Entry] = {
    "facade_az": ("Facade azimuth", "Fassadenazimut", "°"),
    "tilt_deg": ("Glass inclination", "Scheibenneigung", "°"),
    "ovh_depth": ("Ceiling depth", "Deckentiefe", "m"),
    "ovh_height": ("Ceiling height", "Deckenhöhe", "m"),
    "wall_l_depth": ("Left wall depth", "Tiefe linke Wand", "m"),
    "wall_l_height": ("Left wall height", "Höhe linke Wand", "m"),
    "wall_r_x": ("Right wall position", "Position rechte Wand", "m"),
    "wall_r_depth": ("Right wall depth", "Tiefe rechte Wand", "m"),
    "wall_r_height": ("Right wall height", "Höhe rechte Wand", "m"),
    "windows.*.name": ("Window {i} name", "Fenster {i} Name"),
    "windows.*.win_x": ("Window {i} left edge", "Fenster {i} linker Rand", "m"),
    "windows.*.win_w": ("Window {i} width", "Fenster {i} Breite", "m"),
    "windows.*.win_bottom": ("Window {i} bottom edge", "Fenster {i} Unterkante", "m"),
    "windows.*.win_top": ("Window {i} top edge", "Fenster {i} Oberkante", "m"),
}

_LEARN: dict[str, Entry] = {
    "TABLE.elev_step": ("Elevation field height", "Höhe eines Höhenfelds", "°"),
    "TABLE.elev_max": ("Last elevation field from", "Letztes Höhenfeld ab", "°"),
    "TABLE.az_step": ("Azimuth sector width", "Breite eines Richtungssektors", "°"),
    "TABLE.az_offset": ("First sector edge", "Erste Sektorkante", "°"),
    "TABLE.n_elev": ("Elevation fields", "Höhenfelder"),
    "TABLE.n_az": ("Azimuth sectors", "Richtungssektoren"),
    "TABLE.max_ofs": ("Largest correction", "Größte Korrektur", "%"),
    "TABLE.step": ("Correction step", "Korrekturschritt", "%"),
    "TABLE.cur": ("Current field", "Aktuelles Feld"),
    "TABLE.ask": ("Open question", "Offene Frage"),
    "TABLE.fields.*.ofs": ("Correction field {i}", "Korrektur Feld {i}", "%"),
    "TABLE.fields.*.cnt": ("Count field {i}", "Zähler Feld {i}"),
}

_BLINDS = {**_STATUS, **_ENV, **_CFG}
for _k, _v in _FACADE.items():
    _BLINDS[f"facade.{_k}"] = _v

LEAVES: dict[str, dict[str, Entry]] = {
    "BLINDS": _BLINDS,
    "FACADE": {f"{p}.{k}": v for k, v in _FACADE.items() for p in ("OUT", "FACADE")},
    "SHADE_LEARN": _LEARN,
    "CENTRAL_SHADE": {
        "STATUS.n": ("Targets", "Ziele"),
        "STATUS.on": ("Switched on", "Eingeschaltet"),
        "STATUS.up": ("Up", "Oben"),
        "STATUS.down": ("Down", "Unten"),
        "STATUS.hand": ("Hand pause", "Handpause"),
        "STATUS.protect": ("Protected", "Geschützt"),
        "STATUS.lock": ("Locked", "Gesperrt"),
        "STATUS.offline": ("Offline", "Nicht erreichbar"),
        "STATUS.fault": ("Fault", "Störung"),
        "STATUS.targets": ("Target list", "Zielliste"),
    },
}

PORTS: dict[str, dict[str, str]] = {}

#: the layer that decides a cover (``blind.py`` ``_layer``, strongest first)
_LAYER: dict[str, tuple[str, str]] = {
    "hand": ("Hand pause", "Handpause"),
    "protect": ("Protection (wind, rain, frost)", "Schutz (Wind, Regen, Frost)"),
    "privacy_hand": ("Privacy by hand", "Sichtschutz von Hand"),
    "privacy": ("Privacy", "Sichtschutz"),
    "cinema": ("Cinema", "Kino"),
    "shade": ("Shading", "Beschattung"),
    "lit": ("Sun on the glass", "Sonne auf der Scheibe"),
    "auto": ("Automatic", "Automatik"),
}

VALUES: dict[str, dict[str, dict[str, tuple[str, str]]]] = {
    "BLINDS": {
        "layer": _LAYER,
        "cfg.wind_present_by": {
            "room": ("Somebody in the room", "Jemand im Raum"),
            "home": ("Somebody at home", "Jemand zu Hause"),
        },
    },
    "COVER_STATE": {
        "OUT": {
            "open": ("Open", "Offen"),
            "closed": ("Closed", "Geschlossen"),
            "opening": ("Opening", "Öffnet"),
            "closing": ("Closing", "Schließt"),
        }
    },
    "SHADE_LEARN": {
        "STATUS": {
            "off": ("Off", "Aus"),
            "no_sun": ("No sun position", "Keine Sonnenposition"),
            "night": ("Night", "Nacht"),
            "wait": ("Waiting for a stable correction", "Wartet auf stabile Korrektur"),
            "ask": ("Question open", "Frage offen"),
            "ok": ("Learning", "Lernt"),
        }
    },
}
