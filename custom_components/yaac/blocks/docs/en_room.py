# ruff: noqa: E501  (text data)
"""Documentation of the room blocks (English); German in ``de_room``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "SETPOINT_MODE": {
        "description": "SETPOINT_MODE decides which setpoint holds in a room: the base setpoint `SP` of the room, changed by the operating mode of the house ([[HOUSE_MODE]]), central heating commands, a local mode and offsets. It replaces the hand-wired chain of a base setpoint plus a central correction in a room plan, and it does nothing but compute: the thermostat is written by the blocks behind it.",
        "function": [
            {
                "title": "Layers",
                "text": "The first layer that decides wins, highest first:\n\n1. local mode `off` (input `MODE`): the frost limit `frost_c`\n2. local mode `comfort`, `eco` or `protect`\n3. central command (force) of a central heating block\n4. the house mode, mapped by `mode_map` and `defaults_map` (see below)\n5. preheat for the return from a vacation\n6. the program (input `COMFORT`), only where the mapping says `schedule`\n\nAfter that the offsets are added to comfort and eco: `OFS` (local) and the central offset (limited to `max_ofs_k`, weighted by `ofs_gain`). Protection and off get no offset. The result is always clamped to `frost_c` .. `heat_c`.",
            },
            {
                "title": "Mapping of house modes",
                "text": "Every house mode has an id (for example `guests`) and a class (`present`, `away`, `sleep`, `vacation`). The behaviour is looked up in this order: the exact mode id in `mode_map`, the class in `mode_map`, the class in `defaults_map` (the preset), the default of `present`. Possible behaviours: `comfort`, `eco`, `protect`, `off`, `schedule` (comfort or eco by the input `COMFORT`; unwired = comfort). A mode that the room does not know falls back to its class, so new house modes need no change in the rooms. Without any house state the room works as if everybody were present.",
                "table": {
                    "head": ["Class", "radiator", "floor"],
                    "rows": [
                        ["present", "schedule", "comfort"],
                        ["away", "eco, 3 K lower", "comfort (no change)"],
                        ["sleep", "eco, 2 K lower", "eco, 0.5 K lower"],
                        ["vacation", "protect 16 °C", "protect 17 °C"],
                    ],
                },
            },
            {
                "title": "Floor heating",
                "text": "A floor heating is slow, so the preset `floor` lowers little: away changes nothing, sleep and eco at most 0.5 K, and only a vacation goes to building protection (17 °C, never above the comfort setpoint, never below the hard limit of 5 °C). Before the planned return (`until` of the vacation in the house state) the room heats up again: the lead time is `pre_min_per_k_min` minutes per K between protection and comfort, at most `pre_max_lead_h` hours. The input `PRE` starts the preheat from outside (for example by an arrival estimate). Once the return time is reached the room stays at comfort as long as the vacation lasts.",
            },
            {
                "title": "Heating and cooling",
                "text": "The house state can carry the building mode (heating / cooling / off, from [[HVAC_MODE]]). When it says cooling, the comfort setpoint is `SP_COOL` (unwired or 0: `SP + cool_delta_k`), eco raises it by `eco_cool_k`, protect uses `protect_cool_c`, and `COOL` is true. Mode off (building) clears `HEAT` and `COOL` but keeps the setpoint: switching the heating off is the job of the blocks behind. Without house state the room is heating.",
            },
            {
                "title": "Central heating commands",
                "text": "The block can be a target of a central heating block: it receives an offset (K, summed over the central blocks, limited by `max_ofs_k` and weighted by `ofs_gain`, for example 0 in a north room) and a force (`comfort`, `eco`, `protect`). Output `OFS_C` shows the offset that took effect.",
            },
            {
                "title": "Migration without a change",
                "text": 'With `mode_map` = `{"present": "comfort", "away": "comfort", "sleep": "comfort", "vacation": "comfort"}` (or the same for every mode id) and no central block, the output is exactly `SP + OFS` (within the hard limits). A room plan can switch over without a change of any written value and take over the house modes later, room by room.',
            },
        ],
        "example": [
            {
                "title": "Vacation with preheat",
                "text": "Preset `floor`, `SP` 21 °C. The house mode is `vacation` until Sunday 18:00: the room holds 17 °C (Protection). The lead time is 4 K x 150 min = 10 h, limited to 6 h: from Sunday 12:00 the setpoint is 21 °C (WHY: Comfort: preheating for the return). After a restart of Home Assistant the same time is calculated again from the retained house state.",
            },
            {
                "title": "Guest room",
                "text": '`mode_map` = `{"guests": "comfort", "present": "protect"}`: the room is heated only while guests are in the house; otherwise it stays at building protection.',
            },
        ],
        "port_notes": {
            "mode_map": 'Example: `{"guests": "comfort", "present": "protect"}`. Keys are mode ids or classes (`present`, `away`, `sleep`, `vacation`).',
        },
        "invalid": "Without a valid `SP` the output `OUT` is invalid. An invalid `OFS` counts as 0, an invalid or unknown `MODE` as empty (follow the house).",
        "start": "The block keeps no state; after a start or a restart the setpoint is calculated again from the inputs and the house state of the central bus (also the preheat start).",
        "see": ["SETPOINT_LEARN", "PREHEAT", "HVAC_MODE"],
    },
}
