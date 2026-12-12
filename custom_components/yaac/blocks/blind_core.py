# ruff: noqa: E501
# (a line-for-line port of the blind template: the lines stay as they are)
"""Core of the ``BLINDS`` block: the state machine of one blind (sun protection with slats that
follow the sun, window geometry, heat and winter mode, manual position, door, privacy, release,
close on demand, wind guard, night hold). A port of the blind template (``PY`` block) step for
step, so the behaviour is the one of the template; the block (``blind.py``) feeds it per blind.
Positions as in Home Assistant: 0 = closed (down), 100 = open (up). Must not import
homeassistant.

Settings: ``DEFAULTS`` < ``cfg`` (Settings block, kind blind) < own settings of the blind, flat
keys (``resolve_settings``).
"""

from __future__ import annotations

import math
from collections.abc import Callable
from typing import Any, TypeGuard

from .blind_central import end_of_day

# settings of the blind (the defaults of the Settings block, kind blind)
DEFAULTS: dict[str, Any] = {
    "facade_az": 180.0, "az_from": None, "az_to": None, "elev_min": 15.0, "sun_min": 250.0,
    "sun_light_min": 0.0, "t_max_min": 25.0, "t_room_min": 24.0, "sunlit_min": 0.1,
    "t_on_min": 10.0, "t_off_min": 30.0, "pos_shade": 0.0, "tilt_track": True,
    "tilt_shade": 25.0, "tilt_light": 25.0, "slat_ratio": 0.9, "slat_deg_closed": 80.0,
    "slat_deg_open": -80.0, "tilt_margin": 5.0, "tilt_min": 0.0, "tilt_max": 50.0,
    "tilt_step": 10.0, "t_tilt_min": 10.0, "t_heat_min": 0.0, "tilt_heat": 30.0,
    "heat_gain": 0.5, "t_heating_min": 30.0, "wind_max_present": 55.0, "wind_max_absent": 40.0,
    "wind_present_by": "room",
    "t_wind_presence_min": 30.0, "t_wind_min": 20.0, "t_wind_on_min": 0.0, "t_wind_fail_min": 30.0,
    "t_door_min": 5.0, "t_release_min": 60.0, "t_away_min": 5.0, "auto_on_end": False,
    "keep_hand_on_shade_end": True, "hand_wind_max_h": 4.0, "wind_hard_max": 0.0, "hand_end_on_leave": True,
    "hold_after_shade": True, "tilt_after": 50.0,
    "elev_night": 0.0, "hold_closed": False, "hold_pos": 0.0, "hold_tilt": 0.0,
    # protection (all off or as before): the position in wind, frost (below t_frost the blind
    # does not go lower than pos_frost; ice_hold: nothing moves while it freezes after rain),
    # rain (rain_retract: drive to pos_rain), the glass inclination, manual until the end of day
    "wind_pos": 100.0, "t_frost": None, "pos_frost": 100.0, "ice_hold": False, "t_ice_min": 120.0,
    "rain_retract": False, "pos_rain": 100.0, "t_rain_min": 10.0, "tilt_deg": 90.0,
    "hand_day_end": False,
}  # fmt: skip

#: frost ends when the outdoor temperature is this many degrees above ``t_frost``
FROST_HYST = 2.0

#: sensor values of the room when a key is missing in ``env`` (not wired); wind_ok 0 = the wind
#: data failed (e.g. the VALID output of the gust forecast); dark 0 = nobody can look in (e.g.
#: light outside): no privacy hold when the shading ends; tilt_shut: a rising edge closes the
#: slats of a tilted blind (privacy), others ignore it
ENV: dict[str, Any] = {
    "t_max": 30, "sun": 1000, "t_room": 0, "presence": False, "home": 1, "gust": 0,
    "heating": 0, "wind_ok": 1, "dark": 1, "tilt_shut": 0, "rain": 0, "wet": 0,
}  # fmt: skip


#: seconds after an edge of a wall-switch gesture (privacy hold, auto, now) in which position
#: changes are the taps themselves (late position reports too), not a manual position
GESTURE_SETTLE_S = 15.0

#: wind during the manual privacy hold: one twitch = 0.05 s up, 0.2 s stop, 0.3 s down (the slats
#: end fully closed), then stop for the rest of the period; the twitches of a group follow at
#: TWITCH_PERIOD (s)
TWITCH_PERIOD = 1.0
TWITCH_UP_S = 0.05
TWITCH_DOWN_S = 0.3
TWITCH_GAP_S = 0.2


def num(v: Any) -> TypeGuard[float]:
    return isinstance(v, int | float) and not isinstance(v, bool)


def resolve_settings(*layers: Any) -> dict[str, Any]:
    """``DEFAULTS`` with the numbers and flags of each layer (a dict, others are ignored) laid
    over it in order (text only for settings whose default is text); keys that are not settings are ignored."""
    c = dict(DEFAULTS)
    for src in layers:
        if isinstance(src, dict):
            for k, v in src.items():
                if k in c and (
                    num(v) or isinstance(v, bool) or isinstance(v, str) and isinstance(c[k], str)
                ):
                    c[k] = v  # numbers, flags, and text for the choice settings (wind_present_by)
    return c


def blind_step(
    s: dict[str, Any],
    c: dict[str, Any],
    e: dict[str, Any],
    facade: Any,
    window: Any,
    door: Any,
    pos_now: Any,
    auto: Any,
    close: Any,
    tx: dict[str, str],
    now: float,
    wake: Callable[[float], None],
    log: Callable[..., None],
    hold: Any = None,
    now_edge: bool = False,
    tilt_ofs: float = 0.0,
    profile_edge: bool = False,
) -> dict[str, Any]:
    """One execution of one blind: ``s`` = its state (changed in place), ``c`` = its settings,
    ``e`` = its sensor values (a missing key = not wired: ``ENV``; a key with None = an invalid
    sensor), ``tx`` = all texts (``blind_texts``). Needs the sun position (elev, az) in ``e``.
    Returns pos, tilt (None while the automation does not drive the blind), push, shade,
    privacy, wind, hand, lit, why, tilted."""

    def sensor(key: str) -> Any:
        # missing key = not wired: the ENV value; a key with null = invalid sensor (None)
        v = e.get(key, ENV.get(key))
        return float(v) if num(v) or isinstance(v, bool) else None

    def say(key: str, **kw: Any) -> str:
        # reason text of the output why (texts why_<key>); {name} = value
        t = tx["why_" + key]
        for k, v in kw.items():
            t = t.replace("{" + k + "}", f"{v:.0f}" if num(v) else str(v))
        return t

    elev, az = sensor("elev"), sensor("az")
    t_max, sun, t_room, gust = sensor("t_max"), sensor("sun"), sensor("t_room"), sensor("gust")
    presence, home, heating = sensor("presence"), sensor("home"), sensor("heating")
    dark = sensor("dark")
    night = elev < c["elev_night"]  # night: sun below the twilight angle elev_night
    ct = sensor("tilt_shut")
    wind_ok = sensor("wind_ok")
    if "target" not in s:
        s.clear()
        s.update(
            shade=False,
            cand=False,
            cand_since=now,
            hand=False,
            hand_until=0.0,
            door_until=0.0,
            presence_until=0.0,
            away=False,
            privacy=False,
            wind=False,
            gust_high=0.0,
            t_cmd=0.0,
            cycles=0,
            target=None,
            cmd=None,
            push={},
        )
    s.setdefault("active_until", 0.0)
    s.setdefault("away_since", None)
    s.setdefault("tilt", None)
    s.setdefault("t_tilt", 0.0)
    s.setdefault("tilt_cycle", -1)
    s.setdefault("heating_until", 0.0)
    s.setdefault("auto_prev", False)
    s.setdefault("closed", False)
    s.setdefault(
        "close_prev", close is None or bool(close)
    )  # true or unknown at the start: no edge
    s.setdefault("fail_since", None)
    s.setdefault("gust_over", None)  # first sample with gust >= limit (wind guard on-delay)
    s.setdefault("night_hold", False)
    s.setdefault(
        "hold_pos", None
    )  # where a night hold keeps the blind (back there after door / wind)
    s.setdefault("hand_night", False)  # the manual position was made at night
    s.setdefault("up_prev", False)
    s.setdefault("sent", s["cmd"])  # the last command the output had (also while cmd is None)
    s.setdefault("tilted", False)  # down after the shading, slats tilt_after
    s.setdefault("ct_prev", ct is None or ct >= 0.5)  # true or unknown at the start: no edge
    # manual privacy hold (input hold): down, slats closed, only auto ends it (see below)
    s.setdefault("privacy_hand", False)
    s.setdefault("hold_prev", hold is None or bool(hold))  # true or unknown at the start: no edge
    s.setdefault("wind_prev", s["wind"])
    s.setdefault("hard", False)  # hard gust limit active (wins over a manual position)
    s.setdefault("hard_high", 0.0)
    s.setdefault("hand_pos", None)  # the manual position (%) the hard limit returns to
    s.setdefault("hand_ret", False)  # driving back to the manual position
    s.setdefault("unit_warned", False)
    s.setdefault("wd_groups", [])  # wind during the hold: twitch groups [start, count]
    # (an older state kept the profile hold "cinema" as a forced privacy_hand: now a layer of its own)
    if s.pop("forced", False) and s["privacy_hand"]:
        s["privacy_hand"], s["wd_groups"], s["wd_up"] = False, [], None
    s.setdefault("cinema_prev", False)  # the setting hold_closed (profile hold) was on
    s.setdefault("hand_prev", s["hand"])
    s.setdefault("settle_until", 0.0)  # moves by a wall-switch gesture are not manual until then
    s.setdefault("wd_up", None)  # ... and when the blind goes up (None = no delay running)
    s["ask_auto"] = False  # a pulse: the shading would start while the hold is on
    s.setdefault("frost", False)  # below t_frost (with hysteresis)
    s.setdefault("rain_until", 0.0)  # rain held until then (t_rain_min after the last rain)
    s.setdefault("wet_until", 0.0)  # rain / wet seen within t_ice_min (icing)
    s.setdefault("ice_prev", False)
    if c.get("hand_day_end") and s["hand"] and now < s["hand_until"]:
        c["central_hold"] = True  # simple mode: a manual position lasts until the end of the day
    if heating is not None and heating > 0:
        s["heating_until"] = (
            now + c["t_heating_min"] * 60
        )  # counts as heating for t_heating_min more
    if not s["t_cmd"]:
        s["cmd"] = None  # nothing commanded yet (also a state of an older version)
    # Without a stored command (first start, lost state) the position seen at the first run counts
    # as the last command for the manual-move check below
    s.setdefault("base", None)
    s.setdefault("t_base", 0.0)
    if not s["t_cmd"] and s["base"] is None and pos_now is not None:
        s["base"], s["t_base"] = pos_now, now
    title = tx["title"]
    if now_edge:
        s["settle_until"] = now + GESTURE_SETTLE_S
        # "Shade now" (BLINDS input now, rising edge): like auto, a manual position, close and
        # the manual privacy hold end; the shading follows from the thresholds the block lowered
        s["hand"], s["hand_until"], s["closed"], s["tilted"] = False, 0.0, False, False
        if s["privacy_hand"]:
            s["privacy_hand"], s["push"] = False, {}
            s["wd_groups"], s["wd_up"] = [], None
            log("Privacy hold", "off", "now")
        log("Release", "shade now")
    was_hold = s["night_hold"]  # released at night before this step

    def fresh(target: float) -> float:
        # target, +-0.4 (same position when rounded) if the output had this value before,
        # so it sends again
        last = s["cmd"] if s["cmd"] is not None else s["sent"]
        same = last is not None and abs(last - target) < 0.2
        return target + ((-0.4 if target >= 100 else 0.4) if same else 0.0)

    def resend(target: float | None) -> None:
        # Drive to target again, even if the output wrote this position before
        if target is not None:
            s["cmd"] = fresh(target)
            s["t_cmd"] = now
            s["cycles"] += 1

    # Facade (Balcony / facade block, metres): facade_az, the windows and with its BALCONY
    # output the balcony ovh_depth, ovh_height, wall_l_depth, wall_l_height, wall_r_x,
    # wall_r_depth, wall_r_height; missing = 0. The glass: window number `window` (1 = first)
    bal = facade if isinstance(facade, dict) else {}
    wins: list[Any] = bal["windows"] if isinstance(bal.get("windows"), list) else []
    win_x = win_w = win_bottom = win_top = 0.0
    if window is not None and 1 <= window <= len(wins) and isinstance(wins[int(window) - 1], dict):
        w = wins[int(window) - 1]
        win_x, win_w, win_bottom, win_top = (
            float(w.get(k) or 0) for k in ("win_x", "win_w", "win_bottom", "win_top")
        )

    def geo(key: str, default: float = 0.0) -> float:
        v = bal.get(key)
        return float(v) if num(v) else default

    faz = geo("facade_az", c["facade_az"])
    has_geo = bool(bal) and win_top > win_bottom
    # Inclination of the glass (90 = a vertical wall, 0 = horizontal): a roof window. The sun
    # hits the glass when it is in front of the glass normal, which points to facade_az and
    # 90 - tilt_deg above the horizon: cos(angle) = sin(t) cos(e) cos(g) + cos(t) sin(e)
    tilt_deg = geo("tilt_deg", c["tilt_deg"])
    sloped = abs(tilt_deg - 90.0) > 1e-9

    def incidence() -> float:
        tr, gr = math.radians(tilt_deg), math.radians(az - faz)
        er = math.radians(elev)
        return math.sin(tr) * math.cos(er) * math.cos(gr) + math.cos(tr) * math.sin(er)

    # Sun on the facade: az_from..az_to, empty = facade_az -+ 90 (wraps around north)
    az_from = c["az_from"] if num(c["az_from"]) else faz - 90
    az_to = c["az_to"] if num(c["az_to"]) else faz + 90
    span = az_to - az_from
    if span < 0:  # e.g. 300 .. 60 through north
        span += 360
    on_facade = span >= 360 or (az - az_from) % 360 <= span
    if sloped and not (num(c["az_from"]) or num(c["az_to"])):
        on_facade = elev > 0 and incidence() > math.cos(math.radians(89.5))  # the glass sees it

    def sunlit() -> float:
        # Share of the glass in direct sun (0..1). Reference point: the left corner of the balcony
        # (seen from inside looking out) = inner face of the left wall at the glass plane, floor;
        # x to the right along the facade, heights above the floor. A ray from the glass to the
        # sun climbs tan p per metre out from the facade (profile angle p) and goes tan|g|
        # sideways (g = azimuth - facade_az, < 0 = sun from the left). Overhang (as wide as the
        # balcony): shades the glass above ovh_height - ovh_depth * tan p. Side wall on the sun
        # side (left at x = 0, right at wall_r_x, from the floor): reaches the ray of a glass
        # point d metres away if d < depth * tan|g|, d * tan(elev) / sin|g| higher, so it shades
        # the glass below wall height - that. Per strip (16 across the glass) the lit part lies
        # between both shadows; without a balcony or a window height: 1 while the sun is on it
        g = (az - faz + 180) % 360 - 180
        if sloped:  # a sloped window: no balcony geometry, only the angle to the glass
            return 1.0 if elev > 0 and incidence() > math.cos(math.radians(89.5)) else 0.0
        if elev <= 0 or abs(g) >= 89.5:
            return 0.0  # no direct sun on the facade
        if not has_geo:
            return 1.0
        te = math.tan(math.radians(elev))
        top = win_top
        if geo("ovh_depth") > 0:
            top = min(
                top,
                (geo("ovh_height") or win_top) - geo("ovh_depth") * te / math.cos(math.radians(g)),
            )
        side = "l" if g < 0 else "r"
        depth, high, wx = geo(f"wall_{side}_depth"), geo(f"wall_{side}_height"), geo("wall_r_x")
        sg = math.sin(math.radians(abs(g)))
        lit = 0.0
        for i in range(16):
            x = win_x + (i + 0.5) / 16 * win_w
            d = x if g < 0 else wx - x
            bot = win_bottom
            if (
                depth > 0
                and (g < 0 or wx > 0)
                and sg > 0.01
                and d < depth * sg / math.cos(math.radians(g))
            ):
                bot = max(bot, (high or math.inf) - max(d, 0.0) * te / sg)  # height 0: full height
            lit += max(0.0, top - bot)
        return min(lit / 16 / (win_top - win_bottom), 1.0)

    def slat_tilt(margin: float) -> float:
        # Winter mode: while the heating counts as active the slats open by heat_gain of the way to
        # the most open angle tilt_max (solar heat gain): t + (tilt_max - t) * heat_gain
        t = shade_tilt(margin)
        if c["heat_gain"] > 0 and now < s["heating_until"] and t < c["tilt_max"]:
            t += (c["tilt_max"] - t) * min(c["heat_gain"], 1.0)
        # tilt_ofs (percent points, + = more shading): the slats close further (0 % = closed)
        return float(min(max(t - tilt_ofs, c["tilt_min"], 0.0), c["tilt_max"], 100.0))

    def shade_tilt(margin: float) -> float:
        # Cut-off: the most open slat angle that still blocks direct sun (+ margin), from the
        # profile angle p of the sun on the facade: tan p = tan(elev) / cos(az - facade_az), and
        # slats (0 deg = horizontal) block it from asin(slat_ratio * cos p) - p. Tilt % to angle:
        # linear from slat_deg_closed (0 %) to slat_deg_open (100 %); tilt_max = the most open
        # setting (50 % for slats that close both ways: -80 deg at 100 %). Light shading:
        # tilt_light more open. Heat mode without direct sun on the glass: tilt_heat
        if heat and not direct:
            return float(min(max(c["tilt_heat"], c["tilt_min"], 0.0), c["tilt_max"], 100.0))
        if not c["tilt_track"]:
            return float(c["tilt_shade"])
        g = math.radians(az - faz)
        if elev <= 0 or math.cos(g) <= 0.01 or not direct:
            t = 100.0  # no direct sun on the facade or the glass
        else:
            p = math.atan(math.tan(math.radians(elev)) / math.cos(g))
            x = c["slat_ratio"] * math.cos(p)
            deg = c["slat_deg_closed"] if x >= 1 else math.degrees(math.asin(x) - p) + margin
            t = (deg - c["slat_deg_closed"]) / (c["slat_deg_open"] - c["slat_deg_closed"]) * 100
        if c["sun_light_min"] > 0 and sun is not None and sun < c["sun_min"]:
            t += c["tilt_light"]
        return float(min(max(t, c["tilt_min"], 0.0), c["tilt_max"], 100.0))

    # Sun protection: sun on the facade, sunny (radiation) and warm (forecast maximum or room);
    # with sun_light_min > 0 a radiation from sun_light_min shades too, with the slats more open;
    # with a balcony geometry the sun has to reach at least sunlit_min of the glass, or it is hot
    # (heat mode, t_heat_min > 0): then down with the slats at tilt_heat against the heat
    hot = (t_max is not None and t_max >= c["t_max_min"]) or (
        t_room is not None and t_room >= c["t_room_min"]
    )
    heat = c["t_heat_min"] > 0 and (
        (t_max is not None and t_max >= c["t_heat_min"])
        or (t_room is not None and t_room >= c["t_heat_min"])
    )
    sun_need = min(c["sun_min"], c["sun_light_min"]) if c["sun_light_min"] > 0 else c["sun_min"]
    sunny = sun is None or sun >= sun_need
    lit = round(sunlit(), 2)
    direct = c["sunlit_min"] <= 0 or not has_geo or lit >= c["sunlit_min"]
    # "shade now" held (now_hold): the sun strength, temperature and glass conditions do not end
    # the shading; only the facade and the elevation (elev_min) do
    held = bool(c.get("now_hold"))
    # a central block (CENTRAL_SHADE) switched the sun protection off: no shading, ends at once
    shade_off = bool(c.get("central_shade_off"))
    cond = (
        on_facade
        and elev >= c["elev_min"]
        and (held or sunny and (hot and direct or heat))
        and not shade_off
    )
    released = False  # a manual position or close ends in this step (night: no up move)
    if cond == s["shade"]:
        s["cand"], s["cand_since"] = cond, now
    else:
        if s["cand"] != cond:
            s["cand"], s["cand_since"] = cond, now
        if (
            profile_edge
            or (shade_off and not cond)
            or now - s["cand_since"] >= (c["t_on_min"] if cond else c["t_off_min"]) * 60
        ):
            # Switch point: shading on/off, a manual position ends
            # the holds (manual privacy hold, profile hold) ignore switch points
            hold_on = s["privacy_hand"] or bool(c["hold_closed"])
            # keep_hand_on_shade_end: the END of shading leaves a manual position alone
            keep_hand = (not cond and c["keep_hand_on_shade_end"]) or bool(c.get("central_hold"))
            released = (s["hand"] and not keep_hand or s["closed"]) and not hold_on
            # shading end: stays down with the slats tilted (not after a manual position)
            s["tilted"] = not cond and not s["hand"] and c["hold_after_shade"] and not hold_on
            s["shade"] = cond
            if not hold_on:
                s["closed"] = False
                s["hand"] = s["hand"] and keep_hand
            if not night and not hold_on:  # a switch point by day ends a night hold
                s["night_hold"], s["hand_night"] = False, False
            log("Shading", "on" if cond else "off")
            if s["privacy_hand"] and cond:
                s["ask_auto"] = True
                s["push"] = {"title": title, "message": tx["ask_auto"]}
                log("Privacy hold", "shading possible: ask")
            if (
                not hold_on
                and not cond
                and now < s["presence_until"]
                and not s["wind"]
                and (dark is None or dark >= 0.5)
            ):
                # Sun gone but someone is in the room and can be seen from outside (env dark,
                # e.g. dark outside; not wired = always): stay down (privacy) and tell them
                s["privacy"] = True
                s["push"] = {"title": title, "message": tx["privacy"]}
                log("Privacy", "on")
            if s["tilted"]:
                log("Tilted", "on")

    # Presence counts for t_release_min after the last motion; nobody home (for t_away_min:
    # zone.home drops to 0 for a moment at a Home Assistant restart) = released at once
    if presence:
        s["presence_until"] = now + c["t_release_min"] * 60
        s["active_until"] = now + c["t_wind_presence_min"] * 60
    if home is None or home >= 1:
        s["away_since"] = None
    elif s["away_since"] is None:
        s["away_since"] = now
    away = s["away_since"] is not None and now - s["away_since"] >= c["t_away_min"] * 60
    if away:
        s["presence_until"] = s["active_until"] = 0.0
        s["night_hold"] = False  # everybody has left: up again (also at night)
        if not s["away"] and c["hand_end_on_leave"] and not c.get("central_hold"):
            s["hand_until"] = 0.0  # everybody left: manual positions end too (privacy_hand stays)
    s["away"] = away
    if s["privacy"] and (
        s["shade"] or away or (now >= s["presence_until"] and not s.get("privacy_eve"))
    ):
        s["privacy"], s["push"] = False, {}
        log("Privacy", "off")
        if not s["shade"] and not away:
            released = True  # the room is empty: at night the blind stays down
    # hand_end_on_leave off: leaving does not end the manual position (only its own timer does)
    if (
        s["hand"]
        and not s["privacy_hand"]
        and now >= max(s["presence_until"], s["hand_until"])
        and not c.get("central_hold")
        and (not away or c["hand_end_on_leave"] or now >= s["hand_until"])
    ):
        s["hand"] = False
        log("Release", "nobody home" if away else f"{c['t_release_min']:g} min without presence")
        released = not away  # nobody home: up (also at night)
        resend(s["target"])

    # Back to automatic (input auto, e.g. a dashboard button): a rising edge ends the manual
    # position at once and drives to the automatic target again (not a manual move)
    auto_edge = bool(auto) and not s["auto_prev"]
    if auto_edge:
        s["settle_until"] = now + GESTURE_SETTLE_S
        s["hand"], s["hand_until"], s["closed"], s["tilted"] = False, 0.0, False, False
        if s["privacy_hand"]:  # auto is the only end of the manual privacy hold
            s["privacy_hand"], s["push"] = False, {}
            s["wd_groups"], s["wd_up"] = [], None
            log("Privacy hold", "off", "auto")
        if s["privacy"]:  # auto also ends the privacy hold
            s["privacy"], s["push"] = False, {}
            log("Privacy", "off", "auto")
        log("Release", "button")
        released = True
        if not night:
            s["night_hold"], s["hand_night"] = False, False  # auto by day: up again
        if not s["night_hold"]:
            resend(s["target"])  # (held at night: stays)
    s["auto_prev"] = bool(auto)
    if (now_edge or profile_edge) and not s["night_hold"]:
        resend(s["target"])  # drive to the shading values at once

    # Manual privacy hold (input hold, e.g. the down switch tapped 4x): a rising edge drives the
    # blind down with the slats closed (pos 0, tilt 0) and keeps it there. Ended only by auto
    # (a rising edge); switch points, away, presence timeout and manual moves do not end it (a
    # manual move changes the position, the automation stays out of it); wind still wins
    if hold and not s["hold_prev"] and not auto_edge and not away:
        s["privacy_hand"] = True
        s["settle_until"] = now + GESTURE_SETTLE_S
        s["closed"], s["privacy"], s["hand"], s["hand_until"] = False, False, False, 0.0
        s["tilted"], s["night_hold"], s["push"] = False, False, {}
        log("Privacy hold", "on")
        if not (s["wind"] or now < s["door_until"]):
            resend(0.0)
            s["target"] = 0.0

    # Setting hold_closed (e.g. the profile "cinema"): the profile hold, a layer of its own below
    # the manual privacy hold: down at hold_pos, slats at hold_tilt, no shading position; close
    # still wins over it (privacy / night close must not be blocked by a profile: a rising edge
    # at close drives down, slats closed, and the hold resumes when close ends, see below); the
    # shading logic (latch, timers, switch points) keeps running behind it. A rising
    # edge is an explicit command (ends a manual position); its end only removes this layer:
    # privacy_hand and the shading latch stay, the next lower layer applies at once
    cinema = bool(c["hold_closed"])
    if cinema and not s["cinema_prev"]:
        s["hand"], s["hand_until"] = False, 0.0
        if not s["wind"]:
            s["push"] = {}
        log("Profile hold", "on", "setting hold_closed")
        if not (s["privacy_hand"] or s["wind"] or now < s["door_until"]):
            resend(c["hold_pos"])
            s["target"] = c["hold_pos"]
    elif not cinema and s["cinema_prev"]:
        log("Profile hold", "off", "setting hold_closed")
        released = True  # night: it stays where it is, like after auto
        if not (s["night_hold"] or s["privacy_hand"] or s["hand"]) and s["t_cmd"] != now:
            resend(s["target"])
    s["cinema_prev"] = cinema

    # Wind guard: gusts >= limit -> up, ends when they stay below limit - 10 for t_wind_min;
    # the limit is higher while somebody is in the room (presence, held t_wind_presence_min) than
    # when nobody is there to react (away, or asleep in another room)
    # wind_present_by "home": the higher limit applies while somebody is home (env home >= 1 or
    # not wired, and not away for t_away_min) instead of while somebody is in the room
    if c.get("wind_present_by") == "home":
        somebody = not away
    else:
        somebody = now < s["active_until"]
    wind_max = c["wind_max_present"] if somebody else c["wind_max_absent"]
    # No wind data: gust wired (its key is in env) but invalid (e.g. the weather station is
    # unavailable) or wind_ok 0 (e.g. the gust forecast could not be fetched) for
    # t_wind_fail_min (0 = off) -> up like a wind guard; ends t_wind_min after valid data
    failed = ("gust" in e and gust is None) or (wind_ok is not None and wind_ok < 1)
    if not failed or c["t_wind_fail_min"] <= 0:
        s["fail_since"] = None
    elif s["fail_since"] is None:
        s["fail_since"] = now
    nodata = s["fail_since"] is not None and now - s["fail_since"] >= c["t_wind_fail_min"] * 60
    central_wind = bool(c.get("central_wind"))  # a central block asks for the wind protection
    if nodata or gust is not None and gust >= wind_max - 10:
        s["gust_high"] = now
    # On-delay (t_wind_on_min, 0 = off): the gusts must stay at or above the limit this long;
    # the timer starts at the first sample at or above it and resets when they drop below
    if gust is None or gust < wind_max:
        s["gust_over"] = None
    elif s["gust_over"] is None:
        s["gust_over"] = now
    gust_on = (
        gust is not None and gust >= wind_max and now - s["gust_over"] >= c["t_wind_on_min"] * 60
    )
    # Hard limit (wind_hard_max, 0 = off): always wins, also over a manual position, and has no
    # on-delay; ends like the wind guard (gusts below limit - 10 for t_wind_min), then the blind
    # returns to the manual position if that is still running
    hard_max = float(c["wind_hard_max"])
    hard_now = hard_max > 0 and gust is not None and gust >= hard_max
    if hard_max > 0 and gust is not None and gust >= hard_max - 10:
        s["gust_high"] = s["hard_high"] = now
    gust_on = gust_on or hard_now
    if nodata and not s["wind"]:
        fail_min = (now - s["fail_since"]) / 60
        s["wind"], s["wind_central"] = (
            True,
            None,
        )  # privacy / close / night hold come back afterwards
        s["push"] = {"title": title, "message": tx["wind_fail"].replace("{min}", f"{fail_min:.0f}")}
        if s["hand"]:
            s["push"] = {"title": title, "message": tx["wind_hand"]}
        log("Wind guard", "on", "no wind data")
    elif gust_on and not s["wind"]:
        s["wind"], s["wind_central"] = (
            True,
            None,
        )  # privacy / close / night hold come back afterwards
        s["push"] = {"title": title, "message": tx["wind"].replace("{gust}", f"{gust:.0f}")}
        if s["hand"]:  # the manual position ranks above the wind guard: no move
            s["push"] = {"title": title, "message": tx["wind_hand"]}
        log("Wind guard", "on", gust)
    elif central_wind and not s["wind"]:
        s["wind"], s["wind_central"] = True, now  # central wind protection (CENTRAL_SHADE)
        log("Wind guard", "on", "central")
    elif (
        s["wind"]
        and not central_wind
        and (
            now - s["gust_high"] >= c["t_wind_min"] * 60
            # started by the central protection (which has its own hold time) and no gust since
            or (s.get("wind_central") is not None and s["gust_high"] < s["wind_central"])
        )
    ):
        s["wind"], s["push"], s["wind_central"] = (
            False,
            {},
            None,
        )  # a manual position stays (it ranks above the wind)
        log("Wind guard", "off")
    if hard_now and not s["hard"]:
        s["hard"] = True
        s["hand_ret"] = False
        log("Wind guard", "hard limit", gust)
        if s["hand"]:  # the hard limit ends the hold of a manual position: up, with the push
            s["push"] = {"title": title, "message": tx["wind"].replace("{gust}", f"{gust:.0f}")}
            resend(c["wind_pos"])  # the target did not change while the manual position held it
    elif (
        s["hard"]
        and not hard_now
        and (hard_max <= 0 or now - s["hard_high"] >= c["t_wind_min"] * 60)
    ):
        s["hard"] = False
        log("Wind guard", "hard limit off")
        if s["hand"] and s["hand_pos"] is not None:  # back to the manual position
            s["cmd"], s["t_cmd"], s["hand_ret"] = fresh(s["hand_pos"]), now, True
            s["cycles"] += 1
            s["push"] = {"title": title, "message": tx["wind_hand"]} if s["wind"] else {}
    if not s["hand"]:
        s["hand_ret"], s["hand_pos"] = False, None
    if s["hand_ret"] and now - s["t_cmd"] >= 90:
        s["hand_ret"] = False
    # Unit check: limits that look like m/s (a limit below 20 km/h is a wind speed in m/s)
    if not s["unit_warned"] and 0 < max(c["wind_max_present"], c["wind_max_absent"]) < 20:
        s["unit_warned"] = True
        log("Wind unit?", "limits below 20 km/h", "gust and limits are km/h (m/s x 3.6)")

    # hand_wind_max_h: a manual position that holds the blind against the wind guard ends after that
    # many hours of wind (0 = no limit); the counter runs while wind AND hand, resets when either ends.
    # Then the wind guard applies like for any blind (same push as an automatic wind start)
    if s["wind"] and s["hand"] and c["hand_wind_max_h"] > 0:
        if s.get("hand_wind_since") is None:
            s["hand_wind_since"] = now
        elif now - s["hand_wind_since"] >= c["hand_wind_max_h"] * 3600:
            s["hand"], s["hand_until"], s["hand_wind_since"] = False, 0.0, None
            log("Release", f"manual position after {c['hand_wind_max_h']:g} h of wind")
            if gust is not None:
                s["push"] = {"title": title, "message": tx["wind"].replace("{gust}", f"{gust:.0f}")}
            else:
                fm = (now - s["fail_since"]) / 60 if s["fail_since"] is not None else 0.0
                s["push"] = {
                    "title": title,
                    "message": tx["wind_fail"].replace("{min}", f"{fm:.0f}"),
                }
    else:
        s["hand_wind_since"] = None

    # Wind during the manual privacy hold: not up at once. Twitches (0.05 s slats up, 0.3 s down:
    # they end closed again) warn the people inside: 1 at the start, 2 at delay - 5 min, 3 at
    # delay - 1 min, up after the delay (privacy_wind_delay_min). The wind guard ending before
    # that cancels it (the blind stays down). Gusts from privacy_wind_now (0 = limit + 20): one
    # twitch, then up at once. Groups [start, count] and the time up are kept in the state
    delay = max(float(c.get("privacy_wind_delay_min", 10.0)), 0.0) * 60.0
    pwn = c.get("privacy_wind_now", 0.0)
    emerg = gust is not None and gust >= (pwn if num(pwn) and pwn > 0 else wind_max + 20)
    groups: list[list[float]] = s["wd_groups"]
    if not (s["wind"] and (s["privacy_hand"] or cinema) and not s["hand"]):
        s["wd_groups"], s["wd_up"] = [], None  # no wind (cancelled) or no hold: nothing pending
    elif s["wd_up"] is None and not s["wind_prev"]:  # the wind guard has just started
        groups = [[now, 1.0]]
        if not emerg and delay > TWITCH_PERIOD:
            for off, n in ((delay - 300.0, 2.0), (delay - 60.0, 3.0)):
                if off >= groups[-1][0] - now + groups[-1][1] * TWITCH_PERIOD + 1.0:
                    groups.append([now + off, n])
        s["wd_groups"] = groups
        s["wd_up"] = max(now + (TWITCH_PERIOD if emerg else delay), groups[-1][0] + groups[-1][1])
        log("Wind guard", "privacy hold: delay", f"{(float(s['wd_up'] or 0.0) - now) / 60:.1f} min")
    elif s["wd_up"] is not None and emerg and s["wd_up"] > now + TWITCH_PERIOD + 1e-6:
        started = [g for g in groups if g[0] <= now + 1e-6]
        start = max([now] + [g[0] + g[1] for g in started])
        s["wd_groups"] = [*started, [start, 1.0]]
        s["wd_up"] = start + TWITCH_PERIOD
        log("Wind guard", "privacy hold: gusts", gust, "up after one twitch")
    pending = s["wd_up"] is not None and now < s["wd_up"] - 1e-6
    move: float | None = None
    if pending:
        nxt = s["wd_up"]
        d0 = TWITCH_UP_S + TWITCH_GAP_S
        for g0, n in s["wd_groups"]:
            el = now - g0 + 1e-6
            if 0 <= el < n:
                r = el % TWITCH_PERIOD
                move = 1.0 if r < TWITCH_UP_S else (-1.0 if d0 <= r < d0 + TWITCH_DOWN_S else 0.0)
            for k in range(int(n)):
                for off in (0.0, TWITCH_UP_S, d0, d0 + TWITCH_DOWN_S, TWITCH_PERIOD):
                    if g0 + k + off > now + 1e-6:
                        nxt = min(nxt, g0 + k + off)
        wake(nxt - now)

    # Frost: the outdoor temperature (env t_out) below t_frost (ends t_frost + FROST_HYST); a
    # central block (FROST) counts as frost too. No t_frost / no t_out wired = no local frost;
    # an invalid t_out keeps the state. Frost keeps every target at pos_frost or above
    frost_set = num(c["t_frost"])
    if not frost_set or "t_out" not in e:
        s["frost"] = False
    elif (t_out := sensor("t_out")) is not None:
        if t_out < c["t_frost"]:
            s["frost"] = True
        elif t_out >= c["t_frost"] + FROST_HYST:
            s["frost"] = False
    frost_on = s["frost"] or bool(c.get("central_frost"))
    if s["frost"] and s["hand"] and (pos_now is None or pos_now < c["pos_frost"]):
        # frost wins over a manual position below pos_frost: it ends, the blind is raised
        s["hand"], s["hand_until"] = False, 0.0
        log("Release", "frost")
    # Rain (env rain, 0 / 1): with rain_retract the blind (an awning) retracts to pos_rain while
    # it rains and t_rain_min after; a central block (RAIN) counts as rain. Rain or wet (env wet,
    # e.g. a humidity flag) within t_ice_min counts as wet for the icing hold (ice_hold)
    rain_in, wet_in = sensor("rain"), sensor("wet")
    raining = rain_in is not None and rain_in >= 0.5
    if raining or (wet_in is not None and wet_in >= 0.5):
        s["wet_until"] = now + c["t_ice_min"] * 60
    if raining and c["rain_retract"]:
        s["rain_until"] = now + c["t_rain_min"] * 60
    rain_on = bool(c["rain_retract"]) and (
        raining or now < s["rain_until"] or bool(c.get("central_rain"))
    )
    # icing: frost after rain / wet: no automatic move (no output) until it dried or t_ice_min
    # passed; wind, rain, door and the frost position still drive (see below)
    ice_on = frost_on and bool(c["ice_hold"]) and now < s["wet_until"]

    # Door (motion or contact): up and no lowering while active and t_door_min after it
    if door:
        s["door_until"] = now + c["t_door_min"] * 60
    door_on = now < s["door_until"]
    wind_up = s["wind"] and not pending and (not s["hand"] or s["hard"])
    rain_up = rain_on and not s["hand"]
    up = wind_up or rain_up or door_on

    # Close (input close, e.g. an arrival in the dark): a rising edge drives the blind down with
    # the slats closed (pos 0, tilt 0), not a manual position; ignored while nobody is home.
    # During the wind guard or the door it is remembered and runs afterwards. Held until
    # everybody has left, a manual move, auto or the next switch point
    if (
        s["tilted"]
        and not s["hand"]
        and (close and not s["close_prev"] or ct is not None and ct >= 0.5 and not s["ct_prev"])
    ):
        # tilted (down after the shading): close / tilt_shut only close the slats (privacy,
        # no travel), held until auto, the next shading or everybody has left (back to tilted)
        if not s["privacy"]:
            s["privacy"], s["privacy_eve"] = True, True
            log("Privacy", "on", "close while tilted")
    elif close and not s["close_prev"] and not away and not s["privacy_hand"]:
        s["closed"], s["privacy"], s["hand"], s["hand_until"] = True, False, False, 0.0
        log("Close", "on" if not up else "after wind / door")
        if not up:
            resend(0.0)
            s["target"] = 0.0
    if close is not None:
        s["close_prev"] = bool(close)
    if ct is not None:
        s["ct_prev"] = ct >= 0.5
    if s["closed"] and away:
        s["closed"] = False
        log("Close", "off", "nobody home")

    old = s["target"]
    # layers: hand (no output) > wind / door (up) > manual privacy hold, close (evening question)
    # and the evening privacy > profile hold > tilted (automatic leftover of the shading) >
    # shading > plain privacy / night; the tilted state resumes when the profile hold ends
    evening = s["privacy"] and s.get("privacy_eve")
    cin_wins = cinema and not (s["privacy_hand"] or s["closed"] or evening)
    if up:
        # the door wins (fully up); else the protection position: wind_pos / pos_rain (the
        # higher one when both), 100 as before
        target = (
            100.0
            if door_on
            else max(([c["wind_pos"]] if wind_up else []) + ([c["pos_rain"]] if rain_up else []))
        )
    elif s["closed"] or s["privacy_hand"]:
        target = 0.0
    elif cin_wins:
        target = c["hold_pos"]
    elif s["shade"] or s["privacy"] or s["tilted"]:
        target = c[
            "pos_shade"
        ]  # privacy: stays at the shading position (down again after the door)
    elif s["night_hold"]:
        target = None  # released at night: stays where it is
    else:
        target = 100.0
    frost_lift = False
    if frost_on and target is not None and target < c["pos_frost"]:
        target, frost_lift = c["pos_frost"], True  # frost: never lower than pos_frost
    ice_on = ice_on and not (up or frost_lift)  # protection moves are not held back
    if (old is not None or was_hold) and target is not None and target != old:
        if up or not s["hand"]:
            s["cmd"] = fresh(target)
        s["t_cmd"] = now
        s["cycles"] += target != 100.0
    s["target"] = target
    if (
        s["hand_prev"]
        and not s["hand"]
        and (s["wind"] and up or rain_up or frost_lift or cin_wins)
        and (s["t_cmd"] != now)
    ):
        resend(target)  # a manual position ended: wind / profile hold applies at once
    # Night (sun below elev_night): when a manual position, close or privacy ends (release, auto,
    # the next switch point, the room empty for t_release_min) the blind is not driven up; it
    # stays where it is (no command, target None) until auto by day or everybody has left, also
    # the next morning and across shading. A manual position made at night counts as night when
    # it is released by day. Down moves (privacy, close, shading) still run; wind guard and door
    # drive it up and then back to where it was
    if (
        released
        and (night or s["hand_night"])
        and not up
        and not away
        and s["t_cmd"] == now
        and s["cmd"] is not None
        and s["cmd"] > (pos_now if pos_now is not None else -1) + 2
    ):
        s["cmd"], s["target"], s["night_hold"], s["hold_pos"] = None, None, True, pos_now
        log("Release", "night: stays")
    if released and (night or s["hand_night"]) and up and not away and not s["closed"]:
        s["night_hold"], s["hold_pos"] = True, s.get("pre_up_pos")  # back there after wind / door
        log("Release", "night: back after wind / door")
    if not s["hand"]:
        s["hand_night"] = False
    if s["night_hold"] and s["up_prev"] and not up and s["hold_pos"] is not None:
        resend(s["hold_pos"])  # door / wind guard over: back to the held position
    elif s["night_hold"] and not up and not s["up_prev"] and pos_now is not None:
        s["hold_pos"] = pos_now
    if up and not s["up_prev"]:
        s["pre_up_pos"] = pos_now  # where it was before wind / door
    s["up_prev"] = up

    # Icing: nothing moves (a position that is not reached is no manual move); when it ends the
    # blind drives to its target
    if ice_on:
        s["settle_until"] = max(s["settle_until"], now + GESTURE_SETTLE_S)
    if (
        s["ice_prev"]
        and not ice_on
        and s["target"] is not None
        and not s["hand"]
        and not s["night_hold"]
    ):
        resend(s["target"])
    s["ice_prev"] = ice_on

    # Manual: 2 min after the last command the position differs by more than 5 %
    # (during the wind guard: up again, wind wins; during the door: a manual position, it stays
    # there after the door)
    ref, t_ref = (
        s["cmd"],
        s["t_cmd"],
    )  # the last command; before the first one the position at start
    if ref is None and not s["t_cmd"] and s["base"] is not None:
        ref, t_ref = s["base"], s["t_base"]
    if (
        pos_now is not None
        and ref is not None
        and not pending
        and now >= s["settle_until"]
        and now - t_ref > 120
        and abs(pos_now - ref) > 5
    ):
        if s["cmd"] is None and not s["hand"]:
            s["sent"] = (
                ref  # the output gate still holds the position seen at the start: a target equal to it must be sent again
            )
        if not s["hand"]:
            log("Manual", pos_now)
            s["hand_night"] = night
            s["hand_until"] = (
                end_of_day(now) if c["hand_day_end"] else now + c["t_release_min"] * 60
            )  # counts like presence (simple mode: until the end of the day)
            if s["wind"]:  # a manual position ranks above the wind guard
                s["push"] = {"title": title, "message": tx["wind_hand"]}
        if not (s["hard"] or s["hand_ret"]):
            s["hand_pos"] = pos_now  # where the hard wind limit returns to
        s["hand"], s["closed"], s["tilted"] = (
            True,
            False,
            False,
        )  # a manual move also ends close / tilted

    # End position as a signal (auto_on_end): moved by hand all the way up -> back to automatic
    if s["hand"] and c["auto_on_end"] and pos_now is not None and pos_now >= 99.5:
        s["hand"], s["hand_until"] = False, 0.0
        log("Release", "end position")
        if s["target"] is not None and abs(pos_now - s["target"]) > 2:
            resend(s["target"])

    # Outputs only while the automation drives the blind: before its first command and in
    # manual mode they are invalid (None), so the output writes nothing (not at a restart either)
    if s["cmd"] is not None:
        s["sent"] = s["cmd"]
    ctl = s["cmd"] is not None and (up or not s["hand"])
    pos = s["cmd"] if ctl or s["hand_ret"] else None
    # The blind has reached its position: pos_now within 2 % of the command for 2 s (at the
    # latest 90 s after the command, also without pos_now)
    at_pos = pos_now is not None and s["cmd"] is not None and abs(pos_now - s["cmd"]) <= 2
    if not at_pos:
        s["at_pos"] = None
    elif s.get("at_pos") is None or s["at_pos"][0] != s["t_cmd"]:
        s["at_pos"] = [s["t_cmd"], now]
    settled = now - s["t_cmd"] >= 90 or (s.get("at_pos") is not None and now - s["at_pos"][1] >= 2)
    # Slats once the position is reached, only while shading: at once after a lowering,
    # then a new angle at most every t_tilt_min (motor noise) and only when it differs by
    # tilt_step, reaches a limit or the sun gets through (the margin is used up); +0.4 on every
    # second lowering: a different value, so the output sends again (the same angle when rounded)
    tilt = None
    if (
        ctl
        and (s["closed"] or s["privacy"] or s["privacy_hand"] or cin_wins)
        and not up
        and settled
    ):
        t0 = c["hold_tilt"] if cin_wins else 0.0
        tilt = t0 + (-0.4 if t0 >= 100 else 0.4) * (
            s["cycles"] % 2
        )  # closed / privacy: 0 % (+0.4 every second close: sent again)
    elif ctl and s["tilted"] and not s["shade"] and not up and settled:
        t = c["tilt_after"]  # down after the shading: slats tilted (-0.4 every second lowering)
        tilt = t + (-0.4 if t >= min(c["tilt_max"], 100) else 0.4) * (s["cycles"] % 2)
    elif ctl and s["shade"] and not up and settled:
        want = round(slat_tilt(c["tilt_margin"]))
        ofs_changed = s.get("tilt_ofs") != tilt_ofs  # a changed correction is sent at once
        if s["tilt"] is None or s["tilt_cycle"] != s["cycles"]:
            s["tilt"], s["t_tilt"], s["tilt_cycle"] = want, now, s["cycles"]
        elif want != s["tilt"] and ofs_changed:
            s["tilt"], s["t_tilt"] = want, now
            log("Slats", want, "correction", tilt_ofs)
        elif (
            want != s["tilt"]
            and now - s["t_tilt"] >= c["t_tilt_min"] * 60
            and (
                abs(want - s["tilt"]) >= c["tilt_step"]
                or want in (c["tilt_min"], c["tilt_max"], 0, 100)
                or s["tilt"] > slat_tilt(0)
            )
        ):
            s["tilt"], s["t_tilt"] = want, now
            log("Slats", want)
        tilt = s["tilt"] + (-0.4 if s["tilt"] >= min(c["tilt_max"], 100) else 0.4) * (
            s["cycles"] % 2
        )
    if ctl and s["shade"] and not up and settled:
        s["tilt_ofs"] = tilt_ofs

    # why: the reason for what the blind does now (first match)
    wait = (c["t_on_min"] if cond else c["t_off_min"]) - (now - s["cand_since"]) / 60
    if ice_on:
        why = say("ice")
    elif s["wind"] and s["hand"] and not s["hard"]:
        why = say("wind_hand")
    elif s["wind"] and nodata:
        why = say("nodata", min=(now - s["fail_since"]) / 60)
    elif s["wind"] and pending:
        why = say(
            "windy_hold", gust=gust if gust is not None else wind_max, min=(s["wd_up"] - now) / 60
        )
    elif s["wind"]:
        why = say("windy", gust=gust if gust is not None else wind_max, limit=wind_max)
    elif rain_up and not door_on:
        why = say("rain")
    elif up:
        why = say("door")
    elif s["hand"]:
        why = say("hand")
    elif frost_lift:
        why = say("frost", pos=c["pos_frost"])
    elif s["privacy_hand"]:
        why = say("privacy_hand")
    elif s["closed"]:
        why = say("closed")
    elif s["privacy"] and s.get("privacy_eve"):
        why = say("privacy_eve")
    elif cin_wins:
        why = say("hold_closed")
    elif s["privacy"]:
        why = say("privacy")
    elif s["tilted"] and not s["shade"]:
        why = say("tilted", tilt=c["tilt_after"])
    elif s["night_hold"] and not s["shade"]:
        why = say("night")
    elif s["shade"] and cond != s["shade"]:
        why = say("wait_off", min=max(wait, 0))
    elif s["shade"]:
        why = say(
            "heat" if heat and not direct else "shade",
            tilt=s["tilt"] if s["tilt"] is not None else "-",
        )
    elif cond:
        why = say("wait_on", min=max(wait, 0))
    elif elev < c["elev_min"]:
        why = say("low", elev=elev, elev_min=c["elev_min"])
    elif not on_facade:
        why = say("away", az=az, az_from=az_from % 360, az_to=az_to % 360)
    elif not sunny:
        why = say("dull", sun=sun, sun_min=sun_need)
    elif not hot:
        why = say(
            "cool",
            t_max=t_max if t_max is not None else "-",
            t_max_min=c["t_max_min"],
            t_room=t_room if t_room is not None else "-",
            t_room_min=c["t_room_min"],
        )
    else:
        why = say("glass", lit=lit * 100, sunlit_min=c["sunlit_min"] * 100)
    wake(60 if settled or not at_pos else 2)
    if not s["privacy"]:
        s["privacy_eve"] = False
    s["wind_prev"] = s["wind"]
    s["hand_prev"] = s["hand"]
    if hold is not None:
        s["hold_prev"] = bool(hold)
    return {
        "pos": None if ice_on else pos,
        "tilt": None if ice_on else tilt,
        "frost": frost_on,
        "rain": rain_on,
        "ice": ice_on,
        "protect": bool(s["wind"] or rain_on or frost_on),
        "push": s["push"],
        "shade": s["shade"] and not (s["privacy_hand"] or cinema),
        "shade_state": s["shade"],
        "cinema": cinema,
        "privacy": s["privacy"] or s["closed"] or s["night_hold"] or s["privacy_hand"],
        "privacy_hand": s["privacy_hand"],
        "ask_auto": s["ask_auto"],
        "move": move,
        "wind": s["wind"],
        "hand": s["hand"],
        "lit": lit,
        "why": why,
        "tilted": s["tilted"]
        and not (s["privacy"] or s["closed"] or s["hand"] or s["shade"] or s["privacy_hand"])
        and not cin_wins,
    }
