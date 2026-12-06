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
    "on_stop": "Value written when the plan stops: disabled, stopped by an error without a last working version, deleted, sheet switched off, Home Assistant shutdown or unload (empty = the output keeps its state). A save or restart of a running plan does not write it. Set it for relays and heaters, leave it empty for covers",
    "fallback_after_s": "Seconds the input must be invalid before `fallback` is written (0 = at once, but never before the first valid value). With a time the fallback is also written when the input is invalid from the start of the plan, and short dropouts do not switch",
    "verify_s": "Seconds after a write the entity is read back (0 = off). If it does not show the value (numbers within the step of the entity, cover position and light brightness within 5 %), the value is written once more; if it still differs an event log entry and a repair issue are raised, which go when the entity follows again",
    "repeat_s": "While SAFE is true: send the value again every this many seconds (at least 10; 0 = off), unless the entity already shows it",
    "step_s": "Calculation step in seconds (at least 0.01) while the output is moving "
    "(empty = automatic: PT1 T/50, ramp 1/100 of the remaining time, 1–60 s)",
}

_NET_PORTS: dict[str, str] = {
    "IN": "Value to send (data or text)",
    "TRIG": "Rising edge sends IN again, also unchanged",
    "OK": "The last send worked",
    "mode": "change = send every change of IN, trigger = send only on a rising edge of TRIG",
    "min_interval_s": "Minimum time between two sends in seconds (a newer value waits)",
}

_NET_IN_PORTS: dict[str, str] = {
    "OUT": "Message delivered last: JSON as data, else text (see decode)",
    "DROPPED": "Messages dropped since the start (sender not allowed, too large, rate "
    "limit, cannot be decoded)",
    "decode": "How the payload becomes OUT: auto, text, json or hex",
    "rate_per_s": "Most messages per second (more are dropped and counted)",
    "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
    "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
    "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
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
        "text": 'Transparent frame with a large title to label a part of a sheet (for example "Outdoor temperature"); the title is the block\'s comment field. Collapsed, the area shows as one block with its area connections as ports. The engine ignores it.',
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
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_REAL": {
        "title": "Jump mark in (number)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_BOOL": {
        "title": "Jump mark out (binary)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_BOOL": {
        "title": "Jump mark in (binary)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_TEXT": {
        "title": "Jump mark out (text)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_TEXT": {
        "title": "Jump mark in (text)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_DATA": {
        "title": "Jump mark out (data)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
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
        "text": "Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid (e.g. false for a presence flag). "
        "In a plan in cycle mode a pulse that goes back before the next cycle is still seen for one cycle.",
        "ports": {
            "OUT": "Value of the reference",
            "name": "Name of the reference",
            "default": "Value while there is no valid source (empty = OUT invalid)",
        },
    },
    "REF_OUT_TEXT": {
        "title": "Message channel out (text)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name. Only changes are sent: not the value at the plan start and not an invalid value.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_OUT_DATA": {
        "title": "Message channel out (data)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name. Only changes are sent: not the value at the plan start and not an invalid value.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_IN_TEXT": {
        "title": "Message channel in (text)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. The mode decides what happens with messages that arrive at once or while the input is busy. Every delivered message is an event.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with messages at once or while busy: latest, fifo, pipeline, first or last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline), 1–1000",
        },
    },
    "REF_IN_DATA": {
        "title": "Message channel in (data)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. The mode decides what happens with messages that arrive at once or while the input is busy. Every delivered message is an event.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with messages at once or while busy: latest, fifo, pipeline, first or last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline), 1–1000",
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
        "text": "The geometry of a facade and its balcony (ceiling, side walls, windows) as DATA for BLINDS. FACADE carries the facade only, BALCONY (port OUT) adds the balcony. The properties draw it and preview the sun on the glass.",
        "ports": {
            "OUT": "BALCONY: the facade with the balcony geometry (ceiling, walls), facade_az (if set) and windows",
            "FACADE": "The facade only: facade_az (if set) and windows, no balcony geometry",
            "facade_az": "The facade faces azimuth (°), e.g. 180 = south; empty = the blinds use the facade_az of their settings",
            "tilt_deg": "Inclination of the glass (°): 90 = a vertical wall; less = a roof window (0 = horizontal); empty = the blinds use the tilt_deg of their settings. A sloped window ignores the balcony geometry",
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
        "text": "Settings of one kind (blind, energy ...) as one DATA value: every setting has its default, a preset sets a group of values at once, and the properties store only what deviates. Wire OUT to the `cfg` / `CFG` input of the blocks that use the settings.",
        "ports": {
            "kind": "Kind of settings (schema): which settings this block has and which blocks read them",
            "preset": "Preset of the kind (e.g. the blind type): sets a group of values; every value can still be set on its own; empty = the defaults",
            "OUT": "All settings of the kind as one flat DATA value {key: value} (effective values)",
        },
    },
    "POWER_BALANCE": {
        "title": "Power balance",
        "text": "Turns the grid meter reading into the PV surplus and the budget for a chain of surplus loads: the surplus is smoothed, the controlled loads are added back, and allowed grid import (capped by the §14a limit) is added on top.",
        "ports": {
            "GRID": "Grid power (W): + import, − export (the meter's total power)",
            "ALREADY": "Power the controlled loads draw now (W): the sum of their P_ON (delayed wire) or of their meters",
            "BAT": "Battery power (W): + charging, − discharging; unwired = no battery",
            "RESERVE": "Power kept free (W): stays as export or for the battery",
            "IMPORT_MAX": "Grid import the loads may use on top of the surplus (W), e.g. while the price is cheap; 0 = surplus only",
            "LIMIT": "§14a signal active (control box contact): the import part is capped at LIMIT_W",
            "LIMIT_W": "Grid power allowed for the controlled loads while LIMIT is on (W); default 4200 W = 4.2 kW per device",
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
        "text": "Switches one load of a priority chain by the budget: on when BUDGET covers P for the on delay, off when it is short for the off delay, with minimum times. REST passes the remaining budget to the next, lower-priority load.",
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
            "REST": "Budget for the next load (W): BUDGET - P_ON; while waiting to switch on BUDGET - P (reserved). May be negative",
            "P_ON": "Power this load draws by the plan (W): P (or P_ACT with measured) while on, else 0; sum them into ALREADY of Power balance",
        },
    },
    "ENERGY_COUNTER": {
        "title": "Energy and cost counter",
        "text": "Integrates the power P (W) to energy (kWh) and, with PRICE (ct/kWh), to costs: since the last reset, since local midnight and for the previous day. Kept across a restart, works in a backtest.",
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
        "text": "Reads the dynamic electricity prices of today and tomorrow from a price sensor (Tibber, Nord Pool, EPEX Spot, ENTSO-E, aWATTar, Octopus) and delivers them as one series in ct/kWh with the current price and daily statistics.",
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
        "text": "Switches a load on for DURATION hours in the cheapest chunks of a daily window (dishwasher, pool pump, heating rod), from the price series of PRICES. The time already run in the period counts.",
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
        "text": "Takes a bundle apart (the opposite of PACK): one output per key. `keys` lists the keys to take out, separated by commas, optionally with a type (`pos_left, shade:BOOL, why:TEXT`). A missing key or a null is an invalid output.",
        "ports": {
            "IN": "The bundle {key: value}",
            "keys": "Keys to take out: name or name:TYPE, separated by commas",
        },
    },
    "PACK": {
        "title": "Bundle",
        "text": "Bundles several values into one DATA dict, so one wire carries them all (for example the room sensors of the blind template as its `env` input). `keys` names the inputs in order, separated by commas (`elev, az, sun`). An invalid input becomes its key with null.",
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
        "text": "Mixes a color from red, green and blue (0–255 each) and delivers it as light data (RGB, for `light.turn_on`) and as hex text (HEX). Unwired channels are constants, set with the color mixer in the properties; the block shows the color as a swatch.",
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
        "text": "Mixes a light color from red, green, blue, cold white and warm white (0–255 each) plus a brightness in % (0–100), for lights with RGBWW color mode. Unwired channels are constants, set with the color mixer in the properties. LIGHT is ready for `light.turn_on`.",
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
        "text": "Reads a number from an entity (for example a temperature); an unreadable state such as `unavailable` gives an invalid value. Lights read as brightness in %, covers as position in %. With stale_min the output VALID shows whether the entity still delivers data.",
        "ports": {
            "VALID": "Data check (only with stale_min > 0): false while the entity is unavailable or has not reported for stale_min minutes",
            "stale_min": "Minutes without a report after which VALID turns false; 0 = no data check and no VALID output",
            "unavail": "Unreadable state: invalid = OUT invalid (default); hold = keep the last valid value",
        },
    },
    "FORECAST": {
        "title": "Weather forecast",
        "text": "Mean, median, minimum, maximum or sum of hourly values: hours_back hours of history and hours_ahead hours of hourly forecast from a weather entity or a forecast sensor (DWD, Solcast, Open-Meteo). SERIES passes the forecast hours on to planner blocks.",
        "ports": {
            "OUT": "Result including the solar correction (holds the last value when "
            "fetching fails)",
            "BASE": "Result without the solar correction (forecast only)",
            "SUN": "Solar offset in K: OUT − BASE, 0 with solar_factor 0",
            "N": "Number of hourly values used (hours without data not counted)",
            "VALID": "True if the last fetch delivered values (and the source reported "
            "within max_age_min)",
            "SERIES": "Forecast hours as a series for planner blocks: DATA {t0, step: 3600, v}, solar-corrected, history left out",
            "until": "midnight = the forecast ends at local midnight (rest of today, e.g. PV "
            "energy still to come today with function sum); empty = hours_ahead only",
            "max_age_min": "VALID false when the source has not reported for this many minutes (checked at each fetch); 0 = off",
            "entity_id": "Weather entity (weather.*) or sensor with a forecast attribute "
            "(data, detailedHourly, wh_period …)",
            "field": "Quantity of the weather forecast, e.g. temperature; ignored for sensors. wind_bearing: degrees or compass directions",
            "history_entity": "Sensor for the history; empty = attribute of the weather entity",
            "hours_back": "Hours back, 0 = none (both 0 = current value)",
            "hours_ahead": "Hours ahead, 0 = none",
            "function": "mean, median, min, max or sum (e.g. PV energy in Wh over the hours)",
            "refresh_min": "Fetch interval in minutes, on the clock (15 = :00, :15, …)",
            "solar_field": "Irradiance field of the forecast in W/m², e.g. sun_irradiance (DWD)",
            "solar_factor": "Solar correction in K per W/m², added to every forecast hour; 0 = off",
            "attribute": "Forecast attribute of a sensor (data, detailedHourly, detailedForecast, wh_period, watts); empty = the first one present",
            "more_entities": "Further sensors with the same attribute, comma-separated, merged by time",
        },
    },
    "IN_BOOL": {
        "title": "Binary input",
        "text": "Reads an on/off state from an entity (on/off, true/false, home/not_home and so on). Buttons and event entities give a 1 s pulse per press. With stale_min the output VALID shows whether the entity still delivers data.",
        "ports": {
            "VALID": "Data check (only with stale_min > 0): false while the entity is unavailable or has not reported for stale_min minutes",
            "stale_min": "Minutes without a report after which VALID turns false; 0 = no data check and no VALID output",
            "unavail": "Unreadable state: invalid = OUT invalid (default); hold = keep the last valid value",
        },
    },
    "COVER": {
        "title": "Cover",
        "text": "One block for a cover (blind, shutter, venetian blind): reads state, position and slat tilt and writes position and tilt like a number output (only on change, with deadband and min_interval_s, never on a plan start).",
        "ports": {
            "POS": "Position to drive to in % (0 = closed, 100 = open); output: the reported "
            "position (`current_position`)",
            "TILT": "Slat tilt to set in %; output: the reported tilt (`current_tilt_position`)",
            "SAFE": "Safety value: while true, POS and TILT are written at once, also at the plan start, and repeated with repeat_s (e.g. the wind guard)",
            "STATE": "State text: open, closed, opening or closing (invalid while unavailable)",
            "AVAILABLE": "False while the cover is unavailable or unknown",
            "entity_id": "Cover entity (cover.*)",
            "deadband": "Changes smaller than this are not written",
            "min_interval_s": "Minimum time between two writes of position or tilt in seconds",
        },
    },
    "OUT_REAL": {
        "title": "Number output",
        "text": "Writes a number to an entity, only on change: a setpoint to a thermostat, a brightness to a light, a position or slat tilt to a cover. A dead band and a minimum interval limit how often it writes. Nothing is written before the value has been valid once.",
        "ports": {
            "SAFE": "Safety value: while true, IN is written at once (also at the plan start, ignoring dead band and minimum interval) and again on every rising edge; repeat_s repeats it. Unwired = false",
            "deadband": "Changes smaller than this are not written",
            "min_interval_s": "Minimum time between two writes in seconds",
            "cover": "cover.* only: position = `cover.set_cover_position`, tilt = slat tilt "
            "with `cover.set_cover_tilt_position`, move = > 0 open, < 0 close, 0 stop",
        },
    },
    "OUT_BOOL": {
        "title": "Binary output",
        "text": "Switches an entity on or off, only on change. Writes only after the value has been valid once; an unwired IN writes nothing. On a cover 1 opens and 0 closes it.",
        "ports": {
            "SAFE": "Safety value: while true, IN is written at once (also at the plan start, ignoring dead band and minimum interval) and again on every rising edge; repeat_s repeats it. Unwired = false"
        },
    },
    "OUT_DATA": {
        "title": "Action output",
        "text": 'Calls a Home Assistant action with the DATA value (a dict) as its data, only on change, for example `light.turn_on` with `{"rgb_color": [255, 0, 0], "brightness_pct": 40}`. The entity is the target (empty = none). Writes only after the value has been valid once.',
        "ports": {
            "IN": "Data of the action (dict)",
            "service": "Action to call, e.g. `light.turn_on`",
            "entity_id": "Target entity (empty = no target)",
            "min_interval_s": "Minimum time between two calls in seconds",
        },
    },
    "ASK": {
        "title": "Question",
        "text": "Asks a question with two to five buttons on the phone, in Settings → Repairs or both, and pulses the answer at YES, NO, ALT, ALT2 or ALT3, or TIMEOUT when nobody answers in time.",
        "ports": {
            "TRIG": "Rising edge asks the question (again)",
            "EN": "False withdraws an open question and blocks new ones (unwired = true)",
            "CANCEL": "True withdraws an open question and blocks new ones",
            "MSG": "Text of the question (optional); replaces `message` for a question when wired and not empty at the rising edge of TRIG",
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
        "text": "Sends an HTTP request with IN as body (GET: as query string) and shows the answer: OK true for 2xx, STATUS code, RESPONSE as JSON or text. Sends when IN changes or on a rising edge of TRIG and never waits for the answer.",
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
        "text": "Sends IN as UDP datagram to host:port: text as UTF-8, a dict as compact JSON, a list as one datagram per item. STATUS is the number of datagrams sent; with a reply wait time RESPONSE is the first reply. Sends when IN changes or on a rising edge of TRIG.",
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
        "text": "Publishes IN to an MQTT topic through the Home Assistant MQTT integration: text as is, anything else as JSON. Sends when IN changes or on a rising edge of TRIG. STATUS is 1 after a publish.",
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
        "text": "Keeps one WebSocket connection to the URL while the plan runs and sends IN over it: text as text message, a dict as JSON, a list as one message per item. RESPONSE is the last message received. Sends when IN changes or on a rising edge of TRIG.",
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
        "text": "Keeps one TCP connection to host:port while the plan runs and sends IN over it: text as UTF-8, a dict as JSON, a list as one message per item. RESPONSE is the last line received. Sends when IN changes or on a rising edge of TRIG.",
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
        "text": "Receives the messages of an MQTT topic (wildcards + and # allowed) through the Home Assistant MQTT integration. Every message is an event on OUT; the mode decides what happens with messages that arrive at once or while the block is busy.",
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
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_UDP_IN": {
        "title": "UDP receive",
        "text": "Listens for UDP datagrams on a port (1024–65535) of the Home Assistant host. Only senders in the allow list are taken (default: private networks). Every datagram is an event on OUT; FROM is the sender as ip:port.",
        "ports": {
            **_NET_IN_PORTS,
            "FROM": "Sender of the message as ip:port",
            "port": "UDP port to listen on (1024–65535)",
            "bind": "Local address to listen on: 0.0.0.0 = all IPv4 interfaces, :: = all "
            "IPv6, or one address of the host",
            "allow": "Allowed senders: IP addresses or networks (CIDR), comma-separated; empty = private networks",
            "max_bytes": "Largest datagram in bytes (larger ones are dropped and counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_WEBHOOK": {
        "title": "Webhook receive",
        "text": "Receives HTTP requests to a Home Assistant webhook, URL `<HA address>/api/webhook/<webhook_id>`. OUT is the body (JSON as data, else text); a request without body gives the query parameters. The id is a secret: share it like a password.",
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
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
            "decode": "How the payload becomes OUT: auto, text, json or hex",
        },
    },
    "NET_SSE": {
        "title": "Event stream receive (SSE)",
        "text": "Keeps one HTTP(S) connection to a Server-Sent Events stream while the plan runs and reconnects after a loss. Every event (or only events of one name) is a message: OUT is its data, EVENT its name.",
        "ports": {
            **_NET_IN_PORTS,
            "OUT": "Data of the event delivered last: JSON as data, else text (see decode)",
            "EVENT": "Name of the event (`message` when the server gives none)",
            "url": "URL of the event stream, `http://` or `https://`",
            "headers": "HTTP headers as a dict name: value, e.g. "
            '`{"Authorization": "Bearer …"}` (hidden in diagnostics)',
            "event": "Only take events of this name (e.g. `power`), empty = all events",
            "decode": "How the data becomes OUT: auto, text or json",
            "max_bytes": "Largest event data in bytes (larger events are dropped and counted)",
            "mode": "How messages that arrive at once or while busy are handled: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline, 1–1000); when full the oldest is dropped",
        },
    },
    "NET_HTTP_POLL": {
        "title": "HTTP poll",
        "text": "Asks an HTTP(S) API for a value at the plan start, every interval_s seconds and on a rising edge of TRIG. OUT is the answer or the part at path, VALUE the same as number. A failed request sets OK false and keeps the last good value (invalid_after_s: for that long).",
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
            "path": "Part of the answer, e.g. `data.items[0].power`; empty = the whole answer (see Path)",
            "interval_s": "Seconds between two polls (at least 5, default 60)",
            "timeout_s": "Give up a poll after this many seconds",
            "emit": "change = an event only when OUT changes (default); every = every "
            "answer is an event, also when it is the same",
            "invalid_after_s": "Outputs invalid when no poll worked for this long (0 = keep the "
            "last values, default)",
        },
    },
    "NET_MODBUS_READ": {
        "title": "Modbus read",
        "text": "Reads registers or bits of a Modbus TCP device (heat pump, inverter, meter, wallbox) at the plan start, every interval_s seconds and on a rising edge of TRIG. OUT is the first value (raw × scale + offset), DATA all values. A failed read sets OK false and keeps the last values (invalid_after_s: for that long).",
        "ports": {
            "TRIG": "Rising edge reads now (in addition to the interval)",
            "OUT": "First value read, scaled (raw × scale + offset)",
            "DATA": "All values read as a list, scaled",
            "OK": "The last read worked",
            "STATUS": "Modbus exception code of the last read (0 = none, see Status codes)",
            "host": "Host name or IP address of the device or gateway",
            "port": "TCP port (Modbus TCP: 502)",
            "unit": "Unit id (slave id) of the device, often 1; behind a gateway the RS485 "
            "address of the device; some devices need 0 or 255",
            "table": "Which table to read: holding, input, coil or discrete",
            "address": "Address of the first register or bit, counted from 0 (holding 40001 "
            "in the manual = 0)",
            "count": "Number of values to read (1–125; a 32-bit type uses two registers per value)",
            "data_type": "How registers become numbers: uint16, int16, uint32, int32, float32 or bool",
            "word_order": "Order of the two registers of a 32-bit value: big = high word first, little = low word first",
            "scale": "Factor for the raw value: 0.1 turns 215 into 21.5 °C, 0.001 Wh into kWh",
            "offset": "Added after scaling (e.g. −273.15 for Kelvin)",
            "interval_s": "Seconds between two reads (at least 1, default 10)",
            "timeout_s": "Give up a read after this many seconds (the connection is opened "
            "again on the next read)",
            "emit": "change = an event only when a value changes (default); every = every "
            "read is an event, also when nothing changed",
            "invalid_after_s": "Outputs invalid when no read worked for this long (0 = keep the "
            "last values, default)",
        },
    },
    "NET_MODBUS_WRITE": {
        "title": "Modbus write",
        "text": "Writes IN to a holding register or coil of a Modbus TCP device (a number is divided by scale first). Writes when IN changes or on a rising edge of TRIG; OK and STATUS (Modbus exception code) show the result.",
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
            "data_type": "How IN becomes registers: uint16, int16, uint32, int32, float32 or bool",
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
        "text": "Q pulses for one evaluation when IN changed N times within PT seconds, for example a wall switch flipped on-off-on quickly or a button pressed three times. CNT shows the changes counted.",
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
        "text": "A rising edge at TRIG plays the steps (value:seconds pairs) at OUT, then OUT returns to idle and DONE pulses. Typical use: a short jog of a cover.",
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
        "text": "Confirms a wall-switch gesture with the motor: a rising edge at TRIG plays `steps` at MOVE (default: a short jog down, slat wobbles, back), then AUTO pulses for one evaluation to go back to automatic.",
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
        "text": "The automation of all blinds of a room in one block: sun protection with slats that follow the sun, window geometry, heat and winter mode, manual drive, door, privacy, wind guard, night hold and profiles. It never writes entities: positions and slats leave in `status` (unpack them to COVER blocks).",
        "ports": {
            "env": "Room sensors and positions (bundle, e.g. from Bundle)",
            "facade": "Facade and windows (block Balcony / facade)",
            "cfg": "Settings of kind blind; unwired = the defaults",
            "auto": "A rising edge ends the manual position, manual privacy hold and manual profile and drives to the automatic target; a running shading stays",
            "now": "A rising edge: shade now (also ends a manual position, close and the manual privacy hold); the shading is held until night, nobody home, a manual move or auto",
            "close": "A rising edge closes the blinds with the slats (e.g. arrival in the dark, yes to the evening question); a tilted blind only closes the slats",
            "privacy": "Input: a rising edge starts the manual privacy hold (only auto ends it). Output: some blind stays down for privacy",
            "tilt_ofs": "Shading correction of the slats in percent points (+ = more closed, - = more open) while the automation shades; unwired = 0",
            "slats": "A rising edge closes the slats of a tilted blind (privacy, no travel)",
            "blinds": "The blinds: name, window, door, override (JSON list, up to 8)",
            "profiles": "Shading profiles (JSON list, up to 8): {name, max_h, set}; set = overrides of blind settings, max_h = hours of a manual profile (0 = unlimited)",
            "profile": "Input: automatic choice of the profile (index, 0 = base settings, e.g. 1 = away); invalid = 0. Output: the active profile (index)",
            "profile_set": "Manual profile (e.g. cinema): a changed value >= 0 starts it; ends with auto, profile_off or max_h; negative or unwired = none",
            "profile_off": "A rising edge ends the manual profile (e.g. TV off): only the profile hold goes, the shading, the manual privacy hold and close stay",
            "lang": "Language of the push and reason texts",
            "title": "Title of the push messages (empty = Blinds / Jalousien)",
            "texts": "Own texts: keys privacy, wind, wind_fail, wind_hand, why_windy ... (JSON)",
            "elev_dark": "It is dark when the sun is below this elevation (°)",
            "t_dark_min": "... for this long (min)",
            "privacy_wind_delay_min": "Wind during the privacy hold: up after this many minutes (twitches at the start, 5 and 1 min before); the wind guard ending earlier cancels it",
            "privacy_wind_now": "Gusts from this (km/h) go up after one twitch even during the privacy hold; 0 = wind limit + 20",
            "room": "Room name shown in the selection dialog of the central blocks (empty = the title)",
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
        "text": "Rounds IN to a multiple of STEP (1 = integer, 0.5 = half steps, 0.1 = one decimal); MODE: nearest (2.5 → 3), up or down. HYST > 0 keeps the output stable while IN hovers around a rounding limit.",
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
        "text": "Adds a solar gain to a temperature: OUT = IN + K × RAD, with RAD the global irradiance in W/m² (e.g. from a radiation sensor or a FORECAST block). MAX limits the added offset; if RAD is unavailable, OUT equals IN.",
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
        "text": "Controls the process value PV to the setpoint SP with anti-windup, bumpless manual/auto switching and derivative on PV only. TRACK feeds back the duty that is really delivered, so a limited actuator does not wind up the I part.",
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
    "CENTRAL_SHADE": {
        "title": "Central blinds",
        "text": "One central control for the blinds of many rooms and plans. Edges at UP, DOWN, POS, AUTO and SHADE_NOW are commands that every running linked BLINDS block executes once; LOCK, WIND and SHADE_OFF are states that reach a linked block again whenever its plan starts. The outputs count what the targets report.",
        "ports": {
            "UP": "Rising edge: all linked blinds up (kept like a manual position)",
            "DOWN": "Rising edge: all linked blinds down (kept like a manual position)",
            "POS": "A new value 0..100 (0 = closed): all linked blinds drive there (kept like a manual position)",
            "AUTO": "Rising edge: back to automatic, ends manual and central positions",
            "SHADE_NOW": "Rising edge: shade now in all linked blinds",
            "SHADE_OFF": "true = sun protection off in all linked blinds (the other functions stay)",
            "LOCK": "true = the linked blinds do not move at all (not even for protection); ends after lock_max_h",
            "WIND": "true = wind protection: the linked blinds drive up (per blind over a manual position or not)",
            "FROST": "true = frost protection: the linked blinds do not go lower than their frost position (per blind over a manual position or not)",
            "RAIN": "true = rain protection: the linked blinds that retract for rain (rain_retract, e.g. awnings) drive to their rain position (per blind over a manual position or not)",
            "N": "Number of linked targets",
            "N_ON": "Targets that run and answer",
            "N_UP": "Targets that are completely up",
            "N_DOWN": "Targets that are completely down",
            "N_HAND": "Targets in a manual position",
            "N_PROTECT": "Targets in protection (wind)",
            "N_LOCK": "Targets that are locked",
            "LOCKED": "The lock is on (false after it ran out)",
            "FAULT": "A target is missing or faulty",
            "STATUS": "Status bundle: counters and one entry per target (name, room, plan, state, position, manual, protection)",
            "WHY": "Summary in words (language per lang)",
            "title": "Name of the central block in lists and Home Assistant entities (empty = the plan name)",
            "targets": "Linked blocks as a list of plan and block (edit in the selection dialog)",
            "lock_max_h": "The lock ends after this many hours",
            "protect_hold_min": "Wind and rain protection stay on this many minutes after WIND / RAIN end",
            "central_hand_until": "rules: a commanded position ends like a manual one; day_end: at the end of the day",
            "expose": "Offer the central functions as Home Assistant entities",
            "lang": "Language of WHY",
        },
    },
    "HAND_OVERRIDE": {
        "title": "Manual override",
        "text": "Pauses an automatic value while someone changed the device by hand. When ACT stays away from AUTO for t_stable_s, OUT holds the manual value for t_pause_s and HAND is true.",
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
            "hold_pending": "While a deviation is pending (before t_stable_s), OUT keeps the last value instead of following AUTO, so a changing AUTO does not overwrite the hand value",
        },
    },
    "HVAC_MODE": {
        "title": "Operating mode (heat / cool)",
        "text": "Building mode off, heat or cool from the outdoor temperature averaged over avg_h, with hysteresis and a minimum time between changes. MODE_SET overrides the automatic; the bundle HVAC feeds the room controllers.",
        "ports": {
            "T_OUT": "Outdoor temperature (°C); invalid keeps the last value",
            "MODE_SET": "Manual mode: 0 off, 1 heat, 2 cool; -1 or invalid = automatic",
            "MODE": "Active mode: 0 off, 1 heat, 2 cool",
            "HEAT": "Mode is heat",
            "COOL": "Mode is cool",
            "WHY": "Reason for the mode (average, limits, waiting time, manual)",
            "HVAC": "Bundle for room controllers: mode, heat, cool, manual, t_avg",
            "t_heat_below": "Heating starts when the average outdoor temperature is below this (°C)",
            "t_cool_above": "Cooling starts when the average outdoor temperature is above this (°C)",
            "hyst_k": "Hysteresis (K): heating ends above t_heat_below + hyst_k, cooling below t_cool_above - hyst_k",
            "min_hold_h": "Shortest time between two automatic mode changes (h)",
            "avg_h": "Averaging time of the outdoor temperature (h, 0 = current value)",
            "lang": "Language of WHY",
        },
    },
    "ETA": {
        "title": "Arrival estimate",
        "text": "Minutes until a phone arrives, from its distance to the home zone (sensor of the proximity integration) and a measured approach speed. TOWARDS turns true after two updates with a falling distance; data older than stale_min is invalid.",
        "ports": {
            "DIST": "Distance to the zone (unit as set in unit), e.g. sensor.<name>_distance of the proximity integration",
            "APPROACH": "Optional: direction of travel is towards (IN_BOOL on the direction sensor with match towards); false = never TOWARDS; unwired = from the falling distance",
            "EN": "Enable (default on); off resets the measurement",
            "ETA_MIN": "Minutes until arrival (0 when arrived); invalid without valid data",
            "TOWARDS": "Someone is approaching: at least towards_updates falling updates, direction not away, data valid",
            "VALID": "The last report is not older than stale_min",
            "SPEED": "Approach speed in km/h used for ETA_MIN (measured, limited, else speed_kmh)",
            "unit": "Unit of DIST: km, m or mi",
            "speed_kmh": "Speed in km/h that counts without a measurement (the road factor applies to it)",
            "speed_min": "Lower limit of the measured approach speed (km/h)",
            "speed_max": "Upper limit of the measured approach speed (km/h)",
            "road_factor": "Road distance per air line distance, used with speed_kmh",
            "stale_min": "Data older than this many minutes are invalid (the phone reports irregularly)",
            "measure_min": "Window in minutes over which the approach speed is measured",
            "towards_updates": "Consecutive updates with a falling distance before TOWARDS turns true",
            "arrived_km": "Below this distance (km) the phone counts as arrived",
        },
    },
    "PREHEAT": {
        "title": "Preheat (optimum start)",
        "text": "Optimum start: brings the comfort start of a weekly program forward so the room is at its setpoint on arrival. Drop-in replacement for a schedule's Q; the lead time comes from the room model of THERMAL_ID, else from min_per_k_min, scaled by a learned factor.",
        "ports": {
            "T_ROOM": "Room temperature (°C), external room sensor",
            "COMFORT_SP": "Comfort setpoint (°C) including the learned offset, without a distance setback",
            "MODEL": "Room model from THERMAL_ID.MODEL (optional; without it or when not ok the fallback min_per_k_min applies)",
            "T_OUT": "Outdoor temperature (°C)",
            "T_OUT_FC": "Forecast mean of the outdoor temperature over the lead time (°C, optional, replaces T_OUT in the model)",
            "SUN_FC": "Forecast mean of the irradiance in W/m² (optional, unwired = 0)",
            "ETA_MIN": "Minutes until someone arrives (from ETA, optional)",
            "TOWARDS": "Someone is approaching (from ETA, optional)",
            "HOME": "Someone is at home (default true = the ETA source is off)",
            "HOLIDAY": "Holiday mode: no preheating for the program (the ETA source still works)",
            "WINDOW": "Window open: pauses preheating, the run is not learned from",
            "HAND": "Manual pause (HAND_OVERRIDE.HAND): pauses preheating, the run is not learned from",
            "LOCK": "true pauses preheating, e.g. THERMAL_ID.STEP_ACTIVE during a step test",
            "EN": "Enable (default on); off: Q is the plain program",
            "Q": "Comfort wanted: the program with its rising edge brought forward (drop-in for a schedule's Q)",
            "PRE": "Preheating is running (use it to bypass the ramp)",
            "LEAD_MIN": "Current lead time in minutes including margin and factor",
            "START_IN_MIN": "Minutes until the preheating starts (invalid when none is planned)",
            "FACTOR": "Learned correction of the lead time (1 = model as is)",
            "OK": "The lead time comes from the model (false: fallback)",
            "WHY": "Reason in words (language per lang)",
            "STATUS": "Status bundle: state, source, arrival, model, lead_min, start_in_min, factor, runs, last_run, why",
            "PROGRAM": "Weekly comfort program as for SCHEDULE, e.g. Mo-Fr 06:30=1; Mo-Fr 22:00=0 (1 = comfort, 0 = setback)",
            "max_lead_h": "Longest lead time in hours (TRV about 2, floor heating about 6)",
            "margin_pct": "Safety margin on the lead time in %",
            "margin_min": "Safety margin on the lead time in minutes",
            "u_max": "Heating power available in the model, 0..1 (floor heating: PID OUT_MAX)",
            "kp": "Model regulator in %/K (0 = full power, floor heating: PID KP)",
            "min_per_k_min": "Fallback without a model: minutes per K of difference (TRV about 20, floor heating about 150)",
            "min_delta_k": "No preheating when the room is less than this below the setpoint (K)",
            "tol_k": "The target counts as reached this far below the setpoint (K)",
            "overshoot_k": "Preheating ends early when T_ROOM is this far above the setpoint (K)",
            "sched_when_home": "true: the program is preheated also when someone is home; false: only when nobody is home",
            "eta_use": "Use the ETA source (HOME false, TOWARDS true, ETA_MIN)",
            "eta_max_h": "ETA beyond this many hours is ignored",
            "eta_buffer_min": "Minutes added to ETA_MIN as arrival buffer",
            "eta_hold_min": "Minutes Q stays on after the ETA arrival (bridges the gap to the presence logic)",
            "learn": "Learn the factor from clean runs",
            "learn_alpha": "Weight of a new run in the factor (0..1)",
            "factor_min": "Lower limit of the factor",
            "factor_max": "Upper limit of the factor",
            "sim_step_min": "Step of the heating simulation in minutes",
            "lang": "Language of WHY: en or de",
        },
    },
    "SETPOINT_LEARN": {
        "title": "Setpoint learning",
        "text": "Learns a room's setpoint offset from repeated manual changes at the thermostat, as a curve over the outdoor temperature. After enough days with the same change it asks; only a YES changes the curve. OFS is the learned offset to add to the base setpoint.",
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
            "question_at": "Text of QUESTION with AT: {room}, {step}, {dir}, {at}, {range}; empty = default of `lang`",
            "lang": "Language of the default question texts (en or de)",
            "decimal": "Decimal sign of the step in QUESTION (. or ,)",
            "apply": "What YES changes: season = one side of the curve, local = only the two points around the AT of the question",
            "window_en_days": "The window counts only days on which EN was on at some point (the last window_days such days)",
            "unit": "Unit of step in the default question texts (K, % ...)",
            "at_unit": "Unit of AT in the default question texts with apply local (°C, ° ...)",
        },
    },
    "SHADE_LEARN": {
        "title": "Shading learning (sun position)",
        "text": "Learns a shading (slat tilt) correction per sun position from manual corrections: after 3 of the last 5 corrections in one field of elevation x azimuth point the same way, the field's offset moves one step (optionally after a question). OFS is added to today's correction and wired to BLINDS `tilt_ofs`.",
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
        "text": "Turns a 0–100 % value, for example from a PID, into on/off pulses: Q is on for IN % of every CYCLE. Pulses shorter than MIN_ON and pauses shorter than MIN_OFF are carried to the next cycles, so the mean duty stays right.",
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
        "text": 'A few lines of Python with your own typed inputs and outputs (BOOL, REAL, INT, TEXT, DATA). Inputs and outputs are variables of the same name; an output the code does not assign keeps its last value. Runs only when the integration option "Allow Python code blocks" is on.',
        "ports": {
            "code": "The Python program",
            "ports": "Inputs and outputs: name, type and (inputs) what an invalid value does",
            "limits": "Deviations from the default limits (time, loop iterations; length and ports without a maximum)",
        },
    },
    # -- random -------------------------------------------------------------
    "RANDOM": {
        "title": "Random value",
        "text": "Random number between MIN and MAX (evenly distributed), drawn anew every PT seconds and on every rising edge of TRIG while EN is on; with EN off it holds the last value. Value and running time survive a restart.",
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
        "text": "Presence simulation: while EN is on, Q switches on and off by itself. Each on phase lasts a random time between ON_MIN and ON_MAX seconds, each off phase between OFF_MIN and OFF_MAX (at least 1 s); EN off switches Q off at once.",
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
        "text": "Q follows IN after a random delay between DMIN and DMAX seconds, drawn anew for every change (e.g. lights off at 22:30 plus 0-40 min). If IN goes back before the delay has run out, Q stays as it is.",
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
        "text": "Copies IN to OUT and keeps it there: in mode edge on a rising edge of EN, in mode level while EN is on (holds while it is off). The stored value survives a Home Assistant restart.",
        "ports": {
            "IN": "Value to store",
            "EN": "Copy trigger (edge) or enable (level)",
            "OUT": "Stored value",
            "mode": "edge = copy when EN turns on, level = follow IN while EN is on",
        },
    },
    "SEL": {
        "title": "Selector",
        "text": "OUT = input number K (IN0, IN1, …); K is rounded and limited to the existing inputs. Only K and the selected input must be valid. Add more inputs with +.",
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
            "protect": "Frost and rain",
            "presence": "Presence, door and manual",
        },
        "presets": {
            "": "None (defaults)",
            "two_way_80": "Two-way slats 80 mm (closed at 0 % and 100 %)",
            "one_way_80": "One-way slats 80 mm (closed at 0 %)",
            "simple": "Simple mode (a manual position lasts until the end of the day)",
            "south_window": "Window type: south window",
            "roof_window": "Window type: roof window (sloped glass)",
            "patio_door": "Window type: patio door (stays passable)",
            "awning": "Window type: awning (retracts in wind and rain)",
        },
        "preset": "Blind or window type (preset)",
        "fields": {
            "facade_az": "The facade faces azimuth (°), e.g. 180 = south; only used when the facade input has no facade_az",
            "tilt_deg": "Inclination of the glass (°): 90 = a vertical wall, 0 = horizontal (a roof window is about 20–60); the sun counts as on the glass when it is in front of the glass (facade azimuth, inclined); only used when the facade input has no tilt_deg",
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
            "wind_pos": "Position while the wind guard holds the blind (%): 100 = fully up (retracted); lower for venetian blinds or awnings that may stay partly out",
            "t_frost": "Frost protection below this outdoor temperature (°C, env t_out; ends 2 °C above): the blind never goes lower than pos_frost; empty = off",
            "pos_frost": "Frost: the blind does not go lower than this position (%); 100 = it stays up",
            "ice_hold": "Icing: while frost holds and rain or wet (env rain, wet) was seen within t_ice_min, no automatic move happens (wind, rain, door and the frost position still drive); it drives to its target when that ends",
            "t_ice_min": "Rain or wet counts as icing risk this long (min)",
            "rain_retract": "Rain (env rain, or the central rain protection): the blind drives to pos_rain and stays there t_rain_min after the rain; for awnings",
            "pos_rain": "Position while it rains (%): 100 = retracted",
            "t_rain_min": "Stays retracted this long after the last rain (min)",
            "hand_wind_max_h": "A manual position that holds the blind against the wind guard ends after this many hours of wind (h, 0 = no limit); the counter runs while wind and the manual position are both active and starts again when the wind guard ends; then the wind guard drives the blind up",
            "t_door_min": "Door: stays up this long afterwards (min)",
            "hand_day_end": "Simple mode: a manual position lasts until the end of the day (it survives switch points, presence timeouts and, with hand_end_on_leave off, leaving)",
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
        "groups": {"measure": "Measurement", "battery": "Battery", "safety": "Safety"},
        "presets": {},
        "fields": {
            "avg_s": "Moving-average window (s) over the surplus; 0 = none",
            "invert": "The meter counts export positive (current transformer the other way round)",
            "round_w": "Outputs rounded to this step (W): fewer re-evaluations downstream",
            "thresh_w": "EXPORT/IMPORT switch on at ± this power (W), off again at 0 (hysteresis)",
            "stale_s": "GRID unchanged this long = invalid (s); default 300, 0 = off",
            "bat_invert": "The battery sensor counts discharging positive",
            "bat_share": "Share of the battery charging power that counts as available (%): 0 = battery first, 100 = loads first",
            "allow_discharge": "Loads may run from the battery (off: discharging power is subtracted)",
            "invalid_inputs": "Invalid LIMIT (unavailable, unknown): safe = counts as active (the import part is capped at LIMIT_W), ignore = counts as not active",
        },
    },
    "load": {
        "title": "Load",
        "text": "Timing of the surplus loads (LOAD_SWITCH): delays, minimum times and hysteresis; one Settings block can feed all loads of a chain.",
        "groups": {"timing": "Timing", "safety": "Safety"},
        "presets": {},
        "fields": {
            "on_delay_s": "The budget must cover the load this long before it switches on (s)",
            "off_delay_s": "The budget must be short this long before the load switches off (s)",
            "min_on_s": "Minimum on time (s); EN false still switches off at once",
            "min_off_s": "Minimum off time (s), also for FORCE",
            "hyst_w": "Shortfall tolerated while on (W)",
            "measured": "Use the measured power P_ACT for REST and P_ON while on",
            "invalid_inputs": "Invalid LIMIT or EN (unavailable, unknown): safe = LIMIT counts as active (capped at LIMIT_W) and EN as off, ignore = LIMIT not active and EN on (the old behaviour)",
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
