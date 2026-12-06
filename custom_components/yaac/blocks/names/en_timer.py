"""Port and parameter names (English) of the timer blocks."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "CLOCK": {
        "HOUR": "Hour",
        "WDAY": "Weekday",
        "WEEKEND": "Weekend",
        "step_s": "Update interval",
    },
    "CONFIRM_JOG": {
        "TRIG": "Trigger",
        "POS": "Position",
        "BTN": "Button",
        "MOVE": "Move command",
        "BUSY": "Jog running",
        "AUTO": "Back to automatic",
        "steps": "Steps",
        "idle": "Idle value",
        "below": "Down below",
        "hold_s": "Hold time",
    },
    "F_TRIG": {
        "IN": "Input",
        "Q": "Output",
    },
    "R_TRIG": {
        "IN": "Input",
        "Q": "Output",
    },
    "SCHEDULE": {
        "OUT": "Output",
        "Q": "Output",
        "PROGRAM": "Program",
    },
    "SEQ": {
        "TRIG": "Trigger",
        "EN": "Enable",
        "INV": "Invert",
        "OUT": "Output",
        "BUSY": "Sequence running",
        "DONE": "Done",
        "steps": "Steps",
        "idle": "Idle value",
    },
    "SUN": {
        "DAY": "Daytime",
        "ELEV": "Elevation",
        "AZ": "Azimuth",
        "RISE": "Sunrise",
        "SET": "Sunset",
        "RISE_OFFSET_MIN": "Sunrise offset",
        "SET_OFFSET_MIN": "Sunset offset",
        "step_s": "Step size",
    },
    "TAPS": {
        "IN": "Input",
        "N": "Number of changes",
        "PT": "Time window",
        "Q": "Output",
        "CNT": "Count",
        "edges": "Edges",
    },
    "TIME_WINDOW": {
        "Q": "Output",
        "ON": "Switch-on time",
        "OFF": "Switch-off time",
        "DAYS": "Days",
    },
    "TOF": {
        "IN": "Input",
        "PT": "Preset time",
        "Q": "Output",
        "ET": "Elapsed time",
    },
    "TON": {
        "IN": "Input",
        "PT": "Preset time",
        "Q": "Output",
        "ET": "Elapsed time",
    },
    "TP": {
        "IN": "Input",
        "PT": "Preset time",
        "Q": "Output",
        "ET": "Elapsed time",
    },
}
