# Templates and example plans

Templates in action, the blind template and the importable example plans.

[Back to the README](../README.md)

## Templates in action

The first three screenshots show the editor in edit mode with the input constants. The evening light one was taken in online mode on a real Home Assistant: live values on every output, active BOOL wires in green.

**Window open detection without a contact** – temperature *and* humidity drop below their 15-minute trend (`PT1`), confirmed by both, held by a latch and a 20-minute off delay, then `SEL` switches the setpoint to frost protection.

![Window detection template](template-window-detection.png)

**Manual change → pause automation** – if the thermostat setpoint differs from the automatic one by more than 0.3 K for 15 minutes, the manual value is kept for 4 hours (one `HAND_OVERRIDE` block); a reset input, a changed automatic value or `EN` false end the pause early, `FREEZE` (e.g. window open) keeps a window setback from counting as a manual change.

![Manual override template](template-manual-override.png)

**Sun shading** – measured radiation above 300 W/m² for 10 minutes (hysteresis + `TON`/`TOF` against passing clouds), sun higher than 10° and the azimuth in the facade's range.

![Sun shading template](template-sun-shading.png)

**Evening light, dimmed down slowly** – a weekly program (`SCHEDULE`) sets the brightness in %, `RAMP` passes a rise on at once and lets a fall run at 1 % per 30 s, so at switch-off time the light fades out over 40 minutes. `OUT_REAL` on a `light.*` writes the brightness (0 = off). Screenshot taken during the fade-out.

![Evening light template](template-evening-light.png)

**Evening dimming and morning light (Python)** – one `PY` block plans the ramps: from sunset it dims from the brightness the light has then down to 5 % at 22:00, from sunrise it goes up to 30 % within 15 min in a color picked with `SEL_DATA`. It reads the brightness back (`IN_REAL` on the light), writes only whole-% changes through `OUT_DATA` (`light.turn_on`), wakes itself once a minute and stops when someone changes the brightness by hand. Settings sit in a `CONST_DATA` block. Example: `examples/light_evening_morning.json`.

![Evening dimming and morning light template](template-evening-morning.png)

![Python code of the ramp](template-evening-morning-code.png)

### Characteristic curve

`INTERP` maps its input through up to 20 points `x:y`, e.g. a heating curve from the outdoor temperature to the flow temperature: `-15:62; -10:57; -5:51.5; 0:46; 5:40; 10:34; 15:28.5; 20:24`. In the properties, drag a point (mouse, touch or arrow keys; "Snap" rounds to the grid), double-click the plot or use "+ Point" to add one, or type into the table; rows are sorted by x and invalid rows are marked (Apply stays disabled). The `POINTS` text below follows every change and can be edited directly. Online, the green dot shows the current input and output. `OUTSIDE`: `hold` keeps the first/last value outside the points (default), `extrapolate` continues the first/last segment.

![Curve editor of INTERP](interp-editor.png)

### Value precedence

| Priority | Source | saved |
| --- | --- | --- |
| 1 | Force (online mode) | no |
| 2 | Manual (editor, online popup or HA entity) | yes |
| 3 | Automatic (computed value) | – |

### Blind template: one block per blind, shared inputs

The blind template has one Python block per blind with only a few inputs, so a facade with four or more blinds stays readable. Everything blinds share comes from three shared blocks:

| Input | Source | What it holds |
| --- | --- | --- |
| `env` | **Bundle** block (`PACK`) | The room sensors as one DATA value: `elev`, `az` (sun, required), `t_max`, `sun`, `t_room`, `presence`, `home`, `gust`, `heating`, `wind_ok` (0 = the wind data failed; the template wires the gust forecast's `VALID` to it), optional `t_out` (outdoor temperature, frost protection), `rain` and `wet` (rain / wet outside, awning retraction and icing hold). A missing key counts as not wired: `t_max` 30 = warm, `sun` 1000 = sunny, `home` 1, `wind_ok` 1, the others off. |
| `facade` | **Balcony / facade** block (`FACADE`) | `BALCONY` (the `OUT` port): facade direction, windows and balcony geometry; `FACADE`: direction and windows only (a blind without a balcony in front). Unwired = no geometry. |
| `cfg` | **Settings** block (`CFG`), kind **Blind** | All settings, one value; unwired = the defaults. |

Per blind: `door` (motion or contact: up, no lowering), `pos_now` (current position), `auto` (back to automatic: a rising edge, e.g. an `input_button` on the dashboard, ends the manual position at once and sends the blind to the automation's target; one button can feed all blinds; a wall switch works too: its input state (e.g. the Shelly `binary_sensor.*_input_0`) through a `TAPS` block (3 flips within 3 s) and a `SEQ` jog (`OUT_REAL` `cover` = `move`, mirrored with `INV` at the lower end stop) whose `DONE` feeds `auto`), `close` (a rising edge, e.g. a chain of standard blocks for privacy when someone comes home after dark, drives the blind down with the slats closed (pos 0, tilt 0), not a manual position; it stays closed until everybody has left (then up), a manual move, `auto` or the next shading switch point; ignored during the wind guard, at the door and while nobody is home; reason "Closed (input close)"), `window` (its window number in the facade block, 1 = first; 0 = no glass geometry), `override` (settings of this blind only, same keys as `cfg`, e.g. `{"pos_shade": 20}`), `texts` (push texts and the reason texts). Outputs: `pos`, `tilt`, `push`, `shade`, `privacy`, `wind`, `hand`, `lit` and `why`, a short text telling why the blind does what it does now (e.g. "Shading, slats 30 %", "Shading starts in 7 min", "Sun not on the facade: azimuth 95° outside 126–306°", "Wind guard: gusts 62 km/h (limit 55), up"); `texts` can translate the reasons (`why_<key>`).

A setting's effective value: `override` of the blind > `cfg` > the built-in default. The defaults live in the code (the Settings block of kind Blind and the template use the same values; a test keeps them equal), so a plan stores only what differs.

### Blinds block: all blinds of a room in one block

The block **Blinds** (`BLINDS`, library I/O) is the blind template as one block for every blind of a room or facade (up to 8, `blinds` lists name, window number, door and own settings). It runs the same state machine as the template (sun protection with slats that follow the sun, window geometry, heat and winter mode, manual position, door, privacy, close on demand, wind guard, night hold) and adds what used to be drawn around the template: the darkness detection (sun below `elev_dark` for `t_dark_min`, or the key `dark` of `env`), the "shade now" latch (input `now`; the shading started by hand is held while somebody is home, even when the sun gets weak or cold; it ends only below `elev_min` or at night, with nobody home, when the sun leaves the facade or after a manual move or a rising edge at `auto` (a shading carried by the normal conditions goes on)) and the status of the whole group. Input `tilt_ofs` (percent points, unwired 0) corrects the slat angle while the automation shades: + = more shading (slats more closed), − = more open, clamped to `tilt_min` … `tilt_max`, sent at once; with `SHADE_LEARN` (a correction learned per sun position) it can be learned. A wall-switch gesture can hold the blinds down with the slats closed (input `privacy`): only `auto` ends it, the wind guard still wins after a delay (default 10 min) with warning twitches of the slats, and when the shading would start the block asks (`ask_auto`, push text) instead of moving. The block never writes entities: `status` (a bundle, take it apart with **Unbundle**, `UNPACK`) carries position and slats per blind (wire them to `COVER` blocks) and the states `shade`, `privacy`, `wind`, `hand`, `tilted`, `down`, `open`, `dark`; `push` is the message for the phones. Inputs `env`, `facade`, `cfg` are the same bundles as in the template, `env` also carries `door`, the position of each blind (`pos_<name>`), `anyone` and `day`; a key with `_<name>` at the end (`gust_left`) applies to that blind only, so the wind can differ per facade. The blinds and the own texts are edited in a table in the block dialog (rows add, delete and reorder; names are checked); online the reason of each blind is shown above the block. The template "Blind automation (BLINDS block)" wires the block with `PACK`, `UNPACK` and `CONFIRM_JOG`. Shading profiles (`profiles`: named sets of overrides of the blind settings such as `t_max_min`, `t_on_min`, `tilt_shade`, `pos_shade`) switch the behaviour per situation: input `profile` is the automatic choice (0 = base settings, 1..n = list order, e.g. present/away), input `profile_set` a manual override (e.g. a cinema scene) that ends with a rising edge at `auto` or `profile_off` (e.g. the TV turned off) or after the `max_h` hours of its profile, which pulses output `profile_end` so the plan can reset the selector. The setting `hold_closed` (with `hold_pos`, `hold_tilt`, status `cinema`) keeps the blinds down with closed slats whatever the sun or the time of day. Layers, top wins: manual position (not protected from wind), wind guard (delay and warning twitches), manual privacy hold / close, profile hold, shading, night. Modes do not reset each other: ending the cinema profile or pressing `auto` keeps a running shading (and the shade-now latch), the next layer applies at once. A central block (**Central blinds**, `CENTRAL_SHADE`) can control this block from any plan: pick it in the target selection of the central block, the plan of the blinds is not changed and the block shows a central symbol. Priority: central lock, protection (wind, frost, rain), central command, manual position, sun protection off, automation; `central_protect_hand` per blind decides whether central wind protection ends a manual position. The optional `room` names the block in the selection. Texts are English or German (`lang`, own texts in `texts`). For the living room the plan has five sheets: Inputs (every entity read), Blinds (this block), Outputs (covers, badges, push), Operation (wall-switch gesture with `CONFIRM_JOG`, buttons) and Questions (morning and evening question as block types).

### Blinds demo

To show how the blind automation behaves over a day, open **Blinds demo…** in the context menu of a `BLINDS` block (right click or long press), in its properties, or in the toolbar (sun button, or the ⋯ menu on small screens; offered when the plan has a `BLINDS` block). The plan's own `BLINDS` logic runs in a simulation (nothing is written to Home Assistant) on a chosen day (default June 21) at the plan's location (Home Assistant latitude and longitude, the engine's sun position): **sunny and hot** (30 °C, clear sky) or **cloudy** (17 °C, a fifth of the radiation), someone at home or not. The weather of the day is played into the inputs the `env` bundle reads (a `PACK` block as in the template: the forecast and room sensors, presence, gusts; the sun comes from the `SUN` block or from an input), the demo reports the position of the animated blind back like a cover would. Speed from 1× (real time) to 720× (a day in two minutes): buttons 1×, 10×, 60×, 720× and a slider; play, pause, a timeline you can scrub (ahead = the simulation runs on to that time, back = the day starts again at midnight and runs to there, so the logic has always been through the morning), a jump to a time of day, and a travel time of the blind (default 30 s) so that at slow speeds a whole down or up movement is visible. The dialog draws a sky arc with the day's sun path and the sun (elevation and azimuth in numbers), a compass with the facade and the sun's side, and a side section with the balcony from the `FACADE` block, the slats at the current tilt, the sun ray at the profile angle (with the cut-off angle and whether the slats stop it) and the blind at its animated height, plus the `why` text and the shading, privacy, wind guard and manual state of the blind (a selector for blocks with several blinds).

**Real devices** (off by default; the plan must be saved and unchanged, the covers are the `OUT_REAL` blocks on `cover.*` behind the status of the blind): *Drive real slats* lets the cover's tilt follow the simulation, at most one change per cover every 5 seconds; *Drive real height too* also sends the blind's position, only up to 60× so the motor can follow (a faster speed switches it off). While this runs a server side demo session (`yaac/demo/start`, `yaac/demo/write`, `yaac/demo/stop`) holds exactly those covers: the live plans do not write to them and do not see them move (so the move is not taken for a manual one), position and tilt of every cover are recorded at the start and written back when you stop, close the window or the page, when Home Assistant stops, or after a safety time of 30 minutes. The demo writes go through the normal output path, are limited to one per cover and kind every 5 seconds on the server, and show in the event log (trigger "blinds demo") and the logbook.

### Settings block

The **Settings** block (`CFG`, category I/O) holds the settings of one kind as one DATA value; its param `kind` selects the schema: **Blind** (`blind`, the settings of the blind template, below), **Power balance** (`power_balance`), **Load** (`load`, see [Energy](energy.md)), **Cheapest hours** (`price_window`) and the device kinds **Building** (`building`), **Heat pump** (`heat_pump`), **EV charger** (`ev_charger`), **Battery** (`battery`), **SG Ready** (`sg_ready`) and **Multi-stage drive** (`stages`, see [Devices](energy.md#devices-heat-pump-heating-rod-wallbox-battery)). A block input that takes one kind reports a Settings block of another kind as a plan error. Every setting has a built-in default; the block outputs the effective value of every setting of its kind (flat `{key: value}`), so a plan stores only what differs. A block that reads it (a blind's `cfg` input, an energy block's `CFG` input) lets its own value win: own > Settings block > default. One Settings block can feed many blocks (a facade, all loads of a chain).

Plans from before this version with the former **Blind settings** block (`BLIND_CFG`) are converted when they are loaded (plan format 4): it becomes a Settings block of kind Blind with the same params and gives the same values; pasted snippets and imported files are converted the same way.

For the kind Blind the block holds the settings of the blinds that share them (a facade or a room), wired to their `cfg` input. Its dialog shows the settings in groups that open and close; each group's header counts and lists what differs from the default, changed fields are marked (strong mark: set here, light mark: changed by the preset). Empty fields show the value that applies in grey (the preset's, else the default); a value equal to it is not stored. The preset **Blind type** sets the slat geometry and tilt scale: `two_way_80` (80 mm slats closed at 0 % and 100 %, 50 % horizontal; the defaults) or `one_way_80` (closed at 0 %, horizontal at 100 %); any value can still be set on its own. The same selection offers the window types (`south_window`, `roof_window`, `patio_door`, `awning`) and the `simple` mode, see the Blinds section.

![Settings dialog (kind Blind) with the sun group open](blind-settings.png)

| Group | Settings (default) |
| --- | --- |
| **Sun: when to shade** | `facade_az` (180°; the facade block's direction wins), `tilt_deg` (90°: inclination of the glass, less = roof window; the facade block's wins), `az_from` / `az_to` (empty = `facade_az` ∓ 90°, wraps around north), `elev_min` (15°), `sun_min` (250 W/m²), `sun_light_min` (0 = off: light shading below `sun_min`), `t_max_min` (25 °C highest temperature of the next hours), `t_room_min` (24 °C), `sunlit_min` (0.1 of the glass in direct sun; 0 = ignore), `t_on_min` (10 min), `t_off_min` (30 min) |
| **Position and slats: how to shade** | `pos_shade` (0 %), `tilt_track` (on: slats follow the sun), `tilt_shade` (25 %, with `tilt_track` off), `tilt_light` (25 %), `slat_ratio` (0.9), `slat_deg_closed` (80°), `slat_deg_open` (−80°), `tilt_margin` (5°), `tilt_min` (0 %), `tilt_max` (50 %), `tilt_step` (10 %), `t_tilt_min` (10 min) |
| **Heat and winter** | `t_heat_min` (0 = off: heat mode from this temperature), `tilt_heat` (30 %), `heat_gain` (0.5; 0 = off), `t_heating_min` (30 min) |
| **Wind** | `wind_max_present` (55 km/h), `wind_max_absent` (40 km/h), `t_wind_presence_min` (30 min), `t_wind_min` (20 min), `t_wind_fail_min` (30 min; 0 = off), `hand_wind_max_h` (4 h; a manual position held against the wind ends after this long, then the wind guard applies; 0 = no limit), `wind_pos` (100 %: position of the wind guard) |
| **Frost and rain** | `t_frost` (empty = off), `pos_frost` (100 %), `ice_hold` (off), `t_ice_min` (120 min), `rain_retract` (off: on = awning, retracts in rain), `pos_rain` (100 %), `t_rain_min` (10 min) |
| **Presence, door and manual** | `t_door_min` (5 min), `t_release_min` (60 min), `hand_day_end` (off: on = a manual position lasts until the end of the day), `t_away_min` (5 min), `auto_on_end` (off: on = a manual move all the way up (100 %) ends the manual position like a press on `auto`), `hand_end_on_leave` (on: leaving the home zone ends a manual position, the manual privacy hold stays), `keep_hand_on_shade_end` (on: the end of shading does not end a manual position, the start still does; off: both end it), `elev_night` (0° = sunset; −6° = civil dusk: night for the release rules below) |

No wind data: when `gust` is wired but invalid (a weather station that is unavailable) or `wind_ok` is 0 (the gust forecast could not be fetched or has no values) for `t_wind_fail_min`, the blinds go up as with strong gusts, with a push message (`texts` `wind_fail`) and the reason "Wind guard: no wind data for 35 min, up"; they come back `t_wind_min` after valid data. The gust forecast has `max_age_min` 180: a weather entity that has not reported for 3 hours counts as failed, although its old forecast still covers the next hours. A weather station instead of the forecast: an `IN_REAL` on its gust sensor (km/h) with `stale_min` (e.g. 10) into `gust` and its `VALID` into `wind_ok`, the forecast block deleted; then a station that stays available but stops sending counts as failed too. A gust input that is not wired (the Bundle input keeps its constant 0) never counts as failed. The template says this in a large note above the blocks: without any wind source, delete the gust block, else the blinds go up after 30 min.

Frost, rain and icing (all off until set): with `t_frost` set and the outdoor temperature `t_out` in `env` below it, a blind never goes lower than `pos_frost` (default 100 = it stays up; frost ends at `t_frost` + 2 °C, frost wins over a manual position below `pos_frost`: it ends and the blind is raised); with `ice_hold` on there is no automatic move while it is frosty and `rain` or `wet` was seen within `t_ice_min` (`pos` / `tilt` are invalid; wind guard, rain retraction, door and the frost position still drive; the blind drives to its target afterwards); with `rain_retract` on (awnings) the blind drives to `pos_rain` while `rain` in `env` is true and `t_rain_min` after it. `wind_pos` (default 100) is the position of the wind guard (venetian blinds, awnings). These protections rank with the wind guard (layer 2), the central block has the matching states `FROST` and `RAIN` (per blind `central_protect_hand` as for the wind; central rain only moves blinds with `rain_retract`). `status` gets `frost`, `rain` and `ice` for the group.

Roof windows: `tilt_deg` (facade block or settings, default 90 = a vertical wall) is the inclination of the glass; the sun counts as on the glass when it is in front of the inclined glass (balcony geometry is ignored for a sloped window; set `tilt_track` off, the slats cut-off is for vertical windows). With 90 the results are those of a wall.

Simple mode and window types: the **Settings** block's preset `simple` makes a manual position last until the end of the day (`hand_day_end`, and leaving does not end it) and its dialog shows only four settings (`facade_az`, `t_max_min`, `pos_shade`, `hand_day_end`); the presets `south_window`, `roof_window`, `patio_door` and `awning` fill the values of that window type (a preset is one choice, single values win over it). The dialog of the Settings block and of blocks with many parameters (`BLINDS`) shows the essential settings first; the others (`advanced` in the catalog) appear with the switch **Advanced**, and a setting that has a value always shows.

Night: while the sun is below `elev_night` (default 0° = the horizon), the end of a manual position (60 min without presence, `auto`, the next switch point), of `close` (`auto`, the next switch point) or of a privacy hold (the room empty for `t_release_min`) never drives a blind up: it stays where it is, without a command (reason "Released at night"), until `auto` by day or everybody has left (then it goes up, also at night) – also the next morning and across a shading (down to shade, afterwards it stays). A manual position made at night stays down too when it is released by day. Down moves at night (privacy, `close`) still run; the wind guard and the door drive a held blind up and afterwards back to where it was held. Wind guard and door drive the blind all the way up (100 %, slats not set while up: a raised venetian blind is safe from wind and clears the door); wire `door` only to the blind in front of the door. A privacy hold goes back down to the shading position `t_door_min` after the door.

The sun range: by default the sun counts as on the facade from `facade_az` − 90° to `facade_az` + 90° (the whole half-plane in front of it); set `az_from` / `az_to` to narrow it (e.g. trees, a neighbouring house).

### Blind template: balcony geometry

A balcony ceiling or side walls often keep the sun off the glass although it shines on the facade. One **Balcony / facade** block per facade (`FACADE`) holds the shared measurements and the windows (numbered 1, 2, … in its list) and is wired to the `facade` input of every blind of that facade; each blind names its window by number in its input `window` (1 = first). All values in metres. Reference point: the **left** corner of the balcony as seen from inside looking out, i.e. the inner face of the left wall at the glass plane, on the floor; `x` runs to the right along the facade, heights are above the floor.

```
Top view (inside at the bottom, looking out = up)

        |<------------------ wall_r_x ----------------->|
        |                                               |
  ^     |                 balcony                       |     ^
  |     |                                               |     |
wall_l  |                                               |  wall_r
_depth  |                                               |  _depth
  |     |                                               |     |
  v     *=====[ glass 1 ]========[    glass 2    ]======|     v   <- glass plane
        |<--->|<------->|
         win_x   win_w          (window 1 = glass 1, window 2 = glass 2)
        * = reference corner (x = 0, height 0)

Side view (cut through a window, outside on the right)

            +-----------------------+  balcony ceiling
            |<----- ovh_depth ----->|  ovh_height = its underside at the front edge
   win_top -|
            |  glass                   wall_l_height / wall_r_height: height of the
win_bottom -|                          side walls above the floor (e.g. 1.0 for a
   floor ===+=======================   railing; 0 = higher than the windows)
            ^ glass plane
```

Geometry keys: `ovh_depth` (glass plane to the front edge of the ceiling; 0 = no overhang), `ovh_height` (underside of the ceiling at its front edge; 0 = at `win_top`), `wall_l_depth`, `wall_l_height` (left wall: how far it reaches out from the glass plane, its height; depth 0 = no wall), `wall_r_x`, `wall_r_depth`, `wall_r_height` (right wall: its inner face from the reference corner, depth, height), `facade_az`; each window has `name`, `win_x`, `win_w`, `win_bottom`, `win_top`. The blind block computes the share of its glass in direct sun (`lit`, 0–1): the ceiling shades the glass above `ovh_height − ovh_depth · tan p` (profile angle p of the sun on the facade), the wall on the sun side the glass below its height minus `d · tan(elevation) / sin|g|` where it reaches the sun ray (d = distance from the wall, g = sun azimuth relative to the facade), evaluated in 16 strips across the glass. Shading needs `lit ≥ sunlit_min`. Heat mode (`t_heat_min` > 0): from that highest temperature (forecast) or room temperature the blind shades while the sun is on the facade even if the ceiling keeps it off the glass, with the slats at `tilt_heat`: diffuse light for plants, less heat. Without a `facade` wire, with `window` 0 or no such window the template works as without geometry.

### Balcony / facade block

The `FACADE` block (category I/O) has two outputs: `BALCONY` (port `OUT`: direction, windows and balcony geometry) for blinds behind the balcony, and `FACADE` (direction and windows only) for blinds of the same facade without a balcony in front. Its dialog is compact: the facade direction on top, one drawing with tabs (**Inside**: view from inside with wall and ceiling heights and the windows; **Top**: top view with walls, ceiling depth, facade direction and north; **Side**: side cut with the sun's profile angle), the sun preview below it (date and time slider at the Home Assistant location, the sunlit share of each window as small chips in the same row), the balcony measurements in a section that opens on demand (closed by default, its header summarises them), then the window table (number, name, `win_x`, `win_w`, `win_bottom`, `win_top`). The preview shades the lit part of each window with the same model as the template's `lit` output. The window number (its place in the list, 1 = first) is shown in the table, the drawings and the chips; removing or reordering windows renumbers the ones after it, so check the blinds' `window` inputs then. A plain `CONST_DATA` with the same keys still works. The dialog also fits phones and the Home Assistant panel.

| Winter morning: the left wall shades the left window | Midday: both windows in the sun |
| --- | --- |
| ![Balcony / facade dialog, 21 Dec 11:00](facade-morning.png) | ![Balcony / facade dialog, 21 Dec 14:00](facade-midday.png) |

![The example plan: Bundle, Balcony / facade and Settings blocks shared by two blind blocks](facade-plan.png)

Slat scale: with the default (preset `two_way_80`) 0 % and 100 % are closed (the slats turn both ways) and 50 % is horizontal, the most open setting; for slats that only go from closed (0 %) to open (100 %) choose `one_way_80` (`slat_deg_open` 0, `tilt_max` 100, the tilts doubled). Winter mode: put `heating` into `env` (switch, valve or demand %; on or > 0 = heating); while it is on and `t_heating_min` after, every shading tilt (slats following the sun, light shading, heat mode) opens by `heat_gain` of the way to `tilt_max`: `tilt + (tilt_max − tilt) · heat_gain`, so the sun warms the room; privacy, wind and door are not affected, new angles still follow `t_tilt_min` / `tilt_step`.

<a id="energy-pv-surplus"></a>

## Examples

`examples/` contains importable plans (plan list → import JSON); a note on each plan explains how it works:

- `presence_simulation.json` – presence simulation on test helpers: while "away" is on, a living room light switches randomly in the evening (`RANDOM_SWITCH`) and a hall light goes on and off at fixed times plus a random delay (`RANDOM_DELAY`).
- `python_block.json` – Python block that keeps the last n values of a test value in its state and writes their mean (needs "Allow Python code blocks").
- `python_led_udp.json` – Python block that computes a slowly rotating rainbow for addressable LEDs or light segments; a `NET_UDP` block sends it straight to a controller in the local network (WLED realtime protocol as hex bytes or a JSON message to adapt; needs "Allow Python code blocks", no imports).
- `notifications.json` – central notification plan: other plans send texts or data (title, message) to the message channels `push_a`, `push_b` or `push_all` (and `*_data`); a Python block routes each new message to `notify.send_message` for person A, person B or both and ignores empty ones (needs "Allow Python code blocks").
- `light_evening_morning.json` – evening dimming and morning light with a Python block: from sunset the light dims evenly from the brightness it has then down to 5 % at 22:00, from sunrise it goes up to 30 % within 15 min in a chosen color; only while the light is on, a manual change stops the ramp (needs "Allow Python code blocks"; also a template). The Python code is stored as a list of lines, so it reads well in the JSON file.
- `light_color.json` – light color with the `RGBWW` block: cold white by day, warm white with an amber tint after sunset (`SUN` → `B2R` → two `SEL` for the white channels), brightness from a number entity; `LIGHT` goes into `OUT_DATA` with `light.turn_on`.
- `light_scenes.json` – light scenes as data constants (JSON/YAML), picked by a scene number with `SEL_DATA`; a Python block turns one of them into a slow colour wheel and `OUT_DATA` calls `light.turn_on` with the result (needs "Allow Python code blocks").
- `energy_surplus.json` – PV surplus on test helpers: `input_number.yaac_test_grid` (grid power in W, negative = export) drives three loads in priority order (boiler, heat pump boost, plug) written to `input_boolean.yaac_test_boiler` / `_hp` / `_plug`; `input_boolean.yaac_test_limit` is the §14a signal; import cost and feed-in revenue of today are exposed as sensors. See [Energy](energy.md).
- `energy_house.json` – simulated house with PV, home battery, electric car and heat pump (simulation only: EV_SIM, BAT_SIM and HP_SIM stand in for the devices): `EV_PLAN` plans the car to 80 % by 07:00 in the cheapest hours and drives `EV_CHARGER` (mode 4, PV surplus otherwise), `THERMAL_PLAN` plans the heat pump next (`TAKEN` = `EV_PLAN.USED`, SG Ready through `SG_READY` to `HP_SIM`, outdoor forecast on `tfc`), `BATTERY_STRATEGY` plans the battery with dynamic programming after both (`TAKEN` = `THERMAL_PLAN.USED`, car + heat pump). Test helpers `input_number.yaac_test_pv` / `_load` / `_tout` in, `yaac_test_ev_amps` / `yaac_test_bat_mode` out; set the price sensor, the PV forecast (W) and the weather entity on `prices` / `pvfc` / `tfc`.
- `blind_automation.json` – blind automation for two blinds of a room, one Python block per blind (same code as the template "Blind automation") sharing a Bundle block `env` (room sensors), a Balcony / facade block and a Settings block `cfg` (kind Blind, preset two-way slats; only the deviations: shading from 200 W/m², light shading from 60 W/m², elevation ≥ 10°, any highest temperature): shading with slats that follow the sun (as open as possible while direct sun stays out, so plants still get light; new angles at most every 10 minutes), a shared Balcony / facade block (ceiling, walls, windows; example measurements, sun preview in its properties; the left blind is window 1, the right one window 2) so only direct sun on the glass counts, manual override, balcony door only on the left blind, privacy and wind guard with push messages to the channel `push_all_data`, release after an hour without presence or when nobody has been home for 5 minutes; in manual mode and before the first switch point the block outputs nothing, so a restart never moves the blinds (needs "Allow Python code blocks"; replace the example entities).
- `block_types.json` – block type "Smooth + alarm" (PT1 smoothing, alarm after 10 s above a limit) used twice with different limits; importing it also creates the type.
- `areas.json` – areas with named area inputs and outputs: "Smoothing" (open) smooths a test value with PT1, "Limit & alarm" (collapsed, shown as one block) limits it and raises an alarm above 70 with hysteresis.
- `ramp.json` – simple ramp on test entities: the output follows the input at +2/s up and −5/s down.
- `sollwert_aussentemperatur.json` – room setpoint 23 °C at ≤ 6 °C down to 19 °C at ≥ 26 °C outdoor temperature (mean of 12 h history + 12 h forecast), with ramp (0.1 K/min, 6 K/h); manual changes at the thermostat pause the automation for 4 h, writes only in mode `heat`.

To let an LLM (Claude, ChatGPT, …) write a plan or a snippet for you, give it [docs/llm-plan-authoring.md](llm-plan-authoring.md) together with your request.
