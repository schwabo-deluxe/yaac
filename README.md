<p align="center"><img src="custom_components/yaac/brand/logo@2x.png" alt="YAAC" width="360"></p>

# YAAC – Yet Another Automation Canvas

[![HACS](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz/)
[![CI](https://github.com/schwabo-deluxe/yaac/actions/workflows/ci.yml/badge.svg)](https://github.com/schwabo-deluxe/yaac/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Graphical function block diagram editor for Home Assistant. Wire blocks such as AND, timers, ramps, PID controllers, house modes or blind automation on a canvas; they run in YAAC's own engine inside Home Assistant, with live values, backtest and simulation – no YAML automations needed.

![A house mode plan in the YAAC editor](docs/editor.png)

## Highlights

- [Central controls](docs/central-controls.md): all blinds up, wind and frost protection, a heating offset or eco for the whole house from one block, with a target table over all plans.
- [Blind automation](docs/templates.md#blinds-block-all-blinds-of-a-room-in-one-block): sun protection with slats, window geometry, heat and winter mode, learning.
- [Templates in action](docs/templates.md#templates-in-action): window open detection, manual override, sun shading and evening light as ready-made plans.
- [Energy](docs/energy.md): PV surplus, load priorities, prices and planners for heat pump, EV and battery ([planner reference](docs/energy-planner.md)).
- [Safe outputs and diagnostics](docs/operations.md#safe-outputs): fallback values, event log with logbook, repairs, [Python blocks](docs/operations.md#python-code-blocks).
- [Block manuals](docs/operations.md#block-documentation): every block has a manual page behind `?` in its properties.
- [Plan versions and backup](docs/update-flow.md): restore old versions, back up and roll back plans.
- [Writing plans with an LLM](docs/llm-plan-authoring.md) and [extending YAAC](docs/extensions.md) from other integrations.

## Installation

**HACS (recommended)** – YAAC is in the default HACS store.

1. Open HACS, search for *YAAC* and download it (or use the button below).
2. Restart Home Assistant.
3. Settings → Devices & services → *Add integration* → **YAAC**.

[![Open your Home Assistant instance and open the repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=schwabo-deluxe&repository=yaac&category=integration)
[![Open your Home Assistant instance and start setting up YAAC.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=yaac)

**Manual:** copy `custom_components/yaac` to `<config>/custom_components/yaac`, restart Home Assistant and add the integration.

Requires Home Assistant 2024.12 or newer. YAAC appears in the sidebar for administrators. To remove YAAC see [Removal](docs/operations.md#removal).

## Quick start

1. Open **YAAC** in the sidebar and click **New**. New plans start disabled.
2. Drag blocks from the library onto the sheet, or insert a ready-made template (library → Templates, e.g. *Window open detection*, *House mode*, *Blind automation*). Click an output to add the next block already wired.
3. Set entities and constants in the properties (double click), then **Save**.
4. Switch to **Online** to see live values, and start the plan with **Start**.

Test before you write: run a plan over the recorder history (**Backtest**) or in a sandbox (**Simulation**, beta) without touching any entity; both are in the menu that opens when you click the YAAC logo. Importable examples are in [`examples/`](examples/) (plan list → import JSON). To have an LLM write a plan for you, give it [docs/llm-plan-authoring.md](docs/llm-plan-authoring.md).

## What it does

**Logic editor**
- Typed wires (BOOL/REAL/TEXT/DATA), feedback loops, undo/redo, copy/paste, constants right at the inputs, automatic layout (Arrange), snippets and your own block types ("My blocks").
- Plans with groups, sheets and page references across sheets and plans; versions with restore; export/import as JSON.
- Online mode with live values, forcing, manual mode per output and tuning without a restart; backtest, simulation and test signals.
- Python code blocks (opt-in), event or cycle mode per plan, states retained across restarts.
- English and German, dark and light theme, usable on phones and tablets.

**Block library** (about 150 block types, each with a manual page via `?` in its properties)
- Logic, comparison, math, conversion and selection: `AND`, `RS`, `GT`, `ADD`, `SEL`, `INTERP`, `DEWPOINT`, ...
- Timers and time: `TON`, `TOF`, `TP`, `TAPS`, `SEQ`, `SCHEDULE`, `SUN`, `CLOCK`, `TIME_WINDOW`, `DATE_PLAN` (own calendar with dated events).
- Control: `PID`, `PWM`, `HYST`, `RAMP`, `PT1`, `PREHEAT`, `HEAT_BOOST`, `HVAC_MODE`, `HAND_OVERRIDE`, learning blocks (`SETPOINT_LEARN`, `SHADE_LEARN`).
- Inputs/outputs: entities, climate, lights (`LIGHT_CTRL`, `COLOR`, `RGBWW`), covers, any action (`OUT_DATA`), questions to your phone (`ASK`), weather and PV forecasts (`FORECAST`).
- Network: HTTP, MQTT, UDP, TCP, WebSocket, webhooks, pollers and Modbus (`NET_*`).
- Random blocks for presence simulation, Python code (`PY`).

**Room and house automation**
- `HOUSE_MODE` (present, away, sleep, vacation, guests, own modes), driven by `CALENDAR`, presence and `DIST_MODE` (distance of the residents); `SETPOINT_MODE` turns the mode into room setpoints.
- `LIGHT_CTRL`: the light of a room in one block (scenes, presence or motion, lux check, optional presence override that restores the previous light state afterwards); `LIGHT_SCENES` and `IN_LIGHT` supply scenes and the light state.
- `LAMP` and `LIGHT_SCENE_MGR`: scenes for lamps shared between rooms and plans. `LAMP` is the single writer of one lamp (claims by priority, hand pause, base state, fade); `LIGHT_SCENE_MGR` holds the scenes (automatic by presence, house mode and lux, manual scenes with select, `scene.*` entities and timeout, time scenes with brightness / colour curves over the clock or the sunset, a change at the lamp learned into the scene) and sends claims to the lamps over the central bus.
- `BLINDS`: sun protection with slats, window geometry, heat and winter mode, wind guard, door and privacy handling, with `FACADE` and `CFG` settings.
- [Central controls](docs/central-controls.md): `CENTRAL_SHADE` (blinds) and `CENTRAL_HEAT` (heating offset, forced mode, end manual pauses) command many rooms and plans from one block, picked in a target table, without wires and without changing the room plans.
- Floor heating on Shelly devices with a fallback if Home Assistant stops, and wall-thermostat templates.

**Energy**
- PV surplus and load priorities, energy and cost counters, dynamic prices and cheapest hours, §14a limit, Shelly Pro 3EM templates, planners for heat pump, EV and battery. See [docs/energy.md](docs/energy.md).

**Safety and diagnostics**
- Plans are checked on save; a plan that fails keeps its last working version running.
- Safe outputs: fallback and stop values, safety values, unavailable targets handled. Data checks on inputs (`VALID`, stale detection, hold on unavailable).
- Write protection for testing, event log with logbook, repairs for dead sensors and failed writes, heartbeat and watchdog, push on plan errors, diagnostics download.

**Home Assistant integration**
- Any block output as `sensor`, `binary_sensor`, `switch`, `number` or `select` entity; devices per plan or one YAAC device.
- Actions: `yaac.reload`, `yaac.backup_plans`, `yaac.restore_plans`, `yaac.set_house_mode`, `yaac.house_mode_auto`, `yaac.shelly_*` (floor heating script provisioning). Details in [Actions](docs/operations.md#actions).
- Dashboard card `yaac-house-card` for the house mode (added to your dashboards automatically):

  ![House mode card](docs/house-card.png)

## Documentation

| Topic | Where |
| --- | --- |
| Complete feature list | [docs/features.md](docs/features.md) |
| Central controls (blinds, heating) | [docs/central-controls.md](docs/central-controls.md) |
| Using the editor (shortcuts, touch, groups, sheets) | [docs/usage.md](docs/usage.md) |
| Templates, blind automation, example plans | [docs/templates.md](docs/templates.md) |
| Energy blocks and planners | [docs/energy.md](docs/energy.md), [docs/energy-planner.md](docs/energy-planner.md) |
| Safe outputs, entities, Python blocks, diagnostics, repairs, troubleshooting | [docs/operations.md](docs/operations.md) |
| Updates, plan backup, rollback, pinning a version | [docs/update-flow.md](docs/update-flow.md) |
| Extending YAAC from other integrations | [docs/extensions.md](docs/extensions.md) |
| Writing plans with an LLM | [docs/llm-plan-authoring.md](docs/llm-plan-authoring.md) |
| Development, tests, status | [docs/development.md](docs/development.md), [CONTRIBUTING.md](CONTRIBUTING.md) |
| Changes | [CHANGELOG.md](CHANGELOG.md) |

Pre-release (0.x): formats and blocks may still change, so export your plans before updating. Security: [SECURITY.md](SECURITY.md). License: [MIT](LICENSE).
