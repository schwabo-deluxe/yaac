<p align="center"><img src="custom_components/yaac/brand/logo@2x.png" alt="YAAC" width="360"></p>

# YAAC – Yet Another Automation Canvas

[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![CI](https://github.com/schwabo-deluxe/yaac/actions/workflows/ci.yml/badge.svg)](https://github.com/schwabo-deluxe/yaac/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Graphical function block diagram editor (FBD) for Home Assistant. Blocks such as AND, comparators, timers, ramps or PID controllers are wired on a canvas and run in their own engine directly inside Home Assistant – no YAML automations needed.

![Editor with the template library](docs/editor.png)

## Features

- **Editor in the HA sidebar:** drag blocks from the library, wire them (type-checked BOOL/REAL), branches, negation on BOOL inputs, feedback loops with one cycle delay, undo/redo (kept across reloads in the browser), copy/paste, constants directly at inputs.
- **Blocks:** logic, comparison, math (basic; advanced: functions, trigonometry, characteristic curve, dew point), selection and sample-and-hold (`MOVE`, survives restarts), timers (TON/TOF/TP), multi-tap (`TAPS`: a switch flipped N times within a few seconds), sequence (`SEQ`: value:seconds steps, e.g. a short confirmation jog of a cover) and the ready-made confirmation jog of a wall-switch gesture (`CONFIRM_JOG`), bundles (`PACK` / `UNPACK`: several values on one wire and back), all blinds of a room in one block (`BLINDS`), time of day (clock, time window, weekly schedule, sun with elevation/azimuth), edges, latches (RS/SR), ramp, PT1, PID, PWM (time-proportional on/off output, e.g. PID → floor heating; small duties are carried over cycles instead of cut, so there is no dead zone), PID with anti-windup by back-calculation (`TRACK`), setpoint learning (`SETPOINT_LEARN`: raised by hand on 5 of the last 7 days at a similar outdoor temperature → asks once whether to raise the room setpoint for good there and when colder; a learned offset curve over the outdoor temperature per heating/cooling season, shown and editable in a curve editor, retained), average, solar gain (`SOLAR_TEMP`), entity inputs/outputs, notes, areas (transparent boxes with a large title to label parts of a sheet) with named connections (`AREA_IN`/`AREA_OUT`), page references, jump marks (`JUMP_OUT`/`JUMP_IN`).
- **Characteristic curve (`INTERP`):** piecewise linear through 2 to 20 points (heating curve, sensor linearisation, valve or fan curves); outside the points it holds the end value or extrapolates the end segment (`OUTSIDE`). Its properties have a curve editor (point table next to a plot with draggable points, snapping, the live input value on the curve) synced with the `POINTS` text; the block shows its curve as a pictogram. See [Characteristic curve](#characteristic-curve).
- **Weather forecast block (`FORECAST`):** mean / min / max / median of the hourly history plus the forecast of a weather entity, or of PV forecast sensors (Solcast, Open-Meteo Solar Forecast). Optional solar correction (K per W/m² of forecast irradiance) with separate outputs: `OUT` (with sun), `BASE` (forecast only) and `SUN` (solar offset). Wind direction accepts compass points and is averaged on the circle. `function: sum` adds up the hours (e.g. PV energy in Wh; Open-Meteo `wh_period` is summed per hour), `until: midnight` stops the forecast at local midnight (rest of today), and the output `SERIES` passes the forecast hours on as a series for planner blocks.
- **Online mode:** live values on all outputs, BOOL wires turn green at 1, status per block, live values on wired inputs, the selected SEL input highlighted, running timers (TON/TOF/TP) with a countdown and progress bar. Outputs can be forced (held) and released; forces are not saved. Blocks, areas and notes can be dragged to tidy the sheet while watching it (also in a simulation; arrow keys nudge, `Ctrl+Z`/`Ctrl+Y` undo and redo moves); everything else stays locked. Saving a plan whose blocks or wire bends only moved keeps the running plan going: no restart, timers, ramps and latches keep their state (a new revision all the same).
- **Backtest:** run a plan (also unsaved) over the last hour, day or week of recorder history without writing anything; a trend chart shows inputs and what the outputs would have written, the canvas shows the values at the time under the mouse. Click ports on the canvas to chart them. You choose how long a backtest may compute (5 s to 3 min, default 20 s); it stops there and says where it ended.
- **Simulation (beta):** run a plan (also unsaved) in a sandbox from the current states of its inputs (and optionally the timer and latch states of the running plan), without writing anything: play, pause, step to the next timer or input change, 1× to 600× speed or jump ahead; set inputs and force outputs by hand, change parameters on the fly; the canvas shows the simulated live values and timers. It can also start at a past point (up to 31 days back) and play the recorded history of the inputs forward from there; inputs without a value and inputs not fed from Home Assistant are shown in the simulation bar. The hand changes of a simulation can be saved as a named scenario with the plan and applied again at their time by a later simulation or backtest. Inputs follow what the plan's own outputs write to the entity they read (e.g. the brightness of a lamp the plan dims through `OUT_DATA` `light.turn_on`) 0.1 s of simulated time after the write (a value set by hand holds until the plan writes the entity again); the backtest does not, its inputs replay the recorded history.
- **Test signals:** in backtest and simulation, inputs can follow a step, ramp, sine, pulse or constant instead of their history (saved with the plan, ignored by the running plan), e.g. to see how a controller answers a setpoint step.
- **Online tuning:** in online mode a double click opens a block's properties, input constants can be clicked directly. Changes to logic blocks are applied without restart (timers, ramps and latches keep their state) and saved immediately; I/O blocks restart the plan.
- **Manual mode:** every block output can be set to manual (fixed value, saved in the plan, survives restarts; marked "MANUAL"). Optionally controllable from HA: `switch` "… manual" and `number`/`switch` "… manual value" (named in the HA language, e.g. "… Hand"/"… Handwert" in German). A force takes precedence over manual mode.
- **Outputs as sensors:** any block output can be exposed as `sensor` or `binary_sensor` in HA (free name and unit).
- **Plan management:** create, duplicate, delete, export/import as JSON. New plans always start disabled.
- **Plan versions:** every save (also online tuning, manual mode, rename) keeps the version it replaces with who changed it and when. "Versions…" lists them; open an old revision read-only with a summary of what changed since, or restore it as a new revision (undoable). Deleted plans stay restorable from the navigator. Up to 50 versions per plan and about 8 MB in total; versions older than 90 days are dropped (the newest 10 per plan stay).
- **Groups, sheets, page references:** navigator with group ▸ plan ▸ sheets (collapsible, drag plans between groups, context menu); signals cross sheets and plans via named page references (one output → many inputs; renaming an output offers to rename its linked inputs too); TEXT/DATA references are message channels with any number of senders. A sheet can be switched off: it stops like a stopped plan, limited to that sheet.
- **Block types ("My blocks"):** save an area as a reusable block (area properties → "Save as block type…"); its area inputs and outputs become the block's ports (number, binary, text or data, so a type can take a settings or facade bundle) and the area can be replaced by the new block right away. Instances behave like built-in blocks (constants at unwired inputs, manual mode and sensors on their outputs); each instance runs its own copy of the inside (own timers and state). Edit a type in its own sheet (double-click it in the library, "Edit block type" on an instance, or "My blocks" in the navigator): saving applies it to every plan that uses it; a change that breaks plans lists them and is only saved when you confirm (they keep running their last working version until fixed). A port that a type lost stays visible in red on instances until its wire is removed. Exporting a plan includes the types it uses; importing asks when a type with the same id but other content exists. Online, a double-click on an instance shows the live values inside it (read-only, Esc goes back).
- **Random blocks (presence simulation):** `RANDOM` (random value in a range, new every PT seconds or on a trigger), `RANDOM_SWITCH` (switches on and off by itself with random on/off durations while enabled) and `RANDOM_DELAY` (follows its input after a random delay, e.g. "lights off at 22:30 plus 0–40 min", optionally only when switching on). Waiting times run on engine timers and survive a restart; an optional `seed` gives the same sequence after every start (tests, backtest). Example: `examples/presence_simulation.json`.
- **Python code blocks (opt-in):** a block with a few lines of Python and its own typed inputs and outputs (BOOL, REAL, INT, TEXT, DATA), edited in a code editor with syntax highlighting and a server check that marks faulty lines; see [Python code blocks](#python-code-blocks).
- **Snippets:** save a selection as a reusable block group (stored in HA), insert it from the library by drag or click.
- **Templates:** ready-made snippets shipped with YAAC (see [Templates in action](#templates-in-action)) (presence → comfort/eco, window open → frost protection, floor heating by setpoint shifting (PID → PWM → thermostat setpoint ± 2 K, so the thermostat keeps regulating if Home Assistant stops), floor heating with a wall thermostat and a Shelly (base setpoint from the wall thermostat + schedule/absence/window offsets → PID → duty to the Shelly floor heating script with heartbeat; the effective setpoint is mirrored to the thermostat, whose relay is the Shelly's fallback input; a change on the wall becomes the new base without a fight), window open detection without contact (temperature drop, optionally confirmed by falling humidity), manual change → pause automation (thermostat, or general for any target that can be read back), setpoint learning (manual raises on 5 of 7 days at a similar outdoor temperature → question, YES adds 0.5 K for good at that temperature and below), sun shading, distance-based setback (nearest person: 0 K below 10 km, −0.5 K at 10 km up to −3 K at 150 km) with holiday mode (nearest person farther than 200 km for 24 h → holiday setpoint and an `input_boolean`, retained across restarts), dew-point ventilation, evening light dimmed down slowly, evening/wake-up light with manual override (dimmed by hand → it stays until the next switch point, then fades on from there), wake-up light, motion light dimmed at night, evening dimming from the current brightness plus morning light in a color (Python), blind automation per blind (Python: sun protection with slats that follow the sun so plants still get light, balcony ceiling and side walls taken into account with a shared Balcony / facade block (drawing and sun preview), room sensors in one Bundle block and settings in one Settings block (kind Blind) shared by all blinds (only deviations stored, per-blind override), a `why` output with the reason of the moment, a heat mode and a winter mode that lets in solar heat while the heating runs, manual override, door, privacy with push message (only when people can look in: Bundle key `dark`, e.g. sun below the horizon), closing on demand (input `close`, e.g. privacy at an arrival after dark), release after an hour without presence or when nobody has been home for 5 minutes, wind guard (also when the wind data fails); a restart never moves the blinds)). Each template has a note explaining how it works and what to wire; notes and comments in English or German. The window templates expose "window open" (0/1) as a sensor for charts. Blocks without an entity are marked red after inserting.
- **Presence simulation template** ("Presence simulation (holiday, Python)"): while holiday mode is on (an `input_boolean` or the `holiday` output of the distance template), a lamp switches on and off at random in the evening window (sunset − 30 min to 23:30, both edges ± 20 min at random every evening; on 5–15 min, off 20–90 min) and an ambient light goes on once per evening at sunset ± 20 min for 3.5–4.5 h. Minimum on/off times are never cut short (an on time also runs past the window's end); when holiday mode ends, only the lights the simulation switched on are switched off, once; a light switched by hand is left alone and a restart switches nothing. One Python block per light with its settings in a data constant (`seed` for a repeatable sequence); needs "Allow Python code blocks".
- **Arrange:** automatic layout of the selection, the selected areas or the sheet; each click tries the next variant. The blocks of an area are arranged inside it and the area fits itself around them, area inputs (`AREA_IN`) in its left column and area outputs (`AREA_OUT`) at its right edge; around it, the area is placed like one block with its area connections as its ports (also areas inside areas) and takes its blocks along; a second source of an area lines up with its area input when there is room. **Collapse** an area with the button left of its title: it shows as one block with its area connections as ports (wires end there, the ones inside are hidden), keeps its space and its contents; Arrange leaves a collapsed area as it is inside. Blocks that feed the inputs of one block are stacked in the order of those inputs (their wires do not cross); a block fed by four or more sources sits in among them, with room for the wires in front of it; sources in one column sit closely, and the constant fields left of unwired inputs count as part of a block. Wide sheets are wrapped into rows first: a group of blocks that feeds a long chain starts its own row on the left. A sheet that would come out more than twice as high as wide is folded: the sources stacked in front of a block stand in staggered columns below and left of it, by turns in the order of its inputs and interlocked like a zip (the wires of the far column run through the gaps of the near one, so they still do not cross); a run of sources of one size gets columns of its own below the run before it. Of the layouts close to 1:1, 4:3 or 16:9 the best one is taken (dense, few crossings and bends, short wires). Blocks, ports and wires snap to the visible raster; wires never run on top of each other, keep one raster step from blocks they do not connect and from other wires, never cross block texts and avoid crossing right next to a corner; manual wire positions are reset.
- **Event or cycle mode** per plan, deadband and minimum interval when writing, substitute value on invalid input. Cycle mode samples the inputs once per cycle and catches pulses on BOOL inputs (`IN_BOOL`, `REF_IN_BOOL`): a change that goes back before the next cycle is still seen for one cycle, then the current value.
- **English and German:** the editor and block texts follow the HA user language (German, otherwise English).
- **Climate:** `OUT_REAL` on `climate.*` sets the target temperature (clamped to the entity's range); `IN_BOOL` with `match` compares states (e.g. `heat`).
- **Buttons and events:** `IN_BOOL` on an `input_button.*`, `button.*` or `event.*` entity gives a 1 s pulse (true) per press (their state is the time of the last press); on `event.*` with `match` only that event type counts (e.g. `double_push` of a Shelly input set to button). The plan start, `unavailable` and back count as no press. Example: `examples/sollwert_aussentemperatur.json`.
- **Data check on inputs:** `IN_REAL` and `IN_BOOL` with `stale_min` > 0 get an output `VALID`: false while the entity is unavailable or has not reported for `stale_min` minutes (an unchanged value written again counts as a report). `FORECAST` with `max_age_min` treats a source that has not reported for that long as a failed fetch (`VALID` false). Use it for safety functions such as a wind guard.
- **Lights:** `OUT_REAL` on `light.*` sets the brightness in % (0 = off); together with `RAMP` lights fade in or out slowly (see the light templates). `OUT_BOOL` switches them on/off. `IN_REAL` on a `light.*` reads the brightness in % back (0 = off).
- **Covers (blinds, shutters, venetian blinds):** `OUT_REAL` on `cover.*` sets the position in % (`cover.set_cover_position`, 0 = closed, 100 = open); with `cover` = `tilt` (shown only for covers) it sets the slat tilt (`cover.set_cover_tilt_position`). With `cover` = `move` the sign of the number moves it: > 0 `cover.open_cover`, < 0 `cover.close_cover`, 0 `cover.stop_cover` (a `SEQ` block plays a short jog this way, e.g. to confirm a wall-switch gesture). `OUT_BOOL` opens or closes it. `IN_REAL` reads the position (`current_position`), with `attribute` `current_tilt_position` the tilt; `IN_BOOL` is true unless the cover is `closed`. While a cover moves it reports intermediate positions; the output compares with what it wrote, not with them, so it does not send again. A plan start (also saving the plan, an HA restart or a sheet switched on) never moves a cover: the value computed at the start counts as written, only later changes are sent. The simulation lets the inputs see the position or tilt a write sets. The **Cover** block (`COVER`) does all of this in one block per cover: outputs state, position, tilt and availability, inputs position and tilt (written like `OUT_REAL`, with deadband and minimum interval; an unwired input writes nothing).
- **Network blocks (library → Network):** `NET_HTTP` (REST request with method, URL and headers), `NET_UDP` (datagrams, text/JSON or base64/hex bytes, a list as one datagram per item, optional reply), `NET_MQTT` (publish through the Home Assistant MQTT integration), `NET_WS` and `NET_TCP` (one persistent connection per block, reconnect with backoff). Each sends its DATA input on change (or on a rising `TRIG` edge), never blocks Home Assistant and returns `OK`, `STATUS` and `RESPONSE` (e.g. the JSON answer of a REST API). Backtest and simulation only record the sends; dev mode blocks them (MQTT only to `yaac_test/` topics); the diagnostics download hides `Authorization` and similar headers and passwords in URLs.
- **Network receivers (library → Network):** `NET_MQTT_IN` (subscribe to an MQTT topic with `+`/`#` wildcards through the Home Assistant MQTT integration; outputs `TOPIC` and `RETAIN`), `NET_UDP_IN` (listen on a UDP port 1024–65535; only senders in an allow list, by default private networks; several blocks on one port share the socket and each gets every datagram; output `FROM`) and `NET_WEBHOOK` (Home Assistant webhook `<HA address>/api/webhook/<id>` with a random secret id made when the block is created, shown with a copy button; local only by default; allowed methods; answers 200 `{"ok": true}`, or 405/413/429/400; outputs `QUERY` and `METHOD`). Every message is an event on `OUT` (the blocks wired to it run again even when it equals the one before); `mode`, `gap_s` and `max_queue` work like on a message channel (`latest`, `fifo`, `pipeline`, `first`, `last_pending`). `decode` (`auto`, `text`, `json`, `hex`) turns the payload into `OUT` (auto: JSON when it parses, else text), `max_bytes` and `rate_per_s` limit size and messages per second; dropped messages (sender not allowed, too large, rate limit, cannot be decoded) are counted on `DROPPED` and shown online. Invalid until the first message; nothing is received while the plan is stopped or the sheet is off. They also listen in dev mode. In a simulation or backtest nothing is received: hand values, signals and scenarios are the messages. The diagnostics download lists the listeners and hides webhook ids.
- **Pollers and Modbus (library → Network):** `NET_HTTP_POLL` asks an HTTP(S) API at the plan start, every `interval_s` (≥ 5 s, default 60) and on a rising `TRIG` edge; `path` picks a part of the JSON answer (`data.items[0].power`), `OUT` is the answer or that part, `VALUE` the number, `OK`/`STATUS` the result (GET or POST with `body`; dev mode allows only GET). `NET_MODBUS_READ` reads holding/input registers, coils or discrete inputs of a Modbus TCP device (heat pump, inverter, energy meter, RS485 gateway) every `interval_s` (≥ 1 s, default 10): `data_type` uint16/int16/uint32/int32/float32/bool, `word_order`, `scale` and `offset`; `OUT` is the first value, `DATA` all of them, `STATUS` the Modbus exception code. `NET_MODBUS_WRITE` writes a number or bool to a holding register or coil (function 6/16, 5/15) with the `mode`, `TRIG` and `min_interval_s` of the other sending blocks; it is blocked in dev mode. Modbus blocks on the same host and port share one connection (one request at a time, reconnect with backoff). `emit` `change`/`every` decides whether an unchanged answer is an event; a failed poll keeps the last values and shows as block error. `NET_SSE` receives a Server-Sent Events stream (`text/event-stream`): every event (optionally only one `event` name) is a message with its name on `EVENT`, with the receive queue, `decode` and limits of the other receivers; it reconnects with backoff and `Last-Event-ID`. Event log trigger "poll of <block>"; in a simulation or backtest nothing is polled (hand values, signals and scenarios are the values) and Modbus writes are only recorded. The diagnostics download lists the pollers and Modbus connections without headers, credentials or query strings.
- **Any action:** `OUT_DATA` calls a Home Assistant action (e.g. `light.turn_on`, `notify.notify`) with a DATA value as its data, only when the value changes, e.g. `{"rgb_color": [255, 0, 0], "brightness_pct": 40}` from a Python block. The block's entity is the target (empty = none); target keys in the data are refused, and in dev mode only `*.yaac_test_*` targets are allowed. `CONST_DATA` holds a fixed dict or list and `SEL_DATA` picks one of several by number, e.g. light scenes; DATA values are entered as JSON or YAML (booleans as in Home Assistant: `on`/`yes` are true).
- **Questions:** `ASK` asks a question with buttons and pulses the answer on `YES`, `NO` (optional extra buttons `ALT`, `ALT2`, `ALT3` with their own labels) or `TIMEOUT`, with `OPEN` while it waits and `ANSWER` (yes/no/alt/alt2/alt3/timeout/cancel). Channel `push` sends a Home Assistant Companion app notification with action buttons to one or more `notify.mobile_app_*` actions (one tag per block: a new question replaces the old one, an ended one is cleared from the phone); channel `repair` puts the question into Settings → Repairs, whose dialog offers the buttons (no timeout by default, kept over a restart until answered or withdrawn, removed when the plan is disabled or deleted); `both` asks on both, the first answer anywhere counts and clears the other. A rising `TRIG` asks (again), `CANCEL` withdraws. Unique action ids per question: a tap on an old notification or after the timeout is ignored. Dev mode sends no notifications (repairs work); in a simulation forcing `YES`/`NO`/`ALT` true answers the open question, scenarios record it as `answer`. Use cases: at sunrise, while the blinds are held closed for privacy and someone is home, ask "Privatsphäre aus?" on the phone – YES releases the blinds to automatic; after the setpoint was raised by hand on five days in a row, a repair "Wohnzimmer: Sollwert dauerhaft +0,5 K?" – YES adds 0.5 K for good.
- **Colors:** `COLOR` mixes a color from R, G, B (0–255) with a color mixer in its properties (picker, sliders, hex code) and shows it as a swatch on the block, online the current one. Its `RGB` output goes straight into `OUT_DATA` with `light.turn_on`, `HEX` gives `#rrggbb` as text. `RGBWW` does the same for RGBWW lights with cold white, warm white and brightness: its `LIGHT` output (`rgbww_color` plus `brightness_pct`) goes into `OUT_DATA` with `light.turn_on`, and its swatch approximates the light. Example: `examples/light_color.json`.
- **Retain:** blocks with a state (timers, latches, edges, hysteresis, ramp, PT1, PID, PWM, `MOVE`) keep it across Home Assistant restarts; timers continue where they were. Switch it off per block in the properties.
- **Safe saving:** plans are checked when saved (an invalid plan is rejected and the running version stays). If a saved plan fails when it starts or later while running, its last working version keeps running until an edited version runs (status "Last working version").
- **Phones and tablets:** the panel works in the Home Assistant companion apps and mobile browsers: the toolbar folds into two rows with an overflow menu (⋯), plans and the library open as drawers, dialogs fill the screen, the HA menu button and the safe areas (notch, Android navigation bar) are respected. On a touch-only device the sheet opens view-only (tap shows a value or tooltip, drag pans, pinch zooms); the lock button switches editing on. See [Touch](#touch).
- **Energy (library → Energy):** PV surplus and a priority chain of loads (`POWER_BALANCE`, `LOAD_SWITCH`), energy and cost counters (`ENERGY_COUNTER`), dynamic electricity prices and cheapest hours (`PRICES`, `PRICE_WINDOW`), §14a limit, templates for the Shelly Pro 3EM, device blocks (SG Ready, heating rod, wallbox, battery strategy) and simulators (heat pump, car, battery); see [Energy](#energy-pv-surplus).
- **Floor heating on a Shelly (script):** the bundled script `fbh_pwm.js` runs the valve PWM on a Shelly 1PM Gen4 per room or a Pro 4PM / Pro 3 / 2PM in the manifold cabinet; YAAC only writes a duty per room (e.g. from a `PID`) and a heartbeat. Without a heartbeat the Shelly falls back to wired room thermostats or a fixed duty, and every ON carries `toggle_after`, so a stopped script closes the valves. The script runs the same quantized PWM as the `PWM` block and learns the steady power per channel (events and repair issue for a dead or overloaded actuator, hint when the number of actuators changed). YAAC installs it (`yaac.shelly_provision`), checks it (`yaac.shelly_check`, repair issue when stopped, outdated or an actuator problem) and restores it on a new device with `yaac.shelly_replace`, entity ids included. Setup, wiring, device replace and the YAAC wiring in [shelly/README.md](shelly/README.md) (German: [shelly/README.de.md](shelly/README.de.md)).
- **HA log in the editor:** warnings and errors Home Assistant logged for an entity of the open plan show up as a warning sign on the canvas; a click selects the block.

## Templates in action

The first three screenshots show the editor in edit mode with the input constants. The evening light one was taken in online mode on a real Home Assistant: live values on every output, active BOOL wires in green.

**Window open detection without a contact** – temperature *and* humidity drop below their 15-minute trend (`PT1`), confirmed by both, held by a latch and a 20-minute off delay, then `SEL` switches the setpoint to frost protection.

![Window detection template](docs/template-window-detection.png)

**Manual change → pause automation** – if the thermostat setpoint differs from the automatic one by more than 0.3 K for 15 minutes, the manual value is kept for 4 hours (`TON`, `R_TRIG`, `RS`, `SEL`); a reset input ends the pause early.

![Manual override template](docs/template-manual-override.png)

**Sun shading** – measured radiation above 300 W/m² for 10 minutes (hysteresis + `TON`/`TOF` against passing clouds), sun higher than 10° and the azimuth in the facade's range.

![Sun shading template](docs/template-sun-shading.png)

**Evening light, dimmed down slowly** – a weekly program (`SCHEDULE`) sets the brightness in %, `RAMP` passes a rise on at once and lets a fall run at 1 % per 30 s, so at switch-off time the light fades out over 40 minutes. `OUT_REAL` on a `light.*` writes the brightness (0 = off). Screenshot taken during the fade-out.

![Evening light template](docs/template-evening-light.png)

**Evening dimming and morning light (Python)** – one `PY` block plans the ramps: from sunset it dims from the brightness the light has then down to 5 % at 22:00, from sunrise it goes up to 30 % within 15 min in a color picked with `SEL_DATA`. It reads the brightness back (`IN_REAL` on the light), writes only whole-% changes through `OUT_DATA` (`light.turn_on`), wakes itself once a minute and stops when someone changes the brightness by hand. Settings sit in a `CONST_DATA` block. Example: `examples/light_evening_morning.json`.

![Evening dimming and morning light template](docs/template-evening-morning.png)

![Python code of the ramp](docs/template-evening-morning-code.png)

### Characteristic curve

`INTERP` maps its input through up to 20 points `x:y`, e.g. a heating curve from the outdoor temperature to the flow temperature: `-15:62; -10:57; -5:51.5; 0:46; 5:40; 10:34; 15:28.5; 20:24`. In the properties, drag a point (mouse, touch or arrow keys; "Snap" rounds to the grid), double-click the plot or use "+ Point" to add one, or type into the table; rows are sorted by x and invalid rows are marked (Apply stays disabled). The `POINTS` text below follows every change and can be edited directly. Online, the green dot shows the current input and output. `OUTSIDE`: `hold` keeps the first/last value outside the points (default), `extrapolate` continues the first/last segment.

![Curve editor of INTERP](docs/interp-editor.png)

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
| `env` | **Bundle** block (`PACK`) | The room sensors as one DATA value: `elev`, `az` (sun, required), `t_max`, `sun`, `t_room`, `presence`, `home`, `gust`, `heating`, `wind_ok` (0 = the wind data failed; the template wires the gust forecast's `VALID` to it). A missing key counts as not wired: `t_max` 30 = warm, `sun` 1000 = sunny, `home` 1, `wind_ok` 1, the others off. |
| `facade` | **Balcony / facade** block (`FACADE`) | `BALCONY` (the `OUT` port): facade direction, windows and balcony geometry; `FACADE`: direction and windows only (a blind without a balcony in front). Unwired = no geometry. |
| `cfg` | **Settings** block (`CFG`), kind **Blind** | All settings, one value; unwired = the defaults. |

Per blind: `door` (motion or contact: up, no lowering), `pos_now` (current position), `auto` (back to automatic: a rising edge, e.g. an `input_button` on the dashboard, ends the manual position at once and sends the blind to the automation's target; one button can feed all blinds; a wall switch works too: its input state (e.g. the Shelly `binary_sensor.*_input_0`) through a `TAPS` block (3 flips within 3 s) and a `SEQ` jog (`OUT_REAL` `cover` = `move`, mirrored with `INV` at the lower end stop) whose `DONE` feeds `auto`), `close` (a rising edge, e.g. a chain of standard blocks for privacy when someone comes home after dark, drives the blind down with the slats closed (pos 0, tilt 0), not a manual position; it stays closed until everybody has left (then up), a manual move, `auto` or the next shading switch point; ignored during the wind guard, at the door and while nobody is home; reason "Closed (input close)"), `window` (its window number in the facade block, 1 = first; 0 = no glass geometry), `override` (settings of this blind only, same keys as `cfg`, e.g. `{"pos_shade": 20}`), `texts` (push texts and the reason texts). Outputs: `pos`, `tilt`, `push`, `shade`, `privacy`, `wind`, `hand`, `lit` and `why`, a short text telling why the blind does what it does now (e.g. "Shading, slats 30 %", "Shading starts in 7 min", "Sun not on the facade: azimuth 95° outside 126–306°", "Wind guard: gusts 62 km/h (limit 55), up"); `texts` can translate the reasons (`why_<key>`).

A setting's effective value: `override` of the blind > `cfg` > the built-in default. The defaults live in the code (the Settings block of kind Blind and the template use the same values; a test keeps them equal), so a plan stores only what differs.

### Blinds block: all blinds of a room in one block

The block **Blinds** (`BLINDS`, library I/O) is the blind template as one block for every blind of a room or facade (up to 8, `blinds` lists name, window number, door and own settings). It runs the same state machine as the template (sun protection with slats that follow the sun, window geometry, heat and winter mode, manual position, door, privacy, close on demand, wind guard, night hold) and adds what used to be drawn around the template: the darkness detection (sun below `elev_dark` for `t_dark_min`, or the key `dark` of `env`), the "shade now" latch (input `now`; the thresholds for radiation, temperature and glass stay off until `auto`, the end of the shading, nobody home, night or a manual move) and the status of the whole group. A wall-switch gesture can hold the blinds down with the slats closed (input `privacy`): only `auto` ends it, the wind guard still wins after a delay (default 10 min) with warning twitches of the slats, and when the shading would start the block asks (`ask_auto`, push text) instead of moving. The block never writes entities: `status` (a bundle, take it apart with **Unbundle**, `UNPACK`) carries position and slats per blind (wire them to `COVER` blocks) and the states `shade`, `privacy`, `wind`, `hand`, `tilted`, `down`, `open`, `dark`; `push` is the message for the phones. Inputs `env`, `facade`, `cfg` are the same bundles as in the template, `env` also carries `door`, the position of each blind (`pos_<name>`), `anyone` and `day`; a key with `_<name>` at the end (`gust_left`) applies to that blind only, so the wind can differ per facade. The blinds and the own texts are edited in a table in the block dialog (rows add, delete and reorder; names are checked); online the reason of each blind is shown above the block. The template "Blind automation (BLINDS block)" wires the block with `PACK`, `UNPACK` and `CONFIRM_JOG`. Texts are English or German (`lang`, own texts in `texts`). For the living room the plan has five sheets: Inputs (every entity read), Blinds (this block), Outputs (covers, badges, push), Operation (wall-switch gesture with `CONFIRM_JOG`, buttons) and Questions (morning and evening question as block types).

### Settings block

The **Settings** block (`CFG`, category I/O) holds the settings of one kind as one DATA value; its param `kind` selects the schema: **Blind** (`blind`, the settings of the blind template, below), **Power balance** (`power_balance`), **Load** (`load`, see [Energy](#energy-pv-surplus)), **Cheapest hours** (`price_window`) and the device kinds **Building** (`building`), **Heat pump** (`heat_pump`), **EV charger** (`ev_charger`), **Battery** (`battery`), **SG Ready** (`sg_ready`) and **Multi-stage drive** (`stages`, see [Devices](#devices-heat-pump-heating-rod-wallbox-battery)). A block input that takes one kind reports a Settings block of another kind as a plan error. Every setting has a built-in default; the block outputs the effective value of every setting of its kind (flat `{key: value}`), so a plan stores only what differs. A block that reads it (a blind's `cfg` input, an energy block's `CFG` input) lets its own value win: own > Settings block > default. One Settings block can feed many blocks (a facade, all loads of a chain).

Plans from before this version with the former **Blind settings** block (`BLIND_CFG`) are converted when they are loaded (plan format 4): it becomes a Settings block of kind Blind with the same params and gives the same values; pasted snippets and imported files are converted the same way.

For the kind Blind the block holds the settings of the blinds that share them (a facade or a room), wired to their `cfg` input. Its dialog shows the settings in groups that open and close; each group's header counts and lists what differs from the default, changed fields are marked (strong mark: set here, light mark: changed by the preset). Empty fields show the value that applies in grey (the preset's, else the default); a value equal to it is not stored. The preset **Blind type** sets the slat geometry and tilt scale: `two_way_80` (80 mm slats closed at 0 % and 100 %, 50 % horizontal; the defaults) or `one_way_80` (closed at 0 %, horizontal at 100 %); any value can still be set on its own.

![Settings dialog (kind Blind) with the sun group open](docs/blind-settings.png)

| Group | Settings (default) |
| --- | --- |
| **Sun: when to shade** | `facade_az` (180°; the facade block's direction wins), `az_from` / `az_to` (empty = `facade_az` ∓ 90°, wraps around north), `elev_min` (15°), `sun_min` (250 W/m²), `sun_light_min` (0 = off: light shading below `sun_min`), `t_max_min` (25 °C highest temperature of the next hours), `t_room_min` (24 °C), `sunlit_min` (0.1 of the glass in direct sun; 0 = ignore), `t_on_min` (10 min), `t_off_min` (30 min) |
| **Position and slats: how to shade** | `pos_shade` (0 %), `tilt_track` (on: slats follow the sun), `tilt_shade` (25 %, with `tilt_track` off), `tilt_light` (25 %), `slat_ratio` (0.9), `slat_deg_closed` (80°), `slat_deg_open` (−80°), `tilt_margin` (5°), `tilt_min` (0 %), `tilt_max` (50 %), `tilt_step` (10 %), `t_tilt_min` (10 min) |
| **Heat and winter** | `t_heat_min` (0 = off: heat mode from this temperature), `tilt_heat` (30 %), `heat_gain` (0.5; 0 = off), `t_heating_min` (30 min) |
| **Wind** | `wind_max_present` (55 km/h), `wind_max_absent` (40 km/h), `t_wind_presence_min` (30 min), `t_wind_min` (20 min), `t_wind_fail_min` (30 min; 0 = off) |
| **Presence, door and manual** | `t_door_min` (5 min), `t_release_min` (60 min), `t_away_min` (5 min), `auto_on_end` (off: on = a manual move all the way up (100 %) ends the manual position like a press on `auto`), `elev_night` (0° = sunset; −6° = civil dusk: night for the release rules below) |

No wind data: when `gust` is wired but invalid (a weather station that is unavailable) or `wind_ok` is 0 (the gust forecast could not be fetched or has no values) for `t_wind_fail_min`, the blinds go up as with strong gusts, with a push message (`texts` `wind_fail`) and the reason "Wind guard: no wind data for 35 min, up"; they come back `t_wind_min` after valid data. The gust forecast has `max_age_min` 180: a weather entity that has not reported for 3 hours counts as failed, although its old forecast still covers the next hours. A weather station instead of the forecast: an `IN_REAL` on its gust sensor (km/h) with `stale_min` (e.g. 10) into `gust` and its `VALID` into `wind_ok`, the forecast block deleted; then a station that stays available but stops sending counts as failed too. A gust input that is not wired (the Bundle input keeps its constant 0) never counts as failed. The template says this in a large note above the blocks: without any wind source, delete the gust block, else the blinds go up after 30 min.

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
| ![Balcony / facade dialog, 21 Dec 11:00](docs/facade-morning.png) | ![Balcony / facade dialog, 21 Dec 14:00](docs/facade-midday.png) |

![The example plan: Bundle, Balcony / facade and Settings blocks shared by two blind blocks](docs/facade-plan.png)

Slat scale: with the default (preset `two_way_80`) 0 % and 100 % are closed (the slats turn both ways) and 50 % is horizontal, the most open setting; for slats that only go from closed (0 %) to open (100 %) choose `one_way_80` (`slat_deg_open` 0, `tilt_max` 100, the tilts doubled). Winter mode: put `heating` into `env` (switch, valve or demand %; on or > 0 = heating); while it is on and `t_heating_min` after, every shading tilt (slats following the sun, light shading, heat mode) opens by `heat_gain` of the way to `tilt_max`: `tilt + (tilt_max − tilt) · heat_gain`, so the sun warms the room; privacy, wind and door are not affected, new angles still follow `t_tilt_min` / `tilt_step`.

<a id="energy-pv-surplus"></a>
## Energy: PV surplus and load priority

Three blocks in the library section **Energy** switch loads (heating rod, heat pump boost, wallbox, pool pump) on PV surplus in a fixed priority order and count energy and costs. The template **PV surplus: loads in priority order** (`builtin_energy_surplus`, example `examples/energy_surplus.json`) wires them together.

| Value | + | − |
| --- | --- | --- |
| Grid power `GRID` (meter total) | import | export |
| Battery `BAT` | charging | discharging |
| `SURPLUS`, `BUDGET`, `REST` | available | missing |

- **`POWER_BALANCE`** turns the grid power into the surplus: export + `ALREADY` (what the controlled loads draw now) + a share of the battery charging power − `RESERVE`, averaged over `avg_s` (60 s). `BUDGET` = the surplus (≥ 0) + `IMPORT_MAX` (grid power the loads may use, e.g. later at a cheap price). A stale or missing meter value makes the outputs invalid and the loads shed.
- **`LOAD_SWITCH`** switches one load: on when its `BUDGET` covers `P` for `on_delay_s`, off when it is short by more than `hyst_w` for `off_delay_s`, with minimum on and off times. `REST` (= `BUDGET` − its power) goes to the next load, so **the order of the chain is the priority**: the first load gets the surplus first, a higher load that needs the power takes it and the lower ones shed after their delays. While a load waits to switch on it already reserves its power in `REST`, so a lower load does not grab the power while the budget rises. `EN` false switches off at once (thermostat, tank full), `FORCE` switches on regardless of the budget.
- **`PRICES`** reads dynamic electricity prices of today and tomorrow (Tibber and Nord Pool core through their actions, other sensors such as EPEX Spot, ENTSO-E or aWATTar from their attributes) as one series in ct/kWh, 15-minute to hourly. Outputs the current all-in and market price, today's min / max / mean, whether tomorrow is known and whether the market price is negative, and the market price as a series (`SPOT_SERIES`, for the planners); `adder` / `adder_program` (grid fee, time-dependent) and `vat_pct` make the all-in price. In a backtest the recorded sensor state is the series, tomorrow known from 13:00. Only the Tibber and Nord Pool formats are checked against the HA code; other attribute formats are read generically.
- **`PRICE_WINDOW`** (cheapest hours) runs a load for `DURATION` hours in the cheapest 15/30/60-minute chunks of a daily window (`from`-`until`, also over midnight), counting the time already run; optional one contiguous run (kept once started), a price cap `max_price`, `free_below` for extra runs at very low prices and `ensure` (use chunks whose price is not yet known so the run time is reached). Settings via a Settings block of kind `price_window`. Outputs `ACTIVE`, the current chunk's price and rank, the next start, the time still needed and the plan.
- **`ENERGY_COUNTER`** integrates a power to kWh and, with a price in ct/kWh, to costs: total, today and yesterday (`count` positive = import only, negative = export only). It also works in a backtest.
- **Planner core** (for planner blocks, see [docs/energy-planner.md](docs/energy-planner.md)): a shared 36 h stage grid, a cost ledger per planner (prices, PV, base load, feed-in, §14a cap, power already taken by higher-priority planners) and dynamic programming over the storage state; long solves run in an executor thread, simulations compute them inline.

Why the chain does not oscillate: a load switching on lowers the export, which would lower the surplus and switch it off again. `ALREADY` adds the power of the running loads back, so the balance stays the same; wire the sum of the loads' `P_ON` back to `ALREADY` with a delayed wire (dashed, one cycle later), or better a power meter per load (then no delay is needed). The averaging over `avg_s` and the delays ride through clouds; the minimum times protect compressors and contactors.

Shared settings: one **Settings** block (`CFG`) of kind *Power balance* for the balance, one of kind *Load* for all loads of the chain; a value set on a single block (its dialog section "Settings (override)") wins.

- **Meter direction:** with export the grid power must be negative. If a current transformer is mounted the other way round, set `invert` in the Settings block instead of rewiring.
- **§14a (Germany):** wire the control box contact to `LIMIT`; while it is on, the grid share of the loads (`IMPORT_MAX`) is capped at `LIMIT_W` (4200 W total). PV surplus stays free. The hard-wired cut-off of the control box and the safety devices (STB, thermal protection) stay in hardware.
- **Shelly Pro 3EM:** two templates read the meter directly: **Shelly Pro 3EM (Modbus)** (Modbus TCP every 2 s: total and phase power, energy counters; enable Modbus in the Shelly settings) and **Shelly Pro 3EM (HTTP RPC)** (`EM.GetStatus` every 5 s). Both are **untested on a device**: compare the values with the Shelly app before relying on them. The Home Assistant Shelly integration's power sensor works with `IN_REAL` as well.

### Devices: heat pump, heating rod, wallbox, battery

Device blocks are members of the same chain (`BUDGET` in, `REST` out) or decide a mode; their settings come from a Settings block of the device's kind (*Building*, *Heat pump*, *EV charger*, *Battery*, *SG Ready*, *Multi-stage drive*, each with presets), a value set on the block wins. Heat-pump presets by heat output at A-7/W35: 5 kW (small / passive house), 7 kW (new build 150–200 m²), 10 kW (renovated 150–180 m²), 14 kW (partly renovated 200–250 m², radiators); they are starting points, the size comes from the heat-load calculation (DIN EN 12831).

- **`SG_READY`** maps lock / boost / force requests to the two SG Ready contacts (1 lock = 1:0, 2 normal = 0:0, 3 boost = 0:1, 4 force = 1:1; `swap` for the other wiring), with hold times that protect the compressor and limits for economic locking (single lock, pause, daily budget). The legally relevant lock of the grid operator (§14a) stays hard-wired. `ROOM_OFS` gives the room thermostats +`boost_room_k` (1 K) during boost / force, −1 K with `COOL` in the cooling season, so the rooms store heat (or cold) too. `boost_room_k` is the only room raise setting; the planner and `HP_SIM.ROOM_OFS` use it. Add it to a room setpoint with a `REF_IN_REAL` whose `default` is 0, so a missing offset never invalidates the setpoint, or per room with **`ROOM_RAISE`** behind `SETPOINT_LEARN` (own raise per room, cap, sun / overheat guard, only long boost blocks, learner paused). Safety: hard vetoes (room / tank minimum, frozen sensor, stale data, compressor minimum run / off), the utility lock `EXT_LOCK` (state 1 at once, only ever OR-ed, counted into the budget), §14a `LIMIT` (no boost, never a lock), `floor_heating` (never state 4), `contacts` bwp / swapped, `sg_states` (never an unsupported state), `lock_is_evu` (lock shares the utility terminal); locks and state 4 are off by default. Brand presets of the *SG Ready* settings for Viessmann, Vaillant, Bosch/Buderus, NIBE, Mitsubishi, Stiebel Eltron, Panasonic, Daikin, Samsung, LG, IDM, Lambda, Luxtronik (Alpha Innotec / Novelan), Kermi, Ochsner and Wolf (EEBUS) set the contact mapping, supported states and installer notes (table in `docs/energy-planner.md`). Wire the lock relay so it drops out by itself after 2 h (Shelly auto off, see `docs/energy-planner.md`).
- **`STAGES`** (*Multi-stage drive*) runs a drive with up to four stages: heating rod elements on contactors, pump or fan speeds, compressor or ventilation stages, or one stepless controller (0–100 %). `switching` *cumulative* (stage k = Q1…Qk, e.g. 3 × 1 kW), *selector* (one output per speed) or *binary* (every combination: 500/1000/2000 W give 0–3500 W in 500 W steps). In the chain it takes the largest stage that fits `BUDGET` and passes `REST` on; with `DEMAND` wired it follows a demand in % or a stage number instead (pumps and fans not driven by surplus). Up/down delays, hold time, minimum on/off time per output, a limit of switch-ons per hour (wear), a temperature limit with hysteresis, `FORCE` and §14a `LIMIT` (which always wins: reductions at once). Presets: heating rod 3 × 1 kW, heating rod binary, pump 3 speeds, fan 3 speeds, analog. For heating rods use contactors (AC-1), keep the safety temperature limiter hard-wired, no single-phase element above 4.6 kVA, burst-fire instead of phase-angle controllers.
- **`EV_CHARGER`** sets the charging current and 1/3-phase switching: modes off, PV only, min + PV, fast, planned (fast while `PLAN`); start/stop delays, minimum times, phase switching with a charging pause before and after, §14a cap for fast and planned charging, measured power (a 1-phase car on a 3-phase box), full detection.
- **`EV_PLAN`** (*EV charging plan*) plans when to charge: the cheapest 15-minute and hourly stages over the price and PV forecast that bring the car to its target state of charge (or kWh) by the departure time, with the wallbox's minimum and maximum power, phases and a cost per charging start. PV surplus counts at the lost feed-in, grid energy at the price. `ACTIVE` drives `EV_CHARGER` mode 4 (`PLAN`); `OK` false when the time is too short; `USED` passes the planned power to the next planner. Without a departure it plans surplus only.
- **`THERMAL_PLAN`** (*Heat-pump plan*) plans the SG Ready state of a heat pump for the next 36 hours over the price, PV and weather forecast: it stores heat in the rooms and the hot-water tank in cheap hours (boost) and locks the heat pump in dear ones, while the room stays in its comfort band and the tank above its minimum; the SG Ready rules (hold times, lock limits, daily lock budget) are kept. The model is the same *Building* and *Heat pump* settings as `HP_SIM`. It detects the season itself from the outdoor forecast and the heating limit (*Heizgrenze*, default 15 °C) with hysteresis; outside the heating season it plans hot water only, `COOL` forces cooling. `LOCK` / `BOOST` / `FORCE` drive `SG_READY`; `COST`, `SAVING` and `PLAN` show the expected result; `USED` passes the planned power on to the battery planner. How much it saves depends mostly on the day's price spread and on whether the heat pump may be locked: in simulation, counted fairly (end state and comfort included), 1–3 % of the heat pump's energy cost on ordinary winter days with lock, under 1 % with boost only, 4–6 % on very volatile days, more with PV surplus; see [How much does it save?](docs/energy-planner.md#how-much-does-it-save) and `scripts/energy_savings.py`.
- **`BATTERY_STRATEGY`** outputs a battery mode (0 self-consumption, 1 charge from the grid, 2 hold) from the state of charge and the price series: charge in the cheapest hours before an expensive peak when the price gap beats the losses, hold the charge through cheaper hours when it cannot cover the whole peak, charge at negative prices; `WHY` names the rule. Grid charging needs `grid_charge` and the MiSpeL option *delimitation*, or *flat* with `pv_kwp` (*flat* without it acts like *exclusive*). *exclusive* is the default, so price arbitrage from the grid is off out of the box; check the MiSpeL rules for an EEG-funded PV system first. The MiSpeL accounting (flat: yearly feed-in budget of 500 kWh per kWp; delimitation: green/grey share of the charge) is not implemented yet; the heuristic never discharges the battery into the grid. Under §14a `LIMIT` the charge power is at most `LIMIT_W` (below 100 W: hold). Mapping the mode to an inverter is plan wiring. With a PV forecast at `PV` the block plans instead (dynamic programming over the state of charge for the next 36 h): it weighs prices, PV surplus, the lost feed-in, conversion losses and a wear cost per discharged kWh, can also block charging (mode 3) or export (mode 4, only with `allow_export`), does not discharge while `EV_PLAN` charges the car from the grid (unless `ev_from_battery`), and reports the expected `SAVING`.

**Simulators** for tests, test rigs and simulations (models, not drivers; `time_scale` > 1 runs faster than the clock):

- **`HP_SIM`**: heat pump, hot-water tank and house from the *Building* and *Heat pump* settings, driven by the SG Ready contacts: DHW priority, modulation and cycling, minimum times, boost/force setpoints and electric heater, outputs electric power, heat, room / tank / flow temperature and COP. It uses the thermal model below; a 48 h check keeps it within 0.2 K room, 3 K DHW (mean) and 5 % energy of the planner's 15-min slot model.
- **`EV_SIM`**: a car that takes the offered current (car phases and maximum current, ramp, taper above `taper_soc`), drives away by a weekly program and comes back with `trip_kwh` less, faults for 60 s on a phase change under load.
- **`BAT_SIM`**: a home battery that regulates self-consumption itself and follows the strategy mode (also no charge and export), with limits, efficiency and standby loss; `GRID` closes the household balance.

## Examples

`examples/` contains importable plans (plan list → import JSON); a note on each plan explains how it works:

- `presence_simulation.json` – presence simulation on test helpers: while "away" is on, a living room light switches randomly in the evening (`RANDOM_SWITCH`) and a hall light goes on and off at fixed times plus a random delay (`RANDOM_DELAY`).
- `python_block.json` – Python block that keeps the last n values of a test value in its state and writes their mean (needs "Allow Python code blocks").
- `python_led_udp.json` – Python block that computes a slowly rotating rainbow for addressable LEDs or light segments; a `NET_UDP` block sends it straight to a controller in the local network (WLED realtime protocol as hex bytes or a JSON message to adapt; needs "Allow Python code blocks", no imports).
- `notifications.json` – central notification plan: other plans send texts or data (title, message) to the message channels `push_a`, `push_b` or `push_all` (and `*_data`); a Python block routes each new message to `notify.send_message` for person A, person B or both and ignores empty ones (needs "Allow Python code blocks").
- `light_evening_morning.json` – evening dimming and morning light with a Python block: from sunset the light dims evenly from the brightness it has then down to 5 % at 22:00, from sunrise it goes up to 30 % within 15 min in a chosen color; only while the light is on, a manual change stops the ramp (needs "Allow Python code blocks"; also a template). The Python code is stored as a list of lines, so it reads well in the JSON file.
- `light_color.json` – light color with the `RGBWW` block: cold white by day, warm white with an amber tint after sunset (`SUN` → `B2R` → two `SEL` for the white channels), brightness from a number entity; `LIGHT` goes into `OUT_DATA` with `light.turn_on`.
- `light_scenes.json` – light scenes as data constants (JSON/YAML), picked by a scene number with `SEL_DATA`; a Python block turns one of them into a slow colour wheel and `OUT_DATA` calls `light.turn_on` with the result (needs "Allow Python code blocks").
- `energy_surplus.json` – PV surplus on test helpers: `input_number.yaac_test_grid` (grid power in W, negative = export) drives three loads in priority order (boiler, heat pump boost, plug) written to `input_boolean.yaac_test_boiler` / `_hp` / `_plug`; `input_boolean.yaac_test_limit` is the §14a signal; import cost and feed-in revenue of today are exposed as sensors. See [Energy](#energy-pv-surplus).
- `energy_house.json` – simulated house with PV, home battery, electric car and heat pump (simulation only: EV_SIM, BAT_SIM and HP_SIM stand in for the devices): `EV_PLAN` plans the car to 80 % by 07:00 in the cheapest hours and drives `EV_CHARGER` (mode 4, PV surplus otherwise), `THERMAL_PLAN` plans the heat pump next (`TAKEN` = `EV_PLAN.USED`, SG Ready through `SG_READY` to `HP_SIM`, outdoor forecast on `tfc`), `BATTERY_STRATEGY` plans the battery with dynamic programming after both (`TAKEN` = `THERMAL_PLAN.USED`, car + heat pump). Test helpers `input_number.yaac_test_pv` / `_load` / `_tout` in, `yaac_test_ev_amps` / `yaac_test_bat_mode` out; set the price sensor, the PV forecast (W) and the weather entity on `prices` / `pvfc` / `tfc`.
- `blind_automation.json` – blind automation for two blinds of a room, one Python block per blind (same code as the template "Blind automation") sharing a Bundle block `env` (room sensors), a Balcony / facade block and a Settings block `cfg` (kind Blind, preset two-way slats; only the deviations: shading from 200 W/m², light shading from 60 W/m², elevation ≥ 10°, any highest temperature): shading with slats that follow the sun (as open as possible while direct sun stays out, so plants still get light; new angles at most every 10 minutes), a shared Balcony / facade block (ceiling, walls, windows; example measurements, sun preview in its properties; the left blind is window 1, the right one window 2) so only direct sun on the glass counts, manual override, balcony door only on the left blind, privacy and wind guard with push messages to the channel `push_all_data`, release after an hour without presence or when nobody has been home for 5 minutes; in manual mode and before the first switch point the block outputs nothing, so a restart never moves the blinds (needs "Allow Python code blocks"; replace the example entities).
- `block_types.json` – block type "Smooth + alarm" (PT1 smoothing, alarm after 10 s above a limit) used twice with different limits; importing it also creates the type.
- `areas.json` – areas with named area inputs and outputs: "Smoothing" (open) smooths a test value with PT1, "Limit & alarm" (collapsed, shown as one block) limits it and raises an alarm above 70 with hysteresis.
- `ramp.json` – simple ramp on test entities: the output follows the input at +2/s up and −5/s down.
- `sollwert_aussentemperatur.json` – room setpoint 23 °C at ≤ 6 °C down to 19 °C at ≥ 26 °C outdoor temperature (mean of 12 h history + 12 h forecast), with ramp; manual changes at the thermostat pause the automation for 4 h, writes only in mode `heat`.

To let an LLM (Claude, ChatGPT, …) write a plan or a snippet for you, give it [docs/llm-plan-authoring.md](docs/llm-plan-authoring.md) together with your request.

## Installation

### HACS

[![Open your Home Assistant instance and open the repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=schwabo-deluxe&repository=yaac&category=integration)

1. Click the button above, or search for *YAAC* in HACS.
2. Download *YAAC* and restart Home Assistant.
3. Settings → Devices & services → *Add integration* → **YAAC**.

[![Open your Home Assistant instance and start setting up YAAC.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=yaac)

**Pin the version** on installations you look after for others: install a tested release
(HACS → YAAC → ⋮ → Redownload → choose the version), never let an automation install updates,
and skip offered versions until they are tested. The remote status reports the installed version
(`versions.yaac`), so a collector can raise an alarm when it differs from the approved one.
Details: [docs/update-flow.md](docs/update-flow.md#pin-the-yaac-version).

### Manual

Copy `custom_components/yaac` to `<config>/custom_components/yaac`, restart HA, add the integration.

**YAAC** then appears in the sidebar (administrators only).

## Removal

1. Settings → Devices & services → **YAAC** → ⋮ → *Delete*. The panel, the YAAC entities and devices (exposed outputs, manual controls, load sensor) and all running plans are gone; entities the plans wrote to keep their last value.
2. Remove *YAAC* in HACS (or delete `<config>/custom_components/yaac`) and restart Home Assistant.

The plans, block types and snippets stay in `<config>/.storage/yaac.plans` (retained block states in `yaac.plans.retain`), so adding YAAC again brings them back. Export the plans you want to keep, then delete these two files to remove everything.

## Write protection for testing

The integration option **"Only write to *.yaac_test_* entities"** (`dev_only_test_entities`, default: on) lets plans write only to entities whose ID contains `yaac_test_`, e.g. `input_number.yaac_test_out`. Other targets are blocked and shown as a warning on the plan. Turn the option off in the integration options for production use.

## Devices and entity names

YAAC creates one service device **YAAC** with the diagnostic sensor **Compute load** (compute time of all running plans in % of one CPU core; disabled by default for new installations, enable it under the device if you want it). The integration option **"Group exposed entities"** (`expose_device`) decides where the sensors and manual controls of your plans go:

| Option | Device | Friendly name |
| --- | --- | --- |
| No device (default) | none | your exposure name, e.g. "Room temperature"; manual controls "Living r OUT manual" |
| One device per plan | a device named after the plan (linked to YAAC) | "Living Room temperature"; manual controls "Living r OUT manual" |
| One YAAC device | the YAAC device | "YAAC Room temperature" |

Changing the option keeps unique ids and entity ids (also the ones you renamed); only the device and with it the name prefix change, and devices no longer needed are removed. Entities created later get their entity id from the device name and their own name, as usual in Home Assistant. Manual controls are named in the HA language ("… manual" / "… manual value", German "… Hand" / "… Handwert"); entity ids of existing installations stay as they are.

## Event log and HA logbook

YAAC keeps a log of what it did: every write to an entity (old → new value and what triggered it: an entity change, a timer, the cycle, the plan start, manual mode, a force or an online change), writes blocked by the write protection, writes the target refused, manual mode and force changes, online changes, plan start/stop/error/last working version, saves and block errors. It keeps the last 2000 entries or 1 MB (entries as JSON), whichever limit is reached first, and counts the writes per plan and per entity (total and last hour). Both limits are integration options (**Event log: maximum entries**, 100–50 000, and **Event log: maximum size (MB)**, 0.1–20); a change applies at once (a smaller limit drops the oldest entries and saves the log), the plans keep running and the write counters are not affected. The log survives restarts: it is saved at most once a minute while new entries come in (no write per event, kind to SD cards) and when Home Assistant stops or YAAC is unloaded (`.storage/yaac.plans.events`).

Each write also shows up in the Home Assistant **logbook**: "YAAC: plan "Living" wrote 21.5 to climate.living (outdoor temperature changed)", and the state change of the target is marked as caused by it.

**Console in the panel:** the button at the top right of the canvas opens the console with two tabs. *Events* shows the event log live (newest first), filtered by plan, entity and kind; *Pause* holds new entries back (and counts them) until you resume, *Clear* empties the log. Clicking an entry opens its plan and selects the block (for a block inside a block type, the instance). *Home Assistant log* lists the warnings and errors of the HA log that name an entity of the open plan; while there are unread ones the button turns into a warning sign. The plan list of the websocket API (`yaac/plans/list`) includes the write counters of each plan; the log itself is available as `yaac/log/get`, `yaac/log/subscribe` (backlog, then batches of new entries) and `yaac/log/clear` (admin only, like all YAAC commands).

## Python code blocks

The block **PY** (library → Code) holds a few lines of Python with its own inputs and outputs. Each port has a name (a Python identifier) and a type: BOOL, REAL, INT, TEXT (a string) or DATA (JSON-like: dicts and lists of strings, numbers, booleans and `None`, nested). TEXT and DATA values are limited to 16 KB (as JSON) and only connect to TEXT/DATA ports (code blocks, `OUT_DATA`, `SEL_DATA`, message channels); they cannot be exposed to Home Assistant. A DATA port can be marked as a **bundle** (type "DATA bundle" in the port table, `"bundle": true` in `params.ports`) when it carries a dict of named values: the editor draws bundle pins as small squares and bundle pins and wires in their own colour (cyan) instead of the DATA purple; the type stays DATA, so wiring and type checks do not change. The outputs of Bundle (`PACK`), Settings (`CFG`) and Balcony / facade (`FACADE`) are bundles; a wire takes the colour of its source.

```python
# inputs: temp (REAL), window (BOOL)   outputs: heat (BOOL), info (TEXT)
vals = state.setdefault("last", [])
vals.append(temp)
del vals[:-10]                          # mean of the last 10 values
mean = sum(vals) / len(vals)
heat = mean < 20.5 and not window
info = f"mean {mean:.1f} °C"
```

- Inputs and outputs are variables of the same name. An output the code does not assign keeps its last value.
- Also available: `state` (a dict that survives restarts, JSON values only), `dt` (seconds since the last run), `now` (epoch seconds of the engine clock, so the backtest is reproducible), `wake(seconds)` (run again later, at least 0.1 s), `log(...)`/`print(...)` (HA log, info level, at most 10 lines per run) and `math`.
- The full language is allowed: `def`, `class`, `lambda`, `try`/`except`, `for`/`while`, comprehensions. Without the import option `import`, names and attributes with double underscores (`__class__`) and `str.format` are refused, and only safe builtins exist (no `open`, `eval`, `exec`, `getattr`, `globals`).
- **What an invalid input does** is set per input: *skip* (default; the code does not run and the outputs are invalid, like other blocks), *none* (the code runs with `None`), *last* (the last valid value, `None` if there was none) or *default* (a configured value).
- **Limits** (defaults; each block can deviate after a confirmation in the editor, within the hard maxima in brackets): 20 ms per run (1000), 3 runs in a row over that time (100) or a single run over 200 ms (5000) switch the block off until the plan is restarted, 100 000 loop iterations and function calls per run (10 000 000). These protect Home Assistant, since the code runs on its event loop.
- **Code length and ports** (default 4000 characters, 4 inputs and 4 outputs) only keep a block readable: the editor shows "n of max characters" and adds no port beyond the limit, and both can be raised under Limits without a confirmation and without a maximum. The engine does not check them, so plans with more ports or longer code (e.g. blocks made with the earlier default of 8 ports) load, import and run unchanged; opening such a block in the editor raises its limit to what it has. What remains is the size of a plan as a whole: a save goes through one websocket message of at most 4 MB (Home Assistant's limit), and the plan versions keep about 8 MB in total.
- An exception in the code puts the block into status error with the line and message (shown in the online view, logged once), its outputs become invalid and the plan keeps running. A syntax error or a refused construct is reported with its line when the plan is saved.

**Editor:** drag **PY** from the library (category Code) and double-click it. The properties show the code in an editor with Python highlighting, line numbers, bracket matching and Tab indentation (loaded on first use), the inputs and outputs as a table (name, type, what an invalid value does, default value, order, a short description shown as the port's tooltip and in the block help) and the limits (collapsed). **Check** runs the server check without saving and marks faulty lines; a click on a line in the list jumps there. Renaming a port keeps its wires, removing it or changing its type removes the wires that no longer fit (one undo step). Applying runtime limits that differ from the defaults asks for a confirmation first (code length and ports do not). Constants at unwired inputs are set below the code; TEXT and DATA constants are edited in the properties (DATA as JSON). In online mode the block shows its error text above it, TEXT/DATA values are shown shortened (full value in the tooltip) and can be forced.

**Integration options:** code blocks only run when **Allow Python code blocks** is on (off by default). While it is off, plans with code blocks can be edited, saved, exported and imported, but not enabled or started (validation error). **Allow imports in Python blocks (advanced)** additionally allows `import` and double-underscore attributes; turning it on asks for an explicit confirmation. Network and process modules (`socket`, `ssl`, `http`, `urllib`, `requests`, `aiohttp`, `asyncio`, `subprocess`, `multiprocessing`, `importlib`, …) stay refused even then, with an error that points to the network blocks: a Python block computes the message, `NET_HTTP`, `NET_UDP`, `NET_MQTT`, `NET_WS` or `NET_TCP` sends it. So a backtest or simulation never reaches outside and network access is visible on the canvas. In a backtest or simulation only side-effect-free modules can be imported and `open()` is not available.

**Safety, honestly:** the code runs inside the Home Assistant process with its rights. The checks and limits prevent accidents (an endless loop, slow code, a typo that reaches into Python internals); they are **not a sandbox**, CPython cannot be sandboxed reliably. With imports the code can read and write any file (including `secrets.yaml`) and call anything in Home Assistant, and a blocking call (`time.sleep`) freezes Home Assistant until it returns; the time limit only notices it afterwards. Even without imports a single slow expression (`10 ** 10 ** 8`) blocks until it is done. The panel and the websocket API are for administrators only, and an administrator can install arbitrary code anyway; the new risk is foreign code in imported plans, snippets and block types: read the code before you enable such a plan. Importing a plan with code blocks names them in the import message, and the toolbar shows "Python off" while a plan with code blocks is open and the option is off.

## Diagnostics

**Settings → Devices & services → YAAC → ⋮ → Download diagnostics** creates a file for bug reports: YAAC version, options, per plan its status, error, revision, block count per type, write counters and last working revision, the block types and where they are used, the compute load, open repair issues, the write counters, the last 200 event log entries and the number and size of the stored plan versions. The plans themselves (blocks, wires, entity ids, comments) and their stored versions are only included when the integration option **Include full plans in diagnostics** is on (off by default; changing it does not restart the plans). The remote status token and signing secret are redacted; the home coordinates are not included.

## Remote status (maintenance)

For installations looked after by a maintenance provider: the integration option **Remote status** (off by default) posts a health report over HTTPS to the provider's collector, a heartbeat every interval (default 15 min) and an extra report at once when a plan or block runs into an error or a repair issue opens (at most one extra report per 5 min). The settings on the next options page: collector URL (https only), customer ID, token (bearer header) and signing secret (HMAC-SHA256 signature of every report). The report contains versions, pending updates, plan states and errors, open repair issues, the IDs of unavailable entities used by plans, event counts, the age of the newest backup and the uptime; **no entity states or values and no presence data**. It works while plans are broken, never blocks them, and the diagnostic sensor **Remote status** shows the result of the last attempt (`last_ok`, `last_error`). Field-by-field description and the signature scheme: [docs/remote-status.md](docs/remote-status.md).

**Update check and plan backup.** On the remote status options page, **Update check and plan backup** (off by default) adds the installed and latest version of every pending update to the report and backs up the plans automatically as soon as a new update is pending (once per new version, after 30 s). The actions **YAAC: Back up plans** (`yaac.backup_plans`) and **YAAC: Restore plans** (`yaac.restore_plans`, file name from `<config>/yaac_backups/`; the current state is backed up first, YAAC reloads) are always available; a backup holds plans, block types, snippets, last working versions and the revision history, the newest 20 are kept. The report also carries `tailscale_connected` (Tailscale add-on started, from the Supervisor; null without it). `scripts/plan_backup.py` restores on the files with HA stopped, for a rollback to an older YAAC. Details: [docs/update-flow.md](docs/update-flow.md).

## Repairs

A plan that stopped with an error shows up under Settings → System → Repairs (severity error), a plan that runs its last working version instead of the saved one as a warning. The message disappears when the current version runs again, or the plan is disabled or deleted.

## Usage (short)

| Action | How |
| --- | --- |
| Insert block | drag from the library |
| Move | drag; the block under the pointer snaps its ports onto the raster (hold `Alt` for the fine grid) |
| Insert next block | click an output (edit mode) or select a block and press `Shift+Enter`, type to search, Enter (or click) adds it right of the output, wired, and the search moves on to the new block; it also opens after dropping a block from the library; arrow keys pick, Esc closes |
| Wire | drag from output to input (or vice versa) |
| Move a wire segment | select the wire, drag the grip on the segment (double-click = automatic); a branched wire can be dragged past nearer targets, they branch off along the way |
| Properties | double click or Enter |
| What do the inputs, outputs and parameters do? | properties → `?` in the header |
| Label an area of the sheet | library → "Area", double click to set the title, drag the bottom-right corner to resize; dragging the area takes the blocks inside it along |
| Rename block id | properties → click the id below the title |
| Negate BOOL input | double click on the input |
| Pan | two-finger scroll on a touchpad, middle mouse button or Space + drag |
| Zoom | mouse wheel, pinch on a touchpad or Ctrl + scroll |
| Fit | `F` |
| Arrange | `A` or "Arrange" (click again for the next variant) |
| Save | `Ctrl+S` |
| Old versions of a plan | right-click the plan → "Versions…" (or the clock button): *Show* (read-only, `Esc` closes) or *Restore* |
| Restore a deleted plan | navigator → "Deleted plans" → click it (it comes back disabled) |
| Force / manual (online) | click an output |
| Move blocks (online) | drag them (positions only); save as usual, the plan keeps running |
| Manual (editor) | properties → manual mode |
| Add / rename sheet | `+` in the tab bar / double click the tab |
| Switch a sheet off / on | right-click the tab (or the sheet in the navigator) → "Switch sheet off"; online too |
| Move selection to another sheet | tab bar → "Move selection to …" |
| Jump to reference target | click the label below the page reference or jump mark |
| Wire ↔ jump mark | right-click (long press) a wire → "Replace with jump mark"; a jump mark → "Wire jump mark again" |
| Save snippet | select blocks → snippet button in the toolbar |
| Insert snippet | library → "Snippets", drag or click |
| Save area as block type | area properties → "Save as block type…" |
| Edit block type | double-click it in the library, or instance properties → "Edit block type" |
| Look inside an instance (online) | double-click the instance; `Esc` or the bar at the top goes back |
| Insert template | library → "Templates", drag or click, then pick the entities of the red-marked blocks |

### Touch

| Action | How |
| --- | --- |
| Pan / zoom | drag the empty canvas with one finger (or anywhere with two), pinch; double tap zooms in |
| Fit | the fit button below the canvas: on a small screen it shows the plan readable from its top-left corner, tap again for the whole plan |
| Edit | the lock button in the toolbar (a touch-only device starts view-only; the choice is remembered); online it decides whether a drag on a block moves it or pans |
| Select / move | tap a block; drag it |
| Wire | drag from a port and let go near the other one (bigger snap radius), or tap a port and then the other one |
| Context menu | long press a block, port, wire or the empty canvas (properties, copy, duplicate, delete, negate, next block, paste, select all, select area, arrange, fit); long press in the plans drawer for the plan menu, on a sheet tab for the sheet menu (show, rename, switch on/off, delete) |
| Insert block | open the library drawer and tap a block: it lands in the middle of the view |
| File and edit commands | ⋯ in the toolbar |

### Groups, plans, sheets, page references

The navigator on the left shows **group ▸ plan ▸ sheets**. The group is set in the plan settings (e.g. "Globale Regelungen", "Raumregelung"). A plan runs on its own; its sheets are just pages for structure.

**Switching a sheet off:** right-click (long press) a sheet tab or the sheet in the navigator → "Switch sheet off", or the checkboxes under "Sheets" in the plan settings. An off sheet behaves like a stopped plan, limited to that sheet: its blocks do not run at all (no computing, no timers, no Python runs) and nothing leaves it: no entity writes (`OUT_*`), no service calls or notifications (`OUT_DATA`), no network sends (`NET_*`), no messages. Its values are invalid wherever they cross sheets: blocks on other sheets wired to it see invalid inputs, and its page references (`REF_OUT_*`) count as not running, so `REF_IN` elsewhere is invalid. Exposed sensors and manual controls behave as for a stopped plan. The tab and the navigator entry show it struck through with an "off" badge, and a banner over the canvas offers to switch it on again. Switching a sheet on starts it like a plan start: retained states (timers, latches, Python `state`) continue where they were when it was switched off, and its outputs send under the start rules (only when they differ from the entity or the last sent data, manual mode). In edit mode the switch is an undoable change saved with the plan; online it is applied at once without a restart. Each switch is a new plan revision ("Sheet switched on/off" in the versions) and an event log entry. Simulation, backtest and replay use the sheets as saved.

Drag a plan onto another group to move it (or onto "new group" at the bottom). Right-click a plan for open, rename (also double-click), settings, versions, copy, export, enable/disable and delete; right-click a group for a new plan in it or to rename the group; right-click the empty area for a new plan or import. Renaming and moving do not restart a running plan.

**HA log:** when Home Assistant logged warnings or errors naming an entity of the open plan (e.g. a rejected setpoint), a warning sign appears at the top right of the canvas. Click it for the entries; clicking an entry selects the block using that entity.

**Jump marks** connect signals across sheets inside one plan and behave exactly like a wire: `JUMP_OUT` (a tag pointing right) takes a value under a name, every `JUMP_IN` (notched tag) of the same plan with that name delivers it. The engine turns them into wires when the plan loads: same computation, TEXT/DATA keep their value, the loop check sees them, simulation and backtest run them. One `JUMP_OUT` per name and plan; a missing or second source is a save error. Both ends share a colour taken from the name; hovering or selecting one highlights its counterparts, the label below jumps to them. Right-click (long press) a wire → "Replace with jump mark" puts a pair next to its ends; a jump mark → "Wire jump mark again" turns it back into wires (targets on the source's sheet). Moving blocks to another sheet offers to replace the wires it would cut by jump marks. Use jump marks inside a plan and page references between plans.

Page references connect signals across sheets and plans: `REF_OUT` (`---|>`) publishes a value under a name, every `REF_IN` (`|>---`) with the same name receives it. A name may have only one `REF_OUT`. If no source is running, the input is invalid. A BOOL reference delivers every change, so a short pulse arrives: a receiving plan in event mode computes it at once; a plan in cycle mode sees it at its next cycle for one cycle (pulse catching, also for `IN_BOOL`), then the current value, even when the pulse went back in between. No pulse stretching is needed for that; every change is seen, delayed by at most one more cycle. REAL references and inputs take the newest value at the cycle.

TEXT and DATA references (`REF_OUT_TEXT`/`REF_OUT_DATA` → `REF_IN_TEXT`/`REF_IN_DATA`) are message channels: any number of outputs in any plans may share a name, and each new message is delivered to the inputs. Use them to send notifications from all plans to one notification plan (one `OUT_DATA` per phone calling `notify.send_message`). Only changes are messages: the value at a plan start is not sent, a stopping sender sends nothing, and a restarted receiver waits for the next message. A sender sends the same message twice in a row once; different senders, or one receiver forwarding to another channel, deliver every message. `mode` decides what a receiver does with messages that arrive at the same time (several senders in one computation) or while it is still busy: `latest` (default) – only the newest counts, of several at once only the last arrives; `fifo` – every message in arrival order, each in a computation of its own; `pipeline` – like fifo, the next one only `gap_s` seconds after the previous one; `first` – the first message, the others within `gap_s` are dropped; `last_pending` – while busy (`gap_s`) only the newest waiting message is kept and delivered when free. At most `max_queue` messages wait (default 20); when full the oldest is dropped and the block shows an error until the queue is empty again. Every delivered message is an event: the blocks wired to `OUT` run again even when it equals the one before. Waiting messages are dropped when the plan stops or the sheet is switched off; nothing arrives while it is stopped or off. Under a `REF_IN` with several senders ("← 3 senders") or a `REF_OUT` with several targets, a click on the label opens a menu of all counterparts (plan / sheet / block) to jump to.

## Actions

| Action | What it does |
| --- | --- |
| `yaac.reload` | Reloads all plans and block types from storage (`.storage/yaac.plans`) and starts them again, e.g. after restoring that file from a backup. Fails with "YAAC is not loaded" while the integration is not set up. |

## Troubleshooting and known limitations

- **A plan does not write to an entity:** the write protection option is on by default and only lets plans write to `*.yaac_test_*` entities; blocked writes show up as a warning on the plan. A write the target rejects (e.g. a setpoint outside its range, an unavailable device) is logged as a warning `yaac: <service> … failed` in the HA log, recorded in the event log and shown in the panel console; the plan keeps running.
- **Plan status "Error" or "Last working version":** the saved version failed when it started or while running; the error is shown at the plan and as a repair issue. With "Last working version" the previous version keeps running until an edited version runs.
- **The panel is missing or outdated:** the panel is for administrators only. After an update, reload the browser page (the panel file is versioned, a stale browser cache can still show the old one for a moment).
- **A manual control (`switch`/`number`) reports "The manual mode of … could not be changed" or "Plan … does not exist":** the plan or block behind it was removed or the plan is broken; open the plan in the YAAC panel.
- **Why did an entity change?** The HA logbook of the entity shows the YAAC write that changed it, with the plan and the trigger; the *Events* tab of the panel console shows the old and new value.
- **Bug reports:** attach the diagnostics download (see "Diagnostics"); turn on "Include full plans in diagnostics" only if the plan is needed to reproduce the problem.
- **Log:** YAAC logs its warnings (failed writes and forecast fetches) under `custom_components.yaac`.
- **Limitations:** one YAAC instance per Home Assistant. Plans run in the Home Assistant process, on its event loop; the diagnostic sensor "YAAC Compute load" (disabled by default) shows their compute load (% of one CPU core). Exposed outputs are updated once per second. The names of exposed outputs are the ones you give them in the editor and are not translated. The backtest needs recorder history for every input; forecasts are replayed as "perfect foresight" from the measured values. Formats may still change before 1.0, export plans before updating.

## Extensions

Other Home Assistant integrations can add templates and block types to YAAC: an integration with `"dependencies": ["yaac"]` calls `async_register_extension(hass, name, snippet_dirs=..., block_types=..., descriptions=...)` from `custom_components.yaac.extensions` during its setup; its templates appear read-only in the template list, its blocks in the block catalog, and the returned callback removes them again. Details and an example: [docs/extensions.md](docs/extensions.md).

## Development

```
frontend/              Lit + TypeScript, Vite (builds into custom_components/yaac/frontend/)
custom_components/yaac/
  engine/, blocks/     HA-free engine and blocks (pytest, FakeClock)
  websocket.py, ...    thin HA layer
tests/engine           engine tests          → pytest
tests/integration      HA integration tests  → scripts/test-ha.ps1
```

Setup, tests, dev page and deploying to a test instance: [CONTRIBUTING.md](CONTRIBUTING.md).

### Thermal model (groundwork for heat-pump planning)

The simulator `HP_SIM` and the planner `THERMAL_PLAN` run it. `engine/thermal.py` holds an HA-free building and heat-pump model: a first-order
building in temperature units (`tau_h` time constant, `k_h` K at full heat, `k_s` K per W/m² of
irradiance, `k_0` internal and neighbour gains, optional floor lag `tau_floor_h`), heat pump COP
(Carnot fraction or datasheet curves, defrost), heating curve, capacity, DHW tank and one
planning slot per SG Ready state. `engine/thermal_id.py` fits the building parameters to history
(least squares on the multi-step simulation error, standard errors, identifiability checks,
held-out validation against "temperature stays").

`scripts/thermal_identify.py` runs the fit on your Home Assistant's history over SSH (read-only;
`.env` as for deploying): hourly statistics of room, outdoor temperature and measured irradiance,
heat input from a duty-cycle statistic (`--heat duty`), the statistic of a mean valve level per
room in % (`--heat valves`, e.g. a template sensor with `state_class: measurement`, kept as long
as the statistics) or the single valve levels' state history (`--heat valves_history`, only as
far back as the recorder keeps states), window-open hours excluded.
It prints parameters, checks and validation per room and for the whole flat and writes JSON and
CSV files; `--load raw.json` re-runs offline. The room table in the script is an example
installation (`--rooms-json` replaces it). A fit counts as usable for planning when the +24 h
prediction error is at most 0.5 K and at most 70 % of the persistence error; otherwise it is
provisional – re-run it once a few weeks of heating data exist.

Changes: [CHANGELOG.md](CHANGELOG.md).

## Status

Draft / pre-release (0.x). Formats and blocks may still change; export plans before updating.

## License

[MIT](LICENSE)
