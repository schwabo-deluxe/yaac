# ruff: noqa: E501  (text data)
"""English block texts of the family ``light`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "LIGHT_CTRL": {
        "title": "Room light",
        "text": "The light of one room with up to four circuits: scenes, switching by presence or motion with run-on, a lux check only while the light is off, a manual pause and a re-arm lock after a manual off, night mode, optional constant light and the house mode (for example away = off). The outputs L1..L4 are the data of light.turn_on for an OUT_DATA block.",
        "ports": {
            "PRES": "Presence (level, no run-on); unwired = not used",
            "MOT": "Motion; after the last motion the light stays on for the run-on time",
            "LUX": "Brightness (lx); checked only while the light is off",
            "TAP": "Button: each rising edge selects the next scene, after the last one off",
            "SCENE": "Input: a new scene id switches to it (0 = off); output: the active scene (0 = off, -1 = changed at the lamp)",
            "OFF": "Rising edge: off, the automatic rests until the room is empty",
            "ACT1": "Read back brightness of circuit 1 in % (detects a change at the lamp)",
            "ACT2": "Read back brightness of circuit 2 in %",
            "ACT3": "Read back brightness of circuit 3 in %",
            "ACT4": "Read back brightness of circuit 4 in %",
            "STATE1": "Light state of circuit 1 (IN_LIGHT bundle): the state before an override that is restored when the room is empty",
            "STATE2": "Light state of circuit 2 (IN_LIGHT bundle)",
            "STATE3": "Light state of circuit 3 (IN_LIGHT bundle)",
            "STATE4": "Light state of circuit 4 (IN_LIGHT bundle)",
            "SCENES": "Scene list of a LIGHT_SCENES block; when valid it replaces the scenes parameter",
            "EN": "Automatic on (default); false = only buttons and scenes switch",
            "L1": "Data for light.turn_on of circuit 1 (brightness_pct 0 = off, colour temperature or colour, transition)",
            "L2": "Data for light.turn_on of circuit 2",
            "L3": "Data for light.turn_on of circuit 3",
            "L4": "Data for light.turn_on of circuit 4",
            "BRI": "Brightness of circuit 1 in % (for a simple dimmer)",
            "ON": "The light is on (a scene is active)",
            "HAND": "Manual: a scene was set by hand or a lamp was changed at the device",
            "NIGHT": "Night mode is active",
            "WHY": "Reason for the state in words",
            "STATUS": "Bundle: scene, source, on, hand, night, present, lock, rearm, run_on_s, house, override, idle, scenes",
            "title": "Name of the room light in Home Assistant entities (default: plan name)",
            "circuits": "Number of circuits (1 to 4)",
            "scenes": "List of scenes {id, name, l: [{bri, ct | rgb}, ...]}, at most 16; id 99 = all on (default all circuits 100 %), 98 free to use",
            "auto_scene": "Scene of the presence automatic per house mode or class ({present, sleep, guests, away, vacation}); 0 = no automatic",
            "pres_mode": "off_only = presence switches on a light that is off; override = presence also sets the automatic scene over a light that is on, the state before comes back when the room is empty",
            "idle_scene": "Only with override: scene shown when the room is empty, per house mode (0 or missing = restore the state before)",
            "t_run_on_s": "Run-on after the last motion in seconds",
            "t_run_on_night_s": "Run-on at night in seconds",
            "lux_on": "The automatic switches on only when the brightness is at or below this (lx); not checked while on",
            "t_hand_min": "Length of the manual pause in minutes; it ends when the room is empty and this time has passed since the change",
            "t_rearm_s": "After a manual off the automatic switches on again only after the room was empty this long (s)",
            "hand_tol_pct": "Deviation of the read back brightness from the commanded one that counts as a change at the lamp (%)",
            "hand_settle_s": "No detection of a change at the lamp for this long after the block wrote (s, plus the transition)",
            "night": "Night mode from the house mode (sleep), from night_program or off",
            "night_program": "Night programme in SCHEDULE syntax (1 = night), only with night = program",
            "night_scene": "Scene of the automatic at night (0 = as the house mode says)",
            "night_max_pct": "Brightness cap of the automatic at night (%)",
            "on_leave": "When the house is left (house mode away or vacation): off = light off, keep = leave it",
            "const_lux": "Constant light: target brightness in lx for circuit 1 (0 = off); only for the automatic, not at night",
            "const_kp": "Constant light: % per lx",
            "const_ti_s": "Constant light: integral time in seconds",
            "const_min_pct": "Constant light: lowest brightness in %",
            "const_step_s": "Constant light: control interval in seconds",
            "fade_s": "Transition time in seconds (0 = none); also the default of fade_up_s and fade_down_s",
            "fade_mode": "transition = the lamp fades itself (transition key of light.turn_on); steps = the block ramps the brightness itself in small steps (for lamps that shorten transitions)",
            "fade_up_s": "Fade time when getting brighter in seconds (-1 = fade_s)",
            "fade_down_s": "Fade time when getting darker or switching off in seconds (-1 = fade_s)",
            "fade_step_s": "Steps mode: shortest time between two steps in seconds (0.2 to 5)",
            "expose": "Offer the scene select and the light automatic switch to Home Assistant",
            "lang": "Language of WHY and of the select",
        },
    },
    "LIGHT_SCENES": {
        "title": "Light scenes",
        "text": "The scene list of a room light as a block of its own: the scenes parameter, with scenes 1 to 10 overridden live by the inputs S1 to S10 (a light state or light.turn_on data). The output SCENES goes to the SCENES input of one or more LIGHT_CTRL blocks.",
        "ports": {
            **{
                f"S{i}": f"Light state or light.turn_on data for circuit 1 of scene {i} (a list: one entry per circuit); overrides that scene live"
                for i in range(1, 11)
            },
            "SCENES": "The merged scene list for the SCENES input of LIGHT_CTRL",
            "circuits": "Number of circuits the scenes may define (1 to 4)",
            "scenes": "List of scenes {id, name, l: [{bri, ct | rgb | hs | rgbww}, ...]}, at most 16",
        },
    },
}
