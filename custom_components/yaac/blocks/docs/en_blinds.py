# ruff: noqa: E501  (text data)
"""Documentation of the blind blocks (English); German in ``de_blinds``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

# switch points of the shading (one step = 5 min): conditions true for 5 min (ignored), then for 35 min
_SHADE_WAVE = "00000" + "1" * 11 + "0" * 8
_COND_WAVE = "010" + "1" * 7 + "0" * 14

# one twitch (one step = 0.05 s)
_UP = "1" + "0" * 19
_DOWN = "0" * 5 + "1" * 6 + "0" * 9

# jog of CONFIRM_JOG (one step = 0.1 s)
_JOG_DOWN = "".join(
    "1" if i in {*range(0, 20), 25, 26, 29, 30, 36, 37, 40, 41, 47, 48, 51, 52} else "0"
    for i in range(80)
)
_JOG_UP = "".join(
    "1"
    if i in {*range(20, 25), 27, 28, *range(31, 36), 38, 39, *range(42, 47), 49, 50, *range(53, 73)}
    else "0"
    for i in range(80)
)
_JOG_BUSY = "1" * 78 + "0" * 2
_JOG_AUTO = "0" * 78 + "1" + "0"

DOCS: dict[str, dict[str, Any]] = {
    "BLINDS": {
        "description": "The automation of all blinds of a room in one block (up to 8 blinds): sun protection with slats that follow the sun (cut-off), window geometry (overhang, side walls), heat and winter mode, manual drive, door, privacy, close on demand, wind guard, night hold and profiles. It is the state machine of the blind template with the dark detection, the 'shade now' latch, the profiles and the group status around it.\n\nThe block reads the room sensors from the bundle **env**, the geometry from **facade** ([[FACADE]]) and the settings from **cfg** ([[CFG]], kind blind), and it never writes entities: positions and slats leave in the bundle **status**, which is unpacked ([[UNPACK]]) to [[COVER]] blocks. The COVER blocks report the position of each blind back through `pos_<name>` in `env`; this is how the block recognises a manual drive.\n\nPositions are as in Home Assistant: 0 = closed, 100 = open.",
        "function": [
            {
                "title": "Overview",
                "text": "- The block needs the sun position (`elev` and `az` in `env`). Without it nothing runs and all outputs keep their last values.\n- `pos_<name>` and `tilt_<name>` in `status` are invalid while the automation does not drive the blind (before its first command, during a manual position); the COVER block then writes nothing.\n- A COVER block writes only changed values. So that the same position or slat angle is sent again after a new lowering, the block alternates the value by 0.4 % (`pos` and `tilt` may differ by that from the intended value).\n- Settings, sensors and states are kept per blind; the per-blind states are retained.",
                "sub": [
                    {
                        "title": "Room sensors (env)",
                        "text": "`env` is a bundle ([[PACK]]) of the room sensors. A key that is missing (not wired) takes the value of the last column; a key that is present but invalid (null) means an invalid sensor, which is not the same. A key with `_<name>` at the end applies to that blind only (for example `gust_left` = the wind of that facade); keys starting with `pos_` and `door_` are not mapped this way.",
                        "table": {
                            "head": ["Key", "Meaning", "If missing"],
                            "rows": [
                                ["elev", "Sun elevation in degrees (needed)", "-"],
                                ["az", "Sun azimuth in degrees (needed)", "-"],
                                [
                                    "t_max",
                                    "Highest temperature of the next hours (forecast) in °C",
                                    "30",
                                ],
                                [
                                    "sun",
                                    "Global irradiance in W/m²; invalid counts as sunny",
                                    "1000",
                                ],
                                ["t_room", "Room temperature in °C", "0"],
                                ["presence", "Motion or presence in the room", "false"],
                                [
                                    "home",
                                    "Persons at home (1 or more = somebody is home; invalid counts as home)",
                                    "1",
                                ],
                                [
                                    "gust",
                                    "Wind gusts in km/h; wired but invalid = no wind data",
                                    "0",
                                ],
                                ["heating", "Above 0 = heating active (winter mode)", "0"],
                                [
                                    "t_out",
                                    "Outdoor temperature in °C (frost protection with `t_frost`); invalid keeps the frost state",
                                    "no frost",
                                ],
                                [
                                    "rain",
                                    "Rain now (retracting with `rain_retract`, icing with `ice_hold`)",
                                    "false",
                                ],
                                [
                                    "wet",
                                    "Wet or humid outside (only for the icing hold `ice_hold`)",
                                    "false",
                                ],
                                [
                                    "wind_ok",
                                    "0 = no wind data (e.g. the forecast could not be fetched), 1 = fine",
                                    "1",
                                ],
                                [
                                    "door",
                                    "Door contact or motion; applies to the blinds with door = true",
                                    "false",
                                ],
                                [
                                    "door_<name>",
                                    "Door of that blind only, whatever its door flag",
                                    "door",
                                ],
                                [
                                    "pos_<name>",
                                    "Position of each blind, reported back by its COVER block",
                                    "unknown",
                                ],
                                [
                                    "anyone",
                                    "Somebody is at home; false ends 'shade now'",
                                    "unknown (no reset)",
                                ],
                                [
                                    "day",
                                    "True = day; false (night) ends 'shade now'",
                                    "elev >= elev_night",
                                ],
                                [
                                    "dark",
                                    "True = dark outside (somebody inside can be seen); wins over the detection of the block",
                                    "detected, see Night hold and darkness",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "The blinds (blinds)",
                        "text": "`blinds` is a JSON list with one entry per blind, at most 8. An invalid list is replaced by one blind named blind with window 1.",
                        "table": {
                            "head": ["Field", "Meaning"],
                            "rows": [
                                [
                                    "name",
                                    "Letters and digits, starting with a letter, up to 20 characters, unique. It is the suffix of the status keys (`pos_<name>`, ...) and of `pos_<name>` in `env`",
                                ],
                                [
                                    "window",
                                    "Whole number >= 0: number of the window in the facade block whose glass this blind covers; 0 = no glass geometry",
                                ],
                                [
                                    "door",
                                    "true = the `door` of `env` blocks this blind (it drives up while the door is active); default false",
                                ],
                                [
                                    "override",
                                    "Own settings of this blind: keys of kind blind with numbers or true/false (see Settings)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Settings",
                        "text": "The settings of the blind (keys of the [[CFG]] kind blind) come in layers; a later layer overrides an earlier one:\n\n1. the defaults of the kind\n2. the `cfg` input\n3. the own settings of the blind (`override` in `blinds`)\n4. the active profile (`set` in `profiles`)\n5. 'shade now' (while its latch is on)\n\nOnly numbers and true/false of known keys are taken over, everything else is ignored.",
                    },
                ],
            },
            {
                "title": "Sun protection",
                "text": "The blind shades when the sun conditions have held for a while, and goes back up when they have been gone for a while. Shading means: drive to `pos_shade` (default 0 = down) and set the slats so that direct sun is kept out.",
                "sub": [
                    {
                        "title": "Conditions",
                        "text": "All of these must be true:\n\n- the sun is on the facade: its azimuth lies between `az_from` and `az_to` (empty = `facade_az` - 90 to + 90 degrees, also through north; the `facade_az` of the facade block wins over the setting)\n- `elev` is at least `elev_min`\n- it is sunny: `sun` is at least `sun_min` (with `sun_light_min` above 0 the lower of both counts, and a radiation between them is light shading with slats `tilt_light` more open); an invalid `sun` counts as sunny\n- it is hot and the sun reaches the glass: `t_max` is at least `t_max_min` or `t_room` at least `t_room_min`, and direct sun reaches at least `sunlit_min` of the glass (only with a facade window; 0 = ignore). With heat mode (`t_heat_min` above 0) a `t_max` or `t_room` of at least `t_heat_min` is enough instead, even without direct sun on the glass",
                    },
                    {
                        "title": "Switch points",
                        "text": "The conditions must hold for `t_on_min` (default 10) before the blind shades, and must be gone for `t_off_min` (default 30) before the shading ends. Shorter changes are ignored. A change of the active profile skips these delays. At a switch point:\n\n- a switch point always ends a close; the start of shading always ends a manual position, the end of shading only if `keep_hand_on_shade_end` is off\n- the end of shading leaves the blind down with the slats at `tilt_after` (state tilted; `hold_after_shade`), unless it was moved by hand\n- at the end of shading somebody is still in the room (presence within `t_release_min`), it is dark and there is no wind guard: the blind stays down for privacy and `push` carries the text `privacy`\n- a night hold ends by day\n- the holds (manual privacy hold, profile hold `hold_closed`) ignore switch points",
                    },
                    {
                        "title": "Slats (cut-off)",
                        "text": "With `tilt_track` on the slats follow the sun: the most open angle that still blocks direct sun. From the profile angle p of the sun on the facade (tan p = tan(elev) / cos(az - facade_az)) slats with the ratio `slat_ratio` block it from asin(`slat_ratio` x cos p) - p, plus the safety `tilt_margin`. The angle is converted to percent linearly from `slat_deg_closed` (0 %) to `slat_deg_open` (100 %) and limited to `tilt_min` .. `tilt_max` (50 % for slats that close both ways: -80 degrees at 100 %). Without direct sun on the facade or glass the slats go to the most open value. With `tilt_track` off, `tilt_shade` is used. Heat mode without direct sun on the glass uses `tilt_heat`.\n\nThe slats are set once the position is reached (within 2 %, at the latest 90 s after the command). After that a new angle is sent at most every `t_tilt_min` (default 10 min) and only if it differs by `tilt_step`, reaches a limit or lets the sun through (the margin is used up). A change of `tilt_ofs` is sent at once.\n\n`tilt_ofs` is a correction in percent points (+ = more shading = slats more closed, - = more open, limited to +-100); it applies while the automation shades, e.g. the learned offset of [[SHADE_LEARN]] plus today's correction.",
                    },
                    {
                        "title": "Position and slats in the other states",
                        "text": "- close, presence privacy and the manual privacy hold: slats 0 % (closed); the position is 0 for close and the privacy hold, `pos_shade` for presence privacy\n- tilted (after the shading): `pos_shade`, slats `tilt_after` (default 50 %)\n- profile hold `hold_closed`: `hold_pos` and `hold_tilt`\n- otherwise, without a reason to stay down: up (100 %)",
                    },
                ],
            },
            {
                "title": "Window geometry",
                "text": "With a facade block ([[FACADE]]) wired to `facade` and `window` set per blind, the block calculates the share of the glass that is in direct sun (`lit` in `status`, 0 to 1): the balcony ceiling shades the glass above `ovh_height` - `ovh_depth` x tan(profile angle), the side wall on the sun's side shades the glass below its height minus the reach of the sun ray; the share is calculated over 16 strips across the glass. The sun must reach at least `sunlit_min` (default 0.1) of the glass or the blind does not shade, except in heat mode (there the slats go to `tilt_heat`). Without a balcony or window height the glass counts as fully lit while the sun is on the facade. `facade_az` of the facade block wins over the `facade_az` of the settings.\n\nRoof windows: `tilt_deg` (facade block or settings; default 90 = a vertical wall) is the inclination of the glass from the horizontal. The sun counts as on the glass when it is in front of the inclined glass (the normal points to `facade_az` and 90 - `tilt_deg` degrees above the horizon), whatever its azimuth, unless `az_from` / `az_to` are set. A sloped window ignores the balcony geometry (the glass counts as fully lit or not) and has no slat cut-off: use `tilt_track` off. With 90 the results are exactly those of a wall.",
            },
            {
                "title": "Heat and winter mode",
                "text": "- **Heat mode** (`t_heat_min` above 0): from `t_max` or `t_room` of `t_heat_min` the blind shades when the sun is on the facade even without direct sun on the glass, with the slats at `tilt_heat`.\n- **Winter mode**: while the heating counts as active (`heating` above 0, and `t_heating_min` more minutes after it was last on) the shading slats open by `heat_gain` (default 0.5) of the way to `tilt_max` (solar heat gain); 0 = off.",
            },
            {
                "title": "Manual drive",
                "text": "A blind counts as moved by hand when 2 minutes after the last command its reported position (`pos_<name>`) differs from the command by more than 5 %. The automation then waits: `pos` and `tilt` are invalid and `hand` is true. A manual move also ends close and the tilted state. Moves within 15 s after a wall-switch gesture (privacy hold, `auto`, `now`) are the gesture itself, not a manual position.\n\nA manual position ends:\n\n- with a rising edge at `auto` or `now`, or when a profile hold (`hold_closed`) starts\n- at a switch point (see above, `keep_hand_on_shade_end`)\n- when nobody was present for `t_release_min` (default 60) after the last motion and the move\n- when everybody has left (`home` below 1 for `t_away_min`), if `hand_end_on_leave` is on\n- when it is moved all the way up and `auto_on_end` is on\n- after `hand_wind_max_h` hours of wind (see wind guard)\n\nThe blind then drives to the automatic target again. At night it stays where it is (see Night hold).",
            },
            {
                "title": "Door",
                "text": "While `door` is active (for a blind with door = true, or `door_<name>`) and `t_door_min` (default 5) minutes after it, the blind is driven up and not lowered again; afterwards it goes back to its target. A manual position made during that time stays after the door.",
            },
            {
                "title": "Privacy",
                "text": "Several mechanisms keep a blind down for privacy; `privacy_<name>` and `privacy` are true for all of them (presence privacy, close, night hold, manual privacy hold).",
                "sub": [
                    {
                        "title": "Presence privacy",
                        "text": "When the shading ends while somebody is in the room and it is dark (see below), the blind stays at the shading position and `push` carries the text `privacy`. It ends when the shading starts again, everybody has left (`t_away_min`) or the presence timeout `t_release_min` has passed.",
                    },
                    {
                        "title": "Close and slats",
                        "text": "A rising edge at `close` (e.g. arriving in the dark, yes to the evening question) drives the blind down with the slats closed (`pos` 0, `tilt` 0). It is not a manual position and it is ignored while nobody is home and during the manual privacy hold. During the wind guard or the door it is remembered and runs afterwards. It is held until everybody has left, a manual move, `auto` or the next switch point.\n\nA tilted blind (down after the shading) only closes the slats (no travel), the same does a rising edge at `slats`; this is held until `auto`, the next shading or everybody has left (then back to tilted).",
                    },
                    {
                        "title": "Manual privacy hold",
                        "text": "A rising edge at `privacy` (e.g. the down switch tapped 4 times) drives all blinds down with the slats closed and holds them there (`privacy_hand`). Only `auto` (a rising edge; also 'shade now') ends it, not the shading switch points, nobody home, the presence timeout or a manual move (a manual move changes the position, the automation stays out of it). `close` is ignored meanwhile (a profile hold `hold_closed` does not do this: there `close` wins, see Profile hold). The edge is ignored while nobody is home.\n\nWhen the shading would start during the hold, the blinds do not move: `ask_auto` in `status` is true for one evaluation and `push` carries the text `ask_auto` (wire it to an [[ASK]] block, yes to `auto`).",
                    },
                ],
            },
            {
                "title": "Wind guard",
                "text": "Gusts of at least `wind_max_present` (default 55 km/h, while somebody is in the room: presence held for `t_wind_presence_min`) or `wind_max_absent` (default 40) drive the blinds up and `push` carries the text `wind`. With `t_wind_on_min` (default 0 = at once, 0-60 min) the gusts must stay at or above the limit that long first; the timer starts at the first gust at or above the limit and restarts when they drop below it. With `wind_present_by` = `home` (default `room`) the higher limit applies while somebody is home (`home` >= 1 or not wired, not away for `t_away_min`) instead of while somebody is in the room. The wind guard ends when the gusts have stayed below the limit - 10 for `t_wind_min` (default 20 min). Afterwards privacy, close and the night hold come back. `t_wind_on_min` fits a gust value that is a maximum over an interval (forecast, weather station gust); with an instantaneous wind speed the gusts never stay above the limit and the guard never fires. Gust and limits are in km/h: limits below 20 look like m/s (multiply by 3.6) and are noted in the log. The hard limit `wind_hard_max` (default 0 = off) always wins: above it the blind drives up even during a manual position, without the on-delay; after the gusts stayed below the limit - 10 for `t_wind_min` it returns to the manual position if that is still running. Set it above the two wind limits.",
                "sub": [
                    {
                        "title": "No wind data",
                        "text": "If `gust` is wired but invalid, or `wind_ok` is 0, for `t_wind_fail_min` (default 30; 0 = off), the blinds go up like in a wind guard (text `wind_fail`). It ends `t_wind_min` after valid data.",
                    },
                    {
                        "title": "Manual position",
                        "text": "A manual position is NOT protected from wind: it ranks above the wind guard, so the wind guard does not drive that blind up while it lasts. `wind` in `status` stays true, `push` carries the text `wind_hand` and the wind guard applies at once when the manual position ends. Only the hard limit `wind_hard_max` (default 0 = off) overrides it. After `hand_wind_max_h` (default 4 h, 0 = no limit) of wind the manual position ends and the wind guard drives the blind up.",
                    },
                    {
                        "title": "Wind during the privacy hold",
                        "text": "During the manual privacy hold (and during a profile hold `hold_closed`) the blinds do not go up at once. Twitches warn the room: one twitch is 0.05 s slats up, 0.2 s stop, 0.3 s down, so the slats end closed. They leave the block as `move_<name>` (1 = up, -1 = down, 0 = stop, invalid otherwise), to a Number output with cover = move. The wind guard ending before the delay cancels everything: nothing moves. After the wind guard the hold resumes (down, closed). With `privacy_wind_delay_min` = 10:\n\n- at the start of the wind guard: 1 twitch\n- 5 minutes before the blinds go up: 2 twitches\n- 1 minute before: 3 twitches\n- after the delay: up\n\nGusts of `privacy_wind_now` or more (0 = wind limit + 20) send one twitch and then go up at once.",
                    },
                ],
            },
            {
                "title": "Frost, rain and icing",
                "text": "Three more protections rank with the wind guard (layer 2, see Layers). All are off or neutral until you set them, so a block without them behaves exactly as before.",
                "sub": [
                    {
                        "title": "Frost (t_frost, pos_frost)",
                        "text": "With `t_frost` set (empty = off) and the outdoor temperature `t_out` in `env` below it, the blind never goes lower than `pos_frost` (default 100 = it stays up): a shading position is raised, privacy and close too. Frost ends when `t_out` is `t_frost` + 2 degrees or more; an invalid `t_out` keeps the state; without `t_out` in `env` there is no frost. Frost wins over a manual position below `pos_frost`: it ends and the blind is raised (like the central frost protection with `central_protect_hand`); a manual position at or above `pos_frost` stays. `frost` in `status` is true and the reason is `frost`.",
                    },
                    {
                        "title": "Icing (ice_hold, t_ice_min)",
                        "text": "With `ice_hold` on, no automatic move (sun, shading, schedule) happens while it is frosty and rain or wet was seen within `t_ice_min` (default 120 min): `pos` and `tilt` are invalid (the COVER block writes nothing). Wind guard, rain retraction, door and the frost position still drive, because with frost the blind is kept at `pos_frost` or higher and is not frozen to the sill. Rain is `rain` in `env`, wet is the optional `wet` (e.g. a humidity flag). When the icing risk is over the blind drives to its target. `ice` in `status` is true and the reason is `ice`.",
                    },
                    {
                        "title": "Rain (rain_retract, pos_rain, t_rain_min)",
                        "text": "With `rain_retract` on (for awnings) the blind drives to `pos_rain` (default 100 = retracted) while `rain` in `env` is true and stays there `t_rain_min` (default 10 min) after the last rain; a manual position stays. Without `rain_retract` rain is ignored. `rain` in `status` is true and the reason is `rain`.",
                    },
                    {
                        "title": "Position in wind (wind_pos)",
                        "text": "The wind guard drives to `wind_pos` (default 100 = fully up). A lower value lets a venetian blind or an awning stay partly out. With wind and rain together the higher position wins; a door always means fully up.",
                    },
                ],
            },
            {
                "title": "Simple mode and window types",
                "text": "**Simple mode**: the preset `simple` of the settings block ([[CFG]], kind blind) sets `hand_day_end`: a manual position lasts until the end of the day (it survives switch points and presence timeouts) and leaving the home zone does not end it (`hand_end_on_leave` off). The properties of the settings block then show only four settings (`facade_az`, `t_max_min`, `pos_shade`, `hand_day_end`) until Advanced is switched on.\n\n**Window types**: the presets `south_window`, `roof_window` (sloped glass: `tilt_deg`, earlier and lower thresholds, no slat tracking), `patio_door` (partly down so that it stays passable, a longer door time) and `awning` (no slats, retracts in wind and rain) set the values that fit; every value you set wins over the preset. A preset is one choice: take the slat type (`two_way_80`, `one_way_80`) and the window type by setting single values. An awning is driven like a blind: 0 = extended (shading), 100 = retracted; invert the position in the COVER block if the awning counts the other way round.",
            },
            {
                "title": "Night hold and darkness",
                "text": "Night is the sun below `elev_night` (default 0). When at night a manual position, close or privacy ends (release, `auto`, the next switch point, the room empty for `t_release_min`), the blind is not driven up: it stays where it is (night hold; target and command invalid) until `auto` by day, the next switch point by day or everybody has left, also the next morning and across shading. A manual position made at night counts as night when it is released by day. Down moves (privacy, close, shading) still run; wind guard and door drive it up and then back to where it was.\n\nDarkness is detected by the block: the sun below `elev_dark` (default -3 degrees) for `t_dark_min` (default 5 min). The key `dark` of `env` wins over the detection (the number or true/false; invalid = unknown). `dark` in `status` is true unless it is known to be light. Presence privacy needs it dark or unknown; with dark = 0 (e.g. light outside) no privacy hold starts when the shading ends.",
            },
            {
                "title": "Shade now",
                "text": "A rising edge at `now` ends a manual position, close and the manual privacy hold and drives the blinds to the shading values. The latch 'shade now' (`now` in `status`) is set by a rising edge at `now` and stays on until an end condition is present. The input is edge-triggered: a `now` that stays true does not keep the latch alive, so the latch ends with the shading as usual and only a new rising edge sets it again. Wire a button or pulse, not a permanent state. While the latch is on, these settings are overridden for all blinds (they sit above the profile in the layers):",
                "table": {
                    "head": ["Setting", "Value", "Effect"],
                    "rows": [
                        ["sun_min", "0", "no radiation needed"],
                        ["t_max_min", "-50", "no forecast temperature needed"],
                        ["t_room_min", "-50", "no room temperature needed"],
                        ["t_on_min", "0", "shades at once"],
                        ["sunlit_min", "0", "no glass condition"],
                        ["sun_light_min", "0", "no light shading"],
                        ["t_tilt_min", "20", "slats move at most every 20 min"],
                    ],
                },
                "sub": [
                    {
                        "title": "End of the latch",
                        "text": "The shading is held: a weak sun or cold does not end it; only `elev_min` and the sun leaving the facade do. The latch ends with the end of the shading, nobody home (`anyone` false), night (`day` false), a manual move or a rising edge at `auto`; the end wins over a set `now` in the same evaluation (a `now` that stays true sets the latch again at the next one, so wire a pulse or a button).",
                    },
                ],
            },
            {
                "title": "Profiles",
                "text": "`profiles` is a JSON list of up to 8 named sets of overrides of the blind settings, e.g. away or cinema. Index 0 = the base settings, 1..n = list order. Unknown keys and values outside their limits are errors of the plan check.",
                "table": {
                    "head": ["Field", "Meaning"],
                    "rows": [
                        [
                            "name",
                            "Name, 1 to 30 characters, unique; shown in `profile_name` and in front of `why`",
                        ],
                        [
                            "max_h",
                            "Hours until a manual profile falls back, 0 to 720 (0 = unlimited)",
                        ],
                        ["set", "Overrides: any key of kind blind, checked against its limits"],
                    ],
                },
                "sub": [
                    {
                        "title": "Choice of the profile",
                        "text": "The active profile is the manual one (`profile_set` >= 0; a change of the value starts it) or else the automatic choice (`profile`; invalid or unknown index = 0). `profile_set` = 0 is a manual choice of the base settings that overrides the automatic choice. A change of the active profile takes effect at once: the switch points skip their delay and the targets are sent again.\n\nThe manual profile ends with a rising edge at `auto` or `profile_off` (e.g. TV off) or after `max_h` hours. Then `profile_end` pulses (and `profile_end` in `status` is true for one evaluation), so the plan can reset the selector wired to `profile_set`. A negative or unwired `profile_set` means none. `status` also has `profile` (active index), `profile_name` and `profile_manual`; `why` is prefixed with the profile name.",
                    },
                    {
                        "title": "Profile hold",
                        "text": "The setting `hold_closed` (with `hold_pos` and `hold_tilt`) holds the blinds down with closed slats whatever the sun, day or night (cinema; `cinema` in `status`). `profile_off` ends only this hold; the shading, the manual privacy hold and close stay. A rising edge at `close` wins over the profile hold: the blind drives down with the slats closed (`pos` 0, `tilt` 0), so that the privacy or night close is never blocked by a profile; the hold applies again when close ends. (During the manual privacy hold `close` is ignored.)",
                    },
                ],
            },
            {
                "title": "Layers",
                "text": "What a blind does follows these layers; the top one wins:\n\n1. manual position (hand, at the blind or in Home Assistant); NOT protected from wind (see wind guard)\n2. protection: wind guard, rain, frost (door: up as before)\n3. manual privacy hold, `close` and the evening privacy\n4. profile hold `hold_closed`\n5. tilted (the automatic leftover of the shading: down, slats `tilt_after`; resumes when the profile hold ends)\n6. automatic shading\n7. night, privacy by presence and the default (up)",
                "sub": [
                    {
                        "title": "Modes do not reset each other",
                        "text": "The end of a layer only removes that layer: when the profile hold ends (`profile_off`, `max_h`, `profile_set` cleared), the shading latch, the shading state and the manual privacy hold stay and the next layer applies at once (shading position, not up). The shading logic (latch, `t_on_min` / `t_off_min`, switch points) keeps running behind every hold.",
                    },
                    {
                        "title": "Back to automatic",
                        "text": "A rising edge at `auto` ends the manual position, the manual privacy hold, the manual profile and close at once and drives to the automatic target, but does not reset a running shading or the 'shade now' latch: if the sun conditions hold, the blinds shade at once.",
                    },
                ],
            },
            {
                "title": "Status, push and reasons",
                "text": "`status` is a bundle ([[UNPACK]] it): the commands and states per blind and of the group. Use `lang` (en or de) for the language of the push and reason texts, `title` for the title of the push messages (empty = Blinds / Jalousien) and `texts` (JSON) to replace single texts: keys `privacy`, `wind`, `wind_fail`, `wind_hand`, `ask_auto`, `title` and `why_<reason>` (see the table), with the placeholders `{gust}`, `{limit}`, `{min}`, `{tilt}`, `{elev}`, `{elev_min}`, `{az}`, `{az_from}`, `{az_to}`, `{sun}`, `{sun_min}`, `{t_max}`, `{t_max_min}`, `{t_room}`, `{t_room_min}`, `{lit}`, `{sunlit_min}`, `{profile}` and `{why}`. `push` is {title, message} (a message for privacy, wind and ask_auto) and {} between messages. The group `why` is the reason of the blinds if they agree, else `name: reason` separated by `|`.",
                "sub": [
                    {
                        "title": "Keys per blind",
                        "text": "Each key exists once per blind with _<name> appended, e.g. pos_<name>, privacy_hand_<name> and ask_auto_<name>.",
                        "table": {
                            "head": ["Key", "Meaning"],
                            "rows": [
                                [
                                    "pos",
                                    "Position to drive to in % (0 = closed, 100 = open); invalid while the automation does not drive the blind",
                                ],
                                [
                                    "tilt",
                                    "Slat angle to set in %; invalid while no slat command applies",
                                ],
                                [
                                    "shade",
                                    "The blind is shading (false during a privacy hold or profile hold)",
                                ],
                                [
                                    "privacy",
                                    "Stays down for privacy (presence privacy, close, night hold, manual privacy hold)",
                                ],
                                ["privacy_hand", "Manual privacy hold active"],
                                ["cinema", "Profile hold `hold_closed` active"],
                                ["wind", "Wind guard active"],
                                ["hand", "Moved by hand, the automation waits"],
                                ["tilted", "Down after the shading with the slats at `tilt_after`"],
                                ["lit", "Share of the glass in direct sun (0 to 1)"],
                                ["why", "Reason for what the blind does"],
                                [
                                    "move",
                                    "Twitch command: 1 up, -1 down, 0 stop, invalid otherwise",
                                ],
                                [
                                    "ask_auto",
                                    "One evaluation true when the shading would start during the privacy hold",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Keys of the group",
                        "table": {
                            "head": ["Key", "Meaning"],
                            "rows": [
                                ["shade", "Some blind is shading"],
                                ["privacy", "Some blind stays down for privacy"],
                                ["privacy_hand", "A manual privacy hold is active"],
                                ["wind", "Wind guard active for some blind"],
                                ["frost", "Frost protection active for some blind"],
                                ["rain", "Rain retraction active for some blind"],
                                ["ice", "Icing hold active for some blind (only protection moves)"],
                                ["hand", "Some blind is moved by hand"],
                                ["tilted", "Some blind is tilted"],
                                ["cinema", "Some blind is in a profile hold"],
                                [
                                    "ask_auto",
                                    "Shading would start during the privacy hold (one evaluation)",
                                ],
                                ["down", "Privacy, tilted, manual privacy hold or profile hold"],
                                ["open", "A position above 5 % (reported)"],
                                ["dark", "It is dark (or unknown)"],
                                ["now", "The 'shade now' latch is on"],
                                ["profile", "Index of the active profile"],
                                [
                                    "profile_name",
                                    "Name of the active profile (empty = base settings)",
                                ],
                                ["profile_manual", "The profile was set manually"],
                                [
                                    "profile_end",
                                    "The manual profile has just ended (one evaluation)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Reasons (why)",
                        "text": "The first match of this list is shown (text key `why_<reason>`):",
                        "table": {
                            "head": ["Reason", "When"],
                            "rows": [
                                ["wind_hand", "Wind guard, but a manual position is kept"],
                                [
                                    "ice",
                                    "Icing hold: only protection moves (wind, rain, door, frost)",
                                ],
                                ["nodata", "Wind guard because of missing wind data"],
                                [
                                    "windy_hold",
                                    "Wind guard during the privacy hold: warning twitches, up after the delay",
                                ],
                                ["windy", "Wind guard: up"],
                                ["rain", "Rain: retracted"],
                                ["door", "Door: up"],
                                ["hand", "Moved by hand, the automation waits"],
                                ["frost", "Frost protection: not lower than `pos_frost`"],
                                ["privacy_hand", "Manual privacy hold"],
                                ["closed", "Closed with `close`"],
                                ["privacy_eve", "Slats closed while tilted"],
                                ["hold_closed", "Profile hold"],
                                ["privacy", "Presence privacy"],
                                ["tilted", "Shading over, stays down with tilted slats"],
                                ["night", "Released at night: stays where it is"],
                                ["wait_off", "Shading, ends in N min"],
                                ["shade", "Shading with slats N %"],
                                ["heat", "Heat mode with slats N %"],
                                ["wait_on", "Shading starts in N min"],
                                ["low", "Sun too low"],
                                ["away", "Sun not on the facade"],
                                ["dull", "Too little sun"],
                                ["cool", "Not warm enough"],
                                ["glass", "Glass hardly in the sun"],
                            ],
                        },
                    },
                ],
            },
            {
                "title": "Central control",
                "text": "A central block ([[CENTRAL_SHADE]]) can address this block: you pick it in the selection dialog of the central block, this plan is not changed and shows a central symbol on the block. The central block sends **states** (lock, wind, frost and rain protection, sun protection off), which also reach the block again whenever its plan starts, and **commands** (all up, all down, a position, back to automatic, shade now), which every running target runs once and which are never replayed after a restart.\n\nPriority, highest first: central lock, protection (wind, frost, rain), central command, manual position, central state (sun protection off), automation.\n\n- **Lock**: the blind does not move at all, also not for protection; when it ends the blind drives to its target again.\n- **Wind protection**: like the wind guard, the blind drives up. Per blind, `central_protect_hand` (default true) decides whether it ends a manual position or the manual position stays (like the local wind guard).\n- **Frost and rain protection**: the same way. Central frost holds the blind at `pos_frost` or higher (default fully up), central rain drives blinds with `rain_retract` to `pos_rain`; other blinds ignore central rain. `central_protect_hand` applies to both.\n- **Command**: all up / all down / position keep the position like a manual position: it ends by the rules of a manual position (release time, nobody home, switch point, `auto`) or at the end of the day when the central block has `central_hand_until` = `day_end`. A command during a lock or (with `central_protect_hand`) during protection is ignored. Back to automatic ends manual and central positions; shade now works like the input `now`.\n- **Sun protection off**: no shading while it is on, an ongoing shading ends at once.\n\nThe status bundle gets the key `central` while a central block addresses the block. The parameter `room` is the room name in the selection dialog (empty = the title, else the title of the area the block sits in, else the plan name). Without a central block nothing changes.",
            },
        ],
        "timing": [
            {
                "title": "Switch points with t_on_min = 10 and t_off_min = 30 (1 step = 5 min): a 5 min sun is ignored, shading starts 10 min after the conditions came, ends 30 min after they left",
                "unit": "5 min",
                "signals": [
                    {"name": "cond", "wave": _COND_WAVE},
                    {"name": "shade", "wave": _SHADE_WAVE},
                ],
                "marks": [{"t": 5, "text": "t_on_min"}, {"t": 16, "text": "t_off_min"}],
            },
            {
                "title": "One twitch of move (1 step = 0.05 s): 0.05 s up, 0.2 s stop, 0.3 s down, rest of the second stop",
                "unit": "50 ms",
                "signals": [
                    {"name": "up", "wave": _UP},
                    {"name": "down", "wave": _DOWN},
                ],
            },
        ],
        "example": [
            {
                "title": "Sun protection with the default settings",
                "text": "Facade towards south (az 180), sun at elevation 40 with 600 W/m², forecast maximum 28 °C, one blind named blind without facade geometry. The sun is gone from minute 14 (0 W/m², 20 °C). The slat angle is rounded here (the output may carry the 0.4 mark); the texts in `why` are those of `lang` = en:",
                "table": {
                    "head": ["t [min]", "State", "pos_blind", "tilt_blind", "why"],
                    "rows": [
                        ["0", "conditions met", "invalid", "invalid", "Shading starts in 10 min"],
                        ["10", "t_on_min elapsed", "0", "invalid", "Shading, slats - %"],
                        ["12", "position 0 reported back", "0", "45", "Shading, slats 45 %"],
                        ["14", "sun gone", "0", "45", "Shading, ends in 30 min"],
                        [
                            "44",
                            "t_off_min elapsed",
                            "0",
                            "50",
                            "Shading over: stays down, slats 50 % (until the morning question, auto or a manual move)",
                        ],
                    ],
                },
            },
            {
                "title": "Wind during the manual privacy hold",
                "text": "`privacy_wind_delay_min` = 10, `wind_max_present` 55 km/h, gusts of 60 km/h with somebody in the room (below `privacy_wind_now` = wind limit + 20 = 75):",
                "table": {
                    "head": ["t [min]", "Event", "move_<name>", "Blinds"],
                    "rows": [
                        [
                            "0",
                            "Gusts above the limit: wind guard on",
                            "1 twitch",
                            "stay down, closed",
                        ],
                        [
                            "5",
                            "5 min before the end of the delay",
                            "2 twitches",
                            "stay down, closed",
                        ],
                        ["9", "1 min before", "3 twitches", "stay down, closed"],
                        ["10", "delay over", "invalid", "up"],
                        [
                            "later",
                            "gusts stay below the limit - 10 for `t_wind_min`",
                            "invalid",
                            "down again, closed (hold resumes)",
                        ],
                    ],
                },
            },
        ],
        "port_notes": {
            "auto": "A rising edge ends the manual position, the manual privacy hold and the manual profile at once and drives to the automatic target; a running shading (and the 'shade now' latch) stays.",
            "now": "A rising edge (edge-triggered; a button or pulse, a permanently true input sets the latch only once): shade now. The shading stays while somebody is home, also when the sun gets weak or cold; it ends only with `elev_min` / night, nobody home, a manual move, a rising edge at `auto` or the sun leaving the facade; it also ends a manual position, `close` and the manual privacy hold and drives the blinds to the shading values.",
            "privacy": "Input: a rising edge starts the manual privacy hold (down, slats closed, only `auto` ends it). Output: some blind stays down for privacy (presence privacy, manual privacy hold, close, night hold); `privacy_hand` in `status` tells the manual hold apart.",
            "tilt_ofs": "Shading correction of the slats in percent points (+ = more shading = slats more closed, - = more open); applies while the automation shades, a change is sent at once; unwired = 0.",
            "profiles": "Shading profiles (JSON list, up to 8): {name, max_h, set}; `set` = overrides of blind settings, `max_h` = hours until a manual profile falls back (0 = unlimited); index 1..n = list order, 0 = the base settings.",
            "profile_set": "Manual profile (e.g. cinema): a changed value >= 0 starts it and it holds until a rising edge at `auto` or `profile_off`, or `max_h`; a negative or unwired value = none. Reset this selector when `profile_end` pulses.",
        },
        "invalid": "Without a valid `elev` and `az` in `env` nothing runs and the outputs keep their last values. A missing key in `env` takes its default (see the table), a key that is present but invalid counts as an invalid sensor (for `gust`: no wind data). Invalid `blinds` or `profiles` lists are replaced by the default blind and no profile; plans with such lists are reported by the plan check.",
        "start": "The state of every blind (shading, manual position, holds, timers), the 'shade now' latch, the dark timer and the profile state are retained and restored after a restart, so a restart continues with the state it had. Without a stored command, the position seen at the first run counts as the last command for the manual drive detection.",
        "see": ["FACADE", "CFG", "COVER", "SHADE_LEARN", "CONFIRM_JOG", "ASK", "UNPACK"],
    },
    "SHADE_LEARN": {
        "description": "SHADE_LEARN learns a shading correction (slat angle) per sun position from the manual corrections of the residents, not per day. Its output OFS is added to today's correction and wired to `tilt_ofs` of [[BLINDS]], so the blinds shade the way the residents corrected them before at that position of the sun.",
        "function": [
            {
                "title": "The field grid",
                "text": "The sun position (ELEV, AZ) maps to a field: elevation rows of `elev_step` (default 10 degrees) from 0 degrees, the last row starts at `elev_max` (70 degrees) and is open-ended, times azimuth sectors of `az_step` (20 degrees) around the full circle. The azimuth is absolute (0 = north, clockwise); `az_offset` shifts the first sector edge, e.g. to the edge of a facade. With the defaults that are 8 rows x 18 sectors = 144 fields (at most 800). Changing the grid parameters moves the learned offsets to the new fields and starts the counters again.",
            },
            {
                "title": "Corrections and counter",
                "text": "A correction is a change of ACT (today's correction, e.g. the +/- helper in %, without the learned offset) by at least `min_dev` (default 5 %) that stays for `hold_s` (600 s); clicks in a row count as one change. It counts in the field of the sun when it was made: a correction towards more shading (+) adds 1 to the counter of that field, one towards more open (-) subtracts 1, so an opposite correction cancels one.\n\n- A change that returns to the value before the previous change within `undo_s` (3600 s; 0 = off) is a trial taken back: it reverts that counter change instead of adding an opposite one.\n- Corrections count only with EN on, ELEV and AZ valid and ELEV >= 0 (a night reset of the helper is no correction).\n- The counter is limited to +-`n_corr`.",
            },
            {
                "title": "Decision",
                "text": "As soon as the counter of a field reaches +`n_corr` or -`n_corr` (default 5, 1..20), the offset of the field moves one `step` (5 %) that way, limited to +-`max_ofs` (40 %), and the counter of the field starts again at 0. On a cloudy day nobody corrects, so the counter simply stays where it is. At the limit no more questions are asked.\n\nWith `confirm` (default on) the step is asked first: ASK_UP / ASK_DOWN turn on and QUESTION holds the text (e.g. 'Living room: shading at sun elevation 30-40 degrees, azimuth 160-180 degrees permanently +5 %?') until YES or NO arrives (rising edges, e.g. from an [[ASK]] block). One question is open at a time; both outputs go low for one execution after an answer, so the next ready field gets its own rising edge. Without `confirm` the step applies at once.",
                "sub": [
                    {
                        "title": "Answers",
                        "text": "- YES applies the step.\n- NO and SNZ1 / SNZ2 / SNZ3 apply nothing, reset the counter of the field to 0 and ask no more for that field and direction for `snooze_d` (14) / `snooze1_d` (7) / `snooze2_d` (14) / `snooze3_d` (28) days.",
                    },
                    {
                        "title": "Text of the question",
                        "text": "`question` is the text of QUESTION; empty = the default of `lang` (en or de). Placeholders: `{room}`, `{step}` (signed), `{unit}`, `{dir}` (raise / lower), `{elev}`, `{az}` and `{range}` (both). `decimal` sets the decimal sign of the step, `unit` its unit.",
                    },
                ],
            },
            {
                "title": "Output OFS",
                "text": "OFS is the learned offset at the current sun position, bilinearly interpolated between the four neighbouring field centres (the azimuth wraps around, the elevation is held above the last and below the first centre). A field without data counts as 0 and stays in the weights: OFS falls off towards 0 next to unlearned fields, a learned value never spreads to sun positions nobody corrected. While the sun is invalid OFS holds.\n\nAdd OFS to today's correction and wire the sum to `tilt_ofs` of [[BLINDS]] (a wire back into a loop needs `delay`). TABLE (DATA) lists every field with data (offset and counter) for debugging and a later editor.",
                "table": {
                    "head": ["STATUS", "Meaning"],
                    "rows": [
                        ["off", "EN is false"],
                        ["no_sun", "ELEV or AZ invalid"],
                        ["night", "The sun is below the horizon"],
                        ["ask", "A question is open"],
                        ["wait", "A correction waits for its hold time"],
                        ["ok", "Learning"],
                    ],
                },
            },
            {
                "title": "Corrections still needed",
                "text": "REMAIN and INFO report the field of the current sun position: REMAIN is the number of corrections still needed in the direction its counter points to (`n_corr` - |counter|; `n_corr` when the counter is 0, 0 when the step is due), COUNT is the counter itself. INFO is a text in the language `lang`, e.g. 'More open: 3 more corrections needed (sun 10-20 degrees, 200-220 degrees)' or, with counter 0, 'No corrections in this field yet (...)'. Without a valid sun INFO is empty.\n\nTo see them in Home Assistant, switch on the exposure of the output REMAIN in the block's properties: the sensor shows REMAIN and carries the attributes `info`, `field`, `counter` and `n_corr`. The parameters `n_obs` and `n_same` of the former 3-of-5 rule are still accepted in old plans and ignored.",
            },
            {
                "title": "Start curve",
                "text": "A retained state of [[SETPOINT_LEARN]] (a curve over the elevation) is taken over as the start offsets of all azimuths of a row. The parameter `start_curve` (the old CURVE_HEAT text, x = elevation as x:y; ...) does the same by hand and fills only fields without data; it is taken over when it changes.",
            },
        ],
        "example": [
            {
                "title": "Five corrections in one field",
                "text": "Default settings, `confirm` on. The sun stands in the field elevation 30-40 degrees, azimuth 160-180 degrees. The resident closes the slats a bit on five days (ACT changes by +5 % and stays more than 10 min):",
                "table": {
                    "head": ["Event", "Counter of the field (REMAIN)", "STATUS / QUESTION", "OFS"],
                    "rows": [
                        ["1st correction +5 %", "1 (4)", "ok", "0"],
                        ["2nd correction -5 % (2 h later)", "0 (5)", "ok", "0"],
                        ["3rd to 6th correction +5 %", "4 (1)", "ok", "0"],
                        [
                            "7th correction +5 %",
                            "5 = n_corr (0)",
                            "ask, ASK_UP true, QUESTION asks for +5 %",
                            "0",
                        ],
                        ["YES", "0 (5)", "ok", "5 in the middle of the field"],
                    ],
                },
            }
        ],
        "invalid": "ELEV or AZ unwired or invalid: no learning and OFS holds its last value (STATUS no_sun). An invalid EN switches learning off (STATUS off). ACT invalid: no change is recognised, a correction that is still waiting for its hold time is dropped. Invalid YES, NO and SNZ inputs count as false.",
        "start": "Fields, counters, the open question and the snoozes are retained and survive a restart.",
        "see": ["BLINDS", "SETPOINT_LEARN", "ASK"],
    },
    "FACADE": {
        "description": "The geometry of a facade (inclination of the glass `tilt_deg` for roof windows, default a vertical wall) and its balcony as DATA for the blind automation. FACADE carries the facade only (`facade_az` if set and the windows): wire it to the `facade` input of [[BLINDS]] without a balcony in front. BALCONY (port id OUT, as in the first version) adds the balcony's ceiling and side walls: wire it to the blinds behind the balcony. A facade without a balcony leaves the balcony section at 0.",
        "function": [
            {
                "title": "Measures",
                "text": "All lengths are in metres. Reference point: the inner face of the LEFT balcony wall (seen from inside looking out) at the glass plane, on the floor; x runs to the right along the facade.\n\nThe properties draw the facade (top view, view from inside or side cut) and preview the sun on the glass for a date and time: the lit part of each window and its share, computed like the output `lit` of BLINDS.",
            },
            {
                "title": "Windows",
                "text": "The windows are numbered in the order of the list (1 = first, shown in the table and the drawings): set `window` of a blind in [[BLINDS]] to that number and it takes its glass from here. Removing or reordering windows renumbers the ones after it. Each window has a name and the four measures `win_x` (left glass edge), `win_w` (glass width), `win_bottom` and `win_top` (up to 20 windows; `win_top` must be above `win_bottom`).",
            },
        ],
        "port_notes": {
            "OUT": "BALCONY: the facade with the balcony geometry: ovh_depth, ovh_height, wall_l_depth, wall_l_height, wall_r_x, wall_r_depth, wall_r_height, facade_az (if set) and windows.",
        },
        "start": "The block is pure: no state, the values follow the properties.",
        "see": ["BLINDS", "CFG"],
    },
    "COVER": {
        "description": "One block for a cover (blind, shutter, venetian blind) instead of several input and output blocks: it reads the state, the position and the slat tilt and writes position and tilt. It is the usual end of the [[BLINDS]] block: unpack the `status` of BLINDS ([[UNPACK]]) and wire `pos_<name>` to POS and `tilt_<name>` to TILT; wire the reported POS back to `pos_<name>` in the `env` bundle of BLINDS.",
        "function": [
            {
                "title": "Reading",
                "text": "The outputs follow the cover entity: STATE is the state text (open, closed, opening or closing; invalid while unavailable), AVAILABLE is false while the cover is unavailable or unknown, POS is the reported position (`current_position`) and TILT the reported slat tilt (`current_tilt_position`). Before the plan runs, the block is expanded into an input block for the state, one each for position and tilt, and one output block for every wired input.",
            },
            {
                "title": "Writing",
                "text": "POS and TILT are written like a number output ([[OUT_REAL]] with cover position or tilt):\n\n- only on change, with `deadband` (changes smaller than this are not written) and `min_interval_s` (minimum time between two writes of position or tilt in seconds)\n- only after the value has been valid once\n- never on a plan start: also at a save or a sheet switched on, the value computed at the start counts as written, except with **SAFE** true\n- a cover that is still moving is not sent the value again\n- an unwired input writes nothing\n\n**SAFE** (BOOL, optional) marks POS and TILT as safety values, for example the `wind` output of [[BLINDS]] (the wind guard wants the blind up): while it is true both are written at once, ignoring `deadband` and `min_interval_s`, **also at the plan start** (a restart or save during a storm moves the blind up), and again on every rising edge of SAFE even when unchanged. With `repeat_s` (at least 10 s, 0 = off) they are sent again every that many seconds while SAFE stays true, unless the cover already shows the value (a blind moved down by hand in a storm goes up again). Details at [[OUT_REAL]].\n\nIn dev mode only `cover.yaac_test_*` is written. Simulation and backtest read the history of the cover and move it with the writes.",
            },
        ],
        "example": [
            {
                "title": "Wiring with BLINDS",
                "text": "One blind named blind (UNPACK with the keys pos_blind and tilt_blind):",
                "table": {
                    "head": ["From", "To", "Meaning"],
                    "rows": [
                        ["UNPACK `pos_blind`", "COVER POS", "position to drive to"],
                        ["UNPACK `tilt_blind`", "COVER TILT", "slat tilt to set"],
                        [
                            "COVER POS",
                            "env `pos_blind`",
                            "reported position: the block recognises a manual drive",
                        ],
                    ],
                },
            }
        ],
        "invalid": "An invalid value at POS or TILT writes nothing (the BLINDS block uses this while the automation does not drive the blind).",
        "see": ["BLINDS", "UNPACK", "OUT_REAL", "CONFIRM_JOG"],
    },
    "CFG": {
        "description": "A Settings block holds the settings of one kind as one DATA value. `kind` selects the schema (blind, power_balance, load, price_window, building, heat_pump, ev_charger, battery, sg_ready, stages, thermal_plan, grid), every setting has its default and a documented range, and the properties show the settings in groups, mark what deviates and store only that. One Settings block can feed many blocks (a facade, all loads).",
        "function": [
            {
                "title": "Presets and effective values",
                "text": "A preset (where the kind has some, e.g. the blind type) sets a group of values at once; every value set here wins over it, and the defaults fill what is missing: default < preset < value set on the block. OUT is flat and holds the effective value of every setting of the kind, {key: value}. Values outside their range are left out of OUT (the plan check reports them).\n\nSettings of a retired key that is still stored in an old plan stay valid.",
            },
            {
                "title": "Use",
                "text": "Wire OUT to the `cfg` input of [[BLINDS]] (kind blind) or to the `CFG` input of energy blocks. There a value set on the consuming block itself wins over the Settings block, and the defaults fill what is missing: own value > Settings block > default. For the blind the order is: default < `cfg` < own settings of a blind (`override`) < profile < shade now.",
            },
            {
                "title": "Kind blind",
                "text": "The settings of the blind are in the groups sun (when to shade), slats (how to shade), heat and winter, wind, frost and rain, and presence, door and manual. The dialog shows the essential settings; the others (marked advanced) appear with the switch Advanced, and a setting that has a value always shows. The presets `two_way_80` and `one_way_80` set the slat geometry (the other presets are the simple mode and the window types, see BLINDS):",
                "table": {
                    "head": ["Setting", "Default", "two_way_80", "one_way_80"],
                    "rows": [
                        ["slat_ratio", "0.9", "0.9", "0.9"],
                        ["slat_deg_closed", "80", "80", "80"],
                        ["slat_deg_open", "-80", "-80", "0"],
                        ["tilt_min", "0", "0", "0"],
                        ["tilt_max", "50", "50", "100"],
                        ["tilt_step", "10", "10", "20"],
                        ["tilt_shade", "25", "25", "50"],
                        ["tilt_light", "25", "25", "50"],
                        ["tilt_heat", "30", "30", "60"],
                    ],
                },
            },
        ],
        "invalid": "A value outside its range or of the wrong type is left out of OUT (the default or the preset value stays); the plan check reports it. An unknown `kind` is an error.",
        "see": ["BLINDS", "FACADE"],
    },
    "CONFIRM_JOG": {
        "description": "Confirms a wall-switch gesture with the motor: a rising edge at TRIG (e.g. from [[TAPS]], multi-tap) plays `steps` at MOVE, a short jog that the people in the room feel and see. When the jog is over AUTO is true for one evaluation, which can send the blinds back to automatic ([[BLINDS]] `auto`).",
        "function": [
            {
                "title": "Operation",
                "text": "- `steps` is a list of `value:seconds`, played one after the other at MOVE: -1 = down, 1 = up, 0 = stop. Wire MOVE to a Number output with cover = move ([[OUT_REAL]]).\n- Default: 2 s down, three slat wobbles (up 0.5 s, down 0.2 s, up 0.2 s, down 0.2 s), 2 s up, 0.5 s stop; in all 7.8 s.\n- BUSY is true while the jog plays; `idle` is the value at MOVE outside the jog.\n- When the jog is over, AUTO is true for one evaluation. AUTO also follows the button BTN (back to automatic at once).\n- A trigger while the jog plays is ignored.",
            },
            {
                "title": "Cover that stands down",
                "text": "A cover that stands down (POS below `below` % now or in the last `hold_s` seconds) gets the mirrored jog: first up, then the wobbles with up and down exchanged. The direction is taken at the start of the jog.",
            },
        ],
        "timing": [
            {
                "title": "Default jog of a cover that stands up (POS above `below`): 1 step = 0.1 s",
                "unit": "100 ms",
                "signals": [
                    {"name": "MOVE -1", "wave": _JOG_DOWN},
                    {"name": "MOVE 1", "wave": _JOG_UP},
                    {"name": "BUSY", "wave": _JOG_BUSY},
                    {"name": "AUTO", "wave": _JOG_AUTO},
                ],
            }
        ],
        "example": [
            {
                "title": "Default steps",
                "table": {
                    "head": ["t [s]", "MOVE", "BUSY", "AUTO"],
                    "rows": [
                        ["0", "-1 (down)", "true", "false"],
                        ["2", "1 (up), then three wobbles of 1.1 s", "true", "false"],
                        ["5.3", "1 (up)", "true", "false"],
                        ["7.3", "0 (stop)", "true", "false"],
                        ["7.8", "0 (idle)", "false", "true for one evaluation"],
                    ],
                },
            }
        ],
        "invalid": "An invalid TRIG is no edge, an invalid BTN counts as false, an invalid POS counts as 'not down'. The jog does not become invalid.",
        "start": "A TRIG that is already true at the start is no edge: the jog only starts with a rising edge afterwards. Invalid `steps` text is reported by the plan check (format `value:seconds, ...`).",
        "see": ["SEQ", "TAPS", "BLINDS", "OUT_REAL"],
    },
    "SOLAR_TEMP": {
        "description": "Adds a solar gain to a temperature: OUT = IN + K x RAD, with RAD the global irradiance in W/m² (e.g. from a radiation sensor or a [[FORECAST]] block).",
        "function": [
            {
                "title": "Calculation",
                "text": "- The offset is K x RAD in kelvin; a negative RAD counts as 0. With K = 0.0125 (default), 20 °C at 800 W/m² count as 30 °C.\n- MAX limits the added offset in kelvin (0 or less = no limit).",
            }
        ],
        "example": [
            {
                "text": "IN = 20 °C:",
                "table": {
                    "head": ["RAD [W/m²]", "K", "MAX [K]", "OUT [°C]"],
                    "rows": [
                        ["800", "0.0125", "0", "30"],
                        ["800", "0.0125", "5", "25"],
                        ["400", "0.0125", "0", "25"],
                        ["0", "0.0125", "0", "20"],
                        ["-50", "0.0125", "0", "20"],
                        ["invalid", "0.0125", "0", "20"],
                    ],
                },
            }
        ],
        "invalid": "Invalid IN: OUT is invalid. Invalid RAD: no correction (OUT = IN). Invalid K counts as 0.0125, invalid MAX as no limit.",
        "see": ["FORECAST", "BLINDS"],
    },
}
