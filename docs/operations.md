# Operations: safety, diagnostics and reference

Removal, write protection, entity names, safe outputs, event log, Python blocks, diagnostics, plan backup, repairs, health, actions and troubleshooting.

[Back to the README](../README.md)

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

## Safe outputs

An output counts a write as done only when it went out. Home Assistant skips an unavailable entity in an action call without an error, so YAAC checks first: while the target is unavailable (or does not exist yet) the newest value stays pending and goes out as soon as the entity is back (its state change) or at the next retry; a write the target refuses is repeated after 5 s, 10 s, 20 s … up to every 5 minutes. A newer value replaces the pending one, so there is never a burst. The event log shows the first failed attempt (`target unavailable: pending` or the error) and every repeat as a write with the text `retry`. `OUT_DATA` and the network blocks do not remember a refused call as sent, so a restart sends it again.

Parameters of `OUT_REAL` and `OUT_BOOL`:

- `on_stop`: the value written when the plan stops for good: disabled, saved as disabled, deleted, stopped by an error without a last working version, a sheet switched off (its outputs), Home Assistant shutdown and unload of the integration. Empty = the output keeps its state. A save or restart of a running plan, the hand-over to the last working version and the `yaac.reload` action write nothing. Event log: trigger `stop`, text `on_stop`. Set it for relays and heaters, leave it empty for blinds.
- `fallback_after_s`: seconds the input must be invalid before `fallback` is written. With it the fallback also works when the input is invalid from the plan start (before: only after a first valid value) and a short dropout (e.g. 100 s) does not switch. 0 = as before.
- `verify_s`: see Repairs.
- `SAFE` (input, BOOL) and `repeat_s`: the value at `IN` is a **safety value** while `SAFE` is true, for example the `wind` output of a `BLINDS` block (the wind guard wants the blind up). It is written at once, ignoring `deadband` and `min_interval_s`, and **also at the plan start**: a restart or a save of the plan during a storm moves the blind up (otherwise a start never moves a cover). A rising edge of `SAFE` writes the value again even when it is unchanged (a blind moved down by hand is driven up again). With `repeat_s` (seconds, at least 10, 0 = off) the value is sent again every that long while `SAFE` stays true, unless the entity is read back and shows the value (a cover that is still moving is left alone). Nothing is written when `SAFE` ends. The `COVER` block has the same input and parameter (for position and slats). The blind snippets `blind_auto` and `blind_auto_blinds` wire `wind` to `SAFE` with `repeat_s` 300; plans made from earlier versions of the snippets need that wire by hand.

A `OUT_BOOL` on a `switch.*`, `valve.*` or `siren.*` entity with neither `fallback` nor `on_stop` gets a plan warning.

## Renaming blocks

Renaming a block id (properties, click the id) does not lose anything: with the next save the server moves the retained state of the block (timers, latches, the `THERMAL_ID` sample buffer ...) to the new id before the plan restarts, and the entities the block exposes (outputs, manual controls, central functions, selects, scenes) keep their entity id, history and dashboards, because their unique id is migrated in the entity registry. Wires, simulation signals and scenarios and the links of central blocks (also in other plans, which get a new revision) follow the id. Several renames in one edit are combined (`a` to `b` to `c` is `a` to `c`); undo before the save takes a rename back. Not carried over: events already in the event log and the debug recording keep the old id (a new recording starts with the restart), and open questions of `ASK` blocks are re-created under the new id.

To rename without the editor, call the websocket command (admin) `yaac/plans/rename_blocks` with `plan_id`, the current `rev` (a changed plan answers `conflict`) and `renames`, a map of old id to new id; ids may contain letters, digits and `_`, must be unique, and a swap is allowed. The result is the saved plan; the history note reads `renamed: a→b`.

## Event log and HA logbook

YAAC keeps a log of what it did: every write to an entity (old → new value and what triggered it: an entity change, a timer, the cycle, the plan start, manual mode, a force or an online change), writes blocked by the write protection, writes the target refused, manual mode and force changes, online changes, plan start/stop/error/last working version, saves and block errors. It keeps the last 2000 entries or 1 MB (entries as JSON), whichever limit is reached first, and counts the writes per plan and per entity (total and last hour). Both limits are integration options (**Event log: maximum entries**, 100–50 000, and **Event log: maximum size (MB)**, 0.1–20); a change applies at once (a smaller limit drops the oldest entries and saves the log), the plans keep running and the write counters are not affected. The log survives restarts: it is saved at most once a minute while new entries come in (no write per event, kind to SD cards) and when Home Assistant stops or YAAC is unloaded (`.storage/yaac.plans.events`).

Writes of a **blinds demo** (see Blinds demo) are marked with the trigger "blinds demo"; the writes the live plan would have made to a cover the demo holds are logged as blocked (text "demo"), and the set-back at the end of the demo as a write with the text "restore". What the plan wanted in the meantime is not lost: when the demo ends, a value that was blocked is written after the set-back (an output's `min_interval_s` counts from the set-back). If a wind guard wires its `wind` to `SAFE` (blind snippets) and it triggers while a demo holds the cover, the demo ends (reason "the wind guard wants the blind up") and the blind goes up.

Each write also shows up in the Home Assistant **logbook**: "YAAC: plan "Living" wrote 21.5 to climate.living (outdoor temperature changed)", and the state change of the target is marked as caused by it.

**Console in the panel:** the button at the top right of the canvas opens the console with two tabs. *Events* shows the event log live (newest first), filtered by plan, entity and kind; *Pause* holds new entries back (and counts them) until you resume, *Clear* empties the log. Clicking an entry opens its plan and selects the block (for a block inside a block type, the instance). *Home Assistant log* lists the warnings and errors of the HA log that name an entity of the open plan; while there are unread ones the button turns into a warning sign. The plan list of the websocket API (`yaac/plans/list`) includes the write counters of each plan; the log itself is available as `yaac/log/get`, `yaac/log/subscribe` (backlog, then batches of new entries) and `yaac/log/clear` (admin only, like all YAAC commands).

## Debug recording

Every running plan is recorded for the debug view: all block outputs as they change, the status and error of every block, hidden inputs of the central bus, forces and manual values, plan start / stop / save and, for four block types, an adapter with their decision state. The last 24 hours are kept, also across restarts. Simulation, replay, backtest and the blinds demo never record.

- **What is stored.** One track per output port; a DATA port becomes one track per scalar leaf (depth up to 3, at most 40 leaves, a list gives its length and first four values), blocks with big DATA ports (`FORECAST`, `PRICES`, `THERMAL_ID`, `THERMAL_PLAN`, `EV_PLAN`, `BATTERY_STRATEGY`, `CALENDAR`, all `NET_*`, the central target list) store only the size and a hash. `NOTE` is not recorded; `PT1`, `PWM`, the `RANDOM*` blocks, `CLOCK`, `SUN`, `ENERGY_COUNTER` and the timer elapsed time (`ET`), `REMAIN` of `HAND_OVERRIDE` and `BRI` of `LAMP` are recorded coarsely (at most one row a minute).
- **Thinning.** REAL values are only stored when they change by more than a deadband (0.2 % of the value, at least 0.001; `%` 0.2, `°C` 0.05, `lx` max(2, 5 %), `W` max(5, 1 %)) and at most every 5 s; BOOL, INT and TEXT values are stored on every change (at most 4 rows a second and track). A track with more than 4000 rows in 24 h keeps only the minimum and maximum of each minute for data older than one hour. The memory is capped at 32 MB (the 20 largest tracks go coarse, old rows are thinned to 5 minutes, as a last resort the oldest rows are dropped; one warning a day in the diagnostics and as plan event `stats`).
- **Adapters.** `LAMP` (commanded and read-back brightness and colour, owner, hand pause, lock, every claim with its state `win` / `lost` / `suppressed` / `release` / `overridden` and the reasons, central lock / off / on as claims of the source `central`), `LIGHT_SCENE_MGR` (presence, motion, lux, sunset, house mode, scene, learned levels, time adaptation), `BLINDS` (per cover position, tilt, layer, hand, protection, shade, privacy, profile) and `HAND_OVERRIDE` (automatic value, actual value, deviation, phase). Other blocks show a generic view.
- **Markers and origin.** Besides the plan events (`start`, `stop`, `save`, `restart`, `tune`, `force`, `hand`) the recording keeps markers of the block for 24 h: `write` / `write_blocked` / `write_failed` (every write of an output block, a denied or rate-limited one, an unavailable target; at most one per entity and 5 s), `error` (a block error), `fired` (an event block fired again with the same value, e.g. a button pressed twice) and `ctx` (the origin of an `IN_*` entity change: `yaac` echo of an own write, `user`, `automation` or `other`; one per 30 s and origin). A plan start writes one row per track, so unchanged values continue as a line. Leaves of DATA ports that never changed cost one small entry each and become a track at the first change.
- **File.** `.storage/yaac.plans.trace.json.gz` (gzip, times delta-coded), written every 15 minutes while there is something new, when Home Assistant stops and when YAAC is unloaded; the encoding and the write run in an executor. A crash loses at most the last 15 minutes. Home Assistant backups include the file (3 to 10 MB). A plan keeps recording after a restart; the gap while it was not running shows as `stop` / `start` events.
- **Websocket API (admin only).** `yaac/debug/index` (plans, blocks, entities and the blocks that use them), `yaac/debug/get` (`subject` = `{"kind": "block", "plan", "block"}` or `{"kind": "entity", "entity"}`, optional `start`, `end`, `lang`, `ports`), `yaac/debug/subscribe` (full payload, then a delta every second while something changed, `meta` after a rewire, `deleted` when the subject is gone), `yaac/debug/export` (24 h plus the plan metas and the event log entries of the subject), `yaac/debug/stats` and `yaac/debug/clear`. The diagnostics download lists the size of the recording.

## Block documentation

Every block of the library has a manual page in the style of an online help (title, description, parameter table with kind, type, default and range, function, timing diagram, example, invalid values, start and retention, see also). The properties dialog shows only a short summary and the short text of each port; `?` in its header opens the full page in a new browser tab, in the Home Assistant language (English or German). Pages are rendered on request by the integration from the block definitions, so they always match the installed version, work offline and cover extension blocks; the index of all blocks, grouped like the library, is at `/yaac_doc/en/` and `/yaac_doc/de/`, a page at `/yaac_doc/<lang>/<TYPE>`. The pages need no login (they contain only generic block documentation, nothing of your plans or entities). Block types you made yourself (`USER:…`) have no page; their description is shown in the dialog. In the dev page (`npm run dev`) the same URLs are served by the Vite dev server (`scripts/render_doc.py`); `python scripts/render_doc.py --out DIR` writes all pages as static files. The texts live in `custom_components/yaac/blocks/docs/` (`en_<group>.py`, `de_<group>.py`; format in the docstring of `docs/__init__.py`), the short summaries and port texts live in `blocks/texts/` (`en_<family>.py`, `de_<family>.py`; accessors in `descriptions.py` / `descriptions_de.py`).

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

## Plan backup

The actions **YAAC: Back up plans** (`yaac.backup_plans`) and **YAAC: Restore plans** (`yaac.restore_plans`, file name from `<config>/yaac_backups/`; the current state is backed up first, YAAC reloads) are always available; a backup holds plans, block types, snippets, last working versions and the revision history, the newest 20 are kept. `scripts/plan_backup.py` restores on the files with HA stopped, for a rollback to an older YAAC. Details: [docs/update-flow.md](update-flow.md).

## Repairs

A plan that stopped with an error shows up under Settings → System → Repairs (severity error), a plan that runs its last working version instead of the saved one as a warning. The message disappears when the current version runs again, or the plan is disabled or deleted.

A plan that reads a reference (`REF_IN_*`, e.g. the outdoor-temperature correction of the room plans) whose publishing plan (`REF_OUT_*`) is disabled, stopped or failed, or that nobody publishes, gets a warning under Repairs as well: "Living room, Kitchen read the reference sollwert_korrektur_at_sued, but the plan that publishes it (Setpoint correction from outdoor temperature) is disabled". It appears when a plan is enabled, disabled, saved, started or fails, and goes when the publisher runs again or the readers are disabled or deleted (a value reference nobody publishes counts, a text/data channel without any sender does not: such messages may be pushed by hand). The same names show up as warnings at the reading plan. The `REF_IN_REAL` parameter `default` keeps a sum valid while the publisher is away.

**Plan store empty, backup available.** If the plan store of YAAC is empty at startup but a backup bundle with plans exists in `<config>/yaac_backups/`, an error issue names the newest such file and points to the action `yaac.restore_plans`. Nothing is restored automatically; the issue goes as soon as plans exist again.

An output (`OUT_REAL`, `OUT_BOOL`) with `verify_s` reads the entity back that long after a write; if it does not show the value (numbers within the step of the entity, cover position and light brightness within 5 %) the value is written once more, and if it still differs a warning "YAAC output o of plan Heater: switch.heater does not follow" appears under Repairs and in the event log. It goes when the entity follows again or the plan stops.

## Health: heartbeat, watchdog, push on plan errors

The diagnostic sensor **Heartbeat** (`sensor.yaac_heartbeat`, device YAAC, enabled by default, device class timestamp) is set to the current time by a timer of the plan engine every 60 s, with the attributes `plans_running`, `plans_fallback`, `plans_error` and `plans_stopped`. When YAAC hangs or the event loop is blocked, the value gets old.

The blueprint `blueprints/automation/yaac/yaac_watchdog.yaml` (in this repository) notifies when the heartbeat is older than N minutes (default 5) or unavailable, can switch entities off at the alarm, and says when YAAC is back. Home Assistant cannot install it from an integration: copy the file to `<config>/blueprints/automation/yaac/` (or import it under Settings → Automations & scenes → Blueprints → Import blueprint with the raw GitHub URL of the file), then create an automation from it. It runs inside Home Assistant, so it does not cover an outage of Home Assistant itself.

The options **Push notification when a plan fails** (`notify_plan_problems`, off by default) and **Notification services** (`notify_services`, e.g. `mobile_app_my_phone`) send one notification when a plan stops with an error or falls back to its last working version (not repeated while it stays so). The text is German or English by the Home Assistant language.


## Actions

| Action | What it does |
| --- | --- |
| `yaac.reload` | Reloads all plans and block types from storage (`.storage/yaac.plans`) and starts them again, e.g. after restoring that file from a backup. Fails with "YAAC is not loaded" while the integration is not set up. |
| `yaac.backup_plans` | Writes all plans, block types, snippets and the revision history into a timestamped file in `<config>/yaac_backups` (before an update). |
| `yaac.restore_plans` | Replaces all plans, block types, snippets and the revision history with a backup from `yaac_backups`; the current state is backed up first and YAAC is reloaded. |
| `yaac.set_house_mode` | Chooses a house mode manually, for a duration or until a time (`HOUSE_MODE` block). |
| `yaac.house_mode_auto` | Ends the manual house mode; calendar, periods and presence decide again. |
| `yaac.shelly_provision`, `yaac.shelly_replace`, `yaac.shelly_check`, `yaac.shelly_export` | Install, replace, check and list Shellies running the floor heating script. |

## Troubleshooting and known limitations

- **A plan does not write to an entity:** the write protection option is on by default and only lets plans write to `*.yaac_test_*` entities; blocked writes show up as a warning on the plan. A write the target rejects (e.g. a setpoint outside its range, an unavailable device) is logged as a warning `yaac: <service> … failed` in the HA log, recorded in the event log and shown in the panel console; the plan keeps running.
- **Plan status "Error" or "Last working version":** the saved version failed when it started or while running; the error is shown at the plan and as a repair issue. With "Last working version" the previous version keeps running until an edited version runs.
- **The panel is missing or outdated:** the panel is for administrators only. After an update, reload the browser page (the panel file is versioned, a stale browser cache can still show the old one for a moment).
- **A manual control (`switch`/`number`) reports "The manual mode of … could not be changed" or "Plan … does not exist":** the plan or block behind it was removed or the plan is broken; open the plan in the YAAC panel.
- **Why did an entity change?** The HA logbook of the entity shows the YAAC write that changed it, with the plan and the trigger; the *Events* tab of the panel console shows the old and new value.
- **Bug reports:** attach the diagnostics download (see "Diagnostics"); turn on "Include full plans in diagnostics" only if the plan is needed to reproduce the problem.
- **Log:** YAAC logs its warnings (failed writes and forecast fetches) under `custom_components.yaac`.
- **Limitations:** one YAAC instance per Home Assistant. Plans run in the Home Assistant process, on its event loop; the diagnostic sensor "YAAC Compute load" (disabled by default) shows their compute load (% of one CPU core). Exposed outputs are updated once per second. The names of exposed outputs are the ones you give them in the editor and are not translated. The backtest needs recorder history for every input; forecasts are replayed as "perfect foresight" from the measured values. Formats may still change before 1.0, export plans before updating.
