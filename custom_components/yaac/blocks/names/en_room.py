"""Port and parameter names (English) of the room blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "SETPOINT_MODE": {
        "SP": "Base setpoint",
        "SP_COOL": "Cooling setpoint",
        "OFS": "Local offset",
        "MODE": "Local mode",
        "COMFORT": "Comfort program",
        "PRE": "Preheat request",
        "OUT": "Setpoint",
        "OS": "Operating state",
        "HEAT": "Heating",
        "COOL": "Cooling",
        "OFS_C": "Central offset",
        "WHY": "Reason",
        "STATUS": "Status",
        "preset": "Preset",
        "eco_k": "Eco lowering",
        "eco_cool_k": "Eco raising (cooling)",
        "away_k": "Lowering when away",
        "sleep_k": "Lowering when asleep",
        "protect_c": "Protection setpoint",
        "protect_cool_c": "Protection setpoint (cooling)",
        "frost_c": "Frost limit",
        "heat_c": "Upper limit",
        "max_ofs_k": "Central offset limit",
        "cool_delta_k": "Cooling offset to SP",
        "ofs_gain": "Central offset weight",
        "preheat": "Preheat for return",
        "pre_max_lead_h": "Longest preheat time",
        "pre_min_per_k_min": "Preheat minutes per K",
        "mode_map": "Mode mapping",
        "defaults_map": "Class defaults",
        "lang": "Language",
    },
}
