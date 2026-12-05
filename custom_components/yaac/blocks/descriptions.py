# ruff: noqa: E501  (text data)
"""User-facing block descriptions shown in the editor.

English is the primary language (this file), German the secondary one (``descriptions_de``).
``ports`` covers inputs, outputs and params; COMMON_PORTS fills generic names.
A test checks that every registered type and every port/param is described in both languages.
"""

from __future__ import annotations

from typing import Any

from . import descriptions_de

LANGUAGES = ("en", "de")

COMMON_PORTS: dict[str, str] = {
    "IN": "Input",
    "IN1": "Input 1",
    "IN2": "Input 2",
    "IN3": "Input 3",
    "IN4": "Input 4",
    "IN5": "Input 5",
    "IN6": "Input 6",
    "IN7": "Input 7",
    "IN8": "Input 8",
    "OUT": "Result",
    "Q": "Output",
    "ET": "Elapsed time in seconds",
    "PT": "Preset time in seconds",
    "entity_id": "Home Assistant entity",
    "attribute": "Read this attribute instead of the state (empty = state); name.N = element N of a list attribute, e.g. hs_color.0 = hue",
    "match": "IN_BOOL only: 1 if the text is equal (e.g. heat), else 0; empty = normal",
    "service": "Service used for writing, e.g. `light.turn_on` (empty = by domain)",
    "fallback": "Value written when the input turns invalid (empty = hold the last value)",
    "step_s": "Calculation step in seconds (at least 0.01) while the output is moving "
    "(empty = automatic: PT1 T/50, ramp 1/100 of the remaining time, 1–60 s)",
}

_NET_COMMON_NO_DEV = (
    "Sends only when IN changes (mode change) and on a rising edge of TRIG, also with the same "
    "value (mode trigger: only then). Never waits: the answer arrives later and becomes OK, "
    "STATUS and RESPONSE; a failed send shows as block error with the text in RESPONSE. The "
    "last sent value is retained: after a restart only a different value is sent. An unwired "
    "IN sends nothing. In a "
    "backtest or simulation nothing is sent: the sends are recorded and RESPONSE is "
    '`{"simulated": true}`.'
)
_NET_COMMON = _NET_COMMON_NO_DEV + " In dev mode the block is blocked (no network)."
_NET_PORTS: dict[str, str] = {
    "IN": "Value to send (data or text)",
    "TRIG": "Rising edge sends IN again, also unchanged",
    "OK": "The last send worked",
    "mode": "change = send every change of IN, trigger = send only on a rising edge of TRIG",
    "min_interval_s": "Minimum time between two sends in seconds (a newer value waits)",
}

_NET_IN_COMMON = (
    "Every message is an event on OUT (the blocks wired to it run again even when it "
    "equals the one before); the mode decides what happens with messages that arrive at "
    "once or while the block is busy (gap_s), like a message channel input. Payload size and "
    "messages per second are limited; dropped messages are counted on DROPPED. Invalid until "
    "the first message; nothing is received while the plan is stopped or the sheet is off. "
    "Also listens in dev mode. In a simulation or backtest nothing is received: hand "
    "values, signals and scenarios are the messages."
)
_NET_IN_PORTS: dict[str, str] = {
    "OUT": "Message delivered last: JSON as data, else text (see decode)",
    "DROPPED": "Messages dropped since the start (sender not allowed, too large, rate "
    "limit, cannot be decoded)",
    "decode": "How the payload becomes OUT: auto = JSON if it parses, else text; text = "
    "always text (UTF-8); json = only JSON, anything else is dropped; hex = the bytes as hex "
    "digits",
    "rate_per_s": "Most messages per second (more are dropped and counted)",
    "mode": "What happens with several messages at once or while busy: latest = only the newest message counts, of several at once only the last arrives (default); fifo = every message in arrival order, each in a computation of its own, none is lost (up to max_queue); pipeline = like fifo, but the next message only gap_s seconds after the previous one, the others wait; first = keep the first message, drop all others that arrive within gap_s; last_pending = while busy (gap_s) keep only the newest waiting message and deliver it when free",
    "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending; not used by latest and fifo). 0 = busy only for messages that arrive at the same moment",
    "max_queue": "Most waiting messages (fifo, pipeline, 1–1000). When full, the oldest is dropped and the block shows an error until the queue is empty again",
}

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    # -- io -------------------------------------------------------------------
    "NOTE": {
        "title": "Note",
        "text": "Comment on the canvas. The text is the block's comment field; the engine ignores the block.",
        "ports": {
            "width": "Width of the note in pixels",
            "font_size": "Font size in pixels (12 = normal); larger for warnings that must "
            "not be missed",
        },
    },
    "FRAME": {
        "title": "Area",
        "text": 'Transparent frame with a large title to label a part of a sheet (e.g. "Outdoor temperature"). The title is the block\'s comment field; drag the frame by its title or border, resize it at the bottom right corner. Collapsed (button left of the title), the area shows as one block with its area connections as ports and keeps its space. The engine ignores the block.',
        "ports": {
            "width": "Width of the area in pixels",
            "height": "Height of the area in pixels",
            "collapsed": "Shown collapsed as one block (contents hidden)",
        },
    },
    "AREA_IN_REAL": {
        "title": "Area input (number)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_BOOL": {
        "title": "Area input (binary)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_TEXT": {
        "title": "Area input (text)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_DATA": {
        "title": "Area input (data)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_REAL": {
        "title": "Area output (number)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_BOOL": {
        "title": "Area output (binary)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_TEXT": {
        "title": "Area output (text)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_DATA": {
        "title": "Area output (data)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "REF_OUT_REAL": {
        "title": "Page reference out (number)",
        "text": "Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing.",
        "ports": {
            "IN": "Published value",
            "name": "Name of the reference, unique across plans",
        },
    },
    "JUMP_OUT_REAL": {
        "title": "Jump mark out (number)",
        "text": "Takes IN under a name inside this plan. Every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire: the value arrives in the same computation, text and data keep their value, and a loop through jump marks needs a delay marker like any loop. The name is unique in the plan (other plans may use it too); a second source with the same name is an error.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_REAL": {
        "title": "Jump mark in (number)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_BOOL": {
        "title": "Jump mark out (binary)",
        "text": "Takes IN under a name inside this plan. Every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire: the value arrives in the same computation, text and data keep their value, and a loop through jump marks needs a delay marker like any loop. The name is unique in the plan (other plans may use it too); a second source with the same name is an error.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_BOOL": {
        "title": "Jump mark in (binary)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_TEXT": {
        "title": "Jump mark out (text)",
        "text": "Takes IN under a name inside this plan. Every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire: the value arrives in the same computation, text and data keep their value, and a loop through jump marks needs a delay marker like any loop. The name is unique in the plan (other plans may use it too); a second source with the same name is an error.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_TEXT": {
        "title": "Jump mark in (text)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_DATA": {
        "title": "Jump mark out (data)",
        "text": "Takes IN under a name inside this plan. Every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire: the value arrives in the same computation, text and data keep their value, and a loop through jump marks needs a delay marker like any loop. The name is unique in the plan (other plans may use it too); a second source with the same name is an error.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_DATA": {
        "title": "Jump mark in (data)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "REF_OUT_BOOL": {
        "title": "Page reference out (binary)",
        "text": "Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing.",
        "ports": {
            "IN": "Published value",
            "name": "Name of the reference, unique across plans",
        },
    },
    "REF_IN_REAL": {
        "title": "Page reference in (number)",
        "text": "Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid (e.g. 0 for an optional offset that is added to a setpoint).",
        "ports": {
            "OUT": "Value of the reference",
            "name": "Name of the reference",
            "default": "Value while there is no valid source (empty = OUT invalid)",
        },
    },
    "REF_IN_BOOL": {
        "title": "Page reference in (binary)",
        "text": "Delivers the value of the page reference output with the same name. Without a running source OUT is invalid. "
        "In a plan in cycle mode a pulse that goes back before the next cycle is still seen for one cycle.",
        "ports": {"OUT": "Value of the reference", "name": "Name of the reference"},
    },
    "REF_OUT_TEXT": {
        "title": "Message channel out (text)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name (e.g. one notification channel for all plans). Only changes are sent: not the value at the plan start and not an invalid value. The same message twice in a row is sent once; an output wired directly to a message channel input forwards every message that input delivers.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_OUT_DATA": {
        "title": "Message channel out (data)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name (e.g. one notification channel for all plans). Only changes are sent: not the value at the plan start and not an invalid value. The same message twice in a row is sent once; an output wired directly to a message channel input forwards every message that input delivers.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_IN_TEXT": {
        "title": "Message channel in (text)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. Invalid until the first message after the plan start. The mode decides what happens with messages that arrive at the same time or while the input is still busy with the previous one (busy time gap_s): latest keeps only the newest, fifo and pipeline deliver every message one after the other, first and last_pending drop messages while busy. Every delivered message is an event: the blocks wired to OUT run again even when it equals the one before. Waiting messages are not kept: they are dropped when the plan stops or the sheet is switched off, and nothing arrives while it is stopped or off.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with several messages at once or while busy: latest = only the newest message counts, of several at once only the last arrives (default); fifo = every message in arrival order, each in a computation of its own, none is lost (up to max_queue); pipeline = like fifo, but the next message only gap_s seconds after the previous one, the others wait; first = keep the first message, drop all others that arrive within gap_s; last_pending = while busy (gap_s) keep only the newest waiting message and deliver it when free",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending; not used by latest and fifo). 0 = busy only for messages that arrive at the same moment",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000). When full, the oldest is dropped and the block shows an error until the queue is empty again",
        },
    },
    "REF_IN_DATA": {
        "title": "Message channel in (data)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. Invalid until the first message after the plan start. The mode decides what happens with messages that arrive at the same time or while the input is still busy with the previous one (busy time gap_s): latest keeps only the newest, fifo and pipeline deliver every message one after the other, first and last_pending drop messages while busy. Every delivered message is an event: the blocks wired to OUT run again even when it equals the one before. Waiting messages are not kept: they are dropped when the plan stops or the sheet is switched off, and nothing arrives while it is stopped or off.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with several messages at once or while busy: latest = only the newest message counts, of several at once only the last arrives (default); fifo = every message in arrival order, each in a computation of its own, none is lost (up to max_queue); pipeline = like fifo, but the next message only gap_s seconds after the previous one, the others wait; first = keep the first message, drop all others that arrive within gap_s; last_pending = while busy (gap_s) keep only the newest waiting message and deliver it when free",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending; not used by latest and fifo). 0 = busy only for messages that arrive at the same moment",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000). When full, the oldest is dropped and the block shows an error until the queue is empty again",
        },
    },
    "CONST": {
        "title": "Constant (number)",
        "text": "Delivers a fixed number.",
        "ports": {"value": "Output value"},
    },
    "CONST_BOOL": {
        "title": "Constant (binary)",
        "text": "Delivers a fixed truth value.",
        "ports": {"value": "Output value (on/off)"},
    },
    "CONST_DATA": {
        "title": "Constant (data)",
        "text": "Delivers a fixed DATA value: a dict or list, entered as JSON or YAML, e.g. "
        "the data of a light scene (`rgb_color: [255, 120, 0]`, `brightness_pct: 40`).",
        "ports": {"value": "Output value (JSON or YAML)"},
    },
    "FACADE": {
        "title": "Balcony / facade",
        "text": "The geometry of a facade and its balcony as DATA for the blind template. FACADE carries the facade only (`facade_az` if set and the windows): wire it to the `facade` input of blinds without a balcony in front. BALCONY (port id OUT, as in the first version) adds the balcony's ceiling and side walls: wire it to the blinds behind the balcony. A facade without a balcony leaves the balcony section at 0. All lengths in metres; reference point: the inner face of the LEFT balcony wall (seen from inside looking out) at the glass plane, on the floor; x runs to the right along the facade. The properties draw it (top view, view from inside or side cut) and preview the sun on the glass for a date and time: the lit part of each window and its share, computed like the template's `lit` output. The windows are numbered in the order of the list (1 = first, shown in the table and the drawings): set a blind block's `window` input to that number and it takes its glass from here. Removing or reordering windows renumbers the ones after it.",
        "ports": {
            "OUT": "BALCONY: the facade with the balcony geometry: ovh_depth, ovh_height, wall_l_depth, wall_l_height, wall_r_x, wall_r_depth, wall_r_height, facade_az (if set) and windows",
            "FACADE": "The facade only: facade_az (if set) and windows, no balcony geometry",
            "facade_az": "The facade faces azimuth (°), e.g. 180 = south; empty = the blinds use the facade_az of their settings",
            "ovh_depth": "Balcony ceiling: glass plane to its front edge (m); 0 = no ceiling",
            "ovh_height": "Balcony ceiling: underside at the front edge above the floor (m); 0 = at the top of the glass",
            "wall_l_depth": "Left wall: how far it reaches out from the glass plane (m); 0 = no wall",
            "wall_l_height": "Left wall: height above the floor (m); 0 = higher than the windows",
            "wall_r_x": "Right wall: its inner face from the reference corner (m)",
            "wall_r_depth": "Right wall: how far it reaches out from the glass plane (m); 0 = no wall",
            "wall_r_height": "Right wall: height above the floor (m), e.g. 1.0 for a railing; 0 = higher than the windows",
            "windows": "Windows, numbered 1, 2, … in this order (the blinds' `window` input): name, win_x (left glass edge), win_w (glass width), win_bottom, win_top (m)",
        },
    },
    "CFG": {
        "title": "Settings",
        "text": "Settings of one kind as one DATA value: `kind` selects the schema (Blind, Power balance, Load …), every setting has its default and the properties show them in groups, mark what deviates and store only that. A preset (where the kind has some) sets a group of values at once; values set here win over it. OUT is flat and holds the effective value of every setting of the kind. Wire it to the `cfg` input of the blinds (blind template) or to the `CFG` input of energy blocks; there a value set on the block itself wins over the Settings block, and the defaults fill what is missing. One Settings block can feed many blocks (a facade, all loads).",
        "ports": {
            "kind": "Kind of settings (schema): which settings this block has and which blocks read them",
            "preset": "Preset of the kind (e.g. the blind type): sets a group of values; every value can still be set on its own; empty = the defaults",
            "OUT": "All settings of the kind as one flat DATA value {key: value} (effective values)",
        },
    },
    "POWER_BALANCE": {
        "title": "Power balance",
        "text": "PV surplus and budget for a chain of surplus loads, from the grid meter (e.g. the total power of a Shelly Pro 3EM). Sign convention: grid power + = import, − = export; battery + = charging, − = discharging (inverting is a setting, `invert` / `bat_invert`). RAW = export + ALREADY (what the controlled loads draw now, so switching them does not change the balance) + the counted share of the battery charging power − discharging power (unless allowed) − RESERVE. SURPLUS is its moving average over `avg_s` (the sum is averaged, so a load switching on raises ALREADY at once and GRID a moment later without a dip). BUDGET = max(SURPLUS, 0) + IMPORT_MAX, where IMPORT_MAX is capped at LIMIT_W while the §14a signal LIMIT is on (only the grid power of the controlled loads counts; household demand is not limited). Wire BUDGET to the first Load (surplus switch) of the chain and the sum of all P_ON back to ALREADY with a delayed wire, or a meter per load. GRID invalid or unchanged for `stale_s`: VALID false, SURPLUS, RAW and BUDGET invalid (loads shed after their delays). Settings come from a Settings block of kind Power balance at CFG; a value set here wins.",
        "ports": {
            "GRID": "Grid power (W): + import, − export (the meter's total power)",
            "ALREADY": "Power the controlled loads draw now (W): the sum of their P_ON (delayed wire) or of their meters",
            "BAT": "Battery power (W): + charging, − discharging; unwired = no battery",
            "RESERVE": "Power kept free (W): stays as export or for the battery",
            "IMPORT_MAX": "Grid import the loads may use on top of the surplus (W), e.g. while the price is cheap; 0 = surplus only",
            "LIMIT": "§14a signal active (control box contact): the import part is capped at LIMIT_W",
            "LIMIT_W": "Grid power allowed for the controlled loads while LIMIT is on (W). Default 4200 W = 4.2 kW per device; with an EMS the guaranteed power is the pooled sum formula (4.2 kW + (n−1) × factor × 4.2 kW), not 4.2 kW per device",
            "CFG": "Settings (Settings block of kind Power balance); a value set on this block wins",
            "SURPLUS": "Smoothed surplus (W), may be negative",
            "RAW": "Surplus without smoothing (W)",
            "BUDGET": "Power available for the load chain (W, ≥ 0): surplus plus allowed import",
            "EXPORT": "Feeding in: on at the threshold thresh_w, off at 0",
            "IMPORT": "Drawing from the grid: on at the threshold thresh_w, off at 0",
            "VALID": "GRID is valid (not missing, not stale)",
        },
    },
    "LOAD_SWITCH": {
        "title": "Load (surplus switch)",
        "text": "Switches one load of a priority chain by the budget: on when BUDGET covers P for `on_delay_s`, off when it is short by more than `hyst_w` for `off_delay_s`, with minimum on and off times. REST = BUDGET − P_ON goes to the BUDGET of the next (lower-priority) load, so the order of the chain is the priority: a higher load that needs the power takes it, the lower ones shed after their delays. BUDGET includes what the chain draws now (Power balance adds it back via ALREADY), so a running load does not switch itself off. EN false switches off at once (thermostat, tank full, time window); FORCE switches on regardless of the budget (cheap price, manual) but waits for the minimum off time. LIMIT (§14a) caps the load to max(BUDGET, LIMIT_W), also with FORCE: a load above it switches off at once, without delays or minimum times. With `measured` the measured power P_ACT counts for REST and P_ON while on (unwired P_ACT = not measured, P counts). An invalid BUDGET counts as 0 W: the load sheds after its delays and REST is invalid; a missing value never switches a load on. Settings come from a Settings block of kind Load at CFG (one for the whole chain); a value set here wins.",
        "ports": {
            "BUDGET": "Power available for this and all lower loads (W), from Power balance or the REST of the load before",
            "P": "Nominal power of the load (W)",
            "P_ACT": "Measured power of the load (W), used only with the setting measured; unwired (−1) = not measured, P counts",
            "EN": "The load may run (thermostat, time window, tank not full); false = off at once",
            "FORCE": "On regardless of the budget (cheap price, manual, comfort); minimum off time and LIMIT still apply",
            "LIMIT": "§14a limit active: the load may draw at most max(BUDGET, LIMIT_W), above it off at once (also with FORCE)",
            "LIMIT_W": "Grid power allowed for the load while LIMIT (W)",
            "CFG": "Settings (Settings block of kind Load); a value set on this block wins",
            "Q": "Switch the load on",
            "REST": "Budget for the next load (W): BUDGET − P_ON, while waiting to switch on BUDGET − P (the load reserves its power, so lower loads do not take it); may be negative",
            "P_ON": "Power this load draws by the plan (W): P (or P_ACT with measured) while on, else 0; sum them into ALREADY of Power balance",
        },
    },
    "ENERGY_COUNTER": {
        "title": "Energy and cost counter",
        "text": "Integrates the power P (W) to energy (kWh) and, with PRICE (ct/kWh), to costs (currency units = ct / 100): since the last reset (E, COST), since local midnight (E_DAY, COST_DAY) and for the previous day (E_PREV, COST_PREV; invalid until one day change has passed). The power and price of the last update hold until the next one; nothing is counted while P is invalid or EN is false, an invalid price counts energy without cost. `count`: both = signed sum, positive = only import (positive power), negative = only export (the amount of negative power). A rising RESET clears everything (the first value after a start is only the reference). Kept across a restart; time while HA was down is not counted. Updates every `step_s` and at midnight; unlike the HA helpers it also works in a backtest.",
        "ports": {
            "P": "Power (W); grid power: + import, − export",
            "PRICE": "Price (ct/kWh); invalid = energy without cost",
            "EN": "Count (false = pause)",
            "RESET": "Rising edge clears all values",
            "E": "Energy since the last reset (kWh)",
            "COST": "Cost since the last reset (currency units)",
            "E_DAY": "Energy since local midnight (kWh)",
            "COST_DAY": "Cost since local midnight (currency units)",
            "E_PREV": "Energy of the previous day (kWh)",
            "COST_PREV": "Cost of the previous day (currency units)",
            "count": "What counts: both (signed), positive (import only) or negative (export only, as a positive amount)",
            "step_s": "Update interval of the outputs (s)",
        },
    },
    "PRICES": {
        "title": "Electricity prices",
        "text": "Dynamic electricity prices of today and tomorrow (Tibber, Nord Pool, EPEX Spot, ENTSO-E, aWATTar, Octopus … as a sensor) as one compact series in ct/kWh (SERIES: {t0, step, v}, 15-minute, half-hourly or hourly, from local midnight). `source` auto: a Tibber or Nord Pool (core) sensor is read through its action (Nord Pool in 15-minute resolution), any other sensor from its attributes (`attribute` empty = the known names such as data, prices_today/prices_tomorrow, raw_today/raw_tomorrow, today/tomorrow, forecast, rates). `factor` converts the raw value to ct/kWh (empty = from the unit: /MWh × 0.1, €/kWh × 100). All-in price NOW = (spot + adder + adder_program) × (1 + vat_pct/100); SPOT and NEGATIVE use the market price alone. Fetched every `refresh_min` minutes on the clock; a failed fetch keeps the series. In a backtest the recorded sensor state is the series, with tomorrow known from 13:00 (Nord Pool and Tibber data are not recorded). Only Tibber and Nord Pool core shapes are verified against the HA code; other attribute formats are parsed generically.",
        "ports": {
            "NOW": "All-in price of the current slot (ct/kWh)",
            "SPOT": "Market price of the current slot (ct/kWh, before adders and VAT)",
            "SPOT_SERIES": "Market price series from local midnight as {t0, step, v} (ct/kWh, before adders and VAT; to the planners' SPOT_SERIES)",
            "SERIES": "All-in prices from local midnight as {t0, step, v} (ct/kWh; null = unknown)",
            "MIN": "Lowest all-in price of today (ct/kWh)",
            "MAX": "Highest all-in price of today (ct/kWh)",
            "AVG": "Mean all-in price of today (ct/kWh)",
            "TOMORROW": "Prices for tomorrow are known",
            "NEGATIVE": "The market price is negative now",
            "VALID": "The current slot has a price",
            "entity_id": "Price sensor (Tibber, Nord Pool, EPEX Spot, ENTSO-E …)",
            "source": "auto (Tibber/Nord Pool action by the integration, else attributes), attribute, tibber or nordpool",
            "attribute": "Attribute(s) with the price list, comma-separated (today, tomorrow); empty = the known names",
            "select": "Tibber home or Nord Pool area (e.g. DE-LU); empty = the first one",
            "factor": "Raw value × factor = ct/kWh; empty = from the unit",
            "adder": "Added before VAT, e.g. grid fee and levies (ct/kWh)",
            "adder_program": "Time-dependent adder in SCHEDULE syntax, e.g. Mo-So 17:00=5; Mo-So 21:00=0 (ct/kWh)",
            "vat_pct": "VAT on price and adders (%)",
            "refresh_min": "Fetch interval (min), on the clock",
        },
    },
    "PRICE_WINDOW": {
        "title": "Cheapest hours",
        "text": "Switches a load on for DURATION hours in the cheapest chunks of a daily window (e.g. dishwasher, pool pump, a heating rod). SERIES: price series from PRICES. The period is the window (`from`-`until`, local time; both empty = the calendar day, `until` before `from` = over midnight) that contains now; outside it ACTIVE is false and PLAN/START describe the next period. Time already run in the period counts, the rest goes to the cheapest remaining chunks (`slot_min` 15/30/60 min, at least the series step). `contiguous`: one run of consecutive chunks with the lowest mean, kept once started. `max_price`: chunks above it are not used; chunks without a price (tomorrow not known yet) only with `ensure`, ranked after known ones and as late as possible, so the load still runs. `free_below`: also active whenever the price is at or below it. Settings from a Settings block (kind price_window) at CFG, a value set on the block wins. Retains the time run in the period.",
        "ports": {
            "SERIES": "Price series {t0, step, v} (ct/kWh), e.g. PRICES.SERIES",
            "DURATION": "Run time wanted per period (h)",
            "EN": "Enable (false = never active)",
            "CFG": "Settings (Settings block, kind price_window)",
            "ACTIVE": "Run the load now",
            "RANK": "Rank of the current chunk by price among the rest of the period (1 = cheapest)",
            "PRICE": "Mean price of the current chunk (ct/kWh)",
            "START": "Start of the next or current selected chunk (local time as decimal hour, 13.5 = 13:30)",
            "REMAIN": "Run time still needed in this period (h)",
            "PLAN": "Chunks of the rest of the period as {t0, step, p (prices), sel (selected), now}",
            "VALID": "The current chunk has a price",
            "from": "Window start (HH:MM); empty = midnight",
            "until": "Window end (HH:MM); empty or equal to from = 24 h",
            "slot_min": "Chunk length (min): 15, 30 or 60",
            "contiguous": "Run in one block of consecutive chunks",
            "max_price": "Never run in chunks above this price (ct/kWh); empty = no limit",
            "free_below": "Also run whenever the price is at or below this (ct/kWh); empty = off",
            "ensure": "Use chunks without a known price so the run time is reached",
        },
    },
    "UNPACK": {
        "title": "Unbundle",
        "text": "Takes a bundle apart (the opposite of Bundle): one output per key. `keys` lists "
        "the keys to take out, separated by commas, optionally with a type (`pos_left, shade:BOOL, "
        "why:TEXT`; REAL, BOOL, INT or TEXT, default REAL); each output has the name of its key "
        "and can be wired and exposed like any output. A missing key or a null is an invalid "
        "output. Up to 16 keys.",
        "ports": {
            "IN": "The bundle {key: value}",
            "keys": "Keys to take out: name or name:TYPE, separated by commas",
        },
    },
    "PACK": {
        "title": "Bundle",
        "text": "Bundles several values into one DATA dict, so one wire carries them all (e.g. the room sensors of the blind template as its `env` input). `keys` names the inputs in order, separated by commas (`elev, az, sun`); an input without a name keeps its port name (IN4). An invalid input becomes the key with null (the receiver decides what that means); an unwired input is its constant. Use + / − to add or remove inputs (up to 16).",
        "ports": {
            "IN1": "Value 1 (its key: the 1. name in keys)",
            "IN2": "Value 2 (its key: the 2. name in keys)",
            "IN3": "Value 3 (its key: the 3. name in keys)",
            "IN4": "Value 4 (its key: the 4. name in keys)",
            "IN5": "Value 5 (its key: the 5. name in keys)",
            "IN6": "Value 6 (its key: the 6. name in keys)",
            "IN7": "Value 7 (its key: the 7. name in keys)",
            "IN8": "Value 8 (its key: the 8. name in keys)",
            "IN9": "Value 9 (its key: the 9. name in keys)",
            "IN10": "Value 10 (its key: the 10. name in keys)",
            "IN11": "Value 11 (its key: the 11. name in keys)",
            "IN12": "Value 12 (its key: the 12. name in keys)",
            "IN13": "Value 13 (its key: the 13. name in keys)",
            "IN14": "Value 14 (its key: the 14. name in keys)",
            "IN15": "Value 15 (its key: the 15. name in keys)",
            "IN16": "Value 16 (its key: the 16. name in keys)",
            "OUT": "The values as {key: value}",
            "keys": "Names of the inputs in order, separated by commas, e.g. elev, az, sun",
        },
    },
    "COLOR": {
        "title": "Color",
        "text": "Mixes a color from red, green and blue (0–255 each). Unwired channels are constants, set with the color mixer in the properties (picker, sliders, hex code); the block shows the color as a swatch, online the current one. Channels are clamped to 0–255 and rounded. RGB is ready for `light.turn_on` (via `OUT_DATA` or a Python block), HEX is the color as text (`#ff8000`). An invalid channel makes all outputs invalid.",
        "ports": {
            "R": "Red 0–255",
            "G": "Green 0–255",
            "B": "Blue 0–255",
            "RO": "Red, clamped to 0–255 and rounded",
            "GO": "Green, clamped to 0–255 and rounded",
            "BO": "Blue, clamped to 0–255 and rounded",
            "RGB": 'Light data `{"rgb_color": [r, g, b]}`',
            "HEX": "Color as text `#rrggbb`",
        },
    },
    "RGBWW": {
        "title": "RGBWW light color",
        "text": "Mixes a light color from red, green, blue, cold white and warm white (0–255 each) plus a brightness in % (0–100), for lights with RGBWW color mode. Unwired channels are constants, set with the color mixer in the properties (picker and hex code for RGB, sliders for every channel); the block shows an approximation of the light as a swatch, online the current one. Channels are clamped and rounded. LIGHT is ready for `light.turn_on` (via `OUT_DATA` or a Python block), HEX is the RGB part as text (`#ff8000`). An invalid channel makes all outputs invalid.",
        "ports": {
            "R": "Red 0–255",
            "G": "Green 0–255",
            "B": "Blue 0–255",
            "CW": "Cold white 0–255",
            "WW": "Warm white 0–255",
            "BRI": "Brightness 0–100 %",
            "RO": "Red, clamped to 0–255 and rounded",
            "GO": "Green, clamped to 0–255 and rounded",
            "BO": "Blue, clamped to 0–255 and rounded",
            "CWO": "Cold white, clamped to 0–255 and rounded",
            "WWO": "Warm white, clamped to 0–255 and rounded",
            "BRIO": "Brightness, clamped to 0–100 % and rounded",
            "LIGHT": 'Light data `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}`',
            "HEX": "RGB part as text `#rrggbb`",
        },
    },
    "IN_REAL": {
        "title": "Number input",
        "text": "Reads a number from an entity (e.g. a temperature). "
        "Unreadable states such as `unavailable` give an invalid value. "
        "light.*: brightness in % (0 = off), as `OUT_REAL` writes it. "
        "cover.*: position in % (`current_position`, 0 = closed; while it moves the "
        "intermediate positions), the slat tilt with attribute `current_tilt_position`. "
        "With stale_min the output VALID shows whether the entity still delivers data.",
        "ports": {
            "VALID": "Data check (only with stale_min > 0): false while the entity is "
            "unavailable or has not reported for stale_min minutes; OUT keeps the last value",
            "stale_min": "Minutes without a report (an unchanged value written again counts) "
            "after which VALID turns false; 0 = no data check and no VALID output. "
            "Backtest and simulation check only unavailable",
            "unavail": "Unreadable state (unavailable, unknown, other text): invalid = the "
            "output is invalid (default); hold = the last valid value is kept (e.g. a TV "
            "integration that drops out must not count as off). After a restart the first "
            "valid value is awaited",
        },
    },
    "FORECAST": {
        "title": "Weather forecast",
        "text": "Mean, minimum or maximum of hourly values: hours_back hours of history "
        "(recorder) and hours_ahead hours of hourly forecast. The source is a weather entity "
        "(quantity via field) or a forecast sensor, e.g. DWD (attribute data), Solcast "
        "(detailedHourly, kW) or Open-Meteo Solar Forecast (wh_period, watts); sub-hourly "
        "values are averaged per hour (energies per period, wh_period, are summed). With hours_back and hours_ahead both 0 it delivers the current value. SERIES passes the forecast hours on as a series, e.g. to a planner block. Fetched at the start, then every refresh_min minutes on the clock (15 → :00, :15, :30, :45; 60 → full hours).",
        "ports": {
            "OUT": "Result including the solar correction (holds the last value when "
            "fetching fails)",
            "BASE": "Result without the solar correction (forecast only)",
            "SUN": "Solar offset in K: OUT − BASE, 0 with solar_factor 0",
            "N": "Number of hourly values used (hours without data not counted)",
            "VALID": "True if the last fetch delivered values (and the source reported "
            "within max_age_min)",
            "SERIES": "The forecast hours as a series (DATA `{t0, step: 3600, v}`, t0 = start "
            "of the hour of the fetch, solar-corrected, history left out; an hour without data "
            "is null, later hours keep their time); for planner blocks",
            "until": "midnight = the forecast ends at local midnight (rest of today, e.g. PV "
            "energy still to come today with function sum); empty = hours_ahead only",
            "max_age_min": "Data check: a fetch counts as failed (VALID false) when the "
            "source entity has not reported for this many minutes, e.g. an integration that "
            "stopped updating; 0 = off. Checked at each fetch",
            "entity_id": "Weather entity (weather.*) or sensor with a forecast attribute "
            "(data, detailedHourly, wh_period …)",
            "field": "Quantity from the weather forecast, e.g. temperature; ignored for sensors. "
            "wind_bearing accepts degrees or compass directions (N, SSW, O/E …) and is averaged "
            "on the circle",
            "history_entity": "Sensor for the history; empty = attribute of the weather entity",
            "hours_back": "Hours back, 0 = none (both 0 = current value)",
            "hours_ahead": "Hours ahead, 0 = none",
            "function": "mean, median, min, max or sum (e.g. PV energy in Wh over the hours)",
            "refresh_min": "Fetch interval in minutes, on the clock (15 = :00, :15, …)",
            "solar_field": "Irradiance field of the forecast in W/m², e.g. sun_irradiance (DWD)",
            "solar_factor": "Solar correction in K per W/m², added to every forecast hour "
            "(0.0125: 20 °C at 800 W/m² counts as 30 °C); 0 = off. History hours stay "
            "uncorrected",
            "attribute": "Forecast attribute of a sensor: data (DWD), detailedHourly or "
            "detailedForecast (Solcast), wh_period or watts (Open-Meteo Solar Forecast); "
            "empty = first one present",
            "more_entities": "Further sensors with the same attribute, comma-separated, merged "
            "by time, e.g. the tomorrow sensor of Solcast or Open-Meteo for a window past "
            "midnight",
        },
    },
    "IN_BOOL": {
        "title": "Binary input",
        "text": "Reads an on/off state from an entity (on/off, true/false, home/not_home etc.). "
        "cover.*: 1 = open (every state but `closed`, also opening/closing). "
        "input_button.*, button.*, event.*: a 1 s pulse per press (event.* with match: only "
        "that event type, e.g. double_push). "
        "With stale_min the output VALID shows whether the entity still delivers data. "
        "In a plan in cycle mode a pulse that goes back before the next cycle is still seen "
        "for one cycle.",
        "ports": {
            "VALID": "Data check (only with stale_min > 0): false while the entity is "
            "unavailable or has not reported for stale_min minutes; OUT keeps the last value",
            "stale_min": "Minutes without a report (an unchanged value written again counts) "
            "after which VALID turns false; 0 = no data check and no VALID output. "
            "Backtest and simulation check only unavailable",
            "unavail": "Unreadable state (unavailable, unknown, other text): invalid = the "
            "output is invalid (default); hold = the last valid value is kept (e.g. a TV "
            "integration that drops out must not count as off). After a restart the first "
            "valid value is awaited",
        },
    },
    "COVER": {
        "title": "Cover",
        "text": "One block for a cover (blind, shutter, venetian blind) instead of several input "
        "and output blocks: reads its state, position and slat tilt and writes position and "
        "tilt. Writes like a number output: only on change, with deadband and min_interval_s, "
        "only after the value has been valid once, never on a plan start (also a save or a "
        "sheet switched on: the value computed at the start counts as written); a cover still "
        "moving is not sent the value again. An unwired input writes nothing. In dev mode "
        "only `cover.yaac_test_*` is written. Simulation and backtest read the cover's history "
        "and move it with the writes.",
        "ports": {
            "POS": "Position to drive to in % (0 = closed, 100 = open); output: the reported "
            "position (`current_position`)",
            "TILT": "Slat tilt to set in %; output: the reported tilt (`current_tilt_position`)",
            "STATE": "State text: open, closed, opening or closing (invalid while unavailable)",
            "AVAILABLE": "False while the cover is unavailable or unknown",
            "entity_id": "Cover entity (cover.*)",
            "deadband": "Changes smaller than this are not written",
            "min_interval_s": "Minimum time between two writes of position or tilt in seconds",
        },
    },
    "OUT_REAL": {
        "title": "Number output",
        "text": "Writes a number to an entity, only on change. "
        "Writes only after the value has been valid once; an unwired IN writes nothing. "
        "climate.*: target temperature; light.*: brightness in % (0 = off); "
        "cover.*: position in % (0 = closed, 100 = open) or, with cover = tilt, the slat tilt "
        "in %; with cover = move the sign moves it: > 0 `cover.open_cover`, < 0 "
        "`cover.close_cover`, 0 `cover.stop_cover` (e.g. from a Sequence block for a short jog). "
        "A cover that is still moving is not sent the value again: the output compares "
        "with what it wrote, not with the reported position. A plan start (also a save or a "
        "sheet switched on) never moves a cover: the value computed at the start counts as "
        "written.",
        "ports": {
            "deadband": "Changes smaller than this are not written",
            "min_interval_s": "Minimum time between two writes in seconds",
            "cover": "cover.* only: position = `cover.set_cover_position`, tilt = slat tilt "
            "with `cover.set_cover_tilt_position`, move = > 0 open, < 0 close, 0 stop",
        },
    },
    "OUT_BOOL": {
        "title": "Binary output",
        "text": "Switches an entity on or off, only on change. "
        "Writes only after the value has been valid once; an unwired IN writes nothing. "
        "cover.*: 1 opens (`cover.open_cover`), 0 closes (`cover.close_cover`); a plan "
        "start never moves a cover (the value computed at the start counts as written).",
        "ports": {},
    },
    "OUT_DATA": {
        "title": "Action output",
        "text": "Calls a Home Assistant action with the DATA value (a dict) as its data, "
        "only on change, e.g. `light.turn_on` with "
        '`{"rgb_color": [255, 0, 0], "brightness_pct": 40}`. '
        "The entity is the target (empty = none, e.g. for `notify.*`); target keys such as "
        "entity_id in the data are refused. Writes only after the value has been valid once; "
        "an unwired IN sends nothing. "
        "The last sent data is retained: after a restart only different data is sent "
        "(switch off retaining to send on every start). In dev mode the action must belong to "
        "the domain of the test entity.",
        "ports": {
            "IN": "Data of the action (dict)",
            "service": "Action to call, e.g. `light.turn_on`",
            "entity_id": "Target entity (empty = no target)",
            "min_interval_s": "Minimum time between two calls in seconds",
        },
    },
    "ASK": {
        "title": "Question",
        "text": "Asks a question with buttons and pulses the answer. channel push: a notification "
        "with action buttons through the Home Assistant Companion app (notify actions in service, "
        "e.g. `notify.mobile_app_pixel`, several separated by commas); repair: a fixable issue "
        "in Settings → Repairs whose fix dialog offers the buttons; both: on both, the first "
        "answer anywhere counts and removes the question from the other channel. "
        "The optional text input MSG replaces `message` for a question when it is wired and not empty at the rising edge of TRIG. A rising edge of TRIG asks, and so does TRIG already true at the plan start when no question is open (an open one survives the restart and is not asked twice); a trigger that comes while the question is not allowed (EN false, CANCEL true) is asked as soon as it is allowed while TRIG stays true. While a question is open a new edge asks again (the old "
        "answers no longer count, the timeout starts again). YES, NO (and ALT, ALT2, ALT3 with a third, fourth, fifth "
        "button) pulse true for one evaluation with the answer, TIMEOUT when nobody answered in "
        "time; OPEN is true while the question waits; ANSWER is the last result (yes, no, alt, alt2, alt3, "
        "timeout or cancel). CANCEL true or EN false withdraws an open question (no pulse, ANSWER cancel; counts as no answer: while TRIG stays true it is asked again when allowed). To ask the next question right after an answer, TRIG must go low for one evaluation. "
        "The question is removed from the phone (clear, with its tag) and from the repairs when "
        "it ends. An open question survives a restart; a repair issue stays until answered or "
        "withdrawn and goes when the plan is disabled or deleted or the block removed. "
        "A failed notification shows as block error. In dev mode no notifications are sent "
        "(repairs work). In a simulation nothing is sent: answer by hand (force YES/NO/ALT/ALT2/ALT3 "
        "true on the block) or with a scenario entry `answer`.",
        "ports": {
            "TRIG": "Rising edge asks the question (again)",
            "EN": "False withdraws an open question and blocks new ones (unwired = true)",
            "CANCEL": "True withdraws an open question and blocks new ones",
            "MSG": "Text of the question (optional): when wired and not empty at the rising TRIG edge it replaces `message` for that question (notification and repair); a change while the question is open sends nothing new",
            "YES": "Pulse: answered with the first button",
            "NO": "Pulse: answered with the second button",
            "ALT": "Pulse: answered with the third button (only with alt_label)",
            "ALT2": "Pulse: answered with the fourth button (only with alt2_label)",
            "ALT3": "Pulse: answered with the fifth button (only with alt3_label)",
            "TIMEOUT": "Pulse: no answer within timeout_s",
            "OPEN": "True while the question waits for an answer",
            "ANSWER": "Result of the last question: yes, no, alt, alt2, alt3, timeout or cancel",
            "channel": "push (phone notification), repair (Settings → Repairs) or both",
            "service": "Notify action(s) of the phones, e.g. `notify.mobile_app_pixel`, several separated by commas (push)",
            "title": "Title of the notification or repair issue (optional)",
            "message": "The question",
            "yes_label": "Label of the first button",
            "no_label": "Label of the second button",
            "alt_label": "Label of an optional third button (empty = two buttons)",
            "alt2_label": "Label of an optional fourth button (empty = none)",
            "alt3_label": "Label of an optional fifth button (empty = none)",
            "timeout_s": "Seconds to wait for an answer; -1 = automatic (1800 with push, none for repair only), 0 = no timeout",
            "tag": "Notification tag (empty = one per plan and block); a new question replaces the old one",
            "clear": "Remove the phone notification when the question ends (timeout, answered elsewhere, withdrawn)",
        },
    },
    # -- network --------------------------------------------------------------
    "NET_HTTP": {
        "title": "HTTP request",
        "text": "Sends an HTTP request to a URL with IN as body: a dict or list as JSON, text as "
        "plain text, an empty dict without body; GET puts a dict into the query string. "
        "STATUS is the HTTP status code, RESPONSE the answer (JSON when it parses, else text), "
        "OK true for 2xx. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "HTTP status code (0 = no answer)",
            "RESPONSE": "Answer of the server (JSON as data, else text)",
            "url": "URL, `http://` or `https://`",
            "method": "HTTP method",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "timeout_s": "Give up after this many seconds",
        },
    },
    "NET_UDP": {
        "title": "UDP send",
        "text": "Sends IN as UDP datagram to host:port: text as UTF-8 (or decoded from base64 or "
        "hex, see encoding), a dict as compact JSON, a list as one datagram per item. "
        "STATUS is the number of datagrams sent; with a reply wait time RESPONSE is the first "
        "reply. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Datagrams sent (0 = failed)",
            "RESPONSE": "Reply within the wait time (JSON as data, else text)",
            "host": "Host name or IP address",
            "port": "UDP port",
            "encoding": "How text items become bytes: text (UTF-8), base64 or hex",
            "split_list": "A list is one datagram per item (off: the list as one JSON datagram)",
            "wait_reply_s": "Wait this long for a reply (0 = do not wait)",
        },
    },
    "NET_MQTT": {
        "title": "MQTT publish",
        "text": "Publishes IN to an MQTT topic through the Home Assistant MQTT integration "
        "(it must be set up, else the block shows an error): text as is, anything else as "
        "JSON. STATUS is 1 after a publish. In dev mode only topics starting with "
        "`yaac_test/` are allowed. " + _NET_COMMON_NO_DEV,
        "ports": {
            **_NET_PORTS,
            "STATUS": "1 = published, 0 = failed",
            "RESPONSE": "Empty, or the error",
            "topic": "MQTT topic (no wildcards)",
            "qos": "Quality of service 0, 1 or 2",
            "retain": "The broker keeps the message for new subscribers",
        },
    },
    "NET_WS": {
        "title": "WebSocket",
        "text": "Keeps one WebSocket connection to the URL while the plan runs (reconnects with "
        "a growing pause after a loss) and sends IN over it: text as text message, a dict as "
        "JSON, a list as one message per item. RESPONSE is the last message received. "
        + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Messages sent (0 = failed)",
            "RESPONSE": "Last message received (JSON as data, else text)",
            "url": "URL, `ws://` or `wss://`",
            "headers": "HTTP headers of the connection as a dict name: value (hidden in "
            "diagnostics)",
            "encoding": "How text items are sent: text as text message, base64 or hex as "
            "binary message",
            "split_list": "A list is one message per item (off: the list as one JSON message)",
            "timeout_s": "Give up connecting or sending after this many seconds",
        },
    },
    "NET_TCP": {
        "title": "TCP send",
        "text": "Keeps one TCP connection to host:port while the plan runs (reconnects with a "
        "growing pause after a loss) and sends IN over it: text as UTF-8 (or decoded from "
        "base64 or hex), a dict as JSON, a list as one message per item. RESPONSE is the last "
        "line (or chunk) received. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Messages sent (0 = failed)",
            "RESPONSE": "Last line received (JSON as data, else text)",
            "host": "Host name or IP address",
            "port": "TCP port",
            "encoding": "How text items become bytes: text (UTF-8), base64 or hex",
            "split_list": "A list is one message per item (off: the list as one JSON message)",
            "newline": "Every message ends with a line break and replies are read as lines",
            "timeout_s": "Give up connecting or sending after this many seconds",
        },
    },
    "NET_MQTT_IN": {
        "title": "MQTT receive",
        "text": "Receives the messages of an MQTT topic (wildcards `+` and `#` allowed) through "
        "the Home Assistant MQTT integration (it must be set up, else the block shows an "
        "error). " + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "TOPIC": "Topic of the message (with wildcards: the actual topic)",
            "RETAIN": "The message was kept by the broker (retained, sent on subscribing)",
            "topic": "MQTT topic, wildcards `+` (one level) and `#` (all levels below, last) "
            "allowed",
            "qos": "Quality of service of the subscription 0, 1 or 2",
            "retained": "Deliver retained messages the broker sends on subscribing (off: "
            "ignore them)",
            "max_bytes": "Largest payload in bytes (larger messages are dropped and counted)",
        },
    },
    "NET_UDP_IN": {
        "title": "UDP receive",
        "text": "Listens for UDP datagrams on a port (1024–65535) of the Home Assistant host, "
        "e.g. from a sensor or a script. Only senders in the allow list are taken (default: "
        "private networks), others are dropped and counted. Several blocks may listen on the "
        "same address and port: they share the socket, each gets every datagram (with its own "
        "allow list and limits). A port taken by another program shows as block error. "
        + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "FROM": "Sender of the message as ip:port",
            "port": "UDP port to listen on (1024–65535)",
            "bind": "Local address to listen on: 0.0.0.0 = all IPv4 interfaces, :: = all "
            "IPv6, or one address of the host",
            "allow": "Allowed senders: comma-separated IP addresses or networks (CIDR, e.g. "
            "`192.168.1.0/24`). Empty = private networks only (10/8, 172.16/12, 192.168/16, "
            "127/8, IPv6 link-local and ULA)",
            "max_bytes": "Largest datagram in bytes (larger ones are dropped and counted)",
        },
    },
    "NET_WEBHOOK": {
        "title": "Webhook receive",
        "text": "Receives HTTP requests to a Home Assistant webhook, URL "
        "`<HA address>/api/webhook/<webhook_id>` (shown with a copy button in the block "
        "dialog). The id is a random secret made when the block is created: anyone who knows "
        "it can send, so share it like a password; it must be unique across all plans. OUT is "
        "the body (JSON as data, else text); a request without body (GET) gives the query "
        'parameters. The answer is 200 `{"ok": true}`; 405 for a method not allowed, 413 '
        "for a body too large, 429 over the rate limit, 400 for a body that cannot be "
        "decoded. With local_only, requests from outside the local network are ignored. "
        + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "QUERY": "Query parameters of the URL as a dict",
            "METHOD": "HTTP method of the request",
            "webhook_id": "Secret part of the URL (16–128 letters, digits, _ or -), made at "
            "random; unique across all plans",
            "local_only": "Only take requests from the local network (off: also from the "
            "internet, e.g. through Nabu Casa)",
            "methods": "Allowed HTTP methods, comma-separated: POST, PUT, GET",
            "max_bytes": "Largest body in bytes (larger requests get 413 and are counted)",
        },
    },
    "NET_SSE": {
        "title": "Event stream receive (SSE)",
        "text": "Keeps one HTTP(S) connection to a Server-Sent Events stream "
        "(`text/event-stream`) while the plan runs, e.g. the live data of a charger, an "
        "inverter gateway or a cloud API. Every event (or only events of one name) is a "
        "message: OUT is its data, EVENT its name. A lost or refused stream reconnects with a "
        "growing pause (1 s doubling up to 60 s; a `retry:` of the server sets the first "
        "pause) and sends the id of the last event as `Last-Event-ID`, so the server can "
        "resend what was missed. HTTP 204 ends the stream for good (block error). "
        + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "OUT": "Data of the event delivered last: JSON as data, else text (see decode)",
            "EVENT": "Name of the event (`message` when the server gives none)",
            "url": "URL of the event stream, `http://` or `https://`",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "event": "Only take events of this name (e.g. `power`), empty = all events",
            "decode": "How the data becomes OUT: auto = JSON if it parses, else text; text = "
            "always text; json = only JSON, anything else is dropped",
            "max_bytes": "Largest event data in bytes (larger events are dropped and counted)",
        },
    },
    "NET_HTTP_POLL": {
        "title": "HTTP poll",
        "text": "Asks an HTTP(S) API for a value: at the plan start, every interval_s seconds "
        "and on a rising edge of TRIG (one request at a time). OUT is the answer (JSON as "
        "data, else text) or, with path, one part of it, e.g. `data.items[0].power`; VALUE is "
        "OUT as number (numbers, numeric text, true/false as 1/0), else invalid. With emit "
        "change only a new value is an event, with every each answer. A failed request (no "
        "answer, timeout, HTTP status not 2xx, path not found) sets OK false and shows as "
        "block error; OUT and VALUE keep the last good value. Invalid until the first answer; "
        "nothing is polled while the plan is stopped or the sheet is off. In dev mode only GET "
        "is allowed (POST is blocked). In a simulation or backtest nothing is polled: hand "
        "values, signals and scenarios are OUT.",
        "ports": {
            "TRIG": "Rising edge polls now (in addition to the interval)",
            "OUT": "The answer, or its part at path (JSON as data, else text)",
            "VALUE": "OUT as number (invalid when it is no number)",
            "OK": "The last poll worked",
            "STATUS": "HTTP status code of the last poll (0 = no answer)",
            "url": "URL, `http://` or `https://`; a query string may hold an API key (it is "
            "left out in diagnostics and the event log)",
            "method": "GET (default) or POST with body",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "body": "Body of a POST: a dict or list is sent as JSON, text as plain text; "
            "empty = no body. Not used with GET",
            "path": "Part of the answer to take: keys with dots, list items with [n] "
            "(counted from 0, [-1] = the last), keys with dots or spaces in quotes, e.g. "
            '`data.items[0].power` or `["sensor.temp"].value`; empty = the whole answer',
            "interval_s": "Seconds between two polls (at least 5, default 60)",
            "timeout_s": "Give up a poll after this many seconds",
            "emit": "change = an event only when OUT changes (default); every = every "
            "answer is an event, also when it is the same",
        },
    },
    "NET_MODBUS_READ": {
        "title": "Modbus read",
        "text": "Reads values of a Modbus TCP device (heat pump, inverter, energy meter, "
        "battery, wallbox or an RS485 gateway): at the plan start, every interval_s seconds "
        "and on a rising edge of TRIG. The device manual lists the registers: e.g. an inverter "
        "with the AC power in input register 30775 as int32, or a heat pump with the flow "
        "temperature in holding register 40001 as int16 in 0.1 °C. Many manuals count from 1 "
        "and add the table number in front (4xxxx = holding, 3xxxx = input, 1xxxx = discrete, "
        "0xxxx = coil): then holding 40001 is address 0, 40002 address 1. If the value looks "
        "wrong, try the address one lower or higher. OUT is the first value as number "
        "(raw × scale + offset; a coil or discrete input as 1/0), DATA all count values as a "
        "list. A failed read (no connection, timeout, Modbus exception) sets OK false, STATUS "
        "to the exception code and shows as block error; OUT and DATA keep the last good "
        "value. Blocks reading or writing the same host and port share one connection "
        "(one request at a time; many devices and gateways allow only one or two). Also reads "
        "in dev mode. In a simulation or backtest nothing is read: hand values, signals and "
        "scenarios are OUT.",
        "ports": {
            "TRIG": "Rising edge reads now (in addition to the interval)",
            "OUT": "First value read, scaled (raw × scale + offset)",
            "DATA": "All values read as a list, scaled",
            "OK": "The last read worked",
            "STATUS": "Modbus exception code of the last read (0 = none; 1 illegal function, "
            "2 illegal data address, 3 illegal data value, 4 device failure, 6 busy, 10/11 "
            "gateway problem)",
            "host": "Host name or IP address of the device or gateway",
            "port": "TCP port (Modbus TCP: 502)",
            "unit": "Unit id (slave id) of the device, often 1; behind a gateway the RS485 "
            "address of the device; some devices need 0 or 255",
            "table": "Which table: holding = holding registers (read/write, function 3, "
            "4xxxx); input = input registers (read only, function 4, 3xxxx); coil = coils "
            "(single bits read/write, function 1, 0xxxx); discrete = discrete inputs (single "
            "bits read only, function 2, 1xxxx)",
            "address": "Address of the first register or bit, counted from 0 (holding 40001 "
            "in the manual = 0)",
            "count": "Number of values to read (1–125; a 32-bit type uses two registers per value)",
            "data_type": "How registers become numbers: uint16 (0…65535), int16 (−32768…32767), "
            "uint32/int32 (two registers), float32 (two registers, IEEE 754), bool (register "
            "not 0). Not used for coils and discrete inputs",
            "word_order": "Order of the two registers of a 32-bit value: big = high word "
            'first (AB CD, most devices), little = low word first (CD AB, "word swap"). If '
            "a power of 1500 W reads as 98 304 000, switch it",
            "scale": "Factor for the raw value: 0.1 turns 215 into 21.5 °C, 0.001 Wh into kWh",
            "offset": "Added after scaling (e.g. −273.15 for Kelvin)",
            "interval_s": "Seconds between two reads (at least 1, default 10)",
            "timeout_s": "Give up a read after this many seconds (the connection is opened "
            "again on the next read)",
            "emit": "change = an event only when a value changes (default); every = every "
            "read is an event, also when nothing changed",
        },
    },
    "NET_MODBUS_WRITE": {
        "title": "Modbus write",
        "text": "Writes IN to a holding register or coil of a Modbus TCP device, e.g. the "
        "set temperature of a heat pump or the power limit of an inverter. A number is "
        "divided by scale and rounded first (scale 0.1: 21.5 °C is written as 215); a coil "
        "gets 1 for true or a number not 0. One register uses function 6 (coil: 5), a "
        "32-bit type or write_multiple function 16 (coil: 15). Check the address in the "
        "device manual (holding 40001 = address 0) and how often the device may be written: "
        "some store every write in flash, use min_interval_s. STATUS is the Modbus exception "
        "code of a refused write. Shares the connection with the other Modbus blocks of the "
        "same host and port. Writes only when IN changes (mode change) and on a rising edge "
        "of TRIG, also with the same value (mode trigger: only then). Never waits: the result "
        "arrives later and becomes OK and STATUS; a failed write shows as block error. The "
        "last written value is retained: after a restart only a different value is written. "
        "An unwired IN writes nothing. In a backtest or simulation nothing is written: the "
        "writes are only recorded. In dev mode the block is blocked (no network).",
        "ports": {
            **_NET_PORTS,
            "IN": "Value to write (number, or bool for a coil)",
            "OK": "The last write worked",
            "STATUS": "Modbus exception code of the last write (0 = none; 2 illegal data "
            "address, 3 illegal data value, 4 device failure)",
            "host": "Host name or IP address of the device or gateway",
            "port": "TCP port (Modbus TCP: 502)",
            "unit": "Unit id (slave id) of the device, often 1; behind a gateway the RS485 "
            "address of the device",
            "table": "holding = holding register (function 6/16, 4xxxx), coil = single bit "
            "(function 5/15, 0xxxx)",
            "address": "Address of the register or coil, counted from 0 (holding 40001 in the "
            "manual = 0)",
            "data_type": "How IN becomes registers: uint16, int16, uint32/int32 (two "
            "registers), float32 (two registers), bool (1/0). A value out of range is not "
            "written (block error)",
            "word_order": "Order of the two registers of a 32-bit value: big = high word first "
            '(AB CD), little = low word first (CD AB, "word swap")',
            "scale": "IN is divided by it before writing: 0.1 writes 21.5 as 215",
            "write_multiple": "Always use function 16 (coil: 15), also for one register; some "
            "devices accept only that",
            "timeout_s": "Give up a write after this many seconds",
        },
    },
    # -- logic ----------------------------------------------------------------
    "AND": {
        "title": "AND",
        "text": "True if all inputs are true. Open inputs count as true.",
        "ports": {},
    },
    "OR": {
        "title": "OR",
        "text": "True if at least one input is true. Open inputs count as false.",
        "ports": {},
    },
    "NOT": {"title": "NOT", "text": "Inverts the input.", "ports": {}},
    "XOR": {
        "title": "Exclusive OR",
        "text": "True if an odd number of inputs is true (with two inputs: exactly one). Each change of any single input flips the output, so several switches can feed one TAPS. Open inputs count as false.",
        "ports": {},
    },
    "SR": {
        "title": "Latch, set dominant",
        "text": "S1 sets Q1, R resets it. If both are true, set wins.",
        "ports": {"S1": "Set (dominant)", "R": "Reset", "Q1": "Stored state"},
    },
    "RS": {
        "title": "Latch, reset dominant",
        "text": "S sets Q1, R1 resets it. If both are true, reset wins.",
        "ports": {"S": "Set", "R1": "Reset (dominant)", "Q1": "Stored state"},
    },
    # -- timer ----------------------------------------------------------------
    "CLOCK": {
        "title": "Clock",
        "text": "Current local time (time zone from Home Assistant) as numbers for your own comparisons.",
        "ports": {
            "HOUR": "Time of day in hours with decimals, 6.5 = 06:30",
            "WDAY": "Weekday, 1 = Monday … 7 = Sunday",
            "WEEKEND": "True on Saturday and Sunday",
            "step_s": "Update interval in seconds",
        },
    },
    "TIME_WINDOW": {
        "title": "Time window",
        "text": "Q is true from ON to OFF, only on the selected days. If OFF is before ON "
        "(e.g. 22:00–06:00) the window spans midnight; the day counts from ON. "
        "ON = OFF: whole day.",
        "ports": {
            "ON": "Switch-on time, e.g. 06:00",
            "OFF": "Switch-off time, e.g. 22:00",
            "DAYS": "Days, e.g. Mo-Fr or Sa,Su; empty = daily",
        },
    },
    "SCHEDULE": {
        "title": "Weekly schedule",
        "text": "Switch points “days time=value”, separated by ;, e.g. "
        "Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,Su 08:00=21. OUT has the value of the "
        "last switch point reached, Q is true when the value ≠ 0.",
        "ports": {
            "PROGRAM": "Switch points, e.g. Mo-Fr 06:30=21; 22:00=18 (without days = daily)",
            "OUT": "Value of the last switch point reached",
            "Q": "True if OUT ≠ 0",
        },
    },
    "SUN": {
        "title": "Sun",
        "text": "Position of the sun at the Home Assistant location. DAY is true between sunrise "
        "and sunset, each shifted by its offset (negative = earlier).",
        "ports": {
            "DAY": "True between sunrise and sunset (with offsets)",
            "ELEV": "Sun elevation in degrees (negative = below the horizon)",
            "AZ": "Sun azimuth in degrees: 0 = north, 90 = east, 180 = south, 270 = west",
            "RISE": "Today's sunrise in hours (6.5 = 06:30)",
            "SET": "Today's sunset in hours",
            "RISE_OFFSET_MIN": "Sunrise offset in minutes",
            "SET_OFFSET_MIN": "Sunset offset in minutes",
            "step_s": "Update interval of ELEV/AZ in seconds",
        },
    },
    "TON": {
        "title": "On delay",
        "text": "Q turns true once IN has been true for PT seconds without interruption. "
        "When IN drops, Q is false immediately.",
        "ports": {},
    },
    "TOF": {
        "title": "Off delay",
        "text": "Q follows a rising IN immediately and stays true for PT seconds "
        "after IN has dropped.",
        "ports": {},
    },
    "TP": {
        "title": "Pulse",
        "text": "A rising edge at IN produces a pulse of PT seconds. "
        "It does not restart during the pulse.",
        "ports": {},
    },
    "R_TRIG": {
        "title": "Rising edge",
        "text": "Q is true for one evaluation when IN changes from false to true.",
        "ports": {},
    },
    "F_TRIG": {
        "title": "Falling edge",
        "text": "Q is true for one evaluation when IN changes from true to false.",
        "ports": {},
    },
    "TAPS": {
        "title": "Multi-tap",
        "text": "Q is true for one evaluation when IN has changed N times within PT seconds, "
        "e.g. a wall switch flipped on-off-on quickly or a button pressed three times. "
        "`edges` picks what counts: both (every change, for switches), rising or falling "
        "(presses of a button). The first valid IN is the reference, not a change; after Q "
        "the count starts again. CNT shows the changes counted in the window.",
        "ports": {
            "IN": "Switch or button state",
            "N": "Number of changes that trigger Q",
            "PT": "Window in seconds: the N changes must fall within it",
            "edges": "Changes counted: both, rising (off→on) or falling (on→off)",
            "Q": "Pulse when the pattern is complete",
            "CNT": "Changes counted within the window",
        },
    },
    "SEQ": {
        "title": "Sequence",
        "text": "A rising edge at TRIG plays the `steps` at OUT: value:seconds pairs, separated "
        "by commas, e.g. `-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5`. Afterwards OUT goes back to "
        "`idle` and DONE is true for one evaluation. INV mirrors the values (taken at the "
        "start), EN false skips the steps (DONE follows the trigger at once). A trigger while "
        "it plays is ignored. With a Number output (cover = move) on a cover.* this is a short "
        "jog: > 0 opens, < 0 closes, 0 stops; end with a 0 step so the cover has stopped "
        "before DONE. Invalid inputs do not make it invalid: TRIG is then no edge, EN counts "
        "as true, INV as false.",
        "ports": {
            "TRIG": "A rising edge starts the sequence",
            "EN": "False: skip the steps, DONE at once",
            "INV": "Mirror the values (e.g. the other direction at an end stop)",
            "steps": "value:seconds, ... played one after the other",
            "idle": "OUT outside the sequence",
            "OUT": "Value of the current step, else idle",
            "BUSY": "The sequence plays",
            "DONE": "Pulse at the end of the sequence (or at once when skipped)",
        },
    },
    "CONFIRM_JOG": {
        "title": "Confirmation jog",
        "text": "Confirms a wall-switch gesture with the motor: a rising edge at TRIG (e.g. from "
        "Multi-tap) plays `steps` at MOVE (value:seconds, -1 down, 1 up, 0 stop; wire MOVE to "
        "a Number output with cover = move). Default: 2 s down, three slat wobbles, 2 s back, "
        "stop. A cover that stands down (POS below `below` % now or in the last `hold_s` "
        "seconds) gets the mirrored jog. When the jog is over AUTO is true for one evaluation "
        "(back to automatic); AUTO also follows the button BTN. A trigger while it plays is "
        "ignored.",
        "ports": {
            "TRIG": "A rising edge starts the jog (the gesture)",
            "POS": "Position of the cover (%)",
            "BTN": "Button: back to automatic at once",
            "steps": "value:seconds, ... played one after the other",
            "idle": "MOVE outside the jog",
            "below": "Below this position (%) the cover counts as down",
            "hold_s": "So many seconds after standing down it still counts as down",
            "MOVE": "-1 down, 1 up, 0 stop (to a Number output with cover = move)",
            "BUSY": "The jog plays",
            "AUTO": "Pulse at the end of the jog, and while the button is pressed",
        },
    },
    "BLINDS": {
        "title": "Blinds",
        "text": "The automation of all blinds of a room in one block: sun protection with slats "
        "that follow the sun (cut-off), window geometry (overhang, side walls), heat and winter "
        "mode, manual position (the automation waits), door, privacy, close on demand, wind "
        "guard, night hold. The block never writes entities: positions and slats leave in "
        "`status` (unpack them to COVER blocks, which also report the position back through "
        "`pos_<name>` in `env`). `env` holds the room sensors (bundle): elev, az (needed), "
        "t_max, sun, t_room, presence, home, gust, heating, wind_ok (0 = no wind data), door, "
        "pos_<name> (position of each blind), anyone, day, and optionally dark; a key with "
        "`_<name>` at the end applies to that blind only (gust_left = the wind of that facade). "
        "`blinds` lists the blinds: name, window (number in the facade block, 0 = none), door "
        "(true = the door input blocks this blind), override (own settings). Settings: default < "
        "`cfg` < own. Besides the template logic the block detects darkness (sun below "
        '`elev_dark` for `t_dark_min`; the env key dark wins) and runs the latch "shade '
        'now": `now` switches thresholds for radiation, temperature and glass off until auto, '
        "the end of the shading, nobody home (anyone), night (day) or a manual move. `status` "
        "has pos_/tilt_/shade_/privacy_/wind_/hand_/tilted_/lit_/why_<name> per blind and shade, "
        "privacy, wind, hand, tilted, down (privacy or tilted), open (a position above 5 %), "
        "dark, now for the group. Positions as in Home Assistant: 0 = closed, 100 = open. "
        "Manual privacy hold: a rising edge at `privacy` (e.g. the down switch tapped 4 times) "
        "drives all blinds down with the slats closed and holds them there. Only `auto` (a "
        "rising edge) ends it, not the shading switch points, nobody home, the presence timeout "
        "or a manual move (a manual move changes the position, the automation stays out of it). "
        "`close` is ignored meanwhile. When the shading would start, the blinds do not move: "
        "`status` `ask_auto` is true for one evaluation and `push` carries the text `ask_auto` "
        "(wire it to an Ask block, yes to `auto`). The wind guard still wins, but not at once: "
        "twitches (0.05 s slats up, 0.3 s down, so they end closed; `move_<name>` = 1 up, -1 "
        "down, 0 stop, invalid otherwise, to a Number output with cover = move) warn the "
        "room: 1 at the start, 2 five minutes before, 3 one minute before the blinds go up after "
        "`privacy_wind_delay_min`. If the wind guard ends before that, nothing moves. Gusts of "
        "`privacy_wind_now` or more send one twitch and then go up at once. After the wind "
        "guard the hold resumes (down, closed). `status` adds privacy_hand_<name> / "
        "privacy_hand (hold active, also in privacy and down), move_<name>, ask_auto_<name> / ask_auto. "
        "Profiles: `profiles` lists named sets of overrides of the blind settings (`set`, any "
        "key of kind blind, checked against its limits; unknown keys are errors) with `max_h`. "
        "Active profile = the manual one (`profile_set` >= 0, a change of the value starts it) or "
        "else the automatic choice (`profile`; 0 = the base settings, 1..n = list order). Layers: "
        "default < `cfg` < own settings of the blind < profile < shade now. A change of the "
        "active profile takes effect at once (switch points skip their delay, targets are sent "
        "again). The manual profile ends with a rising edge at `auto` or `profile_off` (e.g. TV "
        "off) or after `max_h` hours; then `profile_end` pulses and `status` `profile_end` is "
        "true, so the plan can reset the selector. `status` also has profile (active index), "
        "profile_name, profile_manual; `why` is prefixed with the profile name. The setting "
        "`hold_closed` (+ hold_pos, hold_tilt) holds the blinds down with closed slats whatever "
        "the sun, day or night (cinema, `status` cinema). Layers, the top one wins: 1 manual "
        "position (hand, at the blind or in Home Assistant; NOT protected from wind: the wind "
        "guard does not drive that blind up while it lasts, `status` wind stays true, and it "
        "applies at once when the manual position ends), 2 wind guard (door: up as before), "
        "3 manual privacy hold, `close` and the tilted / evening privacy states, 4 profile hold "
        "`hold_closed`, 5 automatic shading, 6 night, privacy by presence and the default. "
        "Modes do not reset each other: the end of the profile hold (`profile_off`, `max_h`, "
        "`profile_set` cleared) only removes its own layer, so the shading latch, the shading "
        "state and the manual privacy hold stay and the next layer applies at once (shading "
        "position, not up); the shading logic (latch, `t_on_min` / `t_off_min`, switch points) "
        "keeps running behind every hold. `auto` ends the manual position, the manual privacy "
        "hold, the manual profile and close, but does not reset a running shading or the "
        "shade-now latch: if the sun conditions hold, the blinds shade at once.",
        "ports": {
            "env": "Room sensors and positions (bundle, e.g. from Bundle)",
            "facade": "Facade and windows (block Balcony / facade)",
            "cfg": "Settings of kind blind; unwired = the defaults",
            "auto": "A rising edge ends the manual position, the manual privacy hold and the manual profile at once and drives to the automatic target; a running shading (and the shade-now latch) stays",
            "now": "A rising edge: shade now: the shading stays while somebody is home, also when the sun gets weak or cold; it ends only with elev_min / night, nobody home, a manual move, a rising edge at auto or the sun leaving the facade; it also ends a manual position, close and the manual privacy hold and drives the blinds to the shading values",
            "close": "A rising edge closes the blinds with the slats (e.g. arrival in the dark, yes to the evening question); a tilted blind only closes the slats",
            "privacy": "Input: a rising edge starts the manual privacy hold (down, slats closed, only auto ends it). Output: some blind stays down for privacy (presence privacy, manual privacy hold, close, night hold); `privacy_hand` in status tells the manual hold apart",
            "tilt_ofs": "Shading correction of the slats in percent points (+ = more shading = slats more closed, − = more open); applies while the automation shades, a change is sent at once; unwired = 0",
            "slats": "A rising edge closes the slats of a tilted blind (privacy, no travel)",
            "blinds": "The blinds: name, window, door, override (JSON list, up to 8)",
            "profiles": "Shading profiles (JSON list, up to 8): {name, max_h, set}; set = overrides of blind settings, max_h = hours until a manual profile falls back (0 = unlimited); index 1..n = list order, 0 = the base settings",
            "profile": "Input: automatic choice of the profile (index, 0 = base settings, e.g. 1 = away); invalid = 0. Output: the active profile (index)",
            "profile_set": "Manual profile (e.g. cinema): a changed value >= 0 starts it and it holds until a rising edge at auto or profile_off, or max_h; a negative or unwired value = none. Reset this selector when profile_end pulses",
            "profile_off": "A rising edge ends the manual profile (e.g. TV off): only the profile hold goes, the shading, the manual privacy hold and close stay",
            "lang": "Language of the push and reason texts",
            "title": "Title of the push messages (empty = Blinds / Jalousien)",
            "texts": "Own texts: keys privacy, wind, wind_fail, wind_hand, why_windy ... (JSON)",
            "elev_dark": "It is dark when the sun is below this elevation (°)",
            "t_dark_min": "... for this long (min)",
            "privacy_wind_delay_min": "Wind during the privacy hold: up after this many minutes (twitches at the start, 5 and 1 min before); the wind guard ending earlier cancels it",
            "privacy_wind_now": "Gusts from this (km/h) go up after one twitch even during the privacy hold; 0 = wind limit + 20",
            "status": "Commands and states per blind and of the group (bundle, see the text)",
            "push": "Push message {title, message} (privacy, wind); {} between messages",
            "shade": "Some blind is shading",
            "wind": "Wind guard active for some blind",
            "hand": "Some blind is moved by hand (the automation waits; a manual position ranks above the wind guard)",
            "why": "Why the blinds do what they do (diagnosis)",
            "profile_end": "Pulse for one evaluation when the manual profile ended by an edge or max_h (reset the selector wired to profile_set)",
        },
    },
    # -- compare --------------------------------------------------------------
    "GT": {"title": "Greater than", "text": "True if IN1 > IN2.", "ports": {}},
    "LT": {"title": "Less than", "text": "True if IN1 < IN2.", "ports": {}},
    "EQ": {
        "title": "Equal",
        "text": "True if IN1 and IN2 differ by at most eps.",
        "ports": {"eps": "Allowed difference (0 = exactly equal)"},
    },
    # -- math -----------------------------------------------------------------
    "ADD": {"title": "Addition", "text": "Sum of all inputs.", "ports": {}},
    "AVG": {"title": "Average", "text": "Arithmetic mean of all inputs.", "ports": {}},
    "SUB": {"title": "Subtraction", "text": "OUT = IN1 − IN2.", "ports": {}},
    "MUL": {
        "title": "Multiplication",
        "text": "Product of all inputs. Open inputs count as 1.",
        "ports": {},
    },
    "DIV": {
        "title": "Division",
        "text": "OUT = IN1 ÷ IN2. Division by 0 makes the output invalid.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "MIN": {"title": "Minimum", "text": "The smallest of all inputs.", "ports": {}},
    "MAX": {"title": "Maximum", "text": "The largest of all inputs.", "ports": {}},
    "LIMIT": {
        "title": "Limiter",
        "text": "Limits IN to the range MIN … MAX. If MIN > MAX, the output is invalid.",
        "ports": {"MIN": "Lower limit", "MAX": "Upper limit"},
    },
    "ROUND": {
        "title": "Round",
        "text": "Rounds IN to a multiple of STEP: 1 = integer, 0.5 = half steps, "
        "0.1 = one decimal. MODE: nearest = half up (2.5 → 3), up, down. HYST > 0 keeps the last "
        "value until IN is more than STEP/2 + HYST away from it, so a value hovering around a "
        "rounding edge does not flap (e.g. STEP 0.5, HYST 0.1 for thermostats with half-degree steps).",
        "ports": {
            "STEP": "Step, e.g. 1, 0.5 or 0.1 (≤ 0 = no rounding)",
            "HYST": "Hysteresis beyond half a step (0 = off)",
            "MODE": "nearest, up or down",
        },
    },
    "ABS": {"title": "Absolute value", "text": "Absolute value of IN (sign removed).", "ports": {}},
    "SIGN": {"title": "Sign", "text": "−1, 0 or 1 depending on the sign of IN.", "ports": {}},
    "SQRT": {"title": "Square root", "text": "Square root of IN. IN < 0 → invalid.", "ports": {}},
    "EXP": {"title": "Exponential", "text": "e to the power of IN.", "ports": {}},
    "LN": {"title": "Natural logarithm", "text": "ln(IN). IN ≤ 0 → invalid.", "ports": {}},
    "LOG10": {"title": "Common logarithm", "text": "log₁₀(IN). IN ≤ 0 → invalid.", "ports": {}},
    "SIN": {"title": "Sine", "text": "Sine of IN in degrees.", "ports": {}},
    "COS": {"title": "Cosine", "text": "Cosine of IN in degrees.", "ports": {}},
    "POW": {
        "title": "Power",
        "text": "IN1 to the power of IN2. Invalid if undefined (e.g. negative base with a fractional exponent).",
        "ports": {"IN1": "Base", "IN2": "Exponent"},
    },
    "MOD": {
        "title": "Modulo (remainder)",
        "text": "Remainder of IN1 / IN2 with the sign of IN2 (−1 mod 24 = 23). IN2 = 0 → invalid.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "HYPOT": {
        "title": "Vector length",
        "text": "√(IN1² + IN2²), e.g. wind speed from two components.",
        "ports": {},
    },
    "ATAN2": {
        "title": "Angle",
        "text": "Angle of the vector (X, Y) in degrees 0…360 (0 = +X, 90 = +Y). X = Y = 0 → invalid.",
        "ports": {"Y": "Y component", "X": "X component"},
    },
    "INTERP": {
        "title": "Characteristic curve",
        "text": "Linear interpolation between 2 to 20 points x:y; outside them OUT holds the "
        "end value or continues the end segment (OUTSIDE). The dialog has a curve editor. "
        "Heating curve example: -10:55; 0:45; 10:35; 20:25.",
        "ports": {
            "POINTS": "2 to 20 points x:y separated by ;, x ascending",
            "OUTSIDE": "Outside the points: hold = first/last value, extrapolate = continue the end segment",
        },
    },
    "DEWPOINT": {
        "title": "Dew point",
        "text": "Dew point in °C from temperature and relative humidity (Magnus formula). RH outside 0…100 % → invalid.",
        "ports": {
            "T": "Temperature in °C",
            "RH": "Relative humidity in %",
            "OUT": "Dew point in °C",
        },
    },
    # -- analog ---------------------------------------------------------------
    "HYST": {
        "title": "Hysteresis (on/off)",
        "text": "Q switches on at IN ≥ HIGH and off at IN ≤ LOW, "
        "in between it keeps its state. Typical for heating or fans.",
        "ports": {"HIGH": "Switch-on threshold", "LOW": "Switch-off threshold"},
    },
    "SCALE": {
        "title": "Scaling",
        "text": "Maps IN linearly from the range IN_MIN … IN_MAX to "
        "OUT_MIN … OUT_MAX (e.g. 0–255 → 0–100 %).",
        "ports": {
            "IN_MIN": "Input range low",
            "IN_MAX": "Input range high",
            "OUT_MIN": "Output range low",
            "OUT_MAX": "Output range high",
            "clamp": "Limit the output to the output range",
        },
    },
    "SOLAR_TEMP": {
        "title": "Solar-corrected temperature",
        "text": "Adds a solar gain to a temperature: OUT = IN + K × RAD, RAD = global "
        "irradiance in W/m² (e.g. from a radiation sensor or a FORECAST block). With "
        "K = 0.0125, 20 °C at 800 W/m² counts as 30 °C. MAX limits the added offset. If RAD "
        "is unavailable, OUT equals IN.",
        "ports": {
            "IN": "Temperature in °C",
            "RAD": "Global irradiance in W/m²",
            "K": "Kelvin per W/m²",
            "MAX": "Maximum offset in K (0 = no limit)",
            "OUT": "Temperature including the solar gain",
        },
    },
    "RAMP": {
        "title": "Time ramp",
        "text": "OUT follows IN at a limited speed: rising at most UP within T_UP seconds, "
        "falling at most DOWN within T_DOWN seconds, e.g. for smooth dimming or setpoint "
        "ramps. 0 = jump immediately.",
        "ports": {
            "IN": "Target value",
            "UP": "Max. rise within T_UP",
            "T_UP": "Time for the rise UP in seconds",
            "DOWN": "Max. fall within T_DOWN",
            "T_DOWN": "Time for the fall DOWN in seconds",
            "RESET": "Jump to the target value immediately",
            "OUT": "Current ramp value",
            "BUSY": "True while the ramp is moving",
        },
    },
    "PT1": {
        "title": "First-order lag (PT1)",
        "text": "Smooths IN with time constant T and gain K. "
        "Also useful as a simple process model, e.g. room temperature.",
        "ports": {
            "K": "Gain",
            "T": "Time constant in seconds (63 % reached after T)",
            "init": "Initial output value (empty = first input value)",
        },
    },
    "B2R": {"title": "Binary → number", "text": "True becomes 1, false becomes 0.", "ports": {}},
    "R2B": {"title": "Number → binary", "text": "True if IN is not 0.", "ports": {}},
    # -- control --------------------------------------------------------------
    "PID": {
        "title": "PID controller",
        "text": "Controls the process value PV to the setpoint SP. With anti-windup, "
        "bumpless manual/auto switching and derivative on PV only. Anti-windup: the I part "
        "stops at the output limits; with TRACK wired (the duty that is really delivered, e.g. "
        "PWM TRACK over a delayed wire) back-calculation pulls it towards that value, so a "
        "disabled valve or a limited actuator does not wind it up. Floor heating: OUT_MAX 90 "
        "and TRACK from the PWM are recommended. Optional: I rate limit and dead band.",
        "ports": {
            "SP": "Setpoint",
            "PV": "Process value",
            "KP": "Gain",
            "TI": "Integral time in seconds (0 = no I term)",
            "TD": "Derivative time in seconds (0 = no D term)",
            "OUT_MIN": "Lower output limit",
            "OUT_MAX": "Upper output limit",
            "MAN": "Manual mode: output = MAN_VAL",
            "MAN_VAL": "Output value in manual mode",
            "TRACK": "Duty really delivered (≥ 0, e.g. PWM TRACK): back-calculation anti-windup; unwired (−1) = off",
            "OUT": "Manipulated variable",
            "reverse": "Reverse action (e.g. cooling: output rises when PV is above SP)",
            "cycle_s": "Calculation interval in seconds",
            "track_ti": "Back-calculation time Tt in seconds (0 = TI / 2); shorter pulls the I part faster",
            "i_rate_pct_h": "Largest change of the I part in % per hour (0 = no limit), against everything at once",
            "deadband_k": "Dead band around SP in K (0 = none): only the error beyond it counts, the output stays continuous",
        },
    },
    "HAND_OVERRIDE": {
        "title": "Manual override",
        "text": "Pauses the automatic while a value was changed by hand at the device. AUTO is the automatic value, ACT the value read back from the device. A deviation |ACT - AUTO| above `tol` that stays for `t_stable_s` (longer than the writer's minimum interval, so YAAC's own writes never count) is a manual change: for `t_pause_s` OUT holds the manual value (ACT at detection) and HAND is true, REMAIN counts the minutes left. The pause ends early on a rising edge of RST, when EN turns false, and (with `end_on_auto_change`) when AUTO has stood more than `tol` away from its value at the start of the pause for a few seconds (a transient AUTO after a restart does not end it). In the pause ACT only becomes a new manual value when it leaves what the block put out and stays away for `t_stable_s`; a constant offset applied after the block (e.g. a raise) is recognised from the echo of the block's own write and is not taken for a hand. `tol` must be above the writer's dead band and the device's step (rounding), otherwise YAAC's own, not written or rounded values count as a manual change. FREEZE is needed for every setback the plan itself writes after this block (window, away), otherwise it counts as a manual change. After the end the deviation is ignored until ACT matched AUTO once or for `t_stable_s`, so the not yet written device is not mistaken for another manual change. While FREEZE is true (e.g. window open) detection compares the ACT remembered at its rising edge instead of the live ACT, no new pause starts and a running pause keeps its manual value, so a window setback written by the plan is not mistaken for a manual change; afterwards the same grace time applies. With EN false there is no detection and OUT = AUTO. AUTO invalid gives OUT invalid unless paused; ACT invalid pauses detection and keeps the state; EN invalid (e.g. a thermostat dropped out) keeps the state too, only an explicit false ends the pause. `t_stable_s` is at least 1. The pause survives a restart.",
        "ports": {
            "AUTO": "Automatic value",
            "ACT": "Value read back from the device (same entity as the output, attribute if needed)",
            "EN": "false = no detection, a running pause ends, OUT = AUTO",
            "FREEZE": "true = compare the ACT remembered at the rising edge, no new pause (e.g. window open)",
            "RST": "Rising edge ends the pause",
            "OUT": "AUTO, or the manual value during the pause",
            "HAND": "Pause active (manual change detected)",
            "REMAIN": "Minutes left of the pause (0 = none)",
            "tol": "Deviation |ACT - AUTO| above this counts as manual; above the writer dead band and the device step",
            "t_stable_s": "The deviation must stay this long (s), at least 1; more than the writer's minimum interval",
            "t_pause_s": "Length of the pause (s)",
            "end_on_auto_change": "The pause ends early when AUTO changes by more than tol since the start of the pause",
        },
    },
    "SETPOINT_LEARN": {
        "title": "Setpoint learning",
        "text": "Learns a room's setpoint offset from manual changes, as a curve over the outdoor "
        "temperature AT. A manual change is a change of the thermostat's target ACT away from YAAC's "
        "commanded setpoint SP by at least `min_dev` that stays for `hold_s` (YAAC's own writes move ACT "
        "towards SP and never count; a later change of SP, e.g. the hand pause taking over ACT, does not "
        "cancel it); its size is ACT minus SP at its start, and the AT at its start is remembered. The "
        "changes of a local day are summed to one net direction (up, down, up = up; a net below `day_min` "
        "is none) and keep their mean AT; a day counts for up or for down, days of the other direction do "
        "not cancel. As soon as `n_days` of the last `window_days` days (5 of 7, today included, single "
        "days without a change allowed) went up within one AT band (their AT within ±`band` K of one of "
        "them), ASK_UP turns on and QUESTION holds the text with the mean AT of those days (e.g. "
        '"Living room: setpoint permanently +0.5 K at about 3 °C outside?") until YES or NO arrives '
        "(rising edges, e.g. from an ASK block with the repair channel and no timeout; ASK_UP / ASK_DOWN stay on while the question is open and go low for one execution after every answer, so a second band that is ready gets its own rising edge; a question withdrawn by CANCEL of the ASK block is no answer, it stays open and is asked again). A change that ACT cannot confirm because ACT is invalid when the hold time ends is dropped. YES changes the "
        "learned curve of the season (heating, or cooling while COOL is on) by `step` at that AT and on "
        "one side of it. Heating: a raise applies to the first point at or above the AT and every colder "
        "point (too cold at 4 °C is at least as cold below), a lowering to the last point at or below the "
        "AT and every warmer point. Cooling the other way round (overcooled at 24 °C is even more so when "
        "hotter: a raise goes to the warmer points, a lowering to the colder ones). The points on the other "
        "side stay; the curve blends over the one segment in between, and the changed side is evened out "
        "so it never ends up below (raise) or above (lowering) the AT's level: the heating curve keeps "
        "falling with AT, the cooling curve rising. Every point is limited to ±`max_ofs` (no question when "
        'the curve is at the limit there). NO asks no more for `snooze_d` days within that band, SNZ1/SNZ2/SNZ3 for `snooze1_d`/`snooze2_d`/`snooze3_d` days (7/14/28: answers like "don\'t ask for 1/2/4 weeks", e.g. from the ALT/ALT2/ALT3 buttons of ASK); all of them forget '
        "the band's days. With `lower` the same works for lowering (ASK_DOWN, −`step`). OFS is the curve "
        "at the current AT (points every `at_step` K from `at_min` to `at_max`, linear between them, held "
        "outside; the last AT while AT is invalid). Without a wire at AT the days carry no AT and every "
        "YES raises the whole curve: one flat offset (text `question`). Add OFS to the room's base "
        "setpoint (a wire back into the setpoint chain needs `delay`). Curves, counted days, open question "
        "and snoozes survive a restart (an old flat offset becomes a flat curve). The properties show "
        "both curves in a curve editor (online: the learned curves CURVE_HEAT/CURVE_COOL); an edited "
        "curve (`curve_heat`/`curve_cool`, x:y like INTERP) or a flat value (`ofs_heat`/`ofs_cool`) is "
        "taken over when it is changed. With `apply` `local` YES changes only the two points around the question's AT "
        "(linear weights, exactly `step` at the AT, no monotonic pass), e.g. for a shading correction in % over the sun "
        'elevation (`at_min`/`at_max`/`at_step` 0 … 60 … 5, `unit` "%", `at_unit` "°"). With `window_en_days` the window is '
        "the last `window_days` days on which EN was on at some point (cloudy or empty days neither count nor push older days out).",
        "ports": {
            "ACT": "Target temperature of the thermostat (IN_REAL, attribute temperature of the climate entity)",
            "SP": "Setpoint YAAC commands (the value at the output block's input)",
            "AT": "Outdoor temperature (e.g. forecast mean of the next hours); unwired = one flat offset",
            "COOL": "Cooling season: learn and output the cooling curve (off = heating)",
            "EN": "Learning on (off e.g. while a window is open or the thermostat is not in its manual mode)",
            "YES": "Answer yes (rising edge): apply the step",
            "NO": "Answer no (rising edge): start again, no question for snooze_d days in this AT band",
            "SNZ1": 'Answer "don\'t ask for a while" 1 (rising edge): like NO, but snooze1_d days',
            "SNZ2": 'Answer "don\'t ask for a while" 2 (rising edge): like NO, but snooze2_d days',
            "SNZ3": 'Answer "don\'t ask for a while" 3 (rising edge): like NO, but snooze3_d days',
            "OFS": "Learned offset of the current season at the current AT in K (add it to the base setpoint)",
            "OFS_HEAT": "Learned heating offset at the current AT in K",
            "OFS_COOL": "Learned cooling offset at the current AT in K",
            "UP_DAYS": "Days raised by hand within the window (the most within one AT band)",
            "DOWN_DAYS": "Days lowered by hand within the window (the most within one AT band)",
            "TODAY": "Net manual change of today in K",
            "ASK_UP": "Question open: raise permanently by step (→ ASK.TRIG)",
            "ASK_DOWN": "Question open: lower permanently by step (only with lower)",
            "QUESTION": "Text of the open question, empty when none",
            "CURVE_HEAT": "Learned heating curve as x:y points (AT in °C : offset in K)",
            "CURVE_COOL": "Learned cooling curve as x:y points (AT in °C : offset in K)",
            "room": "Room name in the question (empty = block id)",
            "n_days": "Days with a change (same direction, one AT band) before asking",
            "window_days": "Window of the last days (today included) the days are counted in",
            "day_min": "Smallest net change of a day in K; below it the day counts as none",
            "step": "Step added to the curve on YES in K (at the AT of the question and on one side of it)",
            "min_dev": "Smallest manual change from SP that counts, in K",
            "hold_s": "A manual change must stay this long (s) to count",
            "max_ofs": "Limit of every curve point (±K); at the limit no more questions",
            "snooze_d": "Days without a question in that AT band after NO",
            "snooze1_d": "Days without a question in that AT band after SNZ1 (default 7)",
            "snooze2_d": "Days without a question in that AT band after SNZ2 (default 14)",
            "snooze3_d": "Days without a question in that AT band after SNZ3 (default 28)",
            "lower": "Also learn lowering (question −step, output ASK_DOWN)",
            "at_min": "Outdoor temperature of the first curve point (°C)",
            "at_max": "Outdoor temperature of the last curve point (°C)",
            "at_step": "Distance of the curve points in K (at most 20 points)",
            "band": "Days count together when their AT lie within ±band K",
            "ofs_heat": "Sets the heating curve flat to this offset; taken over when changed",
            "ofs_cool": "Sets the cooling curve flat to this offset; taken over when changed",
            "curve_heat": "Heating curve set by hand (x:y; …, empty = learned only); taken over when changed",
            "curve_cool": "Cooling curve set by hand (x:y; …, empty = learned only); taken over when changed",
            "question": "Text of QUESTION without AT; {room} = room, {step} = signed step, {dir} = raise / lower; empty = default of `lang`",
            "question_at": 'Text of QUESTION with AT; {room}, {step}, {dir}, {at} = outdoor temperature (°C, whole), {range} = where the change applies (e.g. "about 3 °C outside and colder"); empty = default of `lang`',
            "lang": "Language of the default question texts (en or de)",
            "decimal": "Decimal sign of the step in QUESTION (. or ,)",
            "apply": "What YES changes: season = one side of the curve (heating/cooling rule), local = only the two points around the question's AT (shading over the sun elevation)",
            "window_en_days": "The window counts only days on which EN was on at some point (the last window_days such days); days without learning neither count nor push older days out",
            "unit": "Unit of step in the default question texts (K, % ...)",
            "at_unit": "Unit of AT in the default question texts with apply local (°C, ° ...)",
        },
    },
    "SHADE_LEARN": {
        "title": "Shading learning (sun position)",
        "text": "Learns a shading (slat tilt) correction per sun position from manual corrections, "
        "not per day. The sun's position maps to a field: elevation rows of `elev_step` (10°) from 0° "
        "(the last row starts at `elev_max`, 70°, and is open-ended) × azimuth sectors of `az_step` "
        "(20°) around the full circle, absolute (0° = north, clockwise; `az_offset` shifts the first "
        "edge, e.g. to a facade's edge). A correction is a change of ACT (today's correction, e.g. the "
        "+/- helper in %, without the learned offset) by at least `min_dev` that stays for `hold_s`; "
        "clicks in a row count as one change. It is one observation, its sign the direction, in the "
        "field of the sun (ELEV, AZ) when it was made. A change that returns to the value before the "
        "previous change within `undo_s` is a trial taken back: it removes that observation instead "
        "of adding an opposite one. Only with EN on, ELEV and AZ valid and ELEV ≥ 0 (a night reset of "
        "the helper is no correction). Each field keeps its last `n_obs` (5) observations; as soon as "
        "`n_same` (3) of them point the same way the field's offset moves one `step`, limited to "
        "±`max_ofs`, and its observations start again. With `confirm` the step is asked first: "
        'ASK_UP / ASK_DOWN turn on and QUESTION holds the text (e.g. "Living room: shading at sun '
        'elevation 30–40°, azimuth 160–180° permanently +5 %?") until YES or NO arrives (rising '
        "edges, e.g. from an ASK block; both go low for one execution after an answer, so the next "
        "ready field gets its own rising edge). YES applies the step; NO and SNZ1/SNZ2/SNZ3 apply "
        "nothing, clear the field's observations and ask no more for that field and direction for "
        "`snooze_d` / `snooze1_d` / `snooze2_d` / `snooze3_d` days. Without `confirm` the step "
        "applies at once. OFS is the learned offset at the current sun position, bilinearly "
        "interpolated between the four neighbouring field centres (azimuth wraps around, elevation "
        "is held above the first and below the last centre). A field without data counts as 0 and "
        "stays in the weights: OFS falls off towards 0 next to unlearned fields, a learned value "
        "never spreads to sun positions nobody corrected. While the sun is invalid OFS holds. Add "
        "OFS to today's correction and wire the sum to BLINDS `tilt_ofs` (a wire back into a "
        "loop needs `delay`). TABLE (DATA) lists every field with data (offset and observations) "
        "for debugging and a later editor. Fields, observations, the open question and snoozes "
        "survive a restart. Moving to a retained state of `SETPOINT_LEARN` (a curve over the "
        "elevation) takes its heating curve over as start offsets of all azimuths of a row; the "
        "param `start_curve` (the old CURVE_HEAT text, x = elevation) does the same by hand and "
        "fills only fields without data. Changing the grid params moves the learned offsets to the "
        "new fields and starts the observations again.",
        "ports": {
            "ACT": "Today's manual correction in % (e.g. the +/- helper as IN_REAL), without the learned offset",
            "ELEV": "Sun elevation in ° (unwired or invalid: no learning, OFS holds)",
            "AZ": "Sun azimuth in ° (0 = north, clockwise)",
            "EN": "Learning on (e.g. only while shading and somebody is home)",
            "YES": "Answer yes (rising edge): apply the step",
            "NO": "Answer no (rising edge): no step, no question for snooze_d days for that field and direction",
            "SNZ1": 'Answer "don\'t ask for a while" 1 (rising edge): like NO, but snooze1_d days',
            "SNZ2": 'Answer "don\'t ask for a while" 2 (rising edge): like NO, but snooze2_d days',
            "SNZ3": 'Answer "don\'t ask for a while" 3 (rising edge): like NO, but snooze3_d days',
            "OFS": "Learned offset at the current sun position in % (add it to today's correction)",
            "FIELD": "Current field as text (e.g. sun elevation 30–40°, azimuth 160–180°), empty without a valid sun",
            "STATUS": "off, no_sun, night, wait (a correction waits for its hold time), ask (a question is open), ok",
            "ASK_UP": "Question open: raise the field permanently by step (→ ASK.TRIG)",
            "ASK_DOWN": "Question open: lower the field permanently by step (→ ASK.TRIG)",
            "QUESTION": "Text of the open question, empty when none",
            "TABLE": "All fields with data: offset and last observations (+ up, − down), grid, current field and open question",
            "room": "Room name in the question (empty = block id)",
            "elev_step": "Height of an elevation row in °",
            "elev_max": "Elevation where the last, open-ended row starts in °",
            "az_step": "Width of an azimuth sector in ° (divides 360)",
            "az_offset": "Azimuth of the first sector edge in ° (0 = north)",
            "n_obs": "Observations kept per field",
            "n_same": "Of them in one direction for a step (more than half of n_obs)",
            "step": "Offset change per decision in %",
            "max_ofs": "Limit of every field's offset (±%); at the limit no more questions",
            "min_dev": "Smallest manual correction that counts in %",
            "hold_s": "A correction must stay this long (s) to count",
            "undo_s": "A correction back to the value before the previous one within this time (s) takes that observation back (0 = off)",
            "confirm": "Ask (ASK_UP / ASK_DOWN, YES) before a step is applied; off = apply at once",
            "snooze_d": "Days without a question for that field and direction after NO",
            "snooze1_d": "Days without a question after SNZ1 (default 7)",
            "snooze2_d": "Days without a question after SNZ2 (default 14)",
            "snooze3_d": "Days without a question after SNZ3 (default 28)",
            "start_curve": "Start offsets per elevation as x:y; … (x = ° elevation), fills fields without data; taken over when changed",
            "question": "Text of QUESTION; {room}, {step} = signed step, {unit}, {dir} = raise / lower, {elev}, {az}, {range} = both; empty = default of `lang`",
            "lang": "Language of the default question text (en or de)",
            "decimal": "Decimal sign of the step in QUESTION (. or ,)",
            "unit": "Unit of step in the default question text (% ...)",
        },
    },
    "PWM": {
        "title": "PWM (time-proportional output)",
        "text": "Turns a 0–100 % value (e.g. from a PID) into on/off pulses: Q is on for IN % of "
        "every CYCLE, e.g. 30 % of 20 min = 6 min on, 14 min off. For floor heating, valves or "
        "a thermostat driven by setpoint shifting. The duty is taken at the start of a cycle; "
        "a change during the on phase shortens or extends it at once, a change during the off "
        "phase waits for the next cycle. A pulse shorter than MIN_ON or a pause shorter than "
        "MIN_OFF is not cut: with `quantize` (default) the missing or surplus energy is carried "
        "to the next cycles (e.g. 5 % = one 180 s pulse every third cycle, 95 % = full cycles "
        "and now and then a longer pause), so the mean duty is right and there is no dead zone; "
        "DEFICIT shows what is still owed. Without `quantize` such pulses are dropped and such "
        "pauses filled. 0 % stays off and 100 % stays on. EN false = off. A missed cycle end "
        "(restart, time jump) starts the next cycle at once. TRACK (IN limited to 0–100 %, 0 "
        "while EN is false) goes to PID TRACK over a delayed wire.",
        "ports": {
            "IN": "Duty cycle in % (0–100)",
            "EN": "Enable (false = Q off)",
            "CYCLE": "Cycle time in seconds (1200 = 20 min)",
            "MIN_ON": "Minimum on time in seconds (180 = 3 min for thermal actuators)",
            "MIN_OFF": "Minimum off time in seconds",
            "Q": "Pulse output",
            "DUTY": "Effective duty of the current cycle in %",
            "ET": "Seconds since the start of the current cycle",
            "DEFICIT": "Energy still owed (+) or delivered too much (−) in % of a cycle, carried to the next cycles",
            "TRACK": "Duty to feed back to PID TRACK in % (IN limited to 0–100, 0 while EN is false)",
            "quantize": "Carry energy a cycle cannot deliver to the next cycles (false = drop short pulses, fill short pauses)",
        },
    },
    # -- code -----------------------------------------------------------------
    "PY": {
        "title": "Python code",
        "text": "A few lines of Python with your own inputs and outputs (BOOL, REAL, INT, TEXT, DATA). "
        "Inputs and outputs are variables of the same name; an output the code does not assign keeps its last value. "
        "Also available: state (dict that survives restarts), dt (seconds since the last run), now (epoch seconds), "
        "wake(seconds) (run again later), log(...) and math. Runs only when the integration option "
        '"Allow Python code blocks" is on; import needs "Allow imports in Python blocks". '
        "Modules for the network and other processes (socket, http, urllib, requests, aiohttp, "
        "asyncio, subprocess and others) are refused also then: output the message as DATA "
        "and send it with a network block (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP). "
        "Limits: 20 ms per run (3 times in a row or one run over 200 ms switch the block off until the plan restarts), "
        "100 000 loop iterations and calls per run. The editor allows 4000 characters and 4 inputs and 4 outputs; "
        "raise them under Limits as needed, there is no maximum. "
        "The checks prevent accidents, they are no sandbox: the code runs inside Home Assistant. "
        "In a backtest or simulation socket is a dummy that sends nothing, only modules without "
        "side effects can be imported and no file can be opened.",
        "ports": {
            "code": "The Python program",
            "ports": "Inputs and outputs: name, type and (inputs) what an invalid value does",
            "limits": "Deviations from the default limits (time, loop iterations; length and ports without a maximum)",
        },
    },
    # -- random -------------------------------------------------------------
    "RANDOM": {
        "title": "Random value",
        "text": "OUT is a random number between MIN and MAX (evenly distributed). While EN is on it "
        "draws a new one every PT seconds and on every rising edge of TRIG; while EN is off it holds "
        "the last one. It starts with a random value. The value and the running time survive a Home "
        "Assistant restart. Set seed for the same sequence after every start (tests, backtest).",
        "ports": {
            "EN": "Enable: draw new values (off = hold)",
            "MIN": "Lowest value",
            "MAX": "Highest value",
            "PT": "New value every PT seconds (0 = only on TRIG)",
            "TRIG": "Rising edge: draw a new value now",
            "OUT": "Random value",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
    "RANDOM_SWITCH": {
        "title": "Random switch",
        "text": "Presence simulation: while EN is on, Q switches on and off by itself. Each on phase "
        "lasts a random time between ON_MIN and ON_MAX seconds, each off phase between OFF_MIN and "
        "OFF_MAX (at least 1 s). It starts with an off phase when EN turns on; EN off switches Q off "
        "at once. REMAIN is the time to the next switch at the last evaluation. The running phase "
        "survives a Home Assistant restart. Set seed for the same sequence after every start.",
        "ports": {
            "EN": "Enable (e.g. away and evening)",
            "ON_MIN": "Shortest on time in seconds",
            "ON_MAX": "Longest on time in seconds",
            "OFF_MIN": "Shortest off time in seconds",
            "OFF_MAX": "Longest off time in seconds",
            "Q": "Switch output",
            "REMAIN": "Seconds until the next switch",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
    "RANDOM_DELAY": {
        "title": "Random delay",
        "text": "Q follows IN after a random delay between DMIN and DMAX seconds, drawn anew for every "
        "change (e.g. lights off at 22:30 plus 0–40 min). If IN goes back before the delay has run "
        "out, Q stays as it is. With edges = rising only switching on is delayed and Q follows a "
        "falling IN at once. The first value after the start is taken over at once. A running delay "
        "survives a Home Assistant restart. Set seed for the same sequence after every start.",
        "ports": {
            "IN": "Input",
            "DMIN": "Shortest delay in seconds",
            "DMAX": "Longest delay in seconds",
            "Q": "Delayed input",
            "REMAIN": "Seconds until Q follows IN (0 = nothing pending)",
            "edges": "both = delay every change, rising = only delay switching on",
            "seed": "Start value of the random generator; empty = a new random sequence on every start",
        },
    },
    # -- select ---------------------------------------------------------------
    "MOVE": {
        "title": "Move (sample and hold)",
        "text": "Copies IN to OUT and keeps it there. Mode edge: copy on a rising edge of EN "
        "(the moment EN turns on). Mode level: follow IN while EN is on, hold while it is off. "
        "Until the first copy OUT follows IN. The stored value survives a Home Assistant restart.",
        "ports": {
            "IN": "Value to store",
            "EN": "Copy trigger (edge) or enable (level)",
            "OUT": "Stored value",
            "mode": "edge = copy when EN turns on, level = follow IN while EN is on",
        },
    },
    "SEL": {
        "title": "Selector",
        "text": "OUT = input number K (IN0, IN1, …). K is rounded and limited to the existing "
        "inputs. Only K and the selected input must be valid: an invalid input that is not "
        "selected does not invalidate OUT. Add more inputs with +.",
        "ports": {
            "K": "Index of the selected input (0 = IN0); connect a binary value via B→R",
            **{f"IN{i}": f"Value at K = {i}" for i in range(8)},
        },
    },
    "SEL_DATA": {
        "title": "Selector (data)",
        "text": "OUT = DATA input number K (IN0, IN1, …), e.g. one scene per input; the scenes "
        "can be typed into the unwired inputs as JSON or YAML. K is rounded and limited to the "
        "existing inputs. Add more inputs with +.",
        "ports": {
            "K": "Index of the selected input (0 = IN0)",
            **{f"IN{i}": f"Data at K = {i}" for i in range(8)},
        },
    },
}


#: texts of the Settings block kinds (``cfg_schemas``): title, text, group titles, preset
#: titles (``preset`` = label of the preset choice) and one text per field
CFG_TEXTS: dict[str, dict[str, Any]] = {
    "blind": {
        "title": "Blind",
        "text": "The settings of the blind template: wire OUT to the `cfg` input of every blind that shares them (a facade or a room). A blind's `override` input (DATA with the same keys, e.g. `pos_shade: 20`) wins: override > these settings > the template's defaults.",
        "groups": {
            "sun": "Sun: when to shade",
            "slats": "Position and slats: how to shade",
            "heat": "Heat and winter",
            "wind": "Wind",
            "presence": "Presence, door and manual",
        },
        "presets": {
            "": "None (defaults)",
            "two_way_80": "Two-way slats 80 mm (closed at 0 % and 100 %)",
            "one_way_80": "One-way slats 80 mm (closed at 0 %)",
        },
        "preset": "Blind type (preset)",
        "fields": {
            "facade_az": "The facade faces azimuth (°), e.g. 180 = south; only used when the facade input has no facade_az",
            "az_from": "Sun on the facade from azimuth (°); empty = facade azimuth − 90°",
            "az_to": "Sun on the facade up to azimuth (°); empty = facade azimuth + 90°",
            "elev_min": "Minimum sun elevation (°)",
            "sun_min": "Shade from a radiation of (W/m²)",
            "sun_light_min": "Light shading from a radiation of (W/m²): below sun_min the slats are tilt_light more open; 0 = off",
            "t_max_min": "Shade from a highest temperature of the next hours of (°C)",
            "t_room_min": "… or from a room temperature of (°C)",
            "sunlit_min": "With a facade window: shade only when direct sun reaches this share of the glass (0–1); 0 = ignore",
            "t_on_min": "Conditions met this long → down (min)",
            "t_off_min": "Conditions gone this long → up (min)",
            "pos_shade": "Position while shading (%)",
            "tilt_track": "Slats follow the sun: as open as possible while direct sun stays out (cut-off)",
            "tilt_shade": "Slats while shading when tilt_track is off (%)",
            "tilt_light": "Light shading: slats this much more open (%)",
            "slat_ratio": "Slat spacing / slat width, e.g. 72 / 80 mm = 0.9",
            "slat_deg_closed": "Slat angle at 0 % (°; 0 = horizontal, 90 = vertical)",
            "slat_deg_open": "Slat angle at 100 % (°): −80 = closed the other way (0 % and 100 % closed, 50 % horizontal); for slats that only go from closed (0 %) to open (100 %): 0",
            "tilt_margin": "Slats this much more closed than the cut-off angle (°)",
            "tilt_min": "Slats following the sun: at least (%)",
            "tilt_max": "Most open slats (%): 50 = horizontal when 0 % and 100 % are closed; 100 for slats closed only at 0 %",
            "tilt_step": "Slats move only for a change of at least (%)",
            "t_tilt_min": "… and at most every (min)",
            "t_heat_min": "Heat mode from a highest or room temperature of (°C): sun on the facade → down even without direct sun on the glass, slats at tilt_heat; 0 = off",
            "tilt_heat": "Heat mode without direct sun on the glass: slats (%)",
            "heat_gain": "Winter mode: while heating, the shading slats open by this share of the way to tilt_max (solar heat gain); 0 = off",
            "t_heating_min": "Winter mode: heating counts as active this long after it was last on (min)",
            "wind_max_present": "Wind guard from gusts of (km/h) while somebody is in the room",
            "wind_max_absent": "Wind guard from gusts of (km/h) while nobody is in the room",
            "t_wind_presence_min": "Presence counts this long for the wind limit (min)",
            "t_wind_min": "Gusts below the limit − 10 this long → wind guard off (min)",
            "t_wind_fail_min": "No wind data this long (gust invalid, e.g. weather station unavailable, or wind_ok 0, e.g. forecast not fetched) → up like the wind guard (min); 0 = off",
            "hand_wind_max_h": "A manual position that holds the blind against the wind guard ends after this many hours of wind (h, 0 = no limit); the counter runs while wind and the manual position are both active and starts again when the wind guard ends; then the wind guard drives the blind up",
            "t_door_min": "Door: stays up this long afterwards (min)",
            "t_release_min": "Without presence this long → release for the automation (manual position and privacy end) (min)",
            "t_away_min": "Nobody in the home zone this long → release (min); bridges the short drop at a Home Assistant restart",
            "auto_on_end": "A manual move all the way up (100 %) ends the manual position at once, like a press on auto (the blind goes back to the automation's target, so it cannot be kept fully open by hand while shading)",
            "keep_hand_on_shade_end": "The end of shading does not end a manual position (it stays until release, presence timeout or auto); off = the end of shading ends it and the blind drives to the automation's target. The start of shading always ends it",
            "hand_end_on_leave": "Leaving the home zone (after t_away_min) ends a manual position so the automation takes over; the manual privacy hold stays (only auto ends it). Off = a manual position stays until its own release timer",
            "hold_closed": "Hold closed (for profiles such as cinema): the blind goes to hold_pos with the slats at hold_tilt and stays there, whatever the sun, day or night; the shading logic is bypassed. A layer below the manual position, the wind guard (twitches, delay), the manual privacy hold and close, above the shading; ending the profile or a rising edge at auto releases it",
            "hold_pos": "Position while hold_closed is on (%, 0 = closed)",
            "hold_tilt": "Slats while hold_closed is on (%, 0 = closed)",
            "elev_night": "Night below a sun elevation of (°): at night the end of a manual position, close or privacy never drives the blind up, it stays down until auto by day or everybody has left; 0 = sunset, −6 = civil dusk",
        },
    },
    "power_balance": {
        "title": "Power balance",
        "text": "Tuning of the Power balance block (POWER_BALANCE): averaging, meter direction, rounding, export/import thresholds and how a battery counts.",
        "groups": {"measure": "Measurement", "battery": "Battery"},
        "presets": {},
        "fields": {
            "avg_s": "Moving-average window (s) over the surplus; 0 = none",
            "invert": "The meter counts export positive (current transformer the other way round)",
            "round_w": "Outputs rounded to this step (W): fewer re-evaluations downstream",
            "thresh_w": "EXPORT/IMPORT switch on at ± this power (W), off again at 0 (hysteresis)",
            "stale_s": "GRID unchanged this long = invalid (s); 0 = off",
            "bat_invert": "The battery sensor counts discharging positive",
            "bat_share": "Share of the battery charging power that counts as available (%): 0 = battery first, 100 = loads first",
            "allow_discharge": "Loads may run from the battery (off: discharging power is subtracted)",
        },
    },
    "load": {
        "title": "Load",
        "text": "Timing of the surplus loads (LOAD_SWITCH): delays, minimum times and hysteresis; one Settings block can feed all loads of a chain.",
        "groups": {"timing": "Timing"},
        "presets": {},
        "fields": {
            "on_delay_s": "The budget must cover the load this long before it switches on (s)",
            "off_delay_s": "The budget must be short this long before the load switches off (s)",
            "min_on_s": "Minimum on time (s); EN false still switches off at once",
            "min_off_s": "Minimum off time (s), also for FORCE",
            "hyst_w": "Shortfall tolerated while on (W)",
            "measured": "Use the measured power P_ACT for REST and P_ON while on",
        },
    },
    "price_window": {
        "title": "Cheapest hours",
        "text": "Window and selection of the cheapest-hours block (PRICE_WINDOW).",
        "groups": {"window": "Window", "selection": "Selection"},
        "presets": {},
        "fields": {
            "from": "Window start (HH:MM); empty = midnight",
            "until": "Window end (HH:MM); empty or equal to from = 24 h; before from = over midnight",
            "slot_min": "Chunk length (min): 15, 30 or 60",
            "contiguous": "Run in one block of consecutive chunks",
            "max_price": "Never run in chunks above this price (ct/kWh); empty = no limit",
            "free_below": "Also run whenever the price is at or below this (ct/kWh); empty = off",
            "ensure": "Use chunks without a known price so the run time is reached",
        },
    },
}

# --- device models and device blocks (own module) ---
from . import descriptions_devices as _devices  # noqa: E402

DESCRIPTIONS.update(_devices.DESCRIPTIONS)
CFG_TEXTS.update(_devices.CFG_TEXTS)

_TABLES = {
    "en": (DESCRIPTIONS, COMMON_PORTS),
    "de": (descriptions_de.DESCRIPTIONS, descriptions_de.COMMON_PORTS),
}


def add_descriptions(texts: dict[str, dict[str, dict[str, Any]]]) -> None:
    """Texts of extension block types: ``{lang: {type: {"title", "text", "ports"}}}``.

    Languages other than ``LANGUAGES`` are ignored; a missing language falls back to English
    in the editor."""
    for lang, table in texts.items():
        if lang in _TABLES:
            _TABLES[lang][0].update(table)


def remove_descriptions(type_names: list[str] | tuple[str, ...]) -> None:
    """Drop the texts of extension block types again (all languages)."""
    for descriptions, _common in _TABLES.values():
        for name in type_names:
            descriptions.pop(name, None)


def describe(type_name: str, names: list[str], lang: str = "en") -> tuple[str, str, dict[str, str]]:
    """(title, text, port descriptions) for a block type in ``lang``; unknown types get empty texts."""
    descriptions, common = _TABLES.get(lang, _TABLES["en"])
    d = descriptions.get(type_name, {})
    ports = {n: d.get("ports", {}).get(n) or common.get(n, "") for n in names}
    return d.get("title", ""), d.get("text", ""), {k: v for k, v in ports.items() if v}


def cfg_texts(kind: str, lang: str = "en") -> dict[str, Any]:
    """Texts of a Settings block kind in ``lang`` (title, text, groups, presets, fields)."""
    table = descriptions_de.CFG_TEXTS if lang == "de" else CFG_TEXTS
    return dict(table.get(kind, {}))
