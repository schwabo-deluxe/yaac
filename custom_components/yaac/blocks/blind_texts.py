"""Texts of the ``BLINDS`` block (push messages and the reasons ``why_*``), English and German.
Must not import homeassistant.

``{name}`` placeholders are filled by the block: ``{gust}`` km/h, ``{limit}``, ``{min}``,
``{tilt}`` %, ``{elev}``, ``{elev_min}``, ``{az}``, ``{az_from}``, ``{az_to}``, ``{sun}``,
``{sun_min}``, ``{t_max}``, ``{t_max_min}``, ``{t_room}``, ``{t_room_min}``, ``{lit}``,
``{sunlit_min}``, ``{pos}`` (frost position), ``{profile}`` (name of the active profile),
``{why}``. The ``texts`` param of the block overrides single keys.

The waiting reasons (``why_low``, ``why_away``, ``why_dull``, ``why_cool``, ``why_glass``) name only
the limit, not the measured value: a value in the text would make a new state of ``why`` for every
degree of sun elevation (recorder, debug recording). The values are on the inputs."""

from __future__ import annotations

TEXTS: dict[str, dict[str, str]] = {
    "en": {
        "title": "Blinds",
        "privacy": "The sun is gone. The blinds stay down because someone is in the room.",
        "ask_auto": "Shading would be possible now. Switch the automatic back on?",
        "wind": "Gusts up to {gust} km/h expected, the blinds move up.",
        "wind_fail": "No wind data for {min} min, the blinds move up.",
        "wind_hand": (
            "Wind guard: a blind was moved by hand, it stays there "
            "(a manual position is not protected from wind)."
        ),
        "why_windy": "Wind guard: gusts {gust} km/h (limit {limit}), up",
        "why_nodata": "Wind guard: no wind data for {min} min, up",
        "why_door": "Door: up",
        "why_hand": "Moved by hand: the automation waits for the next switch point or the release",
        "why_privacy": "Privacy: stays down, someone is in the room",
        "why_privacy_hand": (
            "Privacy hold (switch): down, slats closed, only auto ends it "
            "(not the shading, away or a manual move)"
        ),
        "why_hold_closed": (
            "Held closed by the active profile (setting hold_closed): down, slats closed, "
            "no shading position (a manual position, the wind guard and the privacy hold win)"
        ),
        "why_profile": "[{profile}] {why}",
        "why_windy_hold": (
            "Wind guard during the privacy hold: gusts {gust} km/h, warning twitches, "
            "up in {min} min (unless the wind stops)"
        ),
        "why_privacy_eve": (
            "Privacy: slats closed (close while tilted), stays down until the morning"
        ),
        "why_tilted": (
            "Shading over: stays down, slats {tilt} % "
            "(until the morning question, auto or a manual move)"
        ),
        "why_closed": (
            "Closed (input close): until everybody has left, a manual move, auto "
            "or the next switch point"
        ),
        "why_wind_hand": "Wind: manual position kept (not driven up by the wind guard)",
        "why_central_lock": "Central lock: the blind does not move",
        "why_central_wind": "Central wind protection: up",
        "why_central_hand": "Central command: position kept like a manual position",
        "why_central_shade_off": "Central: sun protection off",
        "why_central_rain": "Central rain protection: retracted",
        "why_central_frost": "Central frost protection: not lower than the frost position",
        "why_ice": "Icing: frost after rain, no automatic move until it has dried",
        "why_rain": "Rain: retracted",
        "why_frost": "Frost protection: not lower than {pos} %",
        "why_night": (
            "Released at night: stays where it is, no automatic up move (until auto by day, "
            "the next switch point by day or everybody has left)"
        ),
        "why_wait_off": "Shading, ends in {min} min",
        "why_shade": "Shading, slats {tilt} %",
        "why_heat": "Heat mode, slats {tilt} %",
        "why_wait_on": "Shading starts in {min} min",
        "why_low": "Sun too low (below {elev_min}°)",
        "why_away": "Sun not on the facade (azimuth outside {az_from}–{az_to}°)",
        "why_dull": "Too little sun (below {sun_min} W/m²)",
        "why_cool": ("Not warm enough (max below {t_max_min} °C, room below {t_room_min} °C)"),
        "why_glass": "Glass hardly in the sun (below {sunlit_min} %)",
    },
    "de": {
        "title": "Jalousien",
        "ask_auto": "Beschattung wäre jetzt möglich. Automatik wieder einschalten?",
        "privacy": (
            "Die Sonne ist weg. Die Jalousien bleiben unten, weil jemand im Raum ist "
            "(Privatsphäre aktiv)."
        ),
        "wind": "Böen bis {gust} km/h erwartet, die Jalousien fahren hoch.",
        "wind_fail": "Seit {min} min keine Winddaten, die Jalousien fahren hoch.",
        "wind_hand": (
            "Windwächter: eine Jalousie wurde von Hand verstellt, sie bleibt dort "
            "(eine Handposition ist nicht vor Wind geschützt)."
        ),
        "why_windy": "Windwächter: Böen {gust} km/h (Grenze {limit}), hoch",
        "why_nodata": "Windwächter: seit {min} min keine Winddaten, hoch",
        "why_door": "Tür: hoch",
        "why_hand": (
            "Von Hand verstellt: die Automatik wartet auf den nächsten Schaltpunkt "
            "oder die Freigabe"
        ),
        "why_privacy": "Privatsphäre: bleibt unten, jemand ist im Raum",
        "why_privacy_hand": (
            "Privatsphäre-Halt (Taster): unten, Lamellen zu, nur Automatik beendet ihn "
            "(nicht Beschattung, Abwesenheit oder Handfahrt)"
        ),
        "why_hold_closed": (
            "Vom aktiven Profil geschlossen gehalten (Einstellung hold_closed): unten, Lamellen "
            "zu, keine Beschattungsposition (Handposition, Windwächter und "
            "Privatsphäre-Halt gewinnen)"
        ),
        "why_profile": "[{profile}] {why}",
        "why_windy_hold": (
            "Windwächter bei Privatsphäre-Halt: Böen {gust} km/h, Warn-Zucken, "
            "hoch in {min} min (außer der Wind lässt nach)"
        ),
        "why_privacy_eve": (
            "Privatsphäre: Lamellen zu (Abendfrage / Heimkehr, nach der Beschattung) "
            "– bleibt unten bis zur Morgenfrage"
        ),
        "why_tilted": (
            "Beschattung vorbei: bleibt unten, Lamellen {tilt} % "
            "(bis zur Morgenfrage, Taster Automatik oder Handfahrt)"
        ),
        "why_closed": (
            "Geschlossen (Heimkehr im Dunkeln / Abendfrage): bis alle weg sind, Handfahrt, "
            "Taster oder nächster Schaltpunkt"
        ),
        "why_wind_hand": "Wind: Handposition bleibt (der Windwächter fährt nicht hoch)",
        "why_central_lock": "Zentrale Sperre: die Jalousie fährt nicht",
        "why_central_wind": "Zentraler Windschutz: hoch",
        "why_central_hand": "Zentralbefehl: Position bleibt wie eine Handposition",
        "why_central_shade_off": "Zentrale: Sonnenschutz aus",
        "why_central_rain": "Zentraler Regenschutz: eingefahren",
        "why_central_frost": "Zentraler Frostschutz: nicht tiefer als die Frostposition",
        "why_ice": "Vereisung: Frost nach Regen, keine automatische Fahrt, bis es getrocknet ist",
        "why_rain": "Regen: eingefahren",
        "why_frost": "Frostschutz: nicht tiefer als {pos} %",
        "why_night": (
            "Nachts freigegeben: bleibt stehen, fährt nicht automatisch hoch (bis zur "
            "Morgenfrage, auto bei Tag, dem nächsten Schaltpunkt bei Tag oder alle weg sind)"
        ),
        "why_wait_off": "Beschattung, endet in {min} min",
        "why_shade": "Beschattung, Lamellen {tilt} %",
        "why_heat": "Hitzemodus, Lamellen {tilt} %",
        "why_wait_on": "Beschattung beginnt in {min} min",
        "why_low": "Sonne zu tief (unter {elev_min}°)",
        "why_away": "Sonne nicht auf der Fassade (Azimut außerhalb {az_from}–{az_to}°)",
        "why_dull": "Zu wenig Sonne (unter {sun_min} W/m²)",
        "why_cool": ("Nicht warm genug (max. unter {t_max_min} °C, Raum unter {t_room_min} °C)"),
        "why_glass": "Scheibe kaum in der Sonne (unter {sunlit_min} %)",
    },
}
LANGS = tuple(TEXTS)


def texts_for(lang: object, overrides: object = None, title: str = "") -> dict[str, str]:
    """All texts in language ``lang`` (English if unknown); ``overrides`` (text values per key)
    and a non-empty ``title`` win."""
    out = dict(TEXTS["en"])
    if isinstance(lang, str) and lang in TEXTS:
        out.update(TEXTS[lang])
    if isinstance(overrides, dict):
        out.update({k: v for k, v in overrides.items() if k in out and isinstance(v, str) and v})
    if title:
        out["title"] = title
    return out
