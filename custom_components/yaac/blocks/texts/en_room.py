# ruff: noqa: E501  (text data)
"""English block texts of the family ``room`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "SETPOINT_MODE": {
        "title": "Room setpoint by operating mode",
        "text": "The setpoint of a room from the base setpoint SP, the house mode (HOUSE_MODE), central heating commands and a local mode. Each house mode or class is mapped to comfort, eco, protect, off or schedule; the presets radiator and floor bring the defaults (floor heating: away changes nothing, protection only on vacation, preheated to the return). The hard limits always apply.",
        "ports": {
            "SP": "Base setpoint = comfort heating setpoint of the room (°C)",
            "SP_COOL": "Comfort cooling setpoint (°C); unwired or 0 = SP + cool_delta_k",
            "OFS": "Local offset in K (e.g. from SETPOINT_LEARN), added to comfort and eco",
            "MODE": "Local mode: comfort, eco, protect or off; empty = follow the house",
            "COMFORT": "Program: true = comfort, false = eco (only where the mapping says schedule); unwired = comfort",
            "PRE": "Preheat request (e.g. from ETA / PREHEAT): heats to comfort although the house mode says protect or eco on a vacation",
            "OUT": "Setpoint (°C), invalid without SP",
            "OS": "Operating state: comfort, eco, protect or off",
            "HEAT": "Heating mode (true unless the house says cooling or off)",
            "COOL": "Cooling mode (the house says cooling)",
            "OFS_C": "Effective central offset (K, 0 in protect and off)",
            "WHY": "Reason for the setpoint: layer, house mode, offsets, limits",
            "STATUS": "Bundle: state, layer, house mode and class, base, offsets, raw value, preheat start",
            "preset": "Defaults for the heating system: radiator or floor (floor heating)",
            "eco_k": "Eco lowering in K for heating (empty = preset)",
            "eco_cool_k": "Eco raising in K for cooling (empty = preset)",
            "away_k": "Lowering in K when the house class away maps to eco (empty = preset)",
            "sleep_k": "Lowering in K when the house class sleep maps to eco (empty = preset)",
            "protect_c": "Building protection setpoint (°C), never above the comfort setpoint (empty = preset)",
            "protect_cool_c": "Building protection setpoint when cooling (°C, empty = preset)",
            "frost_c": "Hard lower limit (°C), also the setpoint of mode off (empty = preset, default 5)",
            "heat_c": "Hard upper limit (°C, empty = preset)",
            "max_ofs_k": "Limit of the central offset in K (empty = preset)",
            "cool_delta_k": "Comfort cooling = SP + this value in K, without SP_COOL (empty = preset)",
            "ofs_gain": "Weight of the central offset (0 = ignore it, e.g. for north rooms; empty = 1)",
            "preheat": "Heat up in time for the return from a vacation (empty = on)",
            "pre_max_lead_h": "Longest preheat lead time in hours (empty = preset)",
            "pre_min_per_k_min": "Preheat minutes per K between protection and comfort (empty = preset)",
            "mode_map": "Behaviour per house mode id or class: comfort, eco, protect, off or schedule; an exact mode id wins over its class",
            "defaults_map": "Behaviour per house class; empty = the preset (merged key by key)",
            "lang": "Language of WHY",
        },
    },
}
