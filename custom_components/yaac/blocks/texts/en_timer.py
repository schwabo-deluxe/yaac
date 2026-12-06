# ruff: noqa: E501  (text data)
"""English block texts of the family ``timer`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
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
}
