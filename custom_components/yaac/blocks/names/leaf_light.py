"""Leaf names, formats and value labels of the light blocks (LAMP, LIGHT_SCENE_MGR, IN_LIGHT,
LIGHT_CTRL) for the debug view; see ``blocks/leaf_names.py``. Colour channels (``rgb.0``, ``hs.1``,
``rgb_color.2``) are named by the frontend (Red, Green, Blue, Hue, Saturation), not listed here."""

from __future__ import annotations

# the learned level of a hand change (``LEARN`` output of LAMP, ``LEARN`` input of LIGHT_SCENE_MGR)
_LEARN: dict[str, tuple[str, ...]] = {
    "LEARN.scene": ("Scene", "Szene"),
    "LEARN.source": ("Source", "Quelle"),
    "LEARN.src": ("Source block", "Quellbaustein"),
    "LEARN.lamp": ("Lamp", "Lampe"),
    "LEARN.level.bri": ("Learned brightness", "Gelernte Helligkeit", "%"),
    "LEARN.level.ct": ("Learned colour temperature", "Gelernte Farbtemperatur", "K"),
    "LEARN.level.rgb.0": ("Learned red", "Gelernt: Rot"),
    "LEARN.level.rgb.1": ("Learned green", "Gelernt: Grün"),
    "LEARN.level.rgb.2": ("Learned blue", "Gelernt: Blau"),
    "LEARN.level.hs.0": ("Learned hue", "Gelernt: Farbton"),
    "LEARN.level.hs.1": ("Learned saturation", "Gelernt: Sättigung"),
    "LEARN.rebase.bri": ("Brightness changed by hand", "Helligkeit von Hand geändert"),
    "LEARN.rebase.col": ("Colour changed by hand", "Farbe von Hand geändert"),
    "LEARN.ts": ("Time of the change", "Zeitpunkt der Änderung", "ts"),
    "LEARN.fresh": ("First change of this pause", "Erste Änderung dieser Pause"),
    "LEARN.commit": ("Kept (pause ended)", "Übernommen (Pause beendet)"),
    "LEARN.revert": ("Dropped (resume)", "Verworfen (Fortsetzen)"),
}

# the state of a light entity (``IN_LIGHT`` output, ``STATE`` input of LAMP)
_STATE: dict[str, tuple[str, ...]] = {
    "bri": ("Brightness read back", "Helligkeit Rückmeldung", "%"),
    "on": ("Light on", "Licht an"),
    "mode": ("Colour mode", "Farbmodus"),
    "ct": ("Colour temperature read back", "Farbtemperatur Rückmeldung", "K"),
}
_MODE = {
    "ct": ("Colour temperature", "Farbtemperatur"),
    "hs": ("Hue / saturation", "Farbton / Sättigung"),
    "rgb": ("RGB colour", "RGB-Farbe"),
    "bri": ("Brightness only", "Nur Helligkeit"),
    "onoff": ("On / off only", "Nur Ein / Aus"),
}
_CLASS = {
    "present": ("Present", "Anwesend"),
    "away": ("Away", "Abwesend"),
    "sleep": ("Sleep", "Schlafen"),
    "vacation": ("Vacation", "Urlaub"),
}

LEAVES: dict[str, dict[str, tuple[str, ...]]] = {
    "LAMP": {
        "@BRI": ("Brightness set", "Helligkeit gesetzt"),
        "STATUS.prio": ("Priority of the active request", "Priorität der aktiven Anforderung"),
        "STATUS.claims": ("Requests", "Anforderungen"),
        "STATUS.active": ("Requests in effect", "Wirksame Anforderungen"),
        "STATUS.owner": ("Owner", "Besitzer"),
        "STATUS.owned": ("Driven by YAAC", "Von YAAC gesteuert"),
        "STATUS.fading": ("Fade running", "Überblendung läuft"),
        "STATUS.hand": ("Hand pause", "Handpause"),
        "STATUS.lock": ("Locked", "Gesperrt"),
        "STATUS.base.bri": ("Base brightness", "Basis-Helligkeit", "%"),
        "STATUS.base.ct": ("Base colour temperature", "Basis-Farbtemperatur", "K"),
        "OUT.brightness_pct": ("Brightness in command", "Helligkeit im Befehl", "%"),
        "OUT.color_temp_kelvin": ("Colour temperature in command", "Farbtemperatur im Befehl", "K"),
        "OUT.transition": ("Fade time in command", "Überblendzeit im Befehl", "s"),
        **_LEARN,
        **{f"STATE.{k}": v for k, v in _STATE.items()},
    },
    "IN_LIGHT": {f"OUT.{k}": v for k, v in _STATE.items()},
    "LIGHT_SCENE_MGR": {
        "STATUS.time": ("Running time scenes", "Laufende Zeitszenen"),
        "STATUS.sunset": ("Sunset taken from", "Sonnenuntergang aus"),
        "STATUS.manual": ("Manual scene", "Manuelle Szene"),
        "STATUS.auto": ("Automatic scene", "Automatikszene"),
        "STATUS.present": ("Presence", "Anwesenheit"),
        "STATUS.claims": ("Requests sent", "Gesendete Anforderungen"),
        "STATUS.learn": ("Learning on", "Lernen an"),
        "STATUS.trigger": ("Trigger times", "Auslösezeiten"),
        "STATUS.rebase": ("Hand-adjusted levels", "Von Hand angepasste Werte"),
        "STATUS.learned": ("Learned levels", "Gelernte Werte"),
        "STATUS.time_adapt": ("Time curve scaling", "Zeitkurven-Skalierung"),
        **_LEARN,
    },
    "LIGHT_CTRL": {
        "STATUS.scene": ("Scene", "Szene"),
        "STATUS.source": ("Set by", "Gesetzt von"),
        "STATUS.on": ("Light on", "Licht an"),
        "STATUS.hand": ("Hand pause", "Handpause"),
        "STATUS.night": ("Night mode", "Nachtmodus"),
        "STATUS.present": ("Presence", "Anwesenheit"),
        "STATUS.lock": ("Locked", "Gesperrt"),
        "STATUS.rearm": ("Waiting for empty room", "Wartet auf leeren Raum"),
        "STATUS.run_on_s": ("Run-on left", "Nachlauf übrig", "dur_s"),
        "STATUS.house": ("House class", "Hausklasse"),
        "STATUS.override": ("Presence override", "Präsenz-Übersteuerung"),
        "STATUS.idle": ("Showing empty-room scene", "Zeigt Leerraum-Szene"),
        "STATUS.fading": ("Fade running", "Überblendung läuft"),
    },
}

PORTS: dict[str, dict[str, str]] = {
    # brightness of the lamp command in percent
    "LAMP": {"BRI": "%"},
    # sunset / sunrise: decimal hours of the day (SET / RISE of a SUN block)
    "LIGHT_SCENE_MGR": {"SUN": "clock", "RISE": "clock"},
}


def _labels(src: dict[str, tuple[str, str]]) -> dict[str, tuple[str, str]]:
    return dict(src)


VALUES: dict[str, dict[str, dict[str, tuple[str, str]]]] = {
    "LAMP": {"STATE.mode": _labels(_MODE)},
    "IN_LIGHT": {"OUT.mode": _labels(_MODE)},
    "LIGHT_SCENE_MGR": {
        "STATUS.sunset": {
            "input": ("SUN input", "Eingang SUN"),
            "fallback": ("Fallback time", "Ersatzzeit"),
        }
    },
    "LIGHT_CTRL": {
        "STATUS.source": {
            "auto": ("Automatic", "Automatik"),
            "manual": ("Hand", "Hand"),
            "central": ("Central", "Zentral"),
        },
        "STATUS.house": _labels(_CLASS),
    },
}
