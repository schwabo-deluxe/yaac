# Changelog

## [Unreleased]

### Added
- Sheets can be switched off: "Switch sheet off" in the context menu of a sheet tab or a sheet in the navigator (long press on touch screens), or the "Sheets" checkboxes in the plan settings. An off sheet is stopped like a stopped plan, only that sheet: its blocks do not run at all (no computing, no timers, no Python runs, no input subscriptions), nothing is sent (no `OUT_*` writes, no `OUT_DATA` service calls or notifications, no `NET_*` sends, no messages), a write waiting for the minimum interval is dropped and retained states are kept as at a plan stop. Its values are invalid wherever they cross sheets: blocks on other sheets fed by its wires see invalid inputs and its `REF_OUT_*` count as not running, so `REF_IN` elsewhere turns invalid. Exposed sensors and manual controls behave as for a stopped plan; forcing a block of an off sheet is refused. Switching it on starts the sheet like a plan start: the same start path with its retained states, outputs compared with the entity states and sent under the start rules (event log trigger "plan start"); a sheet being switched off is logged as trigger "sheet <name> switched off" for the blocks it feeds. Off sheets are struck through with an "off" badge, with a banner over the canvas. In edit mode it is an undoable plan change; online it is sent at once and applied without a restart (`yaac/plans/sheets`, a new revision of kind "sheet"); a save that changes only the sheets of a running plan is applied the same way. Each switch writes an event log entry ("sheet off: <name>" / "sheet on: <name>"). Simulation, backtest and replay follow the saved sheets. Plan format: `sheets[].enabled` (only stored when `false`).
- Simulation from now can take over the block states of the running plan (timers, counters, latches, ...: "States: from the running plan" in the simulation bar, `yaac/sim/subscribe` `states: "live"`), so it continues where the live plan is instead of starting with fresh timers; a state that does not fit its block (changed plan) starts fresh.
- Simulation scenarios: "Scenarios" in the simulation bar saves the hand changes of the running simulation (set inputs, forces and releases, parameters, signals, each with its time since the start) under a name with the plan (`sim.scenarios`, one undo step; an existing name is replaced) and deletes scenarios. A scenario chosen in the simulation bar or the backtest bar is applied again at the same times after the start (after the input changes of the same moment); changes of blocks that are gone are skipped. Websocket: `yaac/sim/scenario` (the hand changes of a session), `scenario` in `yaac/sim/subscribe` and `yaac/replay`.
- Simulation write-back: input blocks follow what the plan's own outputs write to the entity they read, as they would in Home Assistant. Derived where it is safe: `OUT_REAL`/`OUT_BOOL` to `input_number`/`number` (state), `input_boolean`/`switch`/`light`/`fan`/… (on/off), a light (brightness in %) or a climate (`temperature` attribute); `OUT_DATA` `light.turn_on` with `brightness_pct` or `brightness` (state on, attribute `brightness` 0–255, read as % by a number input of the light), `light.turn_off` (off, 0 %, no brightness), `turn_on`/`turn_off`/`set_value` of the entity's own domain and `climate.set_temperature`/`set_hvac_mode`. Anything else (relative brightness steps, colors, another domain, entity lists) leaves the input as it is; an entity's own limits (e.g. a thermostat minimum) are not applied. Inputs set by hand or following a test signal, also through a scenario, are left alone, and a forced input shows its forced value. This keeps e.g. a Python block that detects a manual brightness change from stopping a ramp in the simulation. The tooltip of "Writes" in the simulation bar says so and counts the input updates. The backtest is unchanged: its inputs replay the recorded history, which already holds what the real writes did. `yaac/sim/subscribe` takes `write_back` (default true).

- Phones and tablets: the panel adapts to the HA companion apps and mobile browsers. Below 1180 px the file and edit buttons move into an overflow menu (⋯), below 900 px the navigator and the library become drawers (a tap on a library block inserts it in the middle of the view), below 600 px the toolbar takes two rows and dialogs fill the screen. The HA menu button shows when HA hides its sidebar, the toolbar and the bottom keep clear of the notch and the Android navigation bar (HA's `--safe-area-inset-*`, `env()` as fallback) and the on-screen keyboard; inputs use 16 px so iOS does not zoom.
- Touch editing: pinch zoom and two-finger pan, one finger pans on the empty canvas, double tap zooms in; long press opens a context menu for blocks, ports, wires and the canvas (and the plan menu in the plans drawer); wires snap to a port within 26 px, or are made by tapping one port and then the other; a tap on a wire or value shows its tooltip; bigger hit areas for ports, grips and handles on touch screens.
- View-only lock: on a touch-only device the sheet opens view-only (taps show, drags pan, nothing moves by accident); the lock button in the toolbar switches editing on and the choice is remembered in the browser.
- Fit on a small screen keeps the plan readable (at least 55 %) and starts at its top-left corner; a second fit shows the whole plan.
- Message channel receive modes: `REF_IN_TEXT`/`REF_IN_DATA` have `mode` (`latest` default, `fifo`, `pipeline`, `first`, `last_pending`), `gap_s` (busy time after each delivered message, default 0) and `max_queue` (default 20; when full the oldest message is dropped, counted and shown as a block error until the queue is empty again). fifo delivers every message, each in a computation of its own; pipeline waits `gap_s` between messages; first drops messages while busy; last_pending keeps only the newest waiting one. Every delivered message is an event: the blocks wired to `OUT` run again also when it equals the one before, and a `REF_OUT_*` wired directly to the receiver forwards it. Waiting messages use the plan's timers (shown online), are dropped on a plan stop or when the sheet is switched off, and nothing is received meanwhile; the event log cause stays `ref:<name>`. Simulation, backtest and replay receive the same way.
- Network receivers: `NET_MQTT_IN` (MQTT topic with `+`/`#` wildcards through the Home Assistant MQTT integration, `qos`, `retained`; outputs `OUT`, `TOPIC`, `RETAIN`, `DROPPED`), `NET_UDP_IN` (UDP port 1024–65535, `bind`, `allow` list of addresses/CIDR networks, default private networks; outputs `OUT`, `FROM`, `DROPPED`; blocks on the same address and port share one socket and each gets every datagram; a port taken by another program is a block error) and `NET_WEBHOOK` (Home Assistant webhook with `webhook_id`, `local_only`, `methods`; outputs `OUT`, `QUERY`, `METHOD`, `DROPPED`; answers 200 `{"ok": true}`, 405 for a method not allowed, 413 too large, 429 rate limit, 400 cannot be decoded). The webhook id is a random secret made when the block is created or pasted (and on save for a block without one); the block dialog shows the URL with a copy button; an id used twice (also across plans) is a validation error. All three share the receive queue of the message channels (`mode`, `gap_s`, `max_queue`), decode the payload (`auto`, `text`, `json`, `hex`) and limit it (`max_bytes`, `rate_per_s`); dropped messages are counted on `DROPPED`. They listen while the plan runs, also in dev mode, and stop with the plan or when the sheet is switched off. Event log trigger "message to <block>" (`net_in:<id>`). Simulation and backtest take hand values, signals and scenarios as messages. Diagnostics list the listeners (`listeners`) and hide webhook ids. The integration now depends on `webhook`.
- Network pollers: `NET_HTTP_POLL` (HTTP(S) API at the plan start, every `interval_s` (≥ 5 s, default 60) and on a rising `TRIG` edge; `method` GET/POST with `body`, `headers`, `path` into the JSON answer such as `data.items[0].power` or `["sensor.temp"].value`, `timeout_s`, `emit` change/every; outputs `OUT` (answer or part), `VALUE` (number), `OK`, `STATUS` (HTTP status); answers above 1 MiB are refused) and `NET_MODBUS_READ` (Modbus TCP `host`, `port`, `unit`, `table` holding/input/coil/discrete, `address` from 0, `count` 1–125, `data_type` uint16/int16/uint32/int32/float32/bool, `word_order`, `scale`, `offset`, `interval_s` ≥ 1 s (default 10), `timeout_s`, `emit`; outputs `OUT` (first value), `DATA` (all), `OK`, `STATUS` (Modbus exception code)). One poll at a time; a failed poll sets `OK` false, shows as block error and keeps the last values. In dev mode only GET polls and Modbus reads run.
- `NET_MODBUS_WRITE`: writes `IN` (number divided by `scale`, or bool) to a holding register or coil (functions 6/5, 16/15 for 32-bit types or `write_multiple`), with `mode`, `TRIG`, `min_interval_s` and retain like the other sending blocks; a value out of range is a block error. Blocked in dev mode; a simulation records the writes.
- Modbus TCP client in the engine (pure asyncio): function codes 1–6, 15, 16, one connection per host and port shared by all reading and writing blocks, one request at a time, timeout, reconnect with backoff (1 s … 60 s), exception codes as `STATUS`.
- `NET_SSE`: Server-Sent Events receiver (`url`, `headers`, `event` name filter, `decode` auto/text/json, the receive queue `mode`/`gap_s`/`max_queue`, `max_bytes`, `rate_per_s`; outputs `OUT`, `EVENT`, `DROPPED`); reconnects with backoff, honours the server's `retry:` and sends `Last-Event-ID`; HTTP 204 ends the stream.
- Pollers: event log trigger "poll of <block>" (`poll:<id>`); hand mode, force, online values, simulation and backtest work like for other inputs, nothing is polled there. Pollers stop with the plan, an off sheet or a parameter change. Diagnostics list `pollers` (plan, block, `GET https://host/path` or `modbus://host:port/unit/table/address`, interval, counters, last error) and the Modbus connections (`modbus`). All four blocks are not allowed in block types.

### Changed
- Arrange keeps a sheet in shape: when it would come out more than twice as high as wide (many sources stacked in front of one block, e.g. the constants and colors of a Python block), the stack is folded into staggered columns that interlock like a zip: the sources go to the columns in turn in the order of the inputs, each with its wired output a bit lower than the one before, so a source starts next to the one before it, the wires of the far columns run through the gaps between the blocks of the near ones and the buses still form one staircase without crossings. A run of sources of one size (three or more, e.g. the light colors, then the constants) gets columns of its own, fitted to that size, below the run before it and closer to the fed block (the buses of the runs above it have turned up by then). Two to six columns are tried, with and without runs; of the layouts within about 20 % of 1:1, 4:3 or 16:9 the best one wins (little area, few crossings and bends, short wires, close to its shape), or else the one closest to one of these shapes. The fed block stays on top, right of its sources, and the folded stack of a second block stands below the block before it instead of in the far left column. Sheets that are not too high are arranged as before.
- Diagnostics hide secret-looking query values of network block URLs (`?apikey=`, `?token=`, `?appid=`, …) in the redacted plan data.
- Demo plans of the dev page leave out network blocks.
- Pan and zoom redraw only the canvas instead of the whole panel, and while pinching the sheet is moved by a CSS transform and drawn again when the fingers lift (a 200-block plan with a 4× slowed CPU: about 8 ms per frame instead of 90 ms).
- The Simulation button carries a "BETA" badge: the mode is still being tested and may change.
- Simulation: the Simulation button starts from the start chosen in the simulation bar (now or a history point), which is remembered in the browser; before, the first start always used the current states.
- Simulation write-back: an input set by hand (also by a scenario) keeps that value only until the plan writes its entity again, then it follows the writes again; before, it ignored all later writes for the rest of the session. A write whose value has not arrived yet when the hand change comes does not count. Inputs following a test signal stay as they are while the signal runs.
- Simulation: a jump ahead runs in a worker thread in chunks of 0.25 s computing time instead of 20 ms per tick on the event loop, about five times faster (one simulated day of a plan with six PID loops: about 2.6 s instead of 13 s) and without slowing Home Assistant down. The clock in the simulation bar moves on after each chunk, the values follow at the end; a request during a jump waits for the running chunk.

### Fixed
- Wire routing: buses of sources that stand in several columns line up in the gap behind the nearest column (right of the blocks and texts their wires pass) instead of crowding half a raster step apart; a wire with targets in two gaps no longer ties the buses of both gaps into one group.
- Message channels with several senders in one computation: every receiver got the last of those messages once per sender instead of each message; now each message keeps its value, all messages of one computation arrive together (in sending order) and a receiver that sends on keeps the order.
- A `REF_IN` with several senders ("← 3 senders") or a `REF_OUT` with several targets jumped only to the first counterpart; a click on the label now opens a menu of all counterparts (plan / sheet / block, the open plan first), also with a tap on touch screens.
- An output whose `IN` is not wired never sends: after the wire into an `OUT_DATA` was removed while its plan ran, the restart called the action with `{}` (the constant of the unwired input, logged as a change from the last sent data with trigger "plan start"). The same applies to `OUT_REAL`/`OUT_BOOL`, `NET_*` (also on a `TRIG` edge) and `REF_OUT_*`; the block texts say so.
- Phones: the buttons at the bottom of full-screen dialogs (Cancel, Apply) and the panel's context menus keep clear of the Android navigation bar, like the sheet tabs.
- Simulation write-back: a plan that feeds its output back to the input reading the same entity (e.g. `IN_REAL` x → `ADD 1` → `OUT_REAL` x) froze the simulated clock, every write fed the input again at the same instant. The inputs now see a write 0.1 s of simulated time after it (about what the service call and state change take in Home Assistant), so such a loop runs at that pace; more than 1000 input updates at one instant end the simulation with "write-back loop on <entity>" (translated).
- `RAMP`/`PT1`: a `step_s` of 0 or less (possible through an import or the API, the block dialog already refused it) woke the block at the same instant again and again, so a simulation or backtest stood still. `step_s` must now be empty (automatic) or at least 0.01 s (plan check and parameter changes in a simulation, translated); a smaller step is raised to 0.01 s, an unusable one counts as automatic.
- Simulation and backtest: a scenario entry whose value does not fit (e.g. a force of `"abc"` on a number output) is skipped as documented instead of ending the run with an error; a force is only recorded once it applied.
- Simulation: a hand-set input value the block cannot take (e.g. text for a FORECAST block) is refused with a clear error and no longer stays recorded in the hand changes; the websocket reports it as `sim_failed` instead of an internal error.
- Simulation: "Save as scenario" keeps at most 1000 entries (the plan limit) and says so, so a session that replayed a long scenario and got more hand changes no longer produces a plan that cannot be saved; the replayed scenario entries no longer count against the 1000 recorded hand changes.
- Panel: no more "yaac-canvas has already been defined" error when Home Assistant loads the panel again in an open page after the integration reloaded with a new build; the page keeps the version it has until it is reloaded.
- Online clicked while a simulation was still starting (or the reverse, or Edit/Backtest meanwhile): the start that arrives late is dropped; before, the simulation bar and online live values could end up mixed with a session left running.
- Simulation: a session no longer keeps running (and holding one of the two slots) when the browser closes the connection while the start values load, e.g. during a slow history query.
- Simulation from now with the states of the running plan: those states and the input states are read after the forecasts loaded, so they belong to the same moment.
- Simulation and backtest requests refuse times that are not finite numbers (`nan`, `inf`) for the start, the span and jumps.
- Simulation and backtest: a block that fails (e.g. an exception in a PY block) is no longer visible only as invalid outputs: the simulation bar shows "Block errors: n" with the latest error and a notice at the first one, the backtest result carries `block_errors`/`block_error_count` and shows a notice; the texts are those of the live block error and event log. The plan goes on running, like live.
- Outputs with a minimum interval (live and in the simulation): an invalid value (`None`) in between, e.g. from a PY block that sets `data = None` on every run, no longer drops the write the interval had put off; without a fallback `None` now holds as documented.
- Simulation from a history point with write-back: the plan's writes no longer overwrite the recorded history of the inputs; write-back starts at the end of the history (the inputs then take the entity state the writes left), and the writes tooltip says so.
- Simulation: output gates start at the entity's current value like live (start from now: the HA state; otherwise the start value of an input reading the same entity), so writing a value the entity already has no longer counts as a write or triggers write-back.
- Simulation: a parameter change of an OUT block (deadband, minimum interval, fallback), a network block (mode, minimum interval) or an input block (entity) now takes effect in the simulated output gate and write-back too.
- Parameter changes of a running block are applied all or nothing: a bad input constant no longer leaves the block with new params and old constants.
- Simulation: a hand change while paused shows its write-back at once (the clock moves on by the 0.1 s write-back delay) instead of leaving the inputs reading the written entity stale until the next play or step.
- Simulation with the states of the running plan could hang at one point in time: a running timer (TON etc.) whose rest was below the float resolution of epoch times woke at the same instant again and again. Wake-ups are now at least 1 ms.
- Fit (`F`, fit button) fits the view to the blocks of the open sheet; before, it took the blocks of all sheets, so a small sheet stayed small in a corner.
- Simulation: while a simulation starts (e.g. history loading) the Simulation and Restart buttons wait and show "Starting…", so a second click no longer starts a second session that blocked one of the two slots for 10 minutes. A restart keeps the running simulation until the new one runs; if the new start fails (e.g. the history cannot be loaded) the old one stays and the error is shown.
- Simulation: inputs without a start value stay listed in a chip in the simulation bar until set by hand (before only a short message); a chip lists the inputs not fed from Home Assistant (test signals, assumptions); after the end of the recorded history a chip says that the inputs hold their last value (`yaac/sim/subscribe` sends `history_end`).
- Simulation and backtest: an input whose recorder history has no value at the start time is reported as missing instead of silently starting without a value; the load time limit now also covers the history queries themselves (a slow recorder no longer blocks past it).
- Simulation: the start can be at most 31 days back (date field limit, client and server check); the simulation and backtest error messages are translated into German.
- Simulation from now: a FORECAST block whose series no running plan has fetched fetches it once at the start (up to 10 s) instead of starting without a value; a failed fetch is listed as missing. Forecasts in a simulation from now are marked as assumed ("fetched at the start, not refreshed").
- Simulation: changing a parameter of a block type instance in the simulation now changes it (before: "unknown block").
- Simulation: a simulation shown in a visible tab no longer ends after 10 minutes just because nobody clicked (the panel sends a keepalive every minute; `yaac/sim/control` action `keepalive`).
- Simulation: a paused session no longer builds a full live snapshot ten times a second; the recorded hand changes of a session are capped at 1000 (`overrides_full` in the `sim` state).
- Simulation: quick clicks on "+10 min", "+1 h" or "+1 d" while a jump is still running add up (three clicks on "+1 h" run three hours ahead) instead of being dropped; the bar shows the simulated time still to run. A jump never goes past the end of the simulated span (31 days).
- Sheet tabs: the × to delete a sheet only shows on an empty sheet (set apart from the arrows), so a click on a tab with blocks can no longer end in "Sheet is not empty". While online mode or a simulation is starting (e.g. after "Restart" in the simulation bar) the tabs stay read-only like in the running mode instead of briefly showing the edit controls.
- Panel: after an update that only changes the frontend, a reload of the page loads the new panel without restarting Home Assistant. `yaac-panel.js` is now served with `Cache-Control: no-cache` (the browser checks it on every load, an unchanged file costs a short 304), the other bundle files have content hashes in their names and are cached for a year.

## [0.19.0] – 2026-11-30

### Added
- Network blocks in their own library group "Network": `NET_HTTP` (method, URL, headers, timeout; a dict as JSON body, GET as query), `NET_UDP` (host, port, encoding text/base64/hex, a list as one datagram per item, optional reply wait), `NET_MQTT` (topic, QoS, retain; through the Home Assistant MQTT integration, a clear block error when it is not set up), `NET_WS` and `NET_TCP` (one persistent connection per block while the plan runs, reconnect with backoff 1–60 s, closed on stop; RESPONSE is the last message received). Input `IN` (DATA) is sent on change and on a rising edge of `TRIG` (mode "trigger": only then), with an optional minimum interval; outputs `OK`, `STATUS` (HTTP code, datagrams/messages sent, 1 for MQTT) and `RESPONSE` (JSON when it parses, else text). Sends never block Home Assistant: the answer arrives later and updates the outputs; a failure is a block error with the text in RESPONSE, the plan keeps running. The last sent value is retained, so a restart only sends a different value. Every send is in the event log (target without passwords or query). Backtest and simulation only record the sends and answer `{"simulated": true}`; dev mode blocks network blocks (a warning on the plan, `write_blocked` entries) except `NET_MQTT` to `yaac_test/` topics. Network blocks cannot be inside a block type. The diagnostics download redacts `Authorization`, cookie, token and key headers and passwords in URLs.
- Simulation mode (button next to Edit/Backtest/Online): runs the plan in the editor, saved or not, in a sandbox on the server, starting from the current states of its inputs; nothing is ever written to Home Assistant. A bar under the canvas plays and pauses the simulated time, steps to the next timer or input change, runs at 1×, 10×, 60× or 600×, jumps ahead 10 min, 1 h or 1 day, shows the simulated clock and counts what the outputs would have written; Stop ends it. A click on an input block (or its output) sets its value, a click on any other output forces it in the sandbox only; properties and input constants changed in the dialog apply to the running simulation and stay as unsaved changes in the editor. Timers count down on the simulated clock. Random blocks without their own seed use a fixed one, so a simulation is reproducible; retained states start fresh. A session ends when leaving the mode or after 10 minutes without use; at most two run at a time. Websocket: `yaac/sim/subscribe`, `yaac/sim/control`, `yaac/sim/set`.
- Test signals for backtest and simulation (button "Signals" in the backtest and simulation bars): each number or on/off input can follow a step, ramp, sine, pulse or constant instead of its history (on/off inputs: step, pulse, constant), with a small preview per input. Times count from the start of the backtest range or of the simulation. The signals are saved with the plan (`sim.signals`, one undo step) and ignored by the running plan; no history is fetched for these inputs, and the backtest notes name them. In a running simulation a changed signal applies at once (`yaac/sim/set` action `set_signal`).
- Simulation from a point in the history: the simulation bar chooses the start (now or a date and time in the past) and restarts; the inputs then play their recorded history forward from that time (up to now) and can still be set by hand. `yaac/sim/subscribe` takes `start: {"at": epoch seconds}`.
- `COLOR` block (inputs/outputs): mixes a color from `R`, `G`, `B` (0–255). Outputs the clamped and rounded channels (`RO`, `GO`, `BO`), `RGB` as light data `{"rgb_color": [r, g, b]}` for `OUT_DATA` → `light.turn_on`, and `HEX` as text `#rrggbb`; an invalid channel makes all outputs invalid. The properties dialog has a color mixer (color picker, sliders with number fields and a hex code, kept in sync; wired channels are read-only) that sets the constants of the unwired channels, with undo. The block face shows the color as a swatch: the constants in edit mode, the current color online and in backtest.
- `RGBWW` block (inputs/outputs): a light color for lights with RGBWW color mode from `R`, `G`, `B`, cold white `CW`, warm white `WW` (0–255; defaults white RGB, whites off) and brightness `BRI` (0–100 %, default 100). Outputs the clamped and rounded channels (`RO`, `GO`, `BO`, `CWO`, `WWO`, `BRIO`), `LIGHT` as light data `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}` for `OUT_DATA` → `light.turn_on`, and `HEX` as text `#rrggbb` of the RGB part; an invalid channel makes all outputs invalid. The properties dialog has the same color mixer as `COLOR` (picker and hex code for RGB, a slider with number field for every channel including the whites and the brightness), with undo. The block face shows an approximation of the light (RGB plus the cold and warm white tints, scaled by the brightness) as a swatch labelled with the brightness: the constants in edit mode, the current light online, in backtest and simulation.
- Example `light_color.json`: light color with the `RGBWW` block, cold white by day and warm white with an amber tint after sunset, brightness from a number entity, sent through `OUT_DATA` with `light.turn_on`.
- Plan versions: every change that gives a plan a new revision (save, import, online tuning, manual mode, rename/move, restore) keeps the version it replaces, with who made it, when and how, its block/wire/sheet counts and size. Deleting a plan keeps its versions too. "Versions…" in the plan's context menu (or the clock button in the toolbar) lists them; *Show* opens a revision read-only on the canvas with a banner "Revision n — read only" that sums up what changed since (blocks added/removed/changed, wires added/removed, or only the layout), *Restore* saves it as a new revision after a confirmation (so a restore can be undone; the plan keeps running or stopped as it is). The navigator lists **Deleted plans**; a click restores one (it comes back disabled). Limits: 50 versions per plan, about 8 MB in total (the oldest versions of deleted plans go first), versions older than 90 days are dropped except the newest 10 of each plan. Manual mode changes in a row keep only the version before them, and online tuning by the same user within 5 minutes counts as one change. Stored in `.storage/yaac.plans.history`, written in the background. Websocket: `yaac/plans/history`, `yaac/plans/revision`, `yaac/plans/restore` (with the expected current rev; a stale one is a conflict), `yaac/plans/deleted`; `yaac/plans/save` takes an optional `note`. Diagnostics show the number and size of the stored versions; the versions themselves only with "Include full plans in diagnostics".

### Changed
- The toolbar shows the installed YAAC version next to the name (top left).
- Python blocks refuse network and process imports in live operation too, also with "Allow imports in Python blocks" (`socket`, `ssl`, `http`, `urllib`, `requests`, `aiohttp`, `asyncio`, `subprocess`, `multiprocessing`, `importlib`, …): the check names the line and points to the network blocks; `__import__` at run time is filtered the same way.
- Arrange: blocks under each other start at one left edge; wider blocks stand out to the right instead of shifting their column by a raster step or two. A variant where this puts wires on top of each other falls back to the columns as before.
- Arrange: a block fed by four or more sources moves in among them (level with the middle one), so their wires come from above and below in two staircases that share their columns, and the gap in front of it is as wide as its buses need; the buses run in the middle of the free corridor, clear of the widest block they pass. The old look (block level with its first source) stays as the variant "first input straight".
- Example `python_led_udp.json`: the Python block outputs the packet as DATA (WLED realtime as hex, or JSON) and a `NET_UDP` block sends it; no imports needed any more.

### Fixed
- Wire routing moves buses before it bridges: once all wires are placed, buses with crossings are moved to a free column or swap columns with another crossing bus (e.g. many sources fanned into one Python block). A hand-placed bus that its target block has moved past is placed again instead of being pinned to the edge, where it crossed all other wires.
- Wire routing lines up buses that share a gap (e.g. sources fanned into the inputs of one block) side by side, one raster step apart and in an order without crossings, centred in the gap, instead of putting each one near the middle. Dragging one of them no longer makes the others jump: the automatic buses keep their columns and only step aside as far as there is room.
- Backtest and simulation no longer reach outside through Python blocks with the import option: `socket` is a dummy that sends nothing (e.g. no UDP packets to a lamp in fast motion), only modules without side effects can be imported (`json`, `base64`, `colorsys`, …; others stop the block with an error) and files cannot be opened.
- Backtest: TEXT and DATA values (e.g. `OUT_DATA` data, Python block texts) are recorded too, so the canvas shows them on their wires at the cursor; they are not charted (clicking such a port says so). Thinning a backtest with many DATA writes no longer fails.

## [0.18.0] – 2026-11-29

### Added
- Example `light_evening_morning.json` and template "Evening dimming from the current brightness, morning light (Python)": from sunset the light dims from its current brightness to 5 % at 22:00, from sunrise up to 30 % in 15 min with a chosen color; stops when the light is changed by hand.
- The block library on the left can be collapsed to a narrow strip like the plan navigator (« / »), remembered in the browser.

### Changed
- Arrange: blocks that feed the inputs of one block are stacked in the order of those inputs, so their wires no longer cross in front of it (with two or more blocks feeding inputs above a chain, the first input goes straight and the fed block lines up with its first source). Sources stacked in one column sit closely (block, its texts and one raster step). The constant fields left of unwired inputs count as part of a block, so the comment of the block in front no longer overlaps them.

## [0.17.0] – 2026-11-29

### Added
- Backtest mode (button next to Edit/Online): runs the plan in the editor, saved or not, over the last 1 h, 6 h, 24 h or 7 days of recorder history without writing anything. A trend chart shows the inputs and what the outputs would have written; clicking an output or input on the canvas adds it to the chart or removes it. Moving the mouse over the chart shows the values at that time on the canvas. Drag to zoom, double-click to show the whole range. The bar counts the writes per output and names inputs without history or fed by an assumption. The chart library is loaded on first use. The bar sets how long a backtest may compute (5 s, 20 s, 1 min or 3 min, remembered in the browser); it stops there and says up to which time it got. `yaac/replay` takes `max_seconds` (1–600, default 20, history sources included) and `keys` to record only some series and returns exact write counts.
- `docs/llm-plan-authoring.md`: instructions to give an LLM (Claude, ChatGPT, …) so it writes a correct plan or snippet JSON for import: formats, all block types, rules, layout, best practices, a checked example and the usual validation errors.
- The wires of the selected blocks show moving dashes in signal direction (off with the system setting for reduced motion). Online, a click on a block selects it for this (shift/ctrl adds more), a click on the empty canvas clears it.
- Python block dialog: the code starts with a header comment listing the ports (`# inputs: x (REAL)   outputs: y (REAL)`), kept up to date when ports are added, removed, renamed or retyped. A new output also gets an assignment of its type's default (`y2 = 0.0`). Renaming a port renames the variable in the code when the name field is left (not in comments, strings or after a `.`; not when the new name is already used in the code).
- JSON export writes Python code as a list of lines instead of one long string. Import, paste and `yaac/plans/save` accept both forms.
- Example `notifications.json`: a central notification plan fed by message channels, routed by a Python block to two phones.
- Message channels: page references for TEXT and DATA (`REF_OUT_TEXT`/`REF_OUT_DATA`, `REF_IN_TEXT`/`REF_IN_DATA`). Any number of outputs in any plans may share a channel name, e.g. one notification plan that all other plans send their messages to. Only changes are sent (not the value at the plan start, no "gone" message when a sender stops); a restarted receiver does not get the last message again.

### Changed
- Load statistics (CPU sensor, plan load) are measured over the last 10 s and scaled to a minute instead of over a whole minute, so they react faster.
- Cycle mode: a block that wakes itself exactly when the next cycle runs (e.g. a PID with `cycle_s` equal to the plan cycle) now runs once in that cycle, with the freshly sampled inputs, instead of once before it and once more in it. Results can differ slightly (the I part no longer integrates with the previous input). Wake-ups between two cycles fire on time as before.
- Cycle mode: pure blocks (math, logic, compare, select, constants, conversions) run only when one of their inputs changed; their outputs are the same.
- Faster engine: a 24 h backtest of a PID in cycle mode with a 1 s cycle takes about half the time.
- The Start/Stop button for the plan is shown in edit mode too, not only online.
- A BOOL output may be wired to a REAL input directly (read as 0/1), e.g. two timers into `ADD`; a `B2R` block is no longer needed for that. REAL to BOOL still needs a converter (`R2B` or a comparison).
- Replay records only the values that changed per step: about 2–3 times faster.
- `PT1` and `RAMP` choose their calculation step themselves when `step_s` is empty (the new default): PT1 every T/50, the ramp every 1/100 of its remaining time, between 1 and 60 s. A PT1 with T = 15 min now wakes every 18 s instead of every second; its curve stays exact (only updated less often). Plans with an explicit `step_s` keep it. Backtests of such plans are 10–25 times faster.
- YAML in DATA values reads booleans like Home Assistant: `on`/`off` and `yes`/`no` (also capitalised) are `true`/`false`; quote them (`"on"`) for text. Such texts are shown quoted.

## [0.16.0] – 2026-11-29

### Added
- Block `CONST_DATA` (data constant): a fixed DATA value (dict or list), e.g. the data of a light scene.
- Block `SEL_DATA` (data selector): like `SEL` for DATA values, picks input K (e.g. one scene per input); unwired inputs take their value as a constant.
- DATA values (constants and default values of DATA inputs) can be typed as JSON or YAML in the block dialog; dicts are shown as YAML. The YAML parser is loaded only when needed.
- Example `examples/light_scenes.json`: five light scenes as data constants, picked by a scene number, a Python block for a colour wheel scene and `OUT_DATA` calling `light.turn_on`.

### Changed
- `OUT_DATA` retains the data it last sent: after a restart or a plan change only different data is sent (switching off retaining for the block sends on every start). DATA values are compared exactly (`true` and `1` differ).
- Event log entries shorten DATA values over 300 characters; the logbook shows DATA as compact JSON and the action when there is no entity.

### Fixed
- Dev mode: a comma-separated list such as `light.yaac_test_a,light.kitchen` no longer counts as a test entity, and `OUT_DATA` may only call actions of its test entity's domain (no `script.*` or `shell_command.*` with a test entity as alibi).
- DATA input in the block dialog: YAML must give a dict or list (a typo such as `brightness_pct:40` is reported instead of being saved as text), `.inf`/`.nan` are refused; `CONST_DATA` only accepts a dict or a list.

## [0.15.0] – 2026-11-29

### Added
- Block `OUT_DATA` (action output): calls a Home Assistant action with a DATA value (dict) as its data, only on change and with an optional minimum interval; the entity is the target (empty = none, refused in dev mode), target keys such as `entity_id` in the data are refused and logged as failed writes. The entity picker offers all entities; a block without an action is marked like one without an entity.
- Example `examples/python_led_udp.json`: Python block that drives addressable LEDs or light segments locally over UDP (rotating rainbow, WLED realtime protocol or a JSON message to adapt).

## [0.14.0] – 2026-11-29

### Added
- Python code block `PY` (category Code): a few lines of Python with its own typed inputs and outputs, `state` that survives restarts, `dt`, `now`, `wake()`, `log()` and `math`; full language (def, class, lambda, try, loops), without `import`/dunder access unless allowed. Per input selectable invalid handling (skip, none, last valid value, default value). Limits per block (time per run with strikes and switch-off, loop iterations and calls, length, ports) with engine-side hard maxima. Runtime errors show the line, keep the plan running and are logged once.
- Port types TEXT (string) and DATA (JSON-like dicts/lists) in the engine, capped at 16 KB per value; type checks on wires, constants, hand values, force and retained states. Only code blocks use them for now; they cannot be exposed to Home Assistant.
- Integration options "Allow Python code blocks" (off by default: plans with code can be saved but not enabled or started) and "Allow imports in Python blocks (advanced)" with a confirmation step that states the risks.
- Websocket `yaac/code/policy` (options and limits) and `yaac/code/check` (checks code, ports and limits without saving; errors carry their line).
- Editor for Python code blocks: code editor (CodeMirror 6, loaded as its own file on first use, light/dark theme of the panel) with Python highlighting, line numbers, bracket matching, Tab indentation and error line markers from the server check ("Check" button, clickable line list). Port table (name, type, invalid mode, default value, order, add/remove) where renamed ports keep their wires and removed or retyped ones drop theirs in one undo step; limits with defaults and maxima, applied only after a confirmation when they differ from the defaults; character counter.
- Editor: port and wire colours for TEXT and DATA, TEXT/DATA constants (DATA as JSON) in the properties, shortened TEXT/DATA live values with the full value as tooltip, force for TEXT (text) and DATA (JSON); the error text of a block in error is shown above it in online mode. Server messages about code blocks are translated.
- Panel: hint "Python off" while a plan with code blocks is open and the option is off; importing a plan or block types with code blocks names them and asks to read the code before enabling.
- Example `examples/python_block.json` (mean of the last n values in the block state).
- Random blocks (library category "Random", for presence simulation): `RANDOM` (uniform random value in [MIN, MAX], new every PT seconds and on a rising TRIG while EN is on, holds it otherwise), `RANDOM_SWITCH` (while EN is on Q switches on and off with random durations between ON_MIN/ON_MAX and OFF_MIN/OFF_MAX, at least 1 s, starting with an off phase; EN off switches off at once; output REMAIN) and `RANDOM_DELAY` (Q follows IN after a random delay between DMIN and DMAX drawn per change, param `edges` both/rising). Each block has its own random generator, an optional `seed` (empty = new sequence on every start) and retains its value or running phase across restarts; waits use engine timers. Example `examples/presence_simulation.json`.
- Event log: every write (old → new value and its trigger: entity change, timer, cycle, plan start, manual mode, force, online change, page reference, forecast), blocked and refused writes, manual mode and force changes, online changes, plan start/stop/error/fallback/promotion, saves of plans and block types and block errors. Ring buffer of 2000 entries with write counters per plan and per entity (total, last hour) that stay bounded even for a plan in a write loop. Persisted in `.storage/yaac.plans.events`: saved at most once a minute while it changes and on HA stop or unload.
- HA logbook: each YAAC write is listed as "plan … wrote … to … (trigger)" (English/German) and the state change of the target is shown as caused by it (the service is called in the context of a `yaac_write` event).
- Writes the target refuses are reported back to the plan's event log (`write_failed`) in addition to the HA log warning.
- Panel console: the button at the top right of the canvas opens a console with the tabs "Events" (YAAC event log, live, filter by plan/entity/kind, pause/resume, clear, click opens the plan and selects the block) and "Home Assistant log" (the former warning-sign list). The button is always shown and becomes a warning sign while the HA log has unread entries about the plan.
- Websocket `yaac/log/get`, `yaac/log/subscribe` (backlog, then batches at most every 0.25 s, filter by plan/entity/kind) and `yaac/log/clear`; `yaac/plans/list` includes the write counters of each plan.
- Integration options "Event log: maximum entries" (default 2000, 100–50 000) and "Event log: maximum size (MB)" (default 1 MB, 0.1–20, size of the entries as JSON): whichever limit is reached first drops the oldest entries, in memory and in the store; counters are not affected. A change applies at once (trims and saves) without restarting the plans.
- Diagnostics download: plan status and block counts, block types and their users, compute load, repair issues, write counters and the last 200 event log entries. New integration option "Include full plans in diagnostics" (off by default) adds the plan and block type JSON; changing it does not restart the plans.
- Integration option "Group exposed entities": no device (default), one device per plan or one YAAC device for the sensors and manual controls of the plans. Switching keeps unique ids and entity ids; devices no longer needed are removed (entities attached to them, also disabled ones, are kept).
- Repair issues for plans that stopped with an error (severity error) or run their last working version (warning); they are removed when the current version runs again, the plan is disabled or deleted, or YAAC is unloaded.
- Service device "YAAC" holding the load sensor; entity icons in `icons.json`.
- CONTRIBUTING.md: development environment, tests, dev page and deploying to a test instance.

### Changed
- Manual controls are named in the HA language: "… manual" / "… manual value" (German "… Hand" / "… Handwert"); entity ids of existing installations stay the same. New installations get English entity ids (`switch.<name>_manual`, `number.<name>_manual_value`).
- The load sensor is called "Compute load" ("Rechenlast" in German) and is disabled by default for new installations; existing ones keep their entity id and enabled state.
- Internal: the runtime data lives in `entry.runtime_data` (`YaacData`) instead of `hass.data`.
- Internal: blocks can define their outputs per instance (`Block.output_ports(params)`); a failing block is logged once when it turns to error instead of on every run, and its error text is part of the live snapshot (`errors`).
- `yaac.reload` is registered once for the integration and stays available while no entry is loaded; it then fails with a translated "YAAC is not loaded" error instead of being missing.
- Manual controls (`switch`/`number`) report a translated error when the plan or block behind them no longer exists or the change is refused, instead of an unhandled exception.
- Unloading the integration only tears it down when all its platforms unloaded; the entity platforms declare `PARALLEL_UPDATES = 0`. YAML configuration of `yaac:` is reported as not supported.
- README: new sections "Removal", "Actions", "Troubleshooting and known limitations" and "Diagnostics"; the development section points to CONTRIBUTING.md.

### Fixed
- Backtest of an unsaved plan with an unknown block type returned an unknown websocket error instead of `invalid_plan`.

## [0.13.0] – 2026-11-29

### Added
- Block types ("My blocks"): reusable blocks made from an area. In a plan an instance `USER:<type>` is expanded into the blocks of its type before it runs (inner ids `<block>/<inner>`), so each instance has its own timers and state; values, force, hand values and exposures work on its ports, the last working version keeps the types it ran with, and the backtest expands it too.
- Block types are stored next to the plans; websocket `yaac/types/list|save|impact|delete`. Saving a type restarts the plans that use it; a change that would break a plan or another type is refused (`type_impact`, with the affected plans and types) unless forced, and a plan that no longer runs then runs its last working version. A type that is still used cannot be deleted.
- Editor: block types appear in the library under "My blocks" and are placed, wired and set like built-in blocks; their ports show the names of the area connections, an unwired input shows the type's constant. Online mode shows the instance outputs.
- Editor: "Save as block type…" in the properties of an area turns it into a block type (checks: no entity or reference blocks, named connections, wires only through the connections) and can replace the area with the new block in one undo step. A type opens as its own sheet from the navigator ("My blocks"), the library (double-click) or an instance ("Edit block type"); saving a change that breaks plans lists them and asks before forcing. Name and description in the block type settings; a type no plan uses can be deleted.
- Block types: a port that a type lost stays on its instances, marked red with a dashed red wire, until the wire is removed (no new wires to it). Exporting a plan includes the block types it uses (also nested ones); importing creates them, reuses an identical one and asks when an id exists with other content (import under a new id or use the existing one). Online, a double-click on an instance opens its inside read-only with the live values of its blocks (breadcrumb bar on top, Esc goes back). New example `examples/block_types.json`.
- Quick add: a short click on an output (edit mode) opens a search; Enter adds the chosen block right of the output, on the raster, with its first fitting input wired (one undo step). Only blocks that accept the output's type are listed; arrow keys pick, Esc closes.
- Quick add chains: after adding a block (also when dropped from the library) the search opens at its first output, so Enter, type, Enter builds a chain; `Shift+Enter` opens it for the selected block. The popup stays inside the canvas.
- Area block (`FRAME`, library → Notes): a transparent box with a large title to label a part of a sheet, e.g. "Outdoor temperature processing". Drag it at the title or border, resize it at the bottom-right corner when selected; blocks inside stay clickable, a marquee inside selects the blocks, not the area. Arrange leaves areas where they are.
- Template "Manual change → pause automatic (general)": for any target that can be read back (input_number, number, climate, light in %, cover position, …). A deviation of the actual value from the automatic for 2 min pauses the automatic; the pause ends when the automatic value changes, after 2 h or by a reset input.
- Template "Light: manual change pauses the fading": evening light (or wake-up light) that fades with `RAMP`; dimmed or switched by hand, the light stays as set until the next switch point of the program (at most 4 h), then it fades on from where it is instead of jumping back.
- Every template has a note explaining how it works and what to wire (English and German).
- `IN_REAL` on a `light.*` reads the brightness in % (0 = off), the same scale `OUT_REAL` writes.
- Areas: Arrange keeps the blocks of an area inside it and fits the area around them (select an area to arrange only its blocks); the blocks outside areas keep clear of them. Dragging an area takes the blocks inside it along.
- Area connections `AREA_IN_REAL`/`AREA_IN_BOOL`/`AREA_OUT_REAL`/`AREA_OUT_BOOL`: named inputs and outputs of an area that pass their value through. Arrange puts the inputs in the left column of their area and the outputs at its right edge, so an area reads like one block.
- Arrange places each area like one block in the signal flow of the sheet (or of the area around it): its area connections are its ports, the wires into and out of it run straight, and it takes everything inside it along.
- Collapsible areas: the button left of an area's title collapses it into one block with its area connections as ports (inputs left, outputs right, named after the connections); wires to the connections end at these ports, wires inside are hidden, new wires can be drawn from them. The area keeps its space (outlined) and its contents; dragging it takes them along, Arrange keeps them as they are. Stored as the `collapsed` parameter of `FRAME`.
- Example `examples/areas.json`: one open and one collapsed area with area inputs and outputs.
- Arrange: a lone second source of a block (e.g. of an area input) lines up with its input when there is room; an area moved by Arrange keeps its ports on the raster; Arrange after collapsing or expanding an area starts over instead of showing a variant computed for the old state.

### Changed
- README: new screenshots of the editor and the window, manual override and sun shading templates with the current wire routing (no wires on top of each other).
- Library: long block, block type and snippet names wrap instead of being cut off.
- Arrange snaps to the visible raster (2 grid steps): blocks, ports and wires sit on whole raster lines. It then works through the sheet top-down, then left to right, making room until every wire keeps at least one raster step from blocks it does not connect and from wires of other signals, and half a step from block texts (no wire through a text).
- Automatic wires prefer the raster, and among free bus positions the one with the fewest crossings.
- Examples: every example plan has a note explaining how it works; `ramp.json` uses the current `RAMP` inputs (`UP`/`T_UP`, `DOWN`/`T_DOWN`), is in the export format and starts disabled.
- Dragging snaps to the visible raster like Arrange: the block under the pointer lands with its ports on raster lines, the others keep their offset; new blocks and snippets land on the raster too, wire grips move by raster steps. Hold `Alt` while dragging for the fine grid.

### Fixed
- Arrange: after the last variant, clicking again got stuck at 1/1 until a reload (from the second round every variant counted as a duplicate of itself); it now keeps cycling through all variants.
- Websocket errors carry their list of problems (`errors`) again; it was sent in the wrong field and the editor only showed the summary.
- The load sensor ("YAAC Rechenlast") updates on the event loop instead of the executor, so reading the plans can no longer fail with "dictionary changed size during iteration" (HACS review).
- Arrange: notes count as obstacles when the clean-up checks the wires, so it checks the routes the editor shows; only wires really on top of each other are fixed first (a merely close pair on the same line no longer is); when the last cosmetic steps do not help, the best state is kept.
- Arrange / wire routing: automatic wires keep a full raster step from blocks (was half a step), so arranged sheets no longer end with wires hugging blocks.
- Arrange: a branch running past another target of its own net now counts as too close (it was ignored and could even cross that block).
- Wire routing: a detour no longer takes a port row another net still needs, so dense sheets no longer end with wires on top of each other.
- Arrange: a shift that moves nothing is skipped, and a problem is given up by the shift it asks for, so the rounds go to problems that can be fixed.
- Arrange is much faster on large sheets: each variant is cleaned up only when it is shown, and variants with the same raw layout are computed once. When the first variant is not clean, the first clean one is shown first, or else the one with the fewest problems left.
- Wire routing: detours prefer lanes and columns on the raster (a detour between the raster lines runs right next to port rows), so dense arranged sheets end with far fewer leftovers.
- Arrange on a selection: the arranged blocks move as a whole to the nearest place where they keep clear of the other blocks on the sheet (they could land on top of them).

## [0.12.0] – 2026-11-28

### Added
- Window templates ("Temperature drop → window open", "Temperature + humidity drop → window open", "Window open → frost protection"): the window-open signal (`k`, 0/1) is exposed as a sensor "Window open" (German UI: "Fenster offen"), e.g. for charts. Built-in templates can localize the names of exposed outputs (`i18n.<lang>.expose`).
- Retain: every block with a state (TON, TOF, TP, RS, SR, edges, HYST, RAMP, PT1, PID, MOVE) keeps it across a Home Assistant restart and when its plan is saved, by default. Timers go on where they were (time while HA is off does not count). Properties → "Restart": checkbox per block to start from scratch instead; online it takes effect at once.
- A saved plan that fails (when it starts or later while running) no longer stops: its last working version (one that ran 10 minutes without an error) keeps running until an edited version runs. Status "Last working version" (amber) with the error and the running version in the tooltip; the edit itself is stored. Without a working version the plan stops with an error as before.
- Undo survives a reload: the undo steps of each plan are kept in the browser (up to 200 steps, 30 days, the 20 most recently edited plans), so Ctrl+Z still works the next day. They are restored only if the plan was not changed elsewhere since.
- Backward wires: both vertical segments (next to the output and next to the input) get a grip as well and can be dragged sideways; double-click = automatic. Stored per wire as `xa` / `xb`; the segment next to the output stays right of it, the one next to the input left of it.
- Online mode: running timers (TON, TOF, TP) show their remaining time above the block and a progress bar along its bottom edge, counting down every second; the tooltip shows "remaining of PT".

### Changed
- Touchpad: two-finger scrolling pans the canvas, pinching (or Ctrl + scroll) zooms; the mouse wheel still zooms.
- Switching plan or sheet in the navigation while online stays online.
- Arrange: new first variant "Signal flow, rows" for sheets wider than about 1600 px: the group of blocks that makes the chain too long (a lane plus the lanes feeding it) starts its own row on the left and feeds the rest with backward wires, like a hand-drawn sheet.
- Wires go around blocks and the texts under them instead of running behind them.
- Wires of different signals keep at least half a grid step apart; automatic backward wires run on the grid.
- Automatic wires keep one grid step away from blocks they do not connect; Arrange opens a gap where needed. Wires placed by hand may come closer.
- Arrange: a block whose side input comes from further back on the same lane is moved down, so that wire runs below the blocks in between instead of behind them; the rest of the lane follows.
- Arrange: 50 % more minimum spacing between blocks and lanes; manual wire positions between the arranged blocks are reset (undo restores them).
- Wires: the vertical segment of a branched wire can be dragged past a nearer target; the wire then runs on horizontally along the output row and the nearer target branches off at a junction.
- Arrange: notes go on top of the arranged blocks instead of overlapping them; the spacing leaves room for the entity and comment texts under the blocks, and lanes get a little more vertical gap.

### Fixed
- Wire bridges have exactly the colour of their wire (they were a little lighter, because the arc was drawn twice semi-transparently); the same goes for the shared trunk of a branched wire.
- A straight wire whose stored path has a point without a bend (e.g. a collapsed vertical) no longer treats that point as a corner: wires crossing near it get a normal bridge instead of none or a half circle bulging the wrong way.
- A wire crossing another one right next to a corner now gets its bridge too: the bridge merges with the corner and continues the vertical as a half circle. Automatic routing avoids such crossings where another lane is free, and Arrange opens a little room for them.
- A highlighted (hovered) wire is drawn thick across its bridges too, and the shadow under a bridge no longer cuts notches into the highlighted wire.
- The grips of a selected wire that detours forward around blocks move it again (middle segment and both verticals).
- Comments under blocks are word-wrapped (up to 6 lines of about 34 characters) instead of being cut off after 40 characters.
- Wires of different signals no longer run on top of each other: forward wires check their horizontal runs too (a long wire takes its own vertical near the target or a detour lane), backward wires in one row get their own lane, port stubs are kept free, and Arrange widens a gap where the router finds no free lane.
- Online: switching manual mode (hand) in a block's properties dialog restarted the plan, so running timers lost their state (a TOF dropped at once instead of holding). Hand changes are now applied live, also on IN/OUT blocks.

## [0.11.1] – 2026-11-28

### Added
- Renaming a page reference output (`REF_OUT_*`) asks whether its linked reference inputs (same old name, in any plan) get the new name too: one checkbox per link, all selected by default, "Only this block" keeps them. Inputs in the open plan change at once (one undo step), inputs in other plans are renamed when the plan is saved.
- Block id editable in the properties dialog (header, below the title): letters, digits and `_`, unique in the plan; wires follow, one undo step. Locked in online mode. Exposed outputs of a renamed block become new HA entities.

## [0.11.0] – 2026-11-28

### Added
- Lights: `OUT_REAL` on `light.*` sets the brightness in % (`light.turn_on` with `brightness_pct`, rounded, limited to 0–100; 0 = `light.turn_off`); the entity picker offers `light.*` for number outputs.
- Light templates: evening light dimmed down slowly (`SCHEDULE` → `RAMP`), wake-up light (sunrise, `TIME_WINDOW` → `RAMP`), motion light dimmed at night (`TOF`, `SUN`, fade-out with `RAMP`).
- Brand images (icon, logo, dark logo) in `custom_components/yaac/brand/` for Home Assistant 2026.3+ and HACS; SVG sources in `docs/brand/`.
- README: logo, badges, My Home Assistant buttons and a "Templates in action" section with screenshots of the window detection, manual override and sun shading templates.
- `FORECAST`: new outputs `BASE` (forecast without the solar correction) and `SUN` (solar offset in K, OUT − BASE) next to `OUT` (with correction).
- `FORECAST` reads PV forecast sensors of the Solcast and Open-Meteo Solar Forecast integrations (attributes `detailedHourly`/`detailedForecast`, `wh_period`/`watts`; dicts keyed by time as well as lists) besides DWD `data`. New params `attribute` (empty = first known one present) and `more_entities` (further sensors, e.g. the tomorrow sensor, merged by time). Sub-hourly values are averaged per hour.
- `FORECAST`: function `median`.
- `SOLAR_TEMP` block: temperature with solar gain, OUT = IN + K × RAD (W/m²), offset limited by MAX; unavailable RAD means no correction. For setups without a weather entity that forecasts irradiance (e.g. a radiation sensor or a second FORECAST block).
- `FORECAST`: `wind_bearing` accepts compass directions (N, SSW, O/E …) as well as degrees and is averaged on the circle (350° and 10° give 0°).
- `FORECAST` solar correction: `solar_factor` (K per W/m²) adds the forecast irradiance (`solar_field`, default `sun_irradiance`, e.g. DWD) to every forecast hour, so 20 °C at 800 W/m² with 0.0125 counts as 30 °C. History hours stay uncorrected.
- `MOVE` block (sample and hold): copies IN to OUT on a rising edge of EN (mode `edge`) or while EN is on (mode `level`) and holds it; until the first copy OUT follows IN. The stored value survives a Home Assistant restart (own store `yaac.plans.retain`).
- Template "Window open → frost protection" remembers the thermostat's setpoint with `MOVE` when the setback starts and restores it after closing (no more feedback of the setback value).
- English and German UI: the editor follows the Home Assistant user language (German → German, everything else → English). Block titles, descriptions and port texts come in both languages from the backend (`i18n` in the catalog); `translations/de.json` for the integration.
- **Templates** (built-in snippets, read-only): presence → comfort/eco, window open → frost protection, window open detection without contact (temperature drop, optionally plus falling humidity), manual change → pause automation, sun shading, distance-based setback, dew-point ventilation. Library section "Templates", texts and comments in English/German.
- Blocks with an `entity_id` parameter but no entity are marked red ("no entity"); the insert message counts them.
- `SUN` block: new `AZ` output (sun azimuth, ° from north).
- HA log in the editor: a warning sign at the top right of the canvas shows Home Assistant warnings/errors (`system_log`) that name an entity of the open plan; the list highlights the entity, a click selects the block, "Mark as read" mutes it per plan.
- Wire bridges: a small gap in the crossed wire instead of a drop shadow; wire corners at junction dots stay square.
- Writes to `climate.*` / `number.*` / `input_number.*` are clamped to the entity's range (`min_temp`/`max_temp`, `min`/`max`) instead of failing.
- Navigator: drag plans between groups (or onto a new group); context menu for plans (open, rename, settings, copy, export, enable/disable, delete), groups (new plan here, rename group) and the empty area (new plan, import); double-click renames. ws `yaac/plans/meta` renames/moves without restarting the plan.

### Changed
- Selected wire: the two arrow buttons on its vertical segment are replaced by a grip that is dragged sideways (double-click = automatic position; arrow keys still work).
- Backward wires (looping back to the left) get the same grip on their horizontal middle segment: drag up/down or arrow keys ↑/↓, double-click = automatic lane; stored per wire as `y`.
- Block symbols in English: `CLOCK`, `TIME`, `SUN`, `DEW` (were `UHR`, `ZEIT`, `SONNE`, `TAU`); the manual-mode pill reads "MANUAL" (German UI: "HAND").
- Entity picker: number outputs (`OUT_REAL`) also offer `climate.*` (written via `climate.set_temperature`).
- Suggestion fields (group, reference name, attribute, text suggestions) use a styled, filterable dropdown instead of the browser datalist.
- Plan copies are named “… (copy)” / id `…_copy` (German UI: “(Kopie)”).
- `PT1`: without `init` the output now starts at the first input value (as documented) instead of 0; set `init` explicitly for a start value.
- English is now the primary language of the UI, block texts and docs; German is the secondary language.

## [0.10.0] – 2026-11-27

### Added
- Sheets (pages) per plan with a tab bar; groups for plans; navigator on the left (group ▸ plan ▸ sheets).
- Page references `REF_OUT_*` / `REF_IN_*` across sheets and plans, target display with jump, ws `yaac/refs`.
- SEL online: the switch lever points at the selected input, whose label turns green.
- Snippets: save a selection as a snippet (in HA), drag or click it in the library to insert; ws `yaac/snippets/*`.
- “Arrange” (key A): signal-flow layout (main path straight, side logic below); clicking again tries the next variant (Ctrl+Z undoes).
- Time blocks: `CLOCK`, `TIME_WINDOW` (also across midnight), `SCHEDULE` (weekly program with table), `SUN` (day/night with offsets, sun elevation, sunrise/sunset). Time zone and location from HA.
- Math: `ROUND`, `ABS`; new section “Advanced math” (collapsed): `SIGN`, `SQRT`, `POW`, `EXP`, `LN`, `LOG10`, `MOD`, `SIN`, `COS`, `ATAN2`, `HYPOT`, `INTERP` (characteristic curve), `DEWPOINT`.
- Backtest backend: ws `yaac/replay` evaluates saved or unsaved plans on recorder history (page references via the source plan, forecast from measured values), writes nothing.
- FORECAST with 0 h back and 0 h ahead delivers the current value.

### Changed
- Page references drawn as compact triangles `|>---` / `---|>`.
- Navigator expands and collapses smoothly; library sections can be collapsed.
- Entity picker as wide as its longest entry.
- Faster canvas with many blocks (bridge shadows without filters, live layer only on changes).
- README in English.

## [0.9.0] – 2026-11-27

First published version (0.8.0 was never tagged). License: MIT.

### Added
- Online tuning: change block properties and input constants in online mode, logic blocks without a restart (`yaac/tune`).
- Manual mode per output: stored in the plan, marked “HAND”, optionally controllable as HA `switch`/`number` (`yaac/hand`).
- Climate: `OUT_REAL` → `climate.set_temperature`, `IN_BOOL` with `match`; example setpoint from outdoor temperature.
- Canvas: shadows at wire bridges, live values at wired inputs, arrows and arrow keys move the vertical segment of the selected wire.
- Dialogs: movable, semi-transparent, close on outside click; SCALE characteristic with crosshair and live dot.

## [0.8.0]

### Added
- Expose outputs as `sensor`/`binary_sensor`.
- Note block (NOTE).
- HACS metadata, README with screenshots, GitHub Actions (CI, hassfest, HACS, release).

## Phases 0–7

Engine, block library, editor, plan management, weather forecast and online mode with forces.
