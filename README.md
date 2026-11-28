# YAAC – Yet Another Automation Canvas

Graphical function block diagram editor (FBD) for Home Assistant. Blocks such as AND, comparators, timers, ramps or PID controllers are wired on a canvas and run in their own engine directly inside Home Assistant – no YAML automations needed.

![Editor](docs/editor.png)

## Features

- **Editor in the HA sidebar:** drag blocks from the library, wire them (type-checked BOOL/REAL), branches, negation on BOOL inputs, feedback loops with one cycle delay, undo/redo, copy/paste, constants directly at inputs.
- **Blocks:** logic, comparison, math (basic; advanced: functions, trigonometry, characteristic curve, dew point), selection, timers (TON/TOF/TP), time of day (clock, time window, weekly schedule, sun), edges, latches (RS/SR), ramp, PT1, PID, average, weather forecast (hourly history + forecast), entity inputs/outputs, notes, page references.
- **Online mode:** live values on all outputs, BOOL wires turn green at 1, status per block, live values on wired inputs, the selected SEL input highlighted. Outputs can be forced (held) and released; forces are not saved.
- **Online tuning:** in online mode a double click opens a block's properties, input constants can be clicked directly. Changes to logic blocks are applied without restart (timers, ramps and latches keep their state) and saved immediately; I/O blocks restart the plan.
- **Manual mode:** every block output can be set to manual (fixed value, saved in the plan, survives restarts; marked "HAND"). Optionally controllable from HA: `switch` "… Hand" and `number`/`switch` "… Handwert". A force takes precedence over manual mode.
- **Outputs as sensors:** any block output can be exposed as `sensor` or `binary_sensor` in HA (free name and unit).
- **Plan management:** create, duplicate, delete, export/import as JSON. New plans always start disabled.
- **Groups, sheets, page references:** navigator with group ▸ plan ▸ sheets (collapsible, drag plans between groups, context menu); signals cross sheets and plans via named page references.
- **Snippets:** save a selection as a reusable block group (stored in HA), insert it from the library by drag or click.
- **Templates:** ready-made snippets shipped with YAAC (presence → comfort/eco, window open → frost protection, window open detection without contact (temperature drop, optionally confirmed by falling humidity), manual change → pause automation, sun shading, distance-based setback, dew-point ventilation), with comments in English or German. Blocks without an entity are marked red after inserting.
- **Arrange:** automatic layout of the selection or sheet; each click tries the next variant.
- **Event or cycle mode** per plan, deadband and minimum interval when writing, substitute value on invalid input.
- **English and German:** the editor and block texts follow the HA user language (German, otherwise English).
- **Climate:** `OUT_REAL` on `climate.*` sets the target temperature; `IN_BOOL` with `match` compares states (e.g. `heat`). Example: `examples/sollwert_aussentemperatur.json`.

![Online mode](docs/online.png)

### Value precedence

| Priority | Source | saved |
| --- | --- | --- |
| 1 | Force (online mode) | no |
| 2 | Manual (editor, online popup or HA entity) | yes |
| 3 | Automatic (computed value) | – |

## Examples

`examples/` contains importable plans (plan list → import JSON):

- `ramp.json` – simple ramp on a test entity.
- `sollwert_aussentemperatur.json` – room setpoint 23 °C at ≤ 6 °C down to 19 °C at ≥ 26 °C outdoor temperature (mean of 12 h history + 12 h forecast), with ramp; manual changes at the thermostat pause the automation for 4 h, writes only in mode `heat`.

## Installation

### HACS (custom repository)

1. HACS → Integrations → menu → *Custom repositories* → `https://github.com/schwabo-deluxe/yaac`, category *Integration*.
2. Install *YAAC* and restart Home Assistant.
3. Settings → Devices & services → *Add integration* → **YAAC**.

### Manual

Copy `custom_components/yaac` to `<config>/custom_components/yaac`, restart HA, add the integration.

**YAAC** then appears in the sidebar (administrators only).

## Write protection for testing

The integration option **"Only write to *.yaac_test_* entities"** (`dev_only_test_entities`, default: on) lets plans write only to entities whose ID contains `yaac_test_`, e.g. `input_number.yaac_test_out`. Other targets are blocked and shown as a warning on the plan. Turn the option off in the integration options for production use.

## Usage (short)

| Action | How |
| --- | --- |
| Insert block | drag from the library |
| Wire | drag from output to input (or vice versa) |
| Properties | double click or Enter |
| Negate BOOL input | double click on the input |
| Pan | middle mouse button or Space + drag |
| Fit | `F` |
| Arrange | `A` or "Anordnen" (click again for the next variant) |
| Save | `Ctrl+S` |
| Force / manual (online) | click an output |
| Manual (editor) | properties → manual mode |
| Add / rename sheet | `+` in the tab bar / double click the tab |
| Move selection to another sheet | tab bar → "Auswahl verschieben nach …" |
| Jump to reference target | click the label below the page reference |
| Save snippet | select blocks → snippet button in the toolbar |
| Insert snippet | library → "Snippets", drag or click |
| Insert template | library → "Templates", drag or click, then pick the entities of the red-marked blocks |

### Groups, plans, sheets, page references

The navigator on the left shows **group ▸ plan ▸ sheets**. The group is set in the plan settings (e.g. "Globale Regelungen", "Raumregelung"). A plan runs on its own; its sheets are just pages for structure.

Drag a plan onto another group to move it (or onto "new group" at the bottom). Right-click a plan for open, rename (also double-click), settings, copy, export, enable/disable and delete; right-click a group for a new plan in it or to rename the group; right-click the empty area for a new plan or import. Renaming and moving do not restart a running plan.

**HA log:** when Home Assistant logged warnings or errors naming an entity of the open plan (e.g. a rejected setpoint), a warning sign appears at the top right of the canvas. Click it for the entries; clicking an entry selects the block using that entity.

Page references connect signals across sheets and plans: `REF_OUT` (`---|>`) publishes a value under a name, every `REF_IN` (`|>---`) with the same name receives it. A name may have only one `REF_OUT`. If no source is running, the input is invalid.

## Development

```
frontend/              Lit + TypeScript, Vite (builds into custom_components/yaac/frontend/)
custom_components/yaac/
  engine/, blocks/     HA-free engine and blocks (pytest, FakeClock)
  websocket.py, ...    thin HA layer
tests/engine           engine tests          → pytest
tests/integration      HA integration tests  → scripts/test-ha.ps1
```

- Frontend: `cd frontend && npm ci && npm test && npm run build`, dev page with mock backend: `npm run dev`.
- Python: `pytest`, `ruff check .`, `mypy`.
- Regenerate the catalog for frontend tests: `python scripts/export_catalog.py`.

Architecture and phases: [PROJECT_PLAN.md](PROJECT_PLAN.md), changes: [CHANGELOG.md](CHANGELOG.md).

## Status

Draft / pre-release (0.x). Formats and blocks may still change; export plans before updating.

## License

[MIT](LICENSE)
