# Writing YAAC plans with an LLM

Hand this file to an LLM (Claude, ChatGPT, …) together with what you want to automate. The model then writes a YAAC plan as JSON that you import in the YAAC panel: a whole plan (**plan list → Import JSON**) or a group of blocks for the open sheet (**copy, then `Ctrl+V` on the canvas**).

Everything below is taken from the YAAC code (engine validation, block registry, panel import). The block table at the end is generated from the block registry.

---

## Instructions for the model

You write plans for **YAAC**, a function block diagram engine inside Home Assistant (like a PLC: blocks with typed inputs and outputs, connected by wires). Output **valid JSON only** – no comments, no trailing commas, no `NaN`/`Infinity`. Use only the block types, ports and params listed in the [block reference](#block-reference); never invent fields.

### 1. Ask first

Before writing JSON, ask the user for what you do not know (one short list, then wait):

1. **Entities:** exact entity ids to read (`sensor.*`, `binary_sensor.*`, `climate.*`, …) and to write. Never guess entity ids; use clear placeholders such as `sensor.REPLACE_ME_humidity` if the user wants to fill them in later.
2. **Test or production:** while testing, outputs write only to helpers named `*yaac_test_*` (e.g. `input_boolean.yaac_test_fan`, `input_number.yaac_test_out`). YAAC's default option "Only write to *.yaac_test_* entities" blocks every other target.
3. **Behaviour:** thresholds, hysteresis, delays, time windows, days, what happens when a sensor is `unavailable`.
4. **Timing:** event mode (default) or a fixed cycle; how often an output may be written (deadband, minimum interval).
5. **Output format:** whole plan (new plan) or snippet (blocks to paste into an existing sheet); plan name and group.
6. **Language** for `comment` texts and the note (use the user's language).
7. **Python allowed?** Python blocks only run when the user turned on "Allow Python code blocks".

### 2. Output formats

**A) Whole plan** – the user saves it as a `.json` file and imports it (plan list → Import JSON). The importer accepts the export wrapper or a bare plan object:

```json
{ "kind": "yaac-plan", "plan": { "id": "…", "name": "…", "blocks": [], "wires": [] } }
```

On import the panel turns the id into a slug (`a-z`, `0-9`, `_`), adds `_2`, `_3` … if the id is taken, forces `enabled: false` and `rev: 0`, and opens the plan **unsaved**. The engine validates it when the user saves. An exported plan may also carry `"types": [...]` (block types, see section 8).

**B) Snippet for the clipboard** – the user copies the JSON text and presses `Ctrl+V` on the canvas (the browser may ask for clipboard permission). Format:

```json
{ "yaac": 1, "blocks": [ … ], "wires": [ … ] }
```

Pasted blocks get new ids (from their type), keep their relative positions (shifted by 20 px per paste) and land on the open sheet; wires are kept only when both ends are in the snippet; blocks of unknown types are dropped silently. Start snippet coordinates near `x: 0, y: 10`.

### 3. Plan fields

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Required. Short, lowercase, `a-z0-9_` (e.g. `bath_fan`). |
| `name` | string | Shown in the plan list. |
| `version` | int | Always `4` (format version). A bare plan without it is treated as format 1 by the engine and migrated. |
| `mode` | `"event"` \| `"cycle"` | Default `"event"`. Anything else: `unknown mode`. |
| `cycle_ms` | int | Cycle time for `"cycle"` mode, ≥ 10. Default `1000`. Keep it in event mode too. |
| `enabled` | bool | Always `false`. New plans always start disabled anyway. |
| `group` | string | Optional folder in the plan list (e.g. `"Ventilation"`). |
| `sheets` | list | Optional pages: `[{"id": "1", "name": "Inputs"}, {"id": "2", "name": "Logic"}]`. Missing = one sheet. `"enabled": false` switches a sheet off (section 7). |
| `sim` | object | Optional test signals for backtest and simulation, ignored by the running plan: `{"signals": {"<input block id>": {"kind": "step", "from": 18, "to": 21, "at": 3600}}}`. Kinds and fields (times in seconds from the start of the run): `constant` (`value`), `step` (`from`, `to`, `at`), `ramp` (`from`, `to`, `start`, `duration`), `sine` (`offset`, `amplitude`, `period`, `phase` in degrees), `pulse` (`low`, `high`, `period`, `width`). BOOL inputs: `constant`, `step`, `pulse` with `true`/`false`. `"scenarios"`: named hand changes a simulation or backtest can apply, `[{"name": "door open", "overrides": [{"dt": 60, "kind": "input", "key": "<input block id>", "value": true}]}]`; `dt` in seconds from the start, `kind` one of `input`, `force` (key `"block.port"`), `release` (key `"block"` or `"block.port"`, value `null`), `params` (value: the block's params object), `signal` (value: a signal as above or `null`); names unique, at most 50. Usually left out. |
| `blocks`, `wires` | lists | Required (may be empty). |

Do not write `rev` (save counter, set by YAAC).

### 4. Block fields

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Required, unique in the plan. Short lowercase (`hum`, `hyst`, `fan_out`). |
| `type` | string | Required. A type from the block reference (case-sensitive). |
| `x`, `y` | number | Position in px (see section 9). |
| `params` | object | Block params **and** constants of unwired inputs (by port name), plus `n_inputs` for variadic blocks. Unknown keys are refused. |
| `comment` | string | Short label under the block (≈ 40 characters). For `NOTE` it is the note text, for `FRAME` the area title. |
| `neg` | list of strings | Negated BOOL inputs, e.g. `["IN2"]`. Only BOOL inputs. |
| `sheet` | string | Sheet id; missing/unknown = first sheet. |
| `expose` | object | Publish outputs as HA sensors: `{"OUT": {"name": "Bath fan demand", "unit": ""}}`. Only BOOL/REAL/INT outputs. Only if the user wants it. |
| `retain` | bool | `false` = do not keep timer/latch/ramp state across restarts. Default: kept. Omit normally. |
| `hand` | object | Manual mode per output. Do not write it; the user sets it in the editor. A manual value ends after the integration option `hand_max_h` (default 24 h; the entry then carries `since`). |

**Inputs and constants.** An unwired input takes `params[<port>]`, else the block's input default (column "Inputs" shows it as `PORT TYPE=default`), else `false` / `0` / `0.0` / `""` / `{}`. A constant is ignored once the input is wired. **Set fixed values directly on the input** (`params[<port>]`) instead of wiring a `CONST`/`CONST_BOOL`/`CONST_DATA` block into it: fewer blocks and wires, and the value shows and is edited at the input. Use a constant block only when one value feeds several blocks (or a `REF_OUT`). Explain such settings in the block `comment` or in a `NOTE` (one line per input: `name = value: meaning`). Write BOOL constants as JSON `true`/`false` – a string such as `"false"` counts as true. `AND` and `MUL` default open inputs to `true`/`1`.

**Variadic blocks** (`AND`, `OR`, `ADD`, `MUL`, `MIN`, `MAX`, `AVG`, `SEL`, `SEL_DATA`, `PACK`; `UNPACK` is its counterpart with one output per key of `keys`, no `n_inputs`): only the first `params.n_inputs` inputs exist (an integer in the listed range, default = minimum). `AND` with `"n_inputs": 3` has `IN1`…`IN3`. For `SEL`/`SEL_DATA` the count includes `K`: `"n_inputs": 4` gives `K`, `IN0`, `IN1`, `IN2`. `PACK` (Bundle) puts its inputs into one DATA dict keyed by `params.keys` (comma-separated, e.g. `"elev, az, t_room"`; a missing or invalid name = the port name).

### 5. Wires

```json
{ "from": ["source_block", "OUT"], "to": ["target_block", "IN"] }
```

- `from` is an **output** port, `to` an **input** port. Port names are case-sensitive (`Q`, `OUT`, `IN1`, …).
- One wire per input; one output may feed any number of inputs.
- No loops – unless one wire of the loop has `"delay": true` (feedback with one evaluation of delay; the constant in `params` of that input is the initial value). A loop that never settles stops the plan ("feedback loop does not converge"). Prefer latches (`RS`/`SR`), `MOVE` or `HYST` over feedback wires.
- Keep wires on one sheet; to cross sheets use jump marks, between plans use page references (section 7). A wire between blocks on different sheets is not drawn by the editor (invisible) and gives a plan warning; the editor replaces such wires by jump marks whenever it changes the plan.
- Do not write the layout fields `x`, `y`, `xa`, `xb` on wires; the editor routes wires itself.

**Port type rules** (types: `BOOL`, `REAL`, `INT`, `TEXT`, `DATA`):

| From \ To | BOOL | REAL | INT | TEXT | DATA |
| --- | --- | --- | --- | --- | --- |
| BOOL | yes | yes (0/1) | no | no | no |
| REAL | **no** – use `R2B`, `GT`/`LT`/`EQ` or `HYST` | yes | no | no | no |
| INT (Python ports only) | no | yes | yes | no | no |
| TEXT | no | no | no | yes | no |
| DATA | no | no | no | no | yes |

### 6. How plans run

- **Event mode** (recommended): a block runs when one of its inputs changes; blocks with time behaviour (timers, `PT1`, `RAMP`, `CLOCK`, `SUN`, `PID`, `PWM`, `RANDOM*`, Python `wake()`) wake themselves. **Cycle mode**: inputs are sampled every `cycle_ms` and the plan is evaluated then; BOOL inputs (`IN_BOOL`, `REF_IN_BOOL`) catch pulses: a change that goes back before the next cycle is still seen for one cycle, so pulses need no stretching. Use cycle mode only when the user asks for fixed sampling.
- **Invalid values:** an `unavailable`/unreadable entity gives an invalid value (`None`). Most blocks then make their outputs invalid; outputs hold the last written value unless `fallback` is set. Outputs never write before their input was valid once (unless `fallback_after_s` is set: then `fallback` is written after the input stayed invalid that long, also from the plan start). A write counts as done only when it went out: an unavailable target keeps the newest value pending until it is back, a refused write is repeated after 5 s, 10 s … 5 min.
- **Writing:** `OUT_*` blocks write only on change. `OUT_REAL` skips changes smaller than `deadband`; `min_interval_s` delays writes and then writes the latest value.
- **What `OUT_REAL` / `OUT_BOOL` call** (empty `service`): `climate.*` REAL → `climate.set_temperature` (clamped to the entity's range); `light.*` REAL → brightness in % (0 = `turn_off`); `cover.*` REAL → `cover.set_cover_position` with `position` (0–100 %, rounded; 0 = closed, 100 = open), with `"cover": "tilt"` → `cover.set_cover_tilt_position` with `tilt_position` (slats of a venetian blind), with `"cover": "move"` the sign picks `cover.open_cover` (> 0), `cover.close_cover` (< 0) or `cover.stop_cover` (0), e.g. from a `SEQ` for a short confirmation jog; `number.*`/`input_number.*` → `set_value` (clamped); BOOL on `input_boolean`, `switch`, `light`, `fan`, `automation`, `script`, `siren` → `turn_on`/`turn_off`, on `cover.*` → `cover.open_cover`/`cover.close_cover`. With `service` set (e.g. `"input_number.set_value"`) YAAC calls it with `{entity_id, value}` (`cover.set_cover_position`/`cover.set_cover_tilt_position` get `position`/`tilt_position` instead).
- **Covers** (blinds, shutters, venetian blinds): drive the position with one `OUT_REAL` and the slat tilt with a second `OUT_REAL` (`"cover": "tilt"`) on the same `cover.*`; read them back with `IN_REAL` (position) and `IN_REAL` `"attribute": "current_tilt_position"`. A cover moves slowly and reports intermediate positions; the output compares with the value it wrote, not with the reported position, so it does not send again while the cover moves. A plan start (also saving the plan, an HA restart or a sheet switched on) never moves a cover: the value the plan computes at the start counts as written, only later changes are sent (exception: a wind guard or other safety value wired to the output's `SAFE` input is written at the start too, and again every `repeat_s` seconds while it stays true); to leave a cover alone, give the output an invalid value (a PY output set to `None`). Give it a `deadband` (e.g. 5) and `min_interval_s` (e.g. 60) so small changes do not run the motor all the time; `OUT_BOOL` opens/closes completely.
- **`OUT_DATA`** calls the action in `service` (e.g. `"light.turn_on"`, `"notify.send_message"`) with the DATA dict as its data, only on change; `entity_id` is the target (empty = none). The data must be a dict and must not contain target keys (`entity_id`, `device_id`, `area_id`, `floor_id`, `label_id`, `target`). Feed it from `CONST_DATA`, `SEL_DATA`, `COLOR` (its `RGB` output), `RGBWW` (its `LIGHT` output), `REF_IN_DATA` or a Python block.
- **Questions (`ASK`):** to ask a person ("Privacy off?", "Raise the setpoint for good?"), use `ASK` instead of `OUT_DATA` + `notify`: it sends the buttons, routes the answer back and pulses `YES`/`NO`/`TIMEOUT`. Ask the user for the notify action of their phone (`notify.mobile_app_<phone>`) or use `"channel": "repair"` (no phone needed, no timeout by default). Trigger it with a rising edge that happens once per occasion (e.g. an `AND` of the condition and a `TIME_WINDOW`/`SUN` edge), not with a level that flickers; set `yes_label`/`no_label` in the user's language (e.g. `Ja`/`Nein`).
- **Reading:** `IN_REAL` reads the state as a number (`light.*`: brightness in %, 0 = off; `cover.*`: `current_position` in %); `IN_BOOL` reads `on/off`, `true/false`, `home/not_home` etc. (`cover.*`: true unless `closed`, also while opening/closing); `IN_BOOL` with `"match": "heat"` is true when the state equals that text (case-insensitive). `IN_BOOL` on `input_button.*`, `button.*` or `event.*` gives a 1 s true pulse per press (on `event.*` with `match` only that `event_type`); use a rising edge. `"attribute": "current_temperature"` reads an attribute instead of the state. With `"stale_min": 30` the block gets a second output `VALID` (BOOL): false while the entity is unavailable or has not reported for 30 minutes (unchanged reports count); without `stale_min` (or 0) there is no `VALID` port, so do not wire it. `FORECAST` has `VALID` always; `"max_age_min": 180` also makes it false when the source has not reported for 3 hours. Wire `VALID` into safety logic (e.g. a wind guard that moves blinds up when the data fails).
- **Time:** `CLOCK.HOUR` is decimal hours (6.5 = 06:30), `WDAY` 1 = Monday … 7 = Sunday; `SUN.ELEV`/`AZ` in degrees (AZ 180 = south), `RISE`/`SET` in decimal hours. `TIME_WINDOW`: `"ON": "07:00"`, `"OFF": "22:00"` (OFF before ON spans midnight; `24:00` is invalid), `"DAYS": "Mo-Fr"` or `"Sa,Su"` (empty = daily). `SCHEDULE.PROGRAM`: `"Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,Su 08:00=21"` (without days = daily). Day names: `Mo Tu We Th Fr Sa Su` (German `Di Mi Do So` also work). `INTERP.POINTS`: `"-10:55; 0:45; 10:35; 20:25"` (2 to 20 points, x ascending; `OUTSIDE`: `hold` or `extrapolate`).
- **All times in seconds** (`PT`, `T`, `T_UP`, `TI`, …) unless the column says otherwise (`refresh_min`, `*_OFFSET_MIN`, `hours_*`).

### 7. Sheets, page references, message channels

- **Sheets** are pages of one plan: list them in `plan.sheets` and set `block.sheet`. A plan runs as one unit; sheets are only structure. `"enabled": false` on a sheet switches it off: it is stopped like a stopped plan (its blocks do not run, nothing is sent, its values and `REF_OUT_*` are invalid elsewhere). Leave it out for a normal sheet.
- **Jump marks** carry a value across sheets **inside one plan** and behave exactly like a wire: `JUMP_OUT_<T>` (`T` = REAL/BOOL/TEXT/DATA) takes its `IN` under `params.name`, every `JUMP_IN_<T>` of the same plan with that name delivers it at `OUT`. They are resolved into wires when the plan is loaded: same computation, TEXT/DATA keep their value (no message semantics), the loop check sees them (a loop through a mark needs a `~` delay on one of its wires), simulation and backtest run them. Exactly one `JUMP_OUT` per name in a plan (other plans may reuse the name); a `JUMP_IN` without source, a second source, an empty name or a type mismatch (`JUMP_IN_REAL` may take a BOOL source) is a save error. Not allowed inside block types. **Prefer jump marks over `REF_*` for values that stay inside one plan**; use page references only between plans.
- **Page references** carry a value across sheets and plans: `REF_OUT_REAL`/`REF_OUT_BOOL` publishes its `IN` under `params.name`; every `REF_IN_REAL`/`REF_IN_BOOL` with the same name receives it. A name may have **one** `REF_OUT` across all plans (saving fails otherwise). Without a running source the input is invalid. `name` must not be empty. A BOOL reference delivers every change, so a one-computation pulse (e.g. from `R_TRIG`) reaches any receiver, also one in cycle mode.
- **Message channels** (`REF_OUT_TEXT`/`REF_OUT_DATA` → `REF_IN_TEXT`/`REF_IN_DATA`): any number of senders may share a name (same type). Only changes are sent – not the value at plan start, not invalid values; one sender sends the same message twice in a row once; a receiver is invalid until the first message. Receiver params `mode`, `gap_s` (busy time in s after each delivered message, default 0, used by pipeline, first and last_pending), `max_queue` (default 20, 1–1000): `mode` decides what a receiver does with messages that arrive at the same time (several senders in one computation) or while it is still busy: `latest` (default) – only the newest counts, of several at once only the last arrives; `fifo` – every message in arrival order, each in a computation of its own; `pipeline` – like fifo, the next one only `gap_s` seconds after the previous one; `first` – the first message, the others within `gap_s` are dropped; `last_pending` – while busy (`gap_s`) only the newest waiting message is kept and delivered when free. At most `max_queue` messages wait (default 20); when full the oldest is dropped and the block shows an error until the queue is empty again. Every delivered message is an event: the blocks wired to `OUT` run again even when it equals the one before. Waiting messages are dropped when the plan stops or the sheet is switched off; nothing arrives while it is stopped or off.

### 8. Areas and block types (optional)

- **`FRAME`** (area): a titled box (`comment` = title, `params.width`/`height` in px). A block belongs to the smallest area its body lies completely inside. `AREA_IN_REAL/BOOL/TEXT/DATA` and `AREA_OUT_REAL/BOOL/TEXT/DATA` (with `params.name`) are named connections at the area's left/right edge; they pass the value through. Engine-wise `FRAME` and `NOTE` do nothing.
- **Block types** (`"type": "USER:<id>"`): an area saved as a reusable block. Only use them when the user gives you the type definition or asks for one; then put its definition in the export's `"types"` list (`id`, `name`, `desc`, `inputs` = ids of its `AREA_IN_*` blocks, `outputs` = ids of its `AREA_OUT_*` blocks, `blocks`, `wires`; no `IN_*`/`OUT_*`/`REF_*`/`JUMP_*` blocks inside). Ports may be REAL, BOOL, TEXT or DATA, so a type can take a settings (`CFG`) or facade bundle and give texts such as a reason. An instance's ports are named by those area block ids, e.g. `"params": {"a_lim": 50}`. A type can offer params of its inner blocks as **type parameters**: on the inner block `"tparams": {"<param>": "<label>"}` (label may be empty); the instance overrides one with the param `"@<inner block id>.<param>"`, e.g. `"params": {"@sl.step": 0.25}` (default = the value inside the type; the inner block checks the value; the inner block id then may not contain `.`, and connection ids may not start with `@`). See `examples/block_types.json`.

### 9. Layout

The editor snaps to a 10 px grid and draws a 20 px raster. Block ports sit at `y + 30 + 20·i` (header 20 px, one row per port), so:

- `x`: multiples of 20; signal flow **left → right** (sources left, outputs right).
- `y`: ≡ 10 mod 20 (`10, 30, 50, 90, …`) puts ports and wires on raster lines. Align a block with the port that feeds it (same `y` when output and input are both the first port).
- **Column step ≈ 220 px** so the comments under the blocks (≈ 40 characters) do not overlap. Row spacing: block height = 20 + 20 × max(inputs, outputs) px, plus a gap of at least 40 px.
- **Port order follows the sources** (no crossing wires): where you choose the order – PY `ports.in`/`.out` and the inputs of `AND`, `OR`, `ADD`, `MUL`, `MIN`, `MAX`, `AVG` – sort the wired inputs by the `y` of the port that feeds them (`y + 30 + 20·i` of the source block; `SUN` has `ELEV` above `AZ`, so `elev` before `az`), unwired constant inputs last. Sort PY outputs by the `y` of their topmost target port. Then place the driven blocks top to bottom in the order of the ports they connect to. Never swap inputs where the order matters (`SUB`, `DIV`, `GT`, `LT`, `SEL`). Update the PY header comment to the new order.
- Put one `NOTE` at the top (`"y"` negative, `"params": {"width": 500–700}`) that explains how the plan works and which entities it uses.
- Layout does not have to be perfect: tell the user to press **`A` (Arrange)** after importing.

### 10. Python block (`PY`)

Use it only when no combination of normal blocks does the job (lists, text, DATA dicts, state machines). It needs the integration option **"Allow Python code blocks"**; a plan with code can be saved without it but not enabled.

```json
{
  "id": "avg", "type": "PY", "x": 220, "y": 10,
  "params": {
    "code": [
      "vals = state.setdefault(\"vals\", [])",
      "vals.append(t)",
      "del vals[:-max(1, n)]",
      "mean = round(sum(vals) / len(vals), 2)",
      ""
    ],
    "ports": {
      "in":  [ { "name": "t", "type": "REAL", "invalid": "last", "desc": "Value to average" },
               { "name": "n", "type": "INT", "invalid": "default", "default": 10, "desc": "Number of values" } ],
      "out": [ { "name": "mean", "type": "REAL", "desc": "Mean of the last n values" } ]
    },
    "limits": {},
    "n": 10
  }
}
```

- `params.ports.in` / `.out`: lists of `{"name", "type"}`; type `BOOL`, `REAL`, `INT`, `TEXT` or `DATA` (default `REAL`). Names are Python identifiers, unique, not starting with `_`, not `state dt now wake log print math code ports limits`. The editor allows **4 inputs and 4 outputs** by default; with more, set `"limits": {"ports": 12}` (any whole number, no maximum) so the block can be edited without the editor raising the limit. Settings are constants on unwired inputs (`params[<port>]`, see below), not wired `CONST` blocks; for many settings one DATA input with a dict constant is also fine.
- Give every port a short `"desc"` (one line, in the user's language): it is the port's tooltip and appears in the block help (`?`).
- A DATA port that takes or gives a dict of named values (from a `PACK` Bundle, `CFG` Settings or `FACADE` block, or settings like `override`) gets `"bundle": true`: the editor draws it and its wires in the bundle colour; the type stays DATA.
- Per input `"invalid"`: `"skip"` (default: code does not run, outputs invalid), `"none"` (runs with `None`), `"last"` (last valid value), `"default"` (uses `"default"`).
- Constants for unwired PY inputs go into `params` under the port name (`"n": 10` above). Wires use the port names: `"to": ["avg", "t"]`.
- The code sees its inputs as variables and assigns its outputs (an unassigned output keeps its last value). Also available: `state` (dict, survives restarts, JSON values only), `dt` (seconds since the last run), `now` (epoch seconds), `wake(seconds)` (run again later, ≥ 0.1 s), `log(...)`/`print(...)`, `math`.
- Without the import option: no `import`, no `__dunder__` names or attributes, no `str.format` (use f-strings), only safe builtins (no `open`, `eval`, `exec`, `getattr`, `globals`).
- Limits: 20 ms per run and 100 000 loop iterations and calls (hard maxima, they protect Home Assistant); keep those at their defaults. Code length is 4000 characters by default; longer code needs `"limits": {"chars": 8000}` (no maximum, like `ports`). Otherwise keep `"limits": {}`. Never use blocking calls (`time.sleep`, network).
- Write `code` as a **list of lines** (one JSON string per line, `\"` for quotes); YAAC joins them with new lines. A single string with `\n` works too. Start the code with a header comment that lists the ports (`# inputs: t (REAL), n (INT)   outputs: mean (REAL)`); the block dialog keeps it up to date.

### 11. Best practices

- `"enabled": false`, always. The user tests with **Backtest** (runs the plan over recorder history without writing) and **Online** mode before enabling.
- While testing, write only to `*yaac_test_*` helpers; never to real devices until the user says so.
- Every `OUT_REAL` that follows a changing value gets a `deadband` and/or `min_interval_s` (e.g. thermostats: `deadband: 0.2`, `min_interval_s: 300`). Flapping BOOL outputs get a `HYST`, `TON`/`TOF` in front.
- Event mode unless the user asks for a cycle. No feedback loops; if unavoidable, mark one wire `"delay": true`.
- Prefer plain blocks over Python; comparisons are `GT`, `LT`, `EQ` (there is no `GE`/`LE`/`NE` – use `NOT` / `neg` or `EQ` with `eps`).
- Short lowercase ids, a `comment` on every non-trivial block, one explaining `NOTE` – all texts in the user's language.
- Invalid inputs: decide with the user; `OUT_*` `fallback` writes a safe value when the input turns invalid (e.g. `false` for a heater; `fallback_after_s` 300 bridges short dropouts and also covers an input that is invalid from the start), `on_stop` writes a value when the plan stops for good (disabled, deleted, error, shutdown; not on a save/restart) and `verify_s` reads the entity back after a write (repair issue if it does not follow). A relay (`switch.*`) output without `fallback` and `on_stop` gets a plan warning.
- Do not set `expose`, `hand` or `retain` unless asked.
- Fixed values go directly on the inputs (`params[<port>]`), not into wired `CONST*` blocks, unless one value feeds several blocks. Color blocks (`COLOR`, `RGBWW`) may stay as blocks: their mixer is easier to edit than a JSON constant.

### 12. Example

A complete plan (validated with the engine's plan validation): the bathroom fan runs while the humidity is above 70 % (off below 60 %), only from 07:00 to 22:00, and runs on for 5 minutes.

```json
{
  "kind": "yaac-plan",
  "plan": {
    "id": "bath_fan",
    "name": "Bathroom fan by humidity",
    "version": 4,
    "mode": "event",
    "cycle_ms": 1000,
    "enabled": false,
    "group": "Ventilation",
    "blocks": [
      {
        "id": "note",
        "type": "NOTE",
        "x": 40,
        "y": -90,
        "params": { "width": 600 },
        "comment": "How it works: the fan runs while the humidity is above 70 % (off again below 60 %), only from 07:00 to 22:00, and keeps running 5 minutes after that. Writes to the test helper input_boolean.yaac_test_fan until you change the output entity."
      },
      {
        "id": "hum",
        "type": "IN_REAL",
        "x": 40,
        "y": 90,
        "params": { "entity_id": "sensor.bathroom_humidity" },
        "comment": "Humidity %"
      },
      {
        "id": "day",
        "type": "TIME_WINDOW",
        "x": 40,
        "y": 170,
        "params": { "ON": "07:00", "OFF": "22:00", "DAYS": "" },
        "comment": "Allowed 07–22 h"
      },
      {
        "id": "hyst",
        "type": "HYST",
        "x": 260,
        "y": 90,
        "params": { "HIGH": 70, "LOW": 60 },
        "comment": "On > 70 %, off < 60 %"
      },
      {
        "id": "and",
        "type": "AND",
        "x": 480,
        "y": 90,
        "params": {},
        "comment": "Humid and daytime"
      },
      {
        "id": "tof",
        "type": "TOF",
        "x": 700,
        "y": 90,
        "params": { "PT": 300 },
        "comment": "Run on 5 min"
      },
      {
        "id": "fan",
        "type": "OUT_BOOL",
        "x": 920,
        "y": 90,
        "params": { "entity_id": "input_boolean.yaac_test_fan" },
        "comment": "Fan (test helper)"
      }
    ],
    "wires": [
      { "from": ["hum", "OUT"], "to": ["hyst", "IN"] },
      { "from": ["hyst", "Q"], "to": ["and", "IN1"] },
      { "from": ["day", "Q"], "to": ["and", "IN2"] },
      { "from": ["and", "OUT"], "to": ["tof", "IN"] },
      { "from": ["tof", "Q"], "to": ["fan", "IN"] }
    ]
  }
}
```

The same structure as a clipboard snippet, with a Python block (needs "Allow Python code blocks"):

```json
{
  "yaac": 1,
  "blocks": [
    {
      "id": "temp",
      "type": "IN_REAL",
      "x": 0,
      "y": 10,
      "params": { "entity_id": "sensor.living_room_temperature" },
      "comment": "Room temperature"
    },
    {
      "id": "avg",
      "type": "PY",
      "x": 220,
      "y": 10,
      "params": {
        "code": [
          "# inputs: t (REAL), n (INT)   outputs: mean (REAL), info (TEXT)",
          "vals = state.setdefault(\"vals\", [])",
          "vals.append(t)",
          "del vals[:-max(1, n)]",
          "mean = round(sum(vals) / len(vals), 2)",
          "info = f\"mean of {len(vals)} values\"",
          ""
        ],
        "ports": {
          "in": [
            { "name": "t", "type": "REAL", "invalid": "last" },
            { "name": "n", "type": "INT", "invalid": "default", "default": 10 }
          ],
          "out": [
            { "name": "mean", "type": "REAL" },
            { "name": "info", "type": "TEXT" }
          ]
        },
        "limits": {},
        "n": 10
      },
      "comment": "Mean of the last n values"
    },
    {
      "id": "out",
      "type": "OUT_REAL",
      "x": 440,
      "y": 10,
      "params": { "entity_id": "input_number.yaac_test_out", "deadband": 0.1, "min_interval_s": 60 },
      "comment": "Mean (test helper)"
    }
  ],
  "wires": [
    { "from": ["temp", "OUT"], "to": ["avg", "t"] },
    { "from": ["avg", "mean"], "to": ["out", "IN"] }
  ]
}
```

More examples in the repository: `examples/*.json` (e.g. `ramp.json`, `sollwert_aussentemperatur.json`, `notifications.json`, `block_types.json`).

### 13. Validation errors and fixes

The panel reports these when importing (first two) or saving:

| Message | Fix |
| --- | --- |
| `Not a valid JSON file` | Remove comments, trailing commas, `NaN`; check quotes. |
| `File contains no YAAC plan` | Top level must be `{"kind": "yaac-plan", "plan": {…}}` or a plan with `blocks` and `wires` lists. |
| `malformed plan: KeyError('id')` | A plan, block (`id`, `type`) or wire (`from`, `to` as 2-element lists) misses a required field. |
| `unknown mode 'x'` / `cycle_ms must be >= 10` | `mode` is `event` or `cycle`; `cycle_ms` ≥ 10. |
| `duplicate block id 'a'` | Make ids unique. |
| `block 'g': unknown type 'GE'` | Use a type from the block reference. |
| `block 'b': unknown param 'foo'` | Only listed params, input port names and `n_inputs` (variadic blocks). |
| `block 'a': bad constant for 'IN1': 'abc'` | The constant must fit the port type (number for REAL, dict/list for DATA). |
| `block 'c': n_inputs must be an integer 2..8` | Use an integer in the block's range. |
| `block 'f': 'MODE' must be one of nearest, up, down` | Use one of the listed options. |
| `block 'a': cannot negate 'IN2' (no BOOL input)` | `neg` only on BOOL inputs. |
| `block 'x': cannot expose 'OUT' (…)` | Only existing BOOL/REAL/INT outputs. |
| `wire a.Q -> e.IN1: 'Q' is not an output of IN_REAL` | Check port names (outputs are often `OUT` or `Q`). |
| `wire … : 'IN3' is not an input of ADD` | Port missing: raise `n_inputs`, or wrong port name. |
| `wire a.OUT -> d.IN: type mismatch REAL -> BOOL` | Insert `R2B`, `GT`/`LT` or `HYST`. |
| `wire … : input already driven` | One wire per input; combine with `OR`/`AND`/`ADD`/`MAX`. |
| `wire … : unknown block` | Wire refers to a missing block id. |
| `cycle without delay marker involving: e, h` | Break the loop, or set `"delay": true` on one wire of it. |
| `block 't': bad time '24:00'`, `unknown day …` | Times `HH:MM` 00:00–23:59; days `Mo`…`Su`, ranges `Mo-Fr`, lists `Sa,Su`. |
| `block 'r': value: must be a dict or a list` | `CONST_DATA.value` is a JSON object or array. |
| `port name 'state' must be a Python name …`, `line 1: invalid syntax` | Python block: rename the port; fix the code. |
| `x: reference name missing` / `reference 'n' already used by …` / `… already defined in plan …` | Set `name`; a REAL/BOOL reference name may have only one `REF_OUT` across all plans. |
| `line 2: import of 'socket' is not allowed: network and processes only through the network blocks (…)` | Python blocks must not use the network: output the message as DATA and wire it to `NET_HTTP`, `NET_UDP`, `NET_MQTT`, `NET_WS` or `NET_TCP`. |
| `w: webhook id already used by w2` / `… already used in plan 'P'` | Leave `webhook_id` empty so a new one is made, or pick another; every `NET_WEBHOOK` needs its own id. |
| `block 'u': port: 1024..65535`, `webhook_id: 16–128 letters, …`, `bind: …` (`NET_*_IN`) | Fix the parameter as the message says (port, `allow` networks, `methods`, `decode`, limits). |
| `jump mark 'x' has no source in this plan` / `… has more than one source: a, b` / `jump mark without a name` / `… is BOOL, its source is REAL` | Every `JUMP_IN` needs exactly one `JUMP_OUT` with the same name and a compatible type in the same plan; set `name`. |
| `Python code blocks are disabled: …` | Shown when enabling: the user turns on "Allow Python code blocks" (or replace the `PY` block). |

### 14. Final checklist

- [ ] Valid JSON, chosen format A (`{"kind": "yaac-plan", "plan": …}`) or B (`{"yaac": 1, …}`).
- [ ] `version: 4`, `mode: "event"` (unless asked), `cycle_ms: 1000`, `enabled: false`.
- [ ] Every `type`, port and param name appears in the block reference; no invented fields.
- [ ] Every wire goes output → input, types compatible, each input driven at most once, no loop without `delay`.
- [ ] Variadic blocks have `n_inputs` large enough for the wired ports.
- [ ] Constants have the port's type (BOOL as `true`/`false`) and sit on the inputs, not in wired `CONST*` blocks feeding a single input.
- [ ] Entity ids come from the user; outputs write to `*yaac_test_*` helpers while testing; `OUT_REAL` has `deadband`/`min_interval_s`. A cover is one `COVER` block (wire only the inputs it should write).
- [ ] Ref names set; a REAL/BOOL `REF_OUT` name is unique. Every `JUMP_IN` has exactly one `JUMP_OUT` of that name in the plan.
- [ ] Layout left → right, `x` multiples of 20, `y` ≡ 10 mod 20, ≈ 220 px between columns, one `NOTE` explaining the plan.
- [ ] PY ports and the inputs of `AND`/`ADD`-type blocks are in the top-to-bottom order of their sources; no two wires between the same columns cross.
- [ ] Comments in the user's language.
- [ ] Tell the user: import, press `A` to arrange, check the entity ids, save, run Backtest, then enable.

---

## Block reference

Generated from the block registry (`custom_components/yaac/blocks`). Inputs show `PORT TYPE=default` where the block has an input default. Unwired inputs without a default take `false`/`0`/`""`/`{}`. Params with `null` default are empty (automatic).

### Inputs, outputs, constants

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `COLOR` | `R` REAL=255.0, `G` REAL=255.0, `B` REAL=255.0 | `RO` REAL, `GO` REAL, `BO` REAL, `RGB` DATA, `HEX` TEXT | – | Color: Mixes a color from red, green and blue (0–255 each). Unwired channels are constants (params `R`, `G`, `B`). Channels are clamped to 0–255 and rounded. RGB is `{"rgb_color": [r, g, b]}`, ready for `light.turn_on` via `OUT_DATA`; HEX is the color as text (`#ff8000`). An invalid channel makes all outputs invalid. |
| `ASK` | `TRIG` BOOL, `EN` BOOL=true, `CANCEL` BOOL=false | `YES` BOOL, `NO` BOOL, `ALT` BOOL (only with `alt_label`), `ALT2` BOOL (only with `alt2_label`), `ALT3` BOOL (only with `alt3_label`), `TIMEOUT` BOOL, `OPEN` BOOL, `ANSWER` TEXT | `channel`="push" (push/repair/both), `service`="", `title`="", `message`="", `yes_label`="Yes", `no_label`="No", `alt_label`="", `alt2_label`="", `alt3_label`="", `timeout_s`=-1.0 (-1 = automatic: 1800 with push, none for repair only; 0 = none), `tag`="", `clear`=true | Question: asks a question with buttons on a rising `TRIG` edge (also when `TRIG` is already true at the plan start and no question is open, and when it comes while `EN`/`CANCEL` block it and is allowed later with `TRIG` still true; a withdrawal counts as no answer: asked again when allowed while `TRIG` is true). `push`: a Companion app notification with action buttons through the notify actions in `service` (`notify.mobile_app_<phone>`, several comma-separated); `repair`: a fixable issue in Settings → Repairs whose dialog offers the buttons; `both`: the first answer anywhere counts and clears the other. `YES`/`NO`/`ALT`/`ALT2`/`ALT3` pulse for one evaluation with the answer, `TIMEOUT` when nobody answered in time; `OPEN` while it waits; `ANSWER` = yes/no/alt/alt2/alt3/timeout/cancel. A new edge while open asks again (old answers no longer count). `CANCEL` true or `EN` false withdraws it (no pulse). Open questions survive a restart. Dev mode sends no notifications (repairs work); a simulation sends nothing (answer by hand or with a scenario entry `answer`). Wire a pulse into `SR`/`RS` or a rising-edge input, never into an output directly. |
| `COVER` | `POS` REAL, `TILT` REAL, `SAFE` BOOL | `STATE` TEXT, `POS` REAL, `TILT` REAL, `AVAILABLE` BOOL | `entity_id`="" (cover.*), `deadband`=0.0, `min_interval_s`=0.0, `repeat_s`=0.0 | Cover: one block for a cover instead of `IN_REAL`/`IN_BOOL`/`OUT_REAL` blocks. Reads state text, position (`current_position`), tilt (`current_tilt_position`) and availability; writes the wired inputs POS (position) and TILT (slat tilt) like `OUT_REAL` (only on change, deadband, min_interval_s, never on a plan start, a moving cover is not sent again). An unwired input writes nothing. Not allowed inside block types. |
| `CONST` | – | `OUT` REAL | `value`=0.0 | Constant (number): Delivers a fixed number. |
| `CONST_BOOL` | – | `OUT` BOOL | `value`=false | Constant (binary): Delivers a fixed truth value. |
| `CFG` | – | `OUT` DATA | `kind`="blind" (blind/power_balance/load/price_window/building/heat_pump/ev_charger/battery/sg_ready/stages/thermal_plan), `preset`="", plus the fields of the kind (only deviations) | Settings: settings of one kind as one flat DATA value (effective value of every setting of the kind). Wire OUT to a blind's `cfg` input (kind `blind`) or to the `CFG` input of `POWER_BALANCE` (kind `power_balance`) / `LOAD_SWITCH` (kind `load`) / `PRICE_WINDOW` (kind `price_window`) / `SG_READY` (`sg_ready`) / `STAGES` (`stages`) / `EV_CHARGER` and `EV_PLAN` (`ev_charger`) / `BATTERY_STRATEGY` (`battery`) / `THERMAL_PLAN` (`thermal_plan`), and to `HP_SIM.BUILDING` and `THERMAL_PLAN.BUILDING` (`building`) / `HP_SIM.HP` and `THERMAL_PLAN.HP` (`heat_pump`) / `THERMAL_PLAN.SG` (`sg_ready`); a value set on the reading block wins. A Settings block of another kind at such an input is a validation error (and is ignored at run time). A field of another kind is an `unknown param`. The former `BLIND_CFG` is converted to `CFG` with `kind: "blind"` on load. |
| `BLINDS` | `env` DATA (bundle), `facade` DATA (bundle), `cfg` DATA (bundle, kind `blind`), `auto` BOOL, `now` BOOL, `close` BOOL, `slats` BOOL, `privacy` BOOL, `tilt_ofs` REAL, `profile` REAL (automatic profile, 0 = base), `profile_set` REAL (manual profile >= 0, <0 none), `profile_off` BOOL (edge ends the manual profile) | `status` DATA (bundle), `push` DATA, `shade` BOOL, `privacy` BOOL, `wind` BOOL, `hand` BOOL, `why` TEXT, `profile` REAL (active), `profile_end` BOOL (pulse: reset the profile_set selector) | `blinds`=[{"name": "blind", "window": 1, "door": false}] (1-8 blinds; `override` = own settings), `profiles`=[] (`{name, max_h, set}`, set = blind settings incl. `hold_closed`), `lang`="en" (en/de), `title`="", `texts`={}, `elev_dark`=-3.0, `t_dark_min`=5.0, `privacy_wind_delay_min`=10, `privacy_wind_now`=0 | The automation of all blinds of a room in one block (the blind template as a block): sun protection with slats following the sun, window geometry, heat/winter mode, manual position, door, privacy, close, wind guard, night hold, plus dark detection (sun below `elev_dark` for `t_dark_min`) and the "shade now" latch (`now`; reset by `auto`, end of the shading, `anyone` false, `day` false, a manual move). Never writes entities: `status` holds `pos_<name>`, `tilt_<name>`, `shade_/privacy_/wind_/hand_/tilted_/lit_/why_<name>` per blind and `shade`, `privacy`, `wind`, `hand`, `tilted`, `down` (privacy or tilted or privacy_hand), `open`, `dark`, `now`, `frost`, `rain`, `ice` for the group, plus `privacy_hand`, `ask_auto` (pulse), per blind `privacy_hand_<name>`, `move_<name>`, `ask_auto_<name>`; unpack it into `COVER` blocks. Settings (kind `blind`, via `cfg` / `override`) added for protection: `wind_pos` (position of the wind guard, 100), `t_frost` (empty = off), `pos_frost` (100), `ice_hold`, `t_ice_min`, `rain_retract` (awnings), `pos_rain`, `t_rain_min`, `tilt_deg` (inclination of the glass, 90 = wall; also a `FACADE` param, that wins), `hand_day_end` (a manual position lasts until the end of the day); presets `simple`, `south_window`, `roof_window`, `patio_door`, `awning`. Catalog params and settings with `meta.advanced` are shown only after the Advanced switch in the dialog (a stored value always shows). `env` keys: `elev`, `az` (required), `t_max`, `sun`, `t_room`, `presence`, `home`, `gust`, `heating`, `wind_ok`, optional `t_out` (outdoor temperature, frost with setting `t_frost`), `rain` and `wet` (rain retraction `rain_retract`, icing hold `ice_hold`), `door`, `pos_<name>` (the position of each blind), `anyone`, `day`, optional `dark`; `<key>_<name>` applies to that blind only (e.g. `gust_left`). Manual privacy hold: a rising edge at input `privacy` = down, slats closed, only `auto` ends it (not shading, away, presence timeout, manual moves); `ask_auto` pulses when the shading would start (wire to `ASK`, yes to `auto`); wind during the hold = warning twitches at `move_<name>` (1 up / -1 down / 0 stop, to `OUT_REAL` cover = move) 1x at the start, 2x at delay-5 min, 3x at delay-1 min, then up; gusts >= `privacy_wind_now` (0 = limit+20) go up after one twitch. |
| `CONST_DATA` | – | `OUT` DATA | `value`={} | Constant (data): Delivers a fixed DATA value: a dict or list, entered as JSON or YAML, e.g. the data of a light scene (`rgb_color: [255, 120, 0]`, `brightness_pct: 40`). |
| `UNPACK` | `IN` DATA (bundle) | one output per key of `keys` | `keys`="" (`name` or `name:TYPE`, TYPE = REAL/BOOL/INT/TEXT, default REAL; the output port is named like the key; up to 16) | Takes a bundle (e.g. from `PACK`) apart. A missing key or a null is an invalid output. Outputs can be exposed. |
| `FORECAST` | – | `OUT` REAL, `BASE` REAL, `SUN` REAL, `N` REAL, `VALID` BOOL, `SERIES` DATA | `entity_id`="", `field`="temperature", `history_entity`="", `hours_back`=24.0, `hours_ahead`=24.0, `function`="mean" (mean/median/min/max/sum), `refresh_min`=60.0, `solar_field`="sun_irradiance", `solar_factor`=0.0, `attribute`="", `more_entities`="", `max_age_min`=0.0 (0 = off: VALID false when the source has not reported for this long), `until`="" ("midnight" = forecast only up to local midnight) | Weather forecast: Mean, minimum or maximum of hourly values: hours_back hours of history (recorder) and hours_ahead hours of hourly forecast. The source is a weather entity (quantity via field) or a forecast sensor, e.g. DWD (attribute data), Solcast (detailedHourly, kW) or Open-Meteo Solar Forecast (wh_period, watts); sub-hourly values are averaged per hour (`wh_period` summed). With hours_back and hours_ahead both 0 it delivers the current value. Refreshed every refresh_min minutes. `SERIES` = the forecast hours as `{t0, step: 3600, v}` (for planner blocks; an hour without data is `null`, later hours keep their time). |
| `IN_BOOL` | – | `OUT` BOOL, `VALID` BOOL (only with `stale_min` > 0) | `entity_id`="", `attribute`="", `stale_min`=0.0, `match`="" | Binary input: Reads an on/off state from an entity (on/off, true/false, home/not_home etc.). cover.*: 1 = open (every state but `closed`, also opening/closing). input_button.*, button.*, event.*: a 1 s pulse per press (event.* with match: only that event type, e.g. double_push). |
| `IN_REAL` | – | `OUT` REAL, `VALID` BOOL (only with `stale_min` > 0) | `entity_id`="", `attribute`="", `stale_min`=0.0 | Number input: Reads a number from an entity (e.g. a temperature). Unreadable states such as `unavailable` give an invalid value. light.*: brightness in % (0 = off), as `OUT_REAL` writes it. cover.*: position in % (`current_position`, 0 = closed; while it moves the intermediate positions), the slat tilt with attribute `current_tilt_position`. |
| `OUT_BOOL` | `IN` BOOL, `SAFE` BOOL | – | `entity_id`="", `service`="", `fallback`=null, `on_stop`=null, `fallback_after_s`=0.0, `verify_s`=0.0, `repeat_s`=0.0 | Binary output: Switches an entity on or off, only on change. Writes only after the value has been valid once; an unwired IN writes nothing. cover.*: 1 opens (`cover.open_cover`), 0 closes (`cover.close_cover`); a plan start never moves a cover (the value computed at the start counts as written). |
| `OUT_DATA` | `IN` DATA | – | `entity_id`="", `service`="", `min_interval_s`=0.0 | Action output: Calls a Home Assistant action with the DATA value (a dict) as its data, only on change, e.g. `light.turn_on` with `{"rgb_color": [255, 0, 0], "brightness_pct": 40}`. The entity is the target (empty = none, e.g. for `notify.*`); target keys such as entity_id in the data are refused. Writes only after the value has been valid once; an unwired IN sends nothing. The last sent data is retained: after a restart only different data is sent (switch off retaining to send on every start). In dev mode the action must belong to the domain of the test entity. |
| `OUT_REAL` | `IN` REAL, `SAFE` BOOL | – | `entity_id`="", `service`="", `fallback`=null, `on_stop`=null, `fallback_after_s`=0.0, `verify_s`=0.0, `repeat_s`=0.0, `deadband`=0.0, `min_interval_s`=0.0, `cover`="position" (position/tilt/move) | Number output: Writes a number to an entity, only on change. Writes only after the value has been valid once; an unwired IN writes nothing. climate.*: target temperature; light.*: brightness in % (0 = off); cover.*: position in % (0 = closed, 100 = open) or, with cover = tilt, the slat tilt in %. A cover that is still moving is not sent the value again: the output compares with what it wrote, not with the reported position. A plan start (also a save or a sheet switched on) never moves a cover: the value computed at the start counts as written. |
| `RGBWW` | `R` REAL=255.0, `G` REAL=255.0, `B` REAL=255.0, `CW` REAL=0.0, `WW` REAL=0.0, `BRI` REAL=100.0 | `RO` REAL, `GO` REAL, `BO` REAL, `CWO` REAL, `WWO` REAL, `BRIO` REAL, `LIGHT` DATA, `HEX` TEXT | – | RGBWW light color: Mixes a light color from red, green, blue, cold white and warm white (0–255 each) plus a brightness `BRI` in % (0–100), for lights with RGBWW color mode. Unwired channels are constants (params `R`, `G`, `B`, `CW`, `WW`, `BRI`). Channels are clamped and rounded. LIGHT is `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}`, ready for `light.turn_on` via `OUT_DATA`; HEX is the RGB part as text (`#ff8000`). An invalid channel makes all outputs invalid. |

### Page references and message channels

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `REF_IN_BOOL` | – | `OUT` BOOL | `name`="", `default`=null | Page reference in (binary): Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` (true/false) is set: then OUT is that value while the source is missing or invalid (e.g. false for a presence flag). In a plan in cycle mode a pulse that goes back before the next cycle is still seen for one cycle. |
| `REF_IN_DATA` | – | `OUT` DATA | `name`="", `mode`="latest", `gap_s`=0.0, `max_queue`=20 | Message channel in (data): Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. Invalid until the first message after the plan start. The mode decides what happens with messages that arrive at the same time or while the input is still busy with the previous one (busy time gap_s): latest keeps only the newest, fifo and pipeline deliver every message one after the other, first and last_pending drop messages while busy. Every delivered message is an event: the blocks wired to OUT run again even when it equals the one before. Waiting messages are not kept: they are dropped when the plan stops or the sheet is switched off, and nothing arrives while it is stopped or off. |
| `REF_IN_REAL` | – | `OUT` REAL | `name`="", `default`=null | Page reference in (number): Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid (e.g. 0 for an optional offset that is added to a setpoint). |
| `REF_IN_TEXT` | – | `OUT` TEXT | `name`="", `mode`="latest", `gap_s`=0.0, `max_queue`=20 | Message channel in (text): Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. Invalid until the first message after the plan start. The mode decides what happens with messages that arrive at the same time or while the input is still busy with the previous one (busy time gap_s): latest keeps only the newest, fifo and pipeline deliver every message one after the other, first and last_pending drop messages while busy. Every delivered message is an event: the blocks wired to OUT run again even when it equals the one before. Waiting messages are not kept: they are dropped when the plan stops or the sheet is switched off, and nothing arrives while it is stopped or off. |
| `REF_OUT_BOOL` | `IN` BOOL | – | `name`="" | Page reference out (binary): Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing. |
| `REF_OUT_DATA` | `IN` DATA | – | `name`="" | Message channel out (data): Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name (e.g. one notification channel for all plans). Only changes are sent: not the value at the plan start and not an invalid value. The same message twice in a row is sent once; an output wired directly to a message channel input forwards every message that input delivers. |
| `REF_OUT_REAL` | `IN` REAL | – | `name`="" | Page reference out (number): Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing. |
| `REF_OUT_TEXT` | `IN` TEXT | – | `name`="" | Message channel out (text): Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name (e.g. one notification channel for all plans). Only changes are sent: not the value at the plan start and not an invalid value. The same message twice in a row is sent once; an output wired directly to a message channel input forwards every message that input delivers. |

### Jump marks

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `JUMP_IN_BOOL` | – | `OUT` BOOL | `name`="" | Jump mark in (binary): Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references. |
| `JUMP_IN_DATA` | – | `OUT` DATA | `name`="" | Jump mark in (data): as `JUMP_IN_BOOL`, for DATA. |
| `JUMP_IN_REAL` | – | `OUT` REAL | `name`="" | Jump mark in (number): as `JUMP_IN_BOOL`, for REAL (a BOOL source is widened to 0/1). |
| `JUMP_IN_TEXT` | – | `OUT` TEXT | `name`="" | Jump mark in (text): as `JUMP_IN_BOOL`, for TEXT. |
| `JUMP_OUT_BOOL` | `IN` BOOL | – | `name`="" | Jump mark out (binary): Takes IN under a name inside this plan. Every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire: the value arrives in the same computation, text and data keep their value, and a loop through jump marks needs a delay marker like any loop. The name is unique in the plan (other plans may use it too); a second source with the same name is an error. |
| `JUMP_OUT_DATA` | `IN` DATA | – | `name`="" | Jump mark out (data): as `JUMP_OUT_BOOL`, for DATA. |
| `JUMP_OUT_REAL` | `IN` REAL | – | `name`="" | Jump mark out (number): as `JUMP_OUT_BOOL`, for REAL. |
| `JUMP_OUT_TEXT` | `IN` TEXT | – | `name`="" | Jump mark out (text): as `JUMP_OUT_BOOL`, for TEXT. |

### Logic

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `AND` | `IN1`…`IN8` BOOL=true (`n_inputs` 2–8, default 2) | `OUT` BOOL | – | AND: True if all inputs are true. Open inputs count as true. |
| `NOT` | `IN` BOOL | `OUT` BOOL | – | NOT: Inverts the input. |
| `OR` | `IN1`…`IN8` BOOL (`n_inputs` 2–8, default 2) | `OUT` BOOL | – | OR: True if at least one input is true. Open inputs count as false. |
| `RS` | `S` BOOL, `R1` BOOL | `Q1` BOOL | – | Latch, reset dominant: S sets Q1, R1 resets it. If both are true, reset wins. |
| `SR` | `S1` BOOL, `R` BOOL | `Q1` BOOL | – | Latch, set dominant: S1 sets Q1, R resets it. If both are true, set wins. |
| `XOR` | `IN1`…`INn` BOOL (variadic, 2…) | `OUT` BOOL | – | Exclusive OR / parity: True if an odd number of inputs is true (two inputs: exactly one). Any single input change flips OUT – several wall switches into one `TAPS`. |

### Comparison

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `EQ` | `IN1` REAL, `IN2` REAL | `OUT` BOOL | `eps`=0.0 | Equal: True if IN1 and IN2 differ by at most eps. |
| `GT` | `IN1` REAL, `IN2` REAL | `OUT` BOOL | – | Greater than: True if IN1 > IN2. |
| `LT` | `IN1` REAL, `IN2` REAL | `OUT` BOOL | – | Less than: True if IN1 < IN2. |

### Conversion

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `B2R` | `IN` BOOL | `OUT` REAL | – | Binary → number: True becomes 1, false becomes 0. |
| `R2B` | `IN` REAL | `OUT` BOOL | – | Number → binary: True if IN is not 0. |

### Math

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `ABS` | `IN` REAL | `OUT` REAL | – | Absolute value: Absolute value of IN (sign removed). |
| `ADD` | `IN1`…`IN8` REAL (`n_inputs` 2–8, default 2) | `OUT` REAL | – | Addition: Sum of all inputs. |
| `AVG` | `IN1`…`IN8` REAL (`n_inputs` 2–8, default 2) | `OUT` REAL | – | Average: Arithmetic mean of all inputs. |
| `DIV` | `IN1` REAL=0.0, `IN2` REAL=1.0 | `OUT` REAL | – | Division: OUT = IN1 ÷ IN2. Division by 0 makes the output invalid. |
| `LIMIT` | `IN` REAL, `MIN` REAL=0.0, `MAX` REAL=100.0 | `OUT` REAL | – | Limiter: Limits IN to the range MIN … MAX. If MIN > MAX, the output is invalid. |
| `MAX` | `IN1`…`IN8` REAL (`n_inputs` 2–8, default 2) | `OUT` REAL | – | Maximum: The largest of all inputs. |
| `MIN` | `IN1`…`IN8` REAL (`n_inputs` 2–8, default 2) | `OUT` REAL | – | Minimum: The smallest of all inputs. |
| `MUL` | `IN1`…`IN8` REAL=1.0 (`n_inputs` 2–8, default 2) | `OUT` REAL | – | Multiplication: Product of all inputs. Open inputs count as 1. |
| `ROUND` | `IN` REAL, `STEP` REAL=1.0, `HYST` REAL=0.0 | `OUT` REAL | `MODE`="nearest" (nearest/up/down) | Round: Rounds IN to a multiple of STEP: 1 = integer, 0.5 = half steps, 0.1 = one decimal. MODE: nearest = half up (2.5 → 3), up, down. HYST > 0 keeps the last value until IN is more than STEP/2 + HYST away from it (e.g. STEP 0.5, HYST 0.1 for thermostats with half-degree steps); retained. |
| `SUB` | `IN1` REAL, `IN2` REAL | `OUT` REAL | – | Subtraction: OUT = IN1 − IN2. |

### Advanced math

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `ATAN2` | `Y` REAL, `X` REAL | `OUT` REAL | – | Angle: Angle of the vector (X, Y) in degrees 0…360 (0 = +X, 90 = +Y). X = Y = 0 → invalid. |
| `COS` | `IN` REAL | `OUT` REAL | – | Cosine: Cosine of IN in degrees. |
| `DEWPOINT` | `T` REAL=20.0, `RH` REAL=50.0 | `OUT` REAL | – | Dew point: Dew point in °C from temperature and relative humidity (Magnus formula). RH outside 0…100 % → invalid. |
| `EXP` | `IN` REAL | `OUT` REAL | – | Exponential: e to the power of IN. |
| `HYPOT` | `IN1` REAL, `IN2` REAL | `OUT` REAL | – | Vector length: √(IN1² + IN2²), e.g. wind speed from two components. |
| `INTERP` | `IN` REAL | `OUT` REAL | `POINTS`="-10:55; 0:45; 10:35; 20:25", `OUTSIDE`="hold" | Characteristic curve: Linear interpolation between 2 to 20 points x:y; outside them OUT holds the end value or continues the end segment (OUTSIDE = hold / extrapolate). Heating curve example: -10:55; 0:45; 10:35; 20:25. |
| `LN` | `IN` REAL | `OUT` REAL | – | Natural logarithm: ln(IN). IN ≤ 0 → invalid. |
| `LOG10` | `IN` REAL | `OUT` REAL | – | Common logarithm: log₁₀(IN). IN ≤ 0 → invalid. |
| `MOD` | `IN1` REAL, `IN2` REAL | `OUT` REAL | – | Modulo (remainder): Remainder of IN1 / IN2 with the sign of IN2 (−1 mod 24 = 23). IN2 = 0 → invalid. |
| `POW` | `IN1` REAL, `IN2` REAL | `OUT` REAL | – | Power: IN1 to the power of IN2. Invalid if undefined (e.g. negative base with a fractional exponent). |
| `SIGN` | `IN` REAL | `OUT` REAL | – | Sign: −1, 0 or 1 depending on the sign of IN. |
| `SIN` | `IN` REAL | `OUT` REAL | – | Sine: Sine of IN in degrees. |
| `SQRT` | `IN` REAL | `OUT` REAL | – | Square root: Square root of IN. IN < 0 → invalid. |

### Selection

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `MOVE` | `IN` REAL, `EN` BOOL | `OUT` REAL | `mode`="edge" (edge/level) | Move (sample and hold): Copies IN to OUT and keeps it there. Mode edge: copy on a rising edge of EN (the moment EN turns on). Mode level: follow IN while EN is on, hold while it is off. Until the first copy OUT follows IN. The stored value survives a Home Assistant restart. |
| `SEL` | `K` REAL, `IN0`…`IN7` REAL (`n_inputs` 3–9 incl. `K`, default 3) | `OUT` REAL | – | Selector: OUT = input number K (IN0, IN1, …). K is rounded and limited to the existing inputs. Add more inputs with +. |
| `SEL_DATA` | `K` REAL, `IN0`…`IN7` DATA (`n_inputs` 3–9 incl. `K`, default 3) | `OUT` DATA | – | Selector (data): OUT = DATA input number K (IN0, IN1, …), e.g. one scene per input; the scenes can be typed into the unwired inputs as JSON or YAML. K is rounded and limited to the existing inputs. Add more inputs with +. |

### Timers, edges, time of day

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `CLOCK` | – | `HOUR` REAL, `WDAY` REAL, `WEEKEND` BOOL | `step_s`=60.0 | Clock: Current local time (time zone from Home Assistant) as numbers for your own comparisons. |
| `F_TRIG` | `IN` BOOL | `Q` BOOL | – | Falling edge: Q is true for one evaluation when IN changes from true to false. |
| `R_TRIG` | `IN` BOOL | `Q` BOOL | – | Rising edge: Q is true for one evaluation when IN changes from false to true. |
| `SCHEDULE` | – | `OUT` REAL, `Q` BOOL | `PROGRAM`="Mo-Fr 06:00=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0" | Weekly schedule: Switch points “days time=value”, separated by ;, e.g. Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,Su 08:00=21. OUT has the value of the last switch point reached, Q is true when the value ≠ 0. |
| `SEQ` | `TRIG` BOOL, `EN` BOOL=true, `INV` BOOL=false | `OUT` REAL, `BUSY` BOOL, `DONE` BOOL | `steps`="-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5", `idle`=0.0 | Sequence: A rising edge at TRIG plays the steps (value:seconds, ...) at OUT, then OUT goes back to idle and DONE is true for one evaluation. INV mirrors the values (taken at the start), EN false skips the steps (DONE at once); a trigger while it plays is ignored. With `OUT_REAL` `"cover": "move"` on a `cover.*` a short jog (> 0 open, < 0 close, 0 stop); end with a 0 step. |
| `CONFIRM_JOG` | `TRIG` BOOL, `POS` REAL, `BTN` BOOL | `MOVE` REAL, `BUSY` BOOL, `AUTO` BOOL | `steps`="-1:2, 1:0.5, ... , 0:0.5" (default: 2 s down, three slat wobbles, 2 s back, stop), `idle`=0.0, `below`=5.0, `hold_s`=10.0 | Confirmation jog of a cover after a wall-switch gesture: a rising TRIG plays `steps` at MOVE (-1 down, 1 up, 0 stop; wire to OUT_REAL with `cover`=`move`). A cover that stands down (POS below `below` % now or within `hold_s` s) gets the mirrored jog. AUTO pulses at the end of the jog and follows the button BTN (back to automatic). |
| `SUN` | – | `DAY` BOOL, `ELEV` REAL, `AZ` REAL, `RISE` REAL, `SET` REAL | `RISE_OFFSET_MIN`=0.0, `SET_OFFSET_MIN`=0.0, `step_s`=300.0 | Sun: Position of the sun at the Home Assistant location. DAY is true between sunrise and sunset, each shifted by its offset (negative = earlier). |
| `TAPS` | `IN` BOOL, `N` REAL=3.0, `PT` REAL=3.0 | `Q` BOOL, `CNT` REAL | `edges`="both" (both/rising/falling) | Multi-tap: Q is true for one evaluation when IN has changed N times within PT seconds (e.g. a wall switch flipped on-off-on quickly, a button pressed three times with edges = rising). The first valid IN is the reference; after Q the count starts again. |
| `TIME_WINDOW` | – | `Q` BOOL | `ON`="06:00", `OFF`="22:00", `DAYS`="" | Time window: Q is true from ON to OFF, only on the selected days. If OFF is before ON (e.g. 22:00–06:00) the window spans midnight; the day counts from ON. ON = OFF: whole day. |
| `TOF` | `IN` BOOL, `PT` REAL=1.0 | `Q` BOOL, `ET` REAL | – | Off delay: Q follows a rising IN immediately and stays true for PT seconds after IN has dropped. |
| `TON` | `IN` BOOL, `PT` REAL=1.0 | `Q` BOOL, `ET` REAL | – | On delay: Q turns true once IN has been true for PT seconds without interruption. When IN drops, Q is false immediately. |
| `TP` | `IN` BOOL, `PT` REAL=1.0 | `Q` BOOL, `ET` REAL | – | Pulse: A rising edge at IN produces a pulse of PT seconds. It does not restart during the pulse. |

### Analog

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `HYST` | `IN` REAL, `HIGH` REAL=1.0, `LOW` REAL=0.0 | `Q` BOOL | – | Hysteresis (on/off): Q switches on at IN ≥ HIGH and off at IN ≤ LOW, in between it keeps its state. Typical for heating or fans. |
| `PT1` | `IN` REAL, `K` REAL=1.0, `T` REAL=10.0 | `OUT` REAL | `step_s`=null, `init`=null | First-order lag (PT1): Smooths IN with time constant T and gain K. Also useful as a simple process model, e.g. room temperature. |
| `RAMP` | `IN` REAL, `UP` REAL=1.0, `T_UP` REAL=1.0, `DOWN` REAL=1.0, `T_DOWN` REAL=1.0, `RESET` BOOL | `OUT` REAL, `BUSY` BOOL | `step_s`=null | Time ramp: OUT follows IN at a limited speed: rising at most UP within T_UP seconds, falling at most DOWN within T_DOWN seconds, e.g. for smooth dimming or setpoint ramps. 0 = jump immediately. |
| `SCALE` | `IN` REAL, `IN_MIN` REAL=0.0, `IN_MAX` REAL=100.0, `OUT_MIN` REAL=0.0, `OUT_MAX` REAL=100.0 | `OUT` REAL | `clamp`=false | Scaling: Maps IN linearly from the range IN_MIN … IN_MAX to OUT_MIN … OUT_MAX (e.g. 0–255 → 0–100 %). |
| `SOLAR_TEMP` | `IN` REAL, `RAD` REAL, `K` REAL=0.0125, `MAX` REAL=0.0 | `OUT` REAL | – | Solar-corrected temperature: Adds a solar gain to a temperature: OUT = IN + K × RAD, RAD = global irradiance in W/m² (e.g. from a radiation sensor or a FORECAST block). With K = 0.0125, 20 °C at 800 W/m² counts as 30 °C. MAX limits the added offset. If RAD is unavailable, OUT equals IN. |

### Control

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `PID` | `SP` REAL, `PV` REAL, `KP` REAL=1.0, `TI` REAL=0.0, `TD` REAL=0.0, `OUT_MIN` REAL=0.0, `OUT_MAX` REAL=100.0, `MAN` BOOL, `MAN_VAL` REAL, `TRACK` REAL=-1.0 | `OUT` REAL | `reverse`=false, `cycle_s`=1.0, `track_ti`=0.0, `i_rate_pct_h`=0.0, `deadband_k`=0.0 | PID controller: Controls the process value PV to the setpoint SP. With anti-windup, bumpless manual/auto switching and derivative on PV only. Anti-windup: clamping at OUT_MIN/OUT_MAX; with `TRACK` wired (≥ 0, the duty really delivered, e.g. `PWM.TRACK` over a delayed wire) back-calculation pulls the I part towards it with `Tt` = `track_ti` (0 = TI / 2). Unwired TRACK (−1) = clamping only. `i_rate_pct_h` limits the I part's change in % per hour, `deadband_k` is a soft dead band around SP. Floor heating: OUT_MAX 90 recommended. |
| `HAND_OVERRIDE` | `AUTO` REAL, `ACT` REAL, `EN` BOOL=true, `FREEZE` BOOL=false, `RST` BOOL=false | `OUT` REAL, `HAND` BOOL, `REMAIN` REAL (min) | `tol`=0.3, `t_stable_s`=900.0, `t_pause_s`=14400.0, `end_on_auto_change`=true |
| `SETPOINT_LEARN` | `ACT` REAL, `SP` REAL, `AT` REAL, `COOL` BOOL=false, `EN` BOOL=true, `YES` BOOL=false, `NO` BOOL=false, `SNZ1` BOOL=false, `SNZ2` BOOL=false, `SNZ3` BOOL=false | `OFS` REAL, `OFS_HEAT` REAL, `OFS_COOL` REAL, `COUNT` REAL, `REMAIN` REAL, `ASK_UP` BOOL, `ASK_DOWN` BOOL (only with `lower`), `QUESTION` TEXT, `CURVE_HEAT` TEXT, `CURVE_COOL` TEXT, `INFO` TEXT | `room`="", `n_corr`=5, `step`=0.5, `min_dev`=0.3, `hold_s`=600.0, `max_ofs`=2.0, `snooze_d`=14, `snooze1_d`=7, `snooze2_d`=14, `snooze3_d`=28, `lower`=false, `at_min`=-15.0, `at_max`=25.0, `at_step`=5.0, `band`=5.0, `ofs_heat`=0.0, `ofs_cool`=0.0, `curve_heat`="", `curve_cool`="", `question`="{room}: setpoint permanently {step} K?", `question_at`="{room}: setpoint permanently {step} K at about {at} °C outside?", `decimal`="." | Setpoint learning: manual changes = the thermostat target `ACT` moves away from YAAC's commanded `SP` (≥ `min_dev`, held `hold_s`; YAAC's own writes move ACT towards SP and never count); counted per season and AT segment (bins of `band` K from `at_min`; +1 raised, -1 lowered, opposite ones cancel, no expiry). As soon as a segment's counter reaches ±`n_corr`, `ASK_UP` (→ `ASK.TRIG`, repair channel, no timeout) and `QUESTION` stay on until a `YES`/`NO` edge; The offset is a curve over AT per season (`COOL` = cooling; points `at_min`…`at_max` by `at_step`); `OFS` = curve at the current AT. YES adds `step` at the question's AT and on one side (heating raise: that point and all colder, heating lowering: all warmer; cooling mirrored), limited to ±`max_ofs` per point; NO snoozes that band `snooze_d` days; YES/NO/SNZ reset the segment's counter. `COUNT` = counter of the current AT's segment, `REMAIN` = corrections still needed, `INFO` = the same as text in `lang`. AT unwired = one flat offset. `curve_heat`/`curve_cool` (x:y) or `ofs_heat`/`ofs_cool` (flat) replace a curve when changed. Add `OFS` to the room's base setpoint (wire back into the chain with `delay`). Retained. |
| `CENTRAL_SHADE` | `UP` BOOL, `DOWN` BOOL, `AUTO` BOOL, `SHADE_NOW` BOOL (rising edges = commands), `POS` REAL (a new value 0..100 = command), `SHADE_OFF` BOOL, `LOCK` BOOL, `WIND` BOOL, `FROST` BOOL, `RAIN` BOOL (levels = states) | `N`, `N_ON`, `N_UP`, `N_DOWN`, `N_HAND`, `N_PROTECT`, `N_LOCK` REAL, `LOCKED` BOOL, `FAULT` BOOL, `STATUS` DATA (bundle), `WHY` TEXT | `title`="", `targets`=[] (`[{"plan": "<plan id>", "block": "<block id>"}]`), `lock_max_h`=4.0, `protect_hold_min`=10.0, `central_hand_until`="rules" (`rules`/`day_end`), `expose`=true, `lang`="en" | Central control of the `BLINDS` blocks of many plans: no wires and the plans of the targets are not changed (the engine's central bus delivers). Commands (edges) run once in every running target and are never replayed after a restart or a plan start; states (`LOCK`, `WIND`, `FROST`, `RAIN`, `SHADE_OFF`) are kept by the bus and reach a target again whenever its plan starts. Several central blocks on one target: states OR-ed, the last command wins. Priority at the target: lock > protection (wind, frost, rain; rain only for blinds with `rain_retract`) > command > manual position > sun protection off > automation; per blind `central_protect_hand` (in `blinds[]`, default true) decides whether central wind protection ends a manual position. A command's position lasts like a manual position (`central_hand_until` `day_end`: until the end of the day). `LOCK` ends after `lock_max_h`, `WIND` stays `protect_hold_min` after its input ends. If the plan of the central block stops, its states end at once, the wind protection is held 5 min and a repair issue is raised. Retained (lock time, switches). `expose` offers switches (lock, wind protection, sun protection off), buttons (all up/down, back to automatic, shade now) and a position number in Home Assistant. Pick the targets with the target selection in the block dialog (`yaac/central/candidates`); `BLINDS` has the optional param `room` for its row. |
| `SHADE_LEARN` | `ACT` REAL (today's manual correction in %, without the learned offset), `ELEV` REAL, `AZ` REAL, `EN` BOOL=true, `YES` BOOL=false, `NO` BOOL=false, `SNZ1` BOOL=false, `SNZ2` BOOL=false, `SNZ3` BOOL=false | `OFS` REAL, `REMAIN` REAL, `INFO` TEXT, `COUNT` REAL, `FIELD` TEXT, `STATUS` TEXT, `ASK_UP` BOOL, `ASK_DOWN` BOOL, `QUESTION` TEXT, `TABLE` DATA | `room`="", `elev_step`=10.0, `elev_max`=70.0, `az_step`=20.0, `az_offset`=0.0, `n_corr`=5, `step`=5.0, `max_ofs`=40.0, `min_dev`=5.0, `hold_s`=600.0, `undo_s`=3600.0, `confirm`=true, `snooze_d`=14, `snooze1_d`=7, `snooze2_d`=14, `snooze3_d`=28, `start_curve`="", `question`="", `lang`="en", `decimal`=".", `unit`="%" | Shading learning per sun position (not per day): the sun maps to a field (elevation rows of `elev_step`, the last open from `elev_max`, × absolute azimuth sectors of `az_step`). A change of `ACT` by ≥ `min_dev` that stays `hold_s` counts in the field of the sun then (+1 more shading, −1 more open) (needs `EN`, valid `ELEV`/`AZ`, `ELEV` ≥ 0); a change back to the value before the previous one within `undo_s` reverts that counter change. When the field's counter reaches +`n_corr` or −`n_corr` the field's offset moves by one `step` (limit ±`max_ofs`) and the counter starts at 0. `REMAIN` = corrections still needed in the current field, `INFO` = text about it (`lang`), `COUNT` = the counter; exposing `REMAIN` gives a Home Assistant sensor with these as attributes. With `confirm` the step is asked first: `ASK_UP`/`ASK_DOWN` (→ `ASK.TRIG` through an OR) and `QUESTION` stay on until `YES` (apply) / `NO` / `SNZ1..3` (snooze that field and direction); without it the step applies at once. `OFS` = learned offset at the current sun position, bilinear between the four neighbouring field centres (azimuth wraps; fields without data count as 0, so `OFS` falls off towards them; elevation held beyond the outer centres; holds while the sun is invalid). Add `OFS` to today's correction and wire the sum to `BLINDS.tilt_ofs` (with `delay`). `TABLE` lists the fields with data. `start_curve` (x = elevation, e.g. the old `CURVE_HEAT` text) fills fields without data. Retained. |
| `PWM` | `IN` REAL (duty %), `EN` BOOL=true, `CYCLE` REAL=1200.0, `MIN_ON` REAL=180.0, `MIN_OFF` REAL=180.0 | `Q` BOOL, `DUTY` REAL, `ET` REAL, `DEFICIT` REAL, `TRACK` REAL | `quantize`=true | PWM (time-proportional output): Q is on for IN % of every CYCLE seconds (on phase first). Duty taken at the cycle start; a change during the on phase shortens/extends it at once (a started pulse lasts MIN_ON), during the off phase it waits for the next cycle. With `quantize` (default) energy a cycle cannot deliver (pulse < MIN_ON, pause < MIN_OFF) is carried to the next cycles (5 % = one 180 s pulse every third cycle), `DEFICIT` = energy still owed in % of a cycle; `quantize` false drops such pulses and fills such pauses (0 % never on, 100 % never off). `TRACK` = IN limited to 0–100 %, 0 while EN is false (→ `PID.TRACK`, delayed wire). EN false = off, EN on starts a new cycle. A missed cycle end (restart, jump) starts the next cycle at once. Typical: `PID.OUT` → `PWM.IN`, `Q` → valve or thermostat setpoint shift (template `builtin_fbh_setpoint_shift`). Retains its state. |

### Energy

Sign convention: grid power `GRID` + = import, − = export (W). Settings params (`null` = from the Settings block at `CFG`, else the default) belong to the kind in brackets; set them on the block only to deviate from the `CFG` block.

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `POWER_BALANCE` | `GRID` REAL, `ALREADY` REAL, `BAT` REAL, `RESERVE` REAL, `IMPORT_MAX` REAL, `LIMIT` BOOL, `LIMIT_W` REAL=4200.0, `CFG` DATA | `SURPLUS` REAL, `RAW` REAL, `BUDGET` REAL, `EXPORT` BOOL, `IMPORT` BOOL, `VALID` BOOL | kind power_balance: `avg_s` (60), `invert` (false), `round_w` (10), `thresh_w` (50), `stale_s` (300; 0 = off), `bat_invert` (false), `bat_share` (0 %), `allow_discharge` (false) | Power balance: RAW = −GRID (export) + ALREADY (power the controlled loads draw now) + `bat_share` of the battery charging power − discharging power (unless `allow_discharge`) − RESERVE; SURPLUS = its time-weighted mean over `avg_s`. BUDGET = max(SURPLUS, 0) + IMPORT_MAX (allowed grid share; capped at LIMIT_W while LIMIT, §14a). EXPORT/IMPORT with hysteresis `thresh_w`. GRID invalid or unchanged for `stale_s` → outputs invalid, VALID false. |
| `LOAD_SWITCH` | `BUDGET` REAL, `P` REAL=1000.0, `P_ACT` REAL=-1.0, `EN` BOOL=true, `FORCE` BOOL=false, `LIMIT` BOOL=false, `LIMIT_W` REAL=4200.0, `CFG` DATA | `Q` BOOL, `REST` REAL, `P_ON` REAL | kind load: `on_delay_s` (60), `off_delay_s` (60), `min_on_s` (300), `min_off_s` (300), `hyst_w` (100), `measured` (false) | Load switch: Q on when BUDGET ≥ P for `on_delay_s` (after `min_off_s`), off when BUDGET < −`hyst_w` for `off_delay_s` (after `min_on_s`). P_ON = P (or P_ACT with `measured`) while on. REST = BUDGET − P_ON, while waiting to switch on BUDGET − P. EN false = off at once; FORCE = on (min_off still holds). LIMIT (§14a): at most max(BUDGET, LIMIT_W), also for FORCE; a load above it switches off at once. `measured` with P_ACT unwired (−1) uses P. Retains its state. |
| `PRICES` | – | `NOW` REAL, `SPOT` REAL, `SERIES` DATA, `MIN` REAL, `MAX` REAL, `AVG` REAL, `TOMORROW` BOOL, `NEGATIVE` BOOL, `VALID` BOOL | `entity_id`="", `source`="auto" (auto/attribute/tibber/nordpool), `attribute`="", `select`="" (Tibber home / Nord Pool area), `factor`=null (null = from the unit), `adder`=0.0, `adder_program`="" (SCHEDULE syntax), `vat_pct`=0.0, `refresh_min`=15.0 | Electricity prices of today and tomorrow in ct/kWh. NOW = (spot + adder + adder_program) × (1 + vat_pct/100), SPOT/NEGATIVE = market price. `SERIES` = `{t0, step, v}` from local midnight (step 900/1800/3600, null = unknown); feed it to `PRICE_WINDOW` or planner blocks. MIN/MAX/AVG over today. VALID false when the current slot has no price. |
| `PRICE_WINDOW` | `SERIES` DATA, `DURATION` REAL=2.0, `EN` BOOL=true, `CFG` DATA | `ACTIVE` BOOL, `RANK` REAL, `PRICE` REAL, `START` REAL, `REMAIN` REAL, `PLAN` DATA, `VALID` BOOL | settings (null = from CFG kind `price_window` / default): `from`="" (HH:MM, empty = midnight), `until`="" (empty or = from: 24 h, before from: over midnight), `slot_min`=60 (15/30/60), `contiguous`=false, `max_price`=null, `free_below`=null, `ensure`=true | Cheapest hours: ACTIVE for DURATION hours per window period in the cheapest chunks of SERIES (from `PRICES.SERIES`). Run time already done in the period counts; contiguous runs are kept once started; outside the window ACTIVE is false and PLAN/START describe the next period. START = decimal local hour of the next selected chunk. Wire ACTIVE to an `OUT_BOOL` (e.g. a switch of a dishwasher or heating rod). |
| `ENERGY_COUNTER` | `P` REAL, `PRICE` REAL=0.0, `EN` BOOL=true, `RESET` BOOL=false | `E` REAL, `COST` REAL, `E_DAY` REAL, `COST_DAY` REAL, `E_PREV` REAL, `COST_PREV` REAL | `count`="both" (both/positive/negative), `step_s`=60.0 | Energy counter: integrates P (W) to kWh and P × PRICE (ct/kWh) to € (COST in €), total, today and the previous day (local midnight). Invalid P or EN false = gap; invalid PRICE counts energy only. RESET rising edge clears. Retains its state. |
| `SG_READY` | `LOCK` BOOL=false, `BOOST` BOOL=false, `FORCE` BOOL=false, `EN` BOOL=true, `COOL` BOOL=false, `EXT_LOCK` BOOL=false, `LIMIT` BOOL=false, `T_ROOM` REAL=-273.0, `T_DHW` REAL=-273.0, `RUN` BOOL=false, `DATA_OK` BOOL=true, `CFG` DATA | `SG1` BOOL, `SG2` BOOL, `STATE` REAL, `LOCK_LEFT` REAL, `ROOM_OFS` REAL, `WHY` TEXT | kind sg_ready: `hold_min` (10.0), `boost_hold_min` (20.0), `lock_max_min` (120.0), `lock_pause_min` (120.0), `lock_day_max_min` (360.0), `room_min_c` (19.0), `dhw_min_c` (40.0), `max_age_min` (180.0), `min_run_min` (10.0), `min_off_min` (10.0), `floor_heating` (false), `contacts` (bwp: bwp/swapped), `swap` (false), `use_force` (false), `boost_room_k` (1.0), `boost_cool` (false) | SG Ready (heat pump): Maps lock / boost / force requests to the two SG Ready contacts of a heat pump: 1 lock = SG1:SG2 1:0, 2 normal = 0:0, 3 boost = 0:1, 4 force = 1:1 (`swap` exchanges the contacts). Priority: EN false → 2; LOCK (if allowed) → 1; FORCE → 4 (3 without `use_force`); BOOST → 3; else 2. A state is kept at least `hold_min` (1/2) or `boost_hold_min` (3/4; 3 ↔ 4 changes at once) to protect the compressor – a short BOOST pulse still gives boost_hold_min. A lock starts at once from normal; from boost/force it waits for `boost_hold_min`. It ends at once when EN goes false or when it has lasted `lock_max_min` or the daily budget `lock_day_max_min` is used up (reset at local midnight); then `lock_pause_min` must pass before the next one. Typical inputs: BOOST from a Load block in the surplus chain (P = extra power in boost), LOCK from an expensive price window. The legally relevant lock (utility / §14a) stays hardwired; this block is for economic locking only. ROOM_OFS stores heat in the rooms during boost / force: +`boost_room_k` (default 1 K) for the room thermostats' setpoint while heating, −`boost_room_k` with COOL true (cooling season), else 0. `boost_room_k` is the one room raise setting: set it to what really happens in boost / force (raised by YAAC through ROOM_OFS, or by the heat pump itself); THERMAL_PLAN plans with it. Wire ROOM_OFS to HP_SIM.ROOM_OFS, or publish it (REF_OUT_REAL) and add it to the room setpoints with a REF_IN_REAL with `default` 0 and an ADD, so a missing offset counts as 0. Safety: hard vetoes end a lock at once and override any plan – T_ROOM < `room_min_c` / T_DHW < `dhw_min_c` (unwired = unchecked), a wired temperature unchanged for `max_age_min`, DATA_OK false (wire IN_REAL.VALID with `stale_min` or THERMAL_PLAN.VALID); with RUN wired no lock within `min_run_min` of the compressor start, no force within `min_off_min` of its stop. EXT_LOCK (utility / control-box lock, report only; the signal itself goes to the heat pump in parallel to YAAC's relay) = state 1 at once, contacts show the lock too (OR, never released), counts into the lock budget. LIMIT (§14a) ends boost / force at once, never locks. EN false ends boost / force at once. `floor_heating`: never state 4. `contacts` bwp / swapped (NIBE, Mitsubishi, Panasonic, Stiebel). Defaults: `use_force` false. WHY = state (reasons). For a per-room raise put a `ROOM_RAISE` behind `SETPOINT_LEARN` instead of adding ROOM_OFS directly. |
| `ROOM_RAISE` | `OFS` REAL=0.0, `SP` REAL, `T_ROOM` REAL=-273.0, `SUN` REAL=-1.0, `BOOST_H` REAL=-1.0, `EN` BOOL=true | `OUT` REAL, `RAISE` REAL, `LEARN` BOOL, `WHY` TEXT | `room_k`=1.0, `room_max_c`=23.0, `margin_k`=0.5, `sun_max`=300.0, `min_boost_h`=2.0, `cool`=false, `learn_pause_h`=3.0 | Room raise (boost), one per room, AFTER the setpoint learner: `SG_READY.ROOM_OFS` → OFS (sign only), the room's setpoint (base + `SETPOINT_LEARN.OFS`, schedule …) → SP, OUT → thermostat and `SETPOINT_LEARN.SP`, LEARN → `SETPOINT_LEARN.EN` (false while raised and `learn_pause_h` after, so the learner never learns the raise or a hand-back), `THERMAL_PLAN.BOOST_H` → BOOST_H. Decided at each boost block start: skipped when shorter than `min_boost_h`, SUN ≥ `sun_max` (0 = off) or T_ROOM ≥ SP + `margin_k`; ends for the rest of the block at T_ROOM ≥ SP + room_k + margin_k or sun. SP + RAISE ≤ `room_max_c`. Cooling only with `cool`. WHY off/raise/max/short/sun/warm/cool_off/no_raise. Retained. |
| `STAGES` | `BUDGET` REAL, `DEMAND` REAL=-1.0, `T` REAL=0.0, `T_MAX` REAL=60.0, `EN` BOOL=true, `FORCE` BOOL=false, `LIMIT` BOOL=false, `LIMIT_W` REAL=4200.0, `P_ACT` REAL=-1.0, `CFG` DATA | `Q1` BOOL, `Q2` BOOL, `Q3` BOOL, `Q4` BOOL, `STAGE` REAL, `PCT` REAL, `P_ON` REAL, `REST` REAL | kind stages: `stages` (3), `switching` (cumulative/selector/binary), `p1`–`p4` (2000.0 W), `mode` (steps/analog), `pct_min` (5.0), `pct_step` (1.0), `demand_unit` (pct/stage), `hyst_pct` (5.0), `up_delay_s` (30.0), `down_delay_s` (30.0), `hold_s` (60.0), `hyst_w` (100.0), `min_on_s` (0.0), `min_off_s` (0.0), `max_starts_h` (0 = no limit), `t_hyst` (5.0); presets `heating_rod_3x1kw`, `heating_rod_binary`, `pump_3stage`, `fan_3stage`, `analog` | Multi-stage drive (heating rod elements, pump/fan speeds, compressor or ventilation stages, or one 0–100 % controller): cumulative = stage k is Q1…Qk; selector = stage k is Qk alone (speed switch, p_k = power at speed k); binary = every combination, STAGE = bit mask (Q1=1, Q2=2, Q3=4, Q4=8). Budget mode (DEMAND unwired): the largest stage that fits BUDGET, `hyst_w` keeps it, REST = BUDGET − P_ON for the next load. Demand mode (DEMAND wired): % of the top stage (stage k from k/n·100 %, down `hyst_pct` below) or a stage number (`demand_unit`); invalid DEMAND = off. Changes wait `up_delay_s`/`down_delay_s` and `hold_s`; each output stays on ≥ `min_on_s` and off ≥ `min_off_s`; `max_starts_h` limits switch-ons per hour. T ≥ T_MAX, invalid T and EN false switch off at once (until T ≤ T_MAX − t_hyst). FORCE = top stage without up delay (T_MAX, LIMIT and minimum times still hold). LIMIT (§14a): at most max(BUDGET, LIMIT_W), reduced at once without delays and minimum times. Negative BUDGET = 0 W. P_ACT ≥ 0 = measured power for P_ON and REST. Analog: PCT from BUDGET / top power or DEMAND, rounded down to `pct_step`, 0 below `pct_min`, at most every `hold_s`; Q1 = enable. Heating rods: contactors (AC-1), safety limiter hardwired, no single-phase element above 4.6 kVA, burst-fire controllers. Retains its state. |
| `EV_CHARGER` | `BUDGET` REAL, `MODE` REAL=1.0, `PLAN` BOOL=false, `CONNECTED` BOOL=true, `P_ACT` REAL=-1.0, `SOC` REAL, `SOC_MAX` REAL=100.0, `LIMIT` BOOL=false, `LIMIT_W` REAL=4200.0, `EN` BOOL=true, `CFG` DATA | `ENABLE` BOOL, `AMPS` REAL, `PHASES` REAL, `P_SET` REAL, `P_ON` REAL, `REST` REAL, `CHARGING` BOOL, `E` REAL, `STATE` TEXT | kind ev_charger: `amps_min` (6.0), `amps_max` (16.0), `amps_step` (1.0), `amps_hold_s` (30.0), `volt` (230.0), `phases` (auto), `phase_up_s` (300.0), `phase_down_s` (180.0), `phase_hold_min` (15.0), `phase_pause_s` (30.0), `on_delay_s` (120.0), `off_delay_s` (300.0), `min_on_min` (10.0), `min_off_min` (5.0), `hyst_w` (200.0), `measured` (true), `capacity_kwh` (60.0), `efficiency` (0.9), `target_kind` (soc), `p_plan_w` (), `slot_min` (15.0), `start_ct` (3.0), `reserve_min` (30.0), `pv_first` (true) | EV charger (wallbox): Wallbox control as a member of the load chain: charging current (AMPS, per phase) and 1/3-phase switching from the budget. MODE 0 off, 1 PV only (BUDGET), 2 min + PV (at least the minimum power), 3 fast (maximum power), 4 planned (maximum while PLAN, else PV only). Starts when the power reaches the minimum (amps_min on one phase) for `on_delay_s` (modes 2, 3 and an active plan at once) after `min_off_min`; stops when it is short by more than `hyst_w` for `off_delay_s` after `min_on_min`. Phases `auto`: up to 3 when 3 phases at amps_min fit for `phase_up_s`, down to 1 below that for `phase_down_s`, at most every `phase_hold_min`; a change stops charging for `phase_pause_s` before and after the new PHASES (STATE phase_switch). The current changes at most every `amps_hold_s`. LIMIT (§14a) caps modes 3/4 to max(BUDGET, LIMIT_W). With `measured` P_ACT tells the real phases (a 1-phase car on a 3-phase box) and counts for P_ON and REST; a car that takes less than 100 W for 10 min counts as full and frees the budget. LIMIT (§14a) caps every mode to max(BUDGET, LIMIT_W); under LIMIT reductions apply at once, and when the minimum power of the phases in use is above the cap the charger switches to 1 phase (auto) or pauses (STATE limit). After a phase change the current of the new phases applies at once. Phases are learnt from P_ACT only from a settled measurement (≥ `amps_hold_s` and 20 s after a change). CONNECTED false, EN false, mode 0 or SOC ≥ SOC_MAX stop at once. REST = BUDGET − P_ON (fast charging makes it negative, lower loads shed); E is the energy of the session (reset on plug-in). |
| `BATTERY_STRATEGY` | `SOC` REAL, `PRICES` DATA, `PV_REST` REAL=0.0, `LOAD` REAL=400.0, `HOLD_IN` BOOL=false, `LIMIT` BOOL=false, `LIMIT_W` REAL=4200.0, `PV` DATA, `TAKEN` DATA, `FEED_IN` REAL=8.0, `EN` BOOL=true, `CFG` DATA | `MODE` REAL, `CHARGE` BOOL, `HOLD` BOOL, `TARGET_SOC` REAL, `P_SET` REAL, `WHY` TEXT, `VALID` BOOL, `NO_CHARGE` BOOL, `SAVING` REAL, `USED` DATA, `PLAN` DATA | kind battery: `capacity_kwh` (10.0), `soc_min` (10.0), `soc_max` (100.0), `soc_reserve` (0.0), `p_charge_w` (3000.0), `p_discharge_w` (3000.0), `efficiency` (0.9), `standby_w` (10.0), `spread_min` (5.0), `horizon_h` (36.0), `slot_min` (60.0), `neg_charge` (true), `mode_hold_min` (15.0), `cycle_ct` (4.0), `switch_ct` (1.0), `grid_charge` (true), `allow_export` (false), `ev_from_battery` (false), `export_max_w` (), `mispel` (exclusive), `pv_kwp` () | Battery strategy: with `PV` wired (PV power forecast series, W) a DP plan over the planner stages: modes 0 auto / 1 grid charge / 2 hold / 3 no charge / 4 export (`allow_export` only) on 41 SoC points, stage cost = grid exchange on the ledger (LOAD + TAKEN − PV, FEED_IN for surplus/export, `export_max_w`) + `cycle_ct` per discharged kWh, `switch_ct` per mode change, end value = median price − `cycle_ct`; grid charge only with `grid_charge` + MiSpeL; no discharge in stages with `hold` flags in TAKEN (EV_PLAN grid charging) unless `ev_from_battery`; LIMIT caps grid charging at LIMIT_W. WHY `plan:<mode>`; SAVING €, USED = TAKEN + battery power, PLAN `{t0, n, step, now, a, p, s, cost, saving, assumed}`. Re-plans every stage, on changes, `slots.changed` TAKEN/PV, SoC > 3 % off the course. Without `PV` the rule heuristic: Battery mode from state of charge, the price series and the expected demand (no forecast): charge from the grid in the cheapest chunks before the expensive peak when the price difference beats the losses (`efficiency`) plus `spread_min` and the demand until then is not covered by the battery and PV_REST (MODE 1, rule:cheap_slot); hold the charge through cheaper hours when it cannot cover all peak hours (MODE 2, rule:hold_for_peak); charge at negative prices (rule:negative_price); else self-consumption (MODE 0). Chunks of `slot_min` over `horizon_h`. Grid charging needs `grid_charge` and `mispel` delimitation, or flat with `pv_kwp` (flat without it acts like exclusive; the MiSpeL accounting is not implemented yet). Under LIMIT P_SET ≤ LIMIT_W, below 100 W hold (WHY limit). P_SET ≤ `p_charge_w`. A mode is kept at least `mode_hold_min` (negative price, HOLD_IN and missing data act at once). The block outputs a mode; mapping it to an inverter (select entity, Modbus register) is plan wiring. It never regulates zero export (the storage does). Missing or unwired SOC (default −1) or fewer than two prices: MODE 0, VALID false (no_data). |
| `HP_SIM` | `SG1` BOOL=false, `SG2` BOOL=false, `T_OUT` REAL, `SUN` REAL=0.0, `T_SET` REAL=21.0, `ROOM_OFS` REAL=0.0, `DRAW` REAL=-1.0, `BUILDING` DATA, `HP` DATA | `P_EL` REAL, `Q` REAL, `T_ROOM` REAL, `T_DHW` REAL, `T_FLOW` REAL, `COP` REAL, `RUN` BOOL, `MODE` REAL, `STATE` REAL, `VALID` BOOL | `step_s`=60.0, `time_scale`=1.0, `swap`=false, `t_room0`=21.0, `t_dhw0`=48.0, `noise_k`=0.0 | Heat pump (simulation): Simulated heat pump with hot-water tank and house – A simulation model, not a driver for a real device. The SG Ready contacts SG1/SG2 (from SG_READY) select the state: 1 lock = compressor off at once, 2 normal, 3 boost (raised setpoints: tank to dhw_set + boost_dhw_k, flow + boost_flow_k at a worse COP), 4 force (as boost with force_dhw_k and the electric heater force_heater_w). Hot water has priority (two-point control between dhw_set − dhw_hyst and dhw_set); the rooms are heated to T_SET + ROOM_OFS (wire SG_READY.ROOM_OFS here for the room raise in boost / force; an older plan's heat_pump `room_ofs_k` still raises them itself), modulating down to mod_min_pct of the capacity and cycling below it with min_run_min / min_off_min. The building (Settings block of kind Building, tau_h and k_h required) and the heat pump (kind Heat pump) use the same model as the planner. Integrates in steps of `step_s` (simulated seconds; `time_scale` > 1 runs faster than the clock, for test rigs); after a gap of more than 2000 steps the state is held. T_OUT invalid: outputs hold, VALID false. Temperatures and compressor state survive a restart. |
| `THERMAL_ID` | `T_ROOM` REAL, `VALVE` REAL, `T_OUT` REAL, `SUN` REAL, `STEP` BOOL=false, `EN` BOOL=true | `TAU` REAL, `TAU_FLOOR` REAL, `RMSE` REAL, `OK` BOOL, `VALVE_OUT` REAL, `STEP_ACTIVE` BOOL, `STATUS` DATA, `MODEL` DATA, `K_H` REAL, `SP_STEP` REAL | `refit_days`=7.0, `min_days`=7.0, `buffer_days`=28.0, `tau_default`=60.0, `tau_floor_default`=1.5, `step_valve`=100.0, `step_h`=2.0, `step_wait_h`=4.0, `step_min_wait_h`=1.0, `step_max_rise_k`=1.0, `step_min_c`=15.0, `step_start`="00:00", `step_window_h`=3.0, `step_request_d`=3.0, `step_auto`=true, `quiet_h`=1.0, `quiet_k`=0.3, `out_jump_k`=2.0, `peak_drop_k`=0.1, `actuator`="valve", `step_sp_hi`=30.0, `step_sp_lo`=5.0, `preset`="floor" | Room time constants: samples T_ROOM, VALVE (0..100 %), T_OUT and SUN every 15 min into a retained 28-day buffer, fits tau and the floor lag weekly (background; only an accepted fit changes TAU / TAU_FLOOR, before that the defaults). MODEL (bundle tau, tau_floor, k_h, k_s, k_0, ok) feeds PREHEAT. A rising edge at STEP runs a step test: quiet night start, VALVE_OUT forced to `step_valve` for `step_h`, then 0 until the room peak passed; with `actuator` setpoint (TRV) it forces SP_STEP instead and VALVE only measures the duty; `preset` radiator swaps in radiator defaults. Aborts on overshoot / too cold / no data / EN off. Wire the controller output to VALVE and VALVE_OUT to the actuator chain. STATUS is a bundle. |
| `HVAC_MODE` | `T_OUT` REAL, `MODE_SET` REAL=-1.0 | `MODE` REAL (0 off, 1 heat, 2 cool), `HEAT` BOOL, `COOL` BOOL, `WHY` TEXT, `HVAC` DATA (bundle: `mode`, `heat`, `cool`, `manual`, `t_avg`) | `t_heat_below`=15.0, `t_cool_above`=24.0, `hyst_k`=1.0, `min_hold_h`=6.0, `avg_h`=24.0, `lang`="en" | Building mode from the outdoor temperature averaged over `avg_h` h: heat below `t_heat_below` (until + `hyst_k`), cool above `t_cool_above` (until - `hyst_k`), at most one automatic change per `min_hold_h` h. `MODE_SET` 0/1/2 overrides (-1 or invalid = automatic, which keeps running). Retained. |
| `ETA` | `DIST` REAL, `APPROACH` BOOL, `EN` BOOL=true | `ETA_MIN` REAL, `TOWARDS` BOOL, `VALID` BOOL, `SPEED` REAL | `unit`="km", `speed_kmh`=40.0, `speed_min`=10.0, `speed_max`=100.0, `road_factor`=1.3, `stale_min`=10.0, `measure_min`=8.0, `towards_updates`=2, `arrived_km`=0.15 | Arrival estimate of a phone: DIST (distance to the home zone, `unit` km/m/mi) and optional APPROACH (direction towards) give ETA_MIN (minutes, measured approach speed else `speed_kmh` x `road_factor`), TOWARDS (after two falling updates) and VALID (data not older than `stale_min`). Feeds PREHEAT. |
| `PREHEAT` | `T_ROOM` REAL, `COMFORT_SP` REAL, `MODEL` DATA, `T_OUT` REAL, `T_OUT_FC` REAL, `SUN_FC` REAL, `ETA_MIN` REAL, `TOWARDS` BOOL=false, `HOME` BOOL=true, `HOLIDAY` BOOL=false, `WINDOW` BOOL=false, `HAND` BOOL=false, `LOCK` BOOL=false, `EN` BOOL=true | `Q` BOOL, `PRE` BOOL, `LEAD_MIN` REAL, `START_IN_MIN` REAL, `FACTOR` REAL, `OK` BOOL, `WHY` TEXT, `STATUS` DATA | `PROGRAM`="Mo-Fr 06:30=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0", `max_lead_h`=2.0, `margin_pct`=15.0, `margin_min`=5.0, `u_max`=1.0, `kp`=0.0, `min_per_k_min`=20.0, `min_delta_k`=0.3, `tol_k`=0.2, `overshoot_k`=0.3, `sched_when_home`=true, `eta_use`=true, `eta_max_h`=1.5, `eta_buffer_min`=5.0, `eta_hold_min`=30.0, `learn`=true, `learn_alpha`=0.3, `factor_min`=0.6, `factor_max`=2.0, `sim_step_min`=5.0, `lang`="en" | Optimum start, drop-in for a schedule's Q: Q is the PROGRAM (1 = comfort) with its rising edge brought forward by the lead time the room needs (model from THERMAL_ID.MODEL, else `min_per_k_min`, x learned FACTOR, margin, at most `max_lead_h`); a phone ETA (HOME false, TOWARDS, ETA_MIN) is a second source. PRE is true while preheating: wire it to RAMP.RESET to bypass the ramp. WINDOW / HAND / LOCK pause, HOLIDAY suppresses the program source. Retained (factor, run). |
| `THERMAL_PLAN` | `T_ROOM` REAL=-273.0, `T_DHW` REAL=-273.0, `T_OUT` REAL=-273.0, `T_OUT_FC` DATA, `SUN_FC` DATA, `T_SET` REAL=21.0, `PRICES` DATA, `PV` DATA, `LOAD` REAL=400.0, `FEED_IN` REAL=8.0, `TAKEN` DATA, `SG_STATE` REAL=-1.0, `LOCK_LEFT` REAL=-1.0, `EXT_LOCK` BOOL=false, `LIMIT` BOOL=false, `LIMIT_W` REAL=4200.0, `COOL` BOOL=false, `EN` BOOL=true, `BUILDING` DATA, `HP` DATA, `SG` DATA, `CFG` DATA | `LOCK` BOOL, `BOOST` BOOL, `FORCE` BOOL, `STATE` REAL, `BOOST_H` REAL, `COOLING` BOOL, `SEASON` REAL, `USED` DATA, `PLAN` DATA, `COST` REAL, `SAVING` REAL, `WHY` TEXT, `VALID` BOOL | kind thermal_plan: `comfort_low_k` (0.5), `comfort_high_k` (1.5), `penalty_ct_kh` (200.0), `penalty_dhw_ct_kh` (50.0), `use_lock` (false), `use_force` (false), `force_below_ct` (0.0), `switch_ct` (2.0), `min_saving_ct` (5.0), `limit_h` (2.0), `season` (auto: auto/heating/off/cooling), `heat_limit_c` (15.0), `cool_limit_c` (), `season_hyst_k` (1.0), `season_h` (24.0), `replan_min` (60.0), `replan_dev_k` (0.5), `cell_room_k` (0.1), `cell_dhw_k` (1.0), `plan_max_age_min` (120.0) | Heat-pump plan: one SG Ready state per stage (15 min for 8 h, then hourly up to 36 h) by a forward DP with exact states (`engine/thermal_plan.py`): boost (room setpoint + `sg_ready.boost_room_k`, tank to its boost temperature) in cheap hours, locks in dear ones, room within T_SET − comfort_low_k … T_SET + comfort_high_k, tank above its minimum, SG rules of `SG` kept along the plan. Model from `BUILDING` (kind building) and `HP` (kind heat_pump), the same Settings blocks as `HP_SIM`; `SG` = the `sg_ready` Settings block of `SG_READY`. Stage cost from the ledger (PRICES, PV, LOAD, TAKEN, FEED_IN) + `penalty_ct_kh` per K·h outside the band + `switch_ct` per change; saving below `min_saving_ct`: all normal (no_gain). Season `auto`: mean of T_OUT_FC (else T_OUT) over `season_h` — heating below `heat_limit_c`, ends above heat_limit_c + `season_hyst_k`; cooling above `cool_limit_c` (empty = never), ends below cool_limit_c − hyst; between: hot water only (WHY hot_water); retained. COOL input forces cooling (WHY cooling, hot water only: cooling is not modelled). Wire LOCK/BOOST/FORCE → `SG_READY`, `COOLING` → `SG_READY.COOL`, `SG_READY.STATE` → SG_STATE and `SG_READY.LOCK_LEFT` → LOCK_LEFT with `"delay": true`, T_ROOM/T_DHW from the house (or `HP_SIM`, delayed). Missing model (no_model), T_ROOM (no_room) or weather (no_weather): VALID false, all requests off. Re-plans on changed prices/settings/season/TAKEN/PV, at a new stage after `replan_min`, when the room is `replan_dev_k` off the plan or the SG state differs. USED = TAKEN + heat-pump power (TAKEN's `hold` flags passed on). PLAN = `{t0, n, step, now, a, t_room, t_dhw, p, season, money, cost, saving, why, assumed}`. COST € (energy), SAVING € (vs all normal). EXT_LOCK (→ the utility-lock signal) plans lock for up to `lock_max_min` from its start and counts it into the budget; LIMIT (§14a) plans no boost / force for `limit_h` and caps the extra import at LIMIT_W (normal never refused, never a lock). `use_lock` is off by default (normal ↔ boost only; turn it on only on request). A plan older than `plan_max_age_min`: WHY stale_plan, VALID false, all requests off – wire VALID → `SG_READY.DATA_OK`. BOOST_H = hours left in the running boost block (→ `ROOM_RAISE.BOOST_H`). |
| `EV_PLAN` | `PRICES` DATA, `PV` DATA, `LOAD` REAL=400.0, `FEED_IN` REAL=8.0, `TAKEN` DATA, `DEPART` REAL=-1.0, `TARGET` REAL=80.0, `SOC` REAL=-1.0, `E` REAL=-1.0, `CONNECTED` BOOL=true, `LIMIT_W` REAL=-1.0, `EN` BOOL=true, `CFG` DATA | `ACTIVE` BOOL, `P_SET` REAL, `NEED` REAL, `FINISH` REAL, `OK` BOOL, `COST` REAL, `USED` DATA, `PLAN` DATA, `WHY` TEXT, `VALID` BOOL | kind ev_charger (as `EV_CHARGER`; used: `amps_min`, `amps_max`, `volt`, `phases`, `capacity_kwh`, `efficiency`, `target_kind`, `p_plan_w`, `start_ct`, `reserve_min`, `pv_first`) | EV charging plan: the cheapest stages (15 min for 8 h, then hourly up to 36 h) that bring the car to TARGET by the departure (DEPART = time of day in h, the next one after now, minus `reserve_min`). Need = (TARGET − SOC) % × capacity_kwh / efficiency (`target_kind` soc) or TARGET − E kWh (kwh). Stage cost from the ledger: surplus beyond the export limit free, surplus at the lost FEED_IN, grid at the price; at most `p_plan_w` (empty = amps_max on 3 phases, `phases` "1" = one phase) and LIMIT_W of extra import (−1 = none). Stages below amps_min power are raised or dropped, every start costs `start_ct`. DEPART −1 = surplus only (WHY surplus_only). Not enough time: everything possible, OK false (too_late). SOC −1 with target soc: VALID false (no_soc); CONNECTED false: no plan (no_car). Re-plans every stage and on changed inputs, settings, TAKEN/PV (`slots.changed`) or a need off the plan by > 0.5 kWh / 10 %. Wire ACTIVE → `EV_CHARGER.PLAN` (MODE 4), SOC from the car, USED → TAKEN of the next planner. PLAN = `{t0, n:[32,28], step:[900,3600], now, p, g, need, depart, cost, starts, why, assumed}` (p/g = W per stage, g = grid share). COST in €. |
| `EV_SIM` | `ENABLE` BOOL=false, `AMPS` REAL=0.0, `PHASES` REAL=3.0, `PLUG` BOOL=true, `CFG` DATA | `P` REAL, `SOC` REAL, `CONNECTED` BOOL, `CHARGING` BOOL, `E` REAL, `FAULT` BOOL | `car_phases`=3.0, `car_amps_max`=16.0, `soc0`=50.0, `home_program`="Mo-Fr 07:30=0; Mo-Fr 17:30=1", `trip_kwh`=8.0, `taper_soc`=90.0, `ramp_s`=10.0, `time_scale`=1.0, `step_s`=60.0 | EV (simulation): Simulated car with wallbox – A simulation model, not a driver for a real device. Takes min(AMPS, car_amps_max) × volt × min(PHASES, car_phases) after a ramp (`ramp_s`), nothing below 6 A or when full; above `taper_soc` the power falls linearly to 10 % at 100 %. The car is away by `home_program` (weekly program, 1 = home, 0 = away; empty = always home) and comes back with `trip_kwh` less; PLUG false unplugs it. A change of PHASES while charging puts the box into FAULT for 60 s (what real boxes do; tests phase_pause_s). Capacity, efficiency and volt come from a Settings block of kind EV charger at CFG. `time_scale` > 1 runs faster than the clock. |
| `BAT_SIM` | `PV` REAL=0.0, `LOAD` REAL=0.0, `MODE` REAL=0.0, `P_SET` REAL=-1.0, `TARGET_SOC` REAL=100.0, `CFG` DATA | `SOC` REAL, `P_BAT` REAL, `GRID` REAL, `E_IN` REAL, `E_OUT` REAL, `VALID` BOOL | `soc0`=50.0, `tau_s`=5.0, `time_scale`=1.0, `step_s`=60.0 | Home battery (simulation): Simulated home battery – A simulation model, not a driver for a real device. Regulates self-consumption itself (first-order response `tau_s` towards the residual LOAD − PV) and follows MODE: 0 auto (charge from surplus, discharge into demand), 1 charge from the grid with P_SET (a magnitude in W; unwired −1 = p_charge_w, 0 = 0 W) up to TARGET_SOC, 2 hold (no discharge), 3 no charge, 4 export (discharge regardless of demand). Limits soc_min / soc_reserve / soc_max, powers, efficiency (√ for charging and discharging) and standby loss come from a Settings block of kind Battery. GRID = LOAD − PV + P_BAT closes the household balance for a simulation (+ = import). `time_scale` > 1 runs faster than the clock. |

**Floor heating, wall thermostat + Shelly (template `builtin_fbh_wall_thermostat`):** base setpoint = the wall thermostat's target (`IN_REAL` climate.*, `attribute` `temperature`) held in `MOVE` (`mode` level); effective = base + offsets (`ADD`, `LIMIT`) → `PID.SP` (PV = `current_temperature` from an `IN_REAL` with `stale_min` 90, divided by its `VALID` via `B2R` and `DIV` so a silent sensor makes the PID and the heartbeat invalid) → `OUT_REAL` `number.*_fbh_duty_1` (`deadband` 1); `CLOCK.HOUR` → `OUT_REAL` `number.*_fbh_heartbeat`; effective setpoint → `OUT_REAL` `number.*_fbh_setpoint_1` (°C; the Shelly script uses it for its local BLU H&T fallback, 0 = unknown); effective → `OUT_REAL` on the same climate.* (mirror for the thermostat's own fallback hysteresis). Manual change = target − effective (wire with `"delay": true`) beyond ±0.3 K for 120 s → `MOVE` takes the new base and an `RS` pauses the offsets (`SEL` → 0) until they change (`EQ` of the offsets against a `MOVE` copy). A retained `SR` (set after 60 s of a valid target) takes the base once at the first start. Own writes never count (confirmed before 120 s).

**Constant light (template `builtin_constant_light`):** `IN_REAL` lux sensor → `PID.PV` (`SP` 300 as constant at the input, `KP` 0.1, `TI` 60 s, `MAN_VAL` 0, `track_ti` 10); `IN_BOOL` presence → `NOT` → `PID.MAN` and `HAND_OVERRIDE.RST` (nobody there: light off, a hand pause ends); `PID.OUT` → `HAND_OVERRIDE.AUTO`, `IN_REAL` of the same dimmer (brightness in %) → `ACT` (`end_on_auto_change` false, because the controller keeps moving `AUTO`), `HAND_OVERRIDE.OUT` → `OUT_REAL` of the dimmer and over a delayed wire to `PID.TRACK`.

**Energy chain (PV surplus, load priority):** `IN_REAL` grid meter → `POWER_BALANCE.GRID`; `BUDGET` → first `LOAD_SWITCH.BUDGET`, its `REST` → the next load's `BUDGET` (highest priority first, no extra priority block). Sum the loads' `P_ON` (`ADD`) and wire it back to `POWER_BALANCE.ALREADY` with `"delay": true` (feedback loop), or use a power meter per load there (no delay needed). One `CFG` kind `power_balance` for the balance, one `CFG` kind `load` shared by all loads; per-load deviations as params on the load. Each `Q` → `OUT_BOOL`. Template: `builtin_energy_surplus`; meters: `builtin_shelly_pro3em_modbus` / `builtin_shelly_pro3em_rpc` (untested).

**Planner cascade (prices + PV forecast):** `PRICES.SERIES` and a PV forecast in W (`FORECAST.SERIES`) into each planner's `PRICES` / `PV`; the first planner's `USED` → the next one's `TAKEN` (`EV_PLAN.USED` → `THERMAL_PLAN.TAKEN`, `THERMAL_PLAN.USED` → `BATTERY_STRATEGY.TAKEN`; a planner in between must pass the `hold` flags on, THERMAL_PLAN does). `EV_PLAN.ACTIVE` → `EV_CHARGER.PLAN` with `MODE` 4. Simulators close the loop: `EV_CHARGER` `ENABLE`/`AMPS`/`PHASES` → `EV_SIM`, its `P`/`SOC`/`CONNECTED` back with `"delay": true`; `BATTERY_STRATEGY` `MODE`/`P_SET`/`TARGET_SOC` → `BAT_SIM`, `BAT_SIM.SOC` back delayed, `BAT_SIM.GRID` → `POWER_BALANCE.GRID`. Example: `examples/energy_house.json`.

**Devices:** `SG_READY`, `STAGES` (in budget mode) and `EV_CHARGER` are chain members like `LOAD_SWITCH` (`BUDGET` in, `REST` out; `SG_READY` takes `BOOST` from a `LOAD_SWITCH.Q`). Settings kinds: `sg_ready`, `stages` (presets `heating_rod_3x1kw`, `heating_rod_binary`, `pump_3stage`, `fan_3stage`, `analog`), `ev_charger` (presets `wallbox_11kw`, `wallbox_22kw`, `wallbox_3_phases`, `wallbox_1_phase`), `battery` (presets `small_5kwh`, `medium_10kwh`, `large_15kwh`; `mispel` exclusive = never charge from the grid, ask the user before changing it), `building` (`tau_h`, `k_h` required, from `scripts/thermal_identify.py`; presets `light`, `medium`, `heavy` and the houses of the heat-pump sizes `house_5kw`, `house_7kw`, `house_10kw`, `house_14kw`: space-heating load 90 % of the size at −12 °C, τ 200/150/110/80 h) and `heat_pump` (presets by heat output at A-7/W35 incl. hot water: `hp_5kw` small/passive house, `hp_7kw` new build 150–200 m², `hp_10kw` renovated 150–180 m², `hp_14kw` partly renovated 200–250 m² with radiators; also `air_8kw_floor`, `air_12kw_radiators`, `brine_8kw`; real sizing comes from the heat-load calculation DIN EN 12831, ask the user for it). The room raise in boost / force is `sg_ready.boost_room_k` only; a `room_ofs_k` on a heat_pump Settings block is a retired key that older plans may still carry (it still applies, do not add it). `HP_SIM` takes a `CFG` kind building at `BUILDING` and kind heat_pump at `HP`; `EV_SIM` and `BAT_SIM` take kind ev_charger / battery at `CFG`. The simulators are for test rigs and simulations only, never wire them to real entities. Price series (`PRICES`) are DATA `{"t0": epoch s, "step": s, "v": [ct/kWh, ...]}`. Battery `MODE` 0 self-consumption, 1 grid charge, 2 hold (`BAT_SIM` also 3 no charge, 4 export); map it to the inverter with `SEL_*`/`OUT_*` blocks.

### Random

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `RANDOM` | `EN` BOOL=true, `MIN` REAL=0.0, `MAX` REAL=100.0, `PT` REAL=60.0, `TRIG` BOOL=false | `OUT` REAL | `seed`="" | Random value: OUT is a random number between MIN and MAX (evenly distributed). While EN is on it draws a new one every PT seconds and on every rising edge of TRIG; while EN is off it holds the last one. It starts with a random value. The value and the running time survive a Home Assistant restart. Set seed for the same sequence after every start (tests, backtest). |
| `RANDOM_DELAY` | `IN` BOOL, `DMIN` REAL=0.0, `DMAX` REAL=600.0 | `Q` BOOL, `REMAIN` REAL | `edges`="both" (both/rising), `seed`="" | Random delay: Q follows IN after a random delay between DMIN and DMAX seconds, drawn anew for every change (e.g. lights off at 22:30 plus 0–40 min). If IN goes back before the delay has run out, Q stays as it is. With edges = rising only switching on is delayed and Q follows a falling IN at once. The first value after the start is taken over at once. A running delay survives a Home Assistant restart. Set seed for the same sequence after every start. |
| `RANDOM_SWITCH` | `EN` BOOL, `ON_MIN` REAL=600.0, `ON_MAX` REAL=3600.0, `OFF_MIN` REAL=600.0, `OFF_MAX` REAL=3600.0 | `Q` BOOL, `REMAIN` REAL | `seed`="" | Random switch: Presence simulation: while EN is on, Q switches on and off by itself. Each on phase lasts a random time between ON_MIN and ON_MAX seconds, each off phase between OFF_MIN and OFF_MAX (at least 1 s). It starts with an off phase when EN turns on; EN off switches Q off at once. REMAIN is the time to the next switch at the last evaluation. The running phase survives a Home Assistant restart. Set seed for the same sequence after every start. |

### Network

Output blocks (`NET_HTTP`, `NET_UDP`, `NET_MQTT`, `NET_WS`, `NET_TCP`, `NET_MODBUS_WRITE`) send to other devices. Feed `IN` (DATA) from `CONST_DATA`, `SEL_DATA` or a Python block; a plain text comes from a Python block (a DATA port may carry a string). In a backtest or simulation they only record what they would send. In dev mode only `NET_MQTT` to `yaac_test/…` topics works.

Receiver blocks (`NET_MQTT_IN`, `NET_UDP_IN`, `NET_WEBHOOK`, `NET_SSE`) are inputs without input ports: each message from outside becomes the value of `OUT` (DATA), so wire `OUT` into a Python block or a `GET_*` block to pick values. Every message is an event on `OUT` (the blocks wired to it run again even when it equals the one before); `mode`, `gap_s` and `max_queue` work like on a message channel (`latest`, `fifo`, `pipeline`, `first`, `last_pending`). `decode` (`auto`, `text`, `json`, `hex`) turns the payload into `OUT` (auto: JSON when it parses, else text), `max_bytes` and `rate_per_s` limit size and messages per second; dropped messages (sender not allowed, too large, rate limit, cannot be decoded) are counted on `DROPPED` and shown online. Invalid until the first message; nothing is received while the plan is stopped or the sheet is off. They also listen in dev mode. In a simulation or backtest nothing is received: hand values, signals and scenarios are the messages. The diagnostics download lists the listeners and hides webhook ids. For `NET_WEBHOOK` leave `webhook_id` empty (or omit it): the editor or the server makes a random secret id; never reuse an id, it must be unique across all plans. For `NET_UDP_IN` choose a free `port` ≥ 1024 and keep the default `allow` (private networks) unless the user names senders.

Poller blocks (`NET_HTTP_POLL`, `NET_MODBUS_READ`) are inputs that ask a device themselves: at the plan start, every `interval_s` seconds and on a rising edge of `TRIG` (optional; one request at a time). `emit` `change` (default) makes only a new value an event, `every` each answer. A failed poll sets `OK` false, shows as block error and keeps the last good values, or turns them invalid once `invalid_after_s` (seconds, 0 = never, default; keep it above `interval_s` + `timeout_s`) has passed without a good poll; `STATUS` is the HTTP status or the Modbus exception code. Invalid until the first answer; nothing is polled while the plan is stopped or the sheet is off. In dev mode `NET_HTTP_POLL` may only use GET and `NET_MODBUS_READ` reads; `NET_MODBUS_WRITE` is blocked. In a simulation or backtest nothing is polled: hand values, signals and scenarios are `OUT` (for `NET_MODBUS_READ` already scaled). For `NET_HTTP_POLL` use `path` to pick the value (`data.items[0].power`, `["sensor.temp"].value`) and wire `VALUE` (REAL) into the logic. For Modbus take the register from the device manual: many count from 1 with the table number in front (4xxxx holding, 3xxxx input, 1xxxx discrete, 0xxxx coil), so holding 40001 is `address` 0; a 32-bit value needs `data_type` `int32`/`uint32`/`float32` and the right `word_order` (if 1500 W reads as 98 304 000, use `little`); `scale` 0.1 turns 215 into 21.5. Blocks on the same `host`/`port` share one connection. Network blocks (all `NET_*`) are not allowed inside block types.

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `NET_HTTP` | `IN` DATA, `TRIG` BOOL | `OK` BOOL, `STATUS` INT, `RESPONSE` DATA | `url`="", `method`="POST", `headers`={}, `timeout_s`=10.0, `mode`="change", `min_interval_s`=0.0 | HTTP request: Sends an HTTP request to a URL with IN as body: a dict or list as JSON, text as plain text, an empty dict without body; GET puts a dict into the query string. STATUS is the HTTP status code, RESPONSE the answer (JSON when it parses, else text), OK true for 2xx. Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The last sent value is retained: after a restart only a different value is sent. An unwired IN sends nothing. In a backtest or simulation nothing is sent: the sends are recorded and RESPONSE is `{"simulated": true}`. In dev mode the block is blocked (no network). |
| `NET_UDP` | `IN` DATA, `TRIG` BOOL | `OK` BOOL, `STATUS` INT, `RESPONSE` DATA | `host`="", `port`=0, `encoding`="text", `split_list`=true, `wait_reply_s`=0.0, `mode`="change", `min_interval_s`=0.0 | UDP send: Sends IN as UDP datagram to host:port: text as UTF-8 (or decoded from base64 or hex, see encoding), a dict as compact JSON, a list as one datagram per item. STATUS is the number of datagrams sent; with a reply wait time RESPONSE is the first reply. Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The last sent value is retained: after a restart only a different value is sent. An unwired IN sends nothing. In a backtest or simulation nothing is sent: the sends are recorded and RESPONSE is `{"simulated": true}`. In dev mode the block is blocked (no network). |
| `NET_MQTT` | `IN` DATA, `TRIG` BOOL | `OK` BOOL, `STATUS` INT, `RESPONSE` DATA | `topic`="", `qos`=0, `retain`=false, `mode`="change", `min_interval_s`=0.0 | MQTT publish: Publishes IN to an MQTT topic through the Home Assistant MQTT integration (it must be set up, else the block shows an error): text as is, anything else as JSON. STATUS is 1 after a publish. In dev mode only topics starting with `yaac_test/` are allowed. Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The last sent value is retained: after a restart only a different value is sent. An unwired IN sends nothing. In a backtest or simulation nothing is sent: the sends are recorded and RESPONSE is `{"simulated": true}`. |
| `NET_WS` | `IN` DATA, `TRIG` BOOL | `OK` BOOL, `STATUS` INT, `RESPONSE` DATA | `url`="", `headers`={}, `encoding`="text", `split_list`=true, `timeout_s`=10.0, `mode`="change", `min_interval_s`=0.0 | WebSocket: Keeps one WebSocket connection to the URL while the plan runs (reconnects with a growing pause after a loss) and sends IN over it: text as text message, a dict as JSON, a list as one message per item. RESPONSE is the last message received. Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The last sent value is retained: after a restart only a different value is sent. An unwired IN sends nothing. In a backtest or simulation nothing is sent: the sends are recorded and RESPONSE is `{"simulated": true}`. In dev mode the block is blocked (no network). |
| `NET_TCP` | `IN` DATA, `TRIG` BOOL | `OK` BOOL, `STATUS` INT, `RESPONSE` DATA | `host`="", `port`=0, `encoding`="text", `split_list`=true, `newline`=true, `timeout_s`=10.0, `mode`="change", `min_interval_s`=0.0 | TCP send: Keeps one TCP connection to host:port while the plan runs (reconnects with a growing pause after a loss) and sends IN over it: text as UTF-8 (or decoded from base64 or hex), a dict as JSON, a list as one message per item. RESPONSE is the last line (or chunk) received. Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The last sent value is retained: after a restart only a different value is sent. An unwired IN sends nothing. In a backtest or simulation nothing is sent: the sends are recorded and RESPONSE is `{"simulated": true}`. In dev mode the block is blocked (no network). |
| `NET_MQTT_IN` | – | `OUT` DATA, `TOPIC` TEXT, `RETAIN` BOOL, `DROPPED` INT | `topic`="", `qos`=0, `retained`=true, `decode`="auto", `max_bytes`=4096, `rate_per_s`=20, `mode`="latest", `gap_s`=0.0, `max_queue`=20 | MQTT receive: messages of an MQTT topic (wildcards `+` and `#`) through the Home Assistant MQTT integration (else block error). `TOPIC` is the actual topic, `RETAIN` true for a message the broker kept; `retained` false ignores those. |
| `NET_UDP_IN` | – | `OUT` DATA, `FROM` TEXT, `DROPPED` INT | `port`=0, `bind`="0.0.0.0", `allow`="", `decode`="auto", `max_bytes`=2048, `rate_per_s`=20, `mode`="latest", `gap_s`=0.0, `max_queue`=20 | UDP receive: datagrams on a port 1024–65535 of the HA host. `allow`: comma-separated addresses or CIDR networks, empty = private networks. Blocks on the same `bind`/`port` share the socket, each gets every datagram. `FROM` is `ip:port`. A port taken by another program is a block error. |
| `NET_WEBHOOK` | – | `OUT` DATA, `QUERY` DATA, `METHOD` TEXT, `DROPPED` INT | `webhook_id`="" (made at random), `local_only`=true, `methods`="POST", `decode`="auto", `max_bytes`=4096, `rate_per_s`=20, `mode`="latest", `gap_s`=0.0, `max_queue`=20 | Webhook receive: HTTP requests to `<HA address>/api/webhook/<webhook_id>`. `OUT` is the body, a request without body (GET) gives the query parameters. `methods`: comma-separated POST, PUT, GET. Answers 200 `{"ok": true}`, 405/413/429/400 otherwise. The id is a secret, unique across all plans. |
| `NET_SSE` | – | `OUT` DATA, `EVENT` TEXT, `DROPPED` INT | `url`="", `headers`={}, `event`="", `decode`="auto", `max_bytes`=8192, `rate_per_s`=20, `mode`="latest", `gap_s`=0.0, `max_queue`=20 | Server-Sent Events receive: keeps one HTTP(S) connection to a `text/event-stream` URL. Every event (only events named `event` when set) is a message, `EVENT` its name (`message` by default). Reconnects with a growing pause (1 s … 60 s, the server's `retry:` first) and sends `Last-Event-ID`; HTTP 204 ends the stream (block error). `decode`: auto, text, json. |
| `NET_HTTP_POLL` | `TRIG` BOOL | `OUT` DATA, `VALUE` REAL, `OK` BOOL, `STATUS` INT | `url`="", `method`="GET", `headers`={}, `body`={}, `path`="", `interval_s`=60.0 (min 5), `timeout_s`=10.0, `emit`="change", `invalid_after_s`=0.0 | HTTP poll: asks an HTTP(S) API at the start, every `interval_s` and on a rising `TRIG` edge. `OUT` is the answer (JSON as data, else text) or its part at `path`; `VALUE` is `OUT` as number (else invalid). `method` GET or POST (with `body`; dev mode: GET only). `STATUS` = HTTP status (0 = no answer); a non-2xx answer or a missing `path` is a failed poll. |
| `NET_MODBUS_READ` | `TRIG` BOOL | `OUT` REAL, `DATA` DATA, `OK` BOOL, `STATUS` INT | `host`="", `port`=502, `unit`=1, `table`="holding" (holding/input/coil/discrete), `address`=0, `count`=1 (1–125), `data_type`="uint16" (uint16/int16/uint32/int32/float32/bool), `word_order`="big" (big/little), `scale`=1.0, `offset`=0.0, `interval_s`=10.0 (min 1), `timeout_s`=3.0, `emit`="change", `invalid_after_s`=0.0 | Modbus TCP read: reads `count` values from `address` (counted from 0: holding 40001 = 0). `OUT` = first value × `scale` + `offset` (coil/discrete as 1/0), `DATA` = all values. `STATUS` = Modbus exception code (2 illegal address, …), 0 when fine. Also reads in dev mode. |
| `NET_MODBUS_WRITE` | `IN` REAL, `TRIG` BOOL | `OK` BOOL, `STATUS` INT | `host`="", `port`=502, `unit`=1, `table`="holding" (holding/coil), `address`=0, `data_type`="uint16", `word_order`="big", `scale`=1.0, `write_multiple`=false, `timeout_s`=3.0, `mode`="change", `min_interval_s`=0.0 | Modbus TCP write: writes `IN` / `scale` (rounded) to a holding register (function 6, 16 for 32-bit types or `write_multiple`) or a coil (5/15; true or not 0 = on). A value out of range is not written (block error). `mode`, `TRIG`, `min_interval_s` and retain like `NET_HTTP`; use `min_interval_s` for devices that store writes in flash. Blocked in dev mode; recorded only in a simulation. |

### Code

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `PY` | from `params.ports.in` | from `params.ports.out` | `code`, `ports`, `limits`={} | Python code: Python code with typed ports; see the Python section. |

### Notes and areas (editor only; AREA_* pass the value through)

| Type | Inputs | Outputs | Params (default) | Meaning |
| --- | --- | --- | --- | --- |
| `AREA_IN_BOOL` | `IN` BOOL | `OUT` BOOL | `name`="" | Area input (binary): Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged. |
| `AREA_IN_REAL` | `IN` REAL | `OUT` REAL | `name`="" | Area input (number): Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged. |
| `AREA_OUT_BOOL` | `IN` BOOL | `OUT` BOOL | `name`="" | Area output (binary): Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged. |
| `AREA_OUT_REAL` | `IN` REAL | `OUT` REAL | `name`="" | Area output (number): Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged. |
| `AREA_IN_TEXT` | `IN` TEXT | `OUT` TEXT | `name`="" | Area input (text): as `AREA_IN_BOOL`, for TEXT (a block type port for texts or bundles). |
| `AREA_IN_DATA` | `IN` DATA | `OUT` DATA | `name`="" | Area input (data): as `AREA_IN_BOOL`, for DATA (a block type port for texts or bundles). |
| `AREA_OUT_TEXT` | `IN` TEXT | `OUT` TEXT | `name`="" | Area output (text): as `AREA_OUT_BOOL`, for TEXT (a block type port for texts or bundles). |
| `AREA_OUT_DATA` | `IN` DATA | `OUT` DATA | `name`="" | Area output (data): as `AREA_OUT_BOOL`, for DATA (a block type port for texts or bundles). |
| `FRAME` | – | – | `width`=400, `height`=240, `collapsed`=false | Area: Transparent frame with a large title to label a part of a sheet (e.g. "Outdoor temperature"). The title is the block's comment field; drag the frame by its title or border, resize it at the bottom right corner. Collapsed (button left of the title), the area shows as one block with its area connections as ports and keeps its space. The engine ignores the block. |
| `NOTE` | – | – | `width`=200, `font_size`=12 (px; larger for warnings) | Note: Comment on the canvas. The text is the block's comment field; the engine ignores the block. |
