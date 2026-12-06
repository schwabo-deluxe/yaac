# ruff: noqa: E501
"""Documentation of the light blocks (English); German in ``de_light``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "LIGHT_CTRL": {
        "description": "LIGHT_CTRL is the whole light of one room in one block: up to four circuits, scenes, switching by presence or motion, a brightness check, manual operation, night mode and optional constant light. It writes nothing itself: the outputs **L1** to **L4** carry the data of `light.turn_on` (brightness in %, colour temperature or colour, transition time; brightness 0 turns the light off) and go to one [[OUT_DATA]] block per circuit with the action `light.turn_on`. **WHY** says in words why the light is as it is.",
        "function": [
            {
                "title": "Scenes",
                "text": "`scenes` is a list of `{id, name, l}`; `l` has one entry per circuit with `bri` (0..100 %) and optionally `ct` (colour temperature in K) or `rgb`. The ids 1..97 are the scenes of the button: every rising edge at **TAP** selects the next one, after the last one the light goes off. A new value at **SCENE** switches to that scene (0 = off). The scene 99 means all on (all circuits 100 % unless you define it), 98 is free to use (for example wake-up). **SCENE** (output) shows the active scene: 0 = off, -1 = changed at the lamp.",
            },
            {
                "title": "Presence automatic",
                "text": "- The light switches on when somebody is there (**PRES** true, **MOT** true or the motion run-on still running), no manual pause or re-arm lock is active, and it is dark enough: **LUX** at or below `lux_on`. The brightness is checked only while the light is off, so the light itself cannot switch it off again. Without a **LUX** wire the check is skipped.\n- The scene comes from `auto_scene`, a table from house mode or class to a scene id (0 = no automatic in that mode). Without a house mode everybody is present.\n- **MOT** has a run-on: it starts at the end of the motion and lasts `t_run_on_s` (at night `t_run_on_night_s`). **PRES** is a level without run-on.\n- When nobody is there any more the light goes off, but only a light the automatic switched on itself. Without any presence wire the automatic neither switches on nor off.\n- **EN** false stops the automatic; buttons and scenes still work.",
            },
            {
                "title": "Manual operation",
                "text": "- A button, **SCENE** or **OFF** is manual. A manual scene is a manual pause: the automatic does not change it. The pause ends when the room is empty and `t_hand_min` minutes have passed since the change; then the light goes off.\n- A manual off (button, **OFF**, a scene 0, or switching all lamps off at the device) locks the automatic: it switches on again only after the room was empty for `t_rearm_s` seconds (after **OFF**: as soon as the room is empty). **OFF** and a central off also end a running pause.\n- With the read back brightness at **ACT1** to **ACT4** the block notices a change at the lamp: a deviation of more than `hand_tol_pct` that stays for 5 s, not within `hand_settle_s` seconds after the block wrote. The lamps are then left as they are (SCENE = -1), the output data follow the read back values and nothing is written until the next command.",
            },
            {
                "title": "Night mode",
                "text": "With `night` = `house` the night is the house mode sleep, with `program` the programme `night_program` (SCHEDULE syntax, 1 = night, for example `22:00=1; 06:00=0`), with `off` never. A central night state forces it. At night the automatic uses the scene `night_scene` (0 = the scene of the house mode), caps the brightness at `night_max_pct`, uses the short run-on `t_run_on_night_s`, ignores the brightness check and switches the constant light off.",
            },
            {
                "title": "Constant light",
                "text": "With `const_lux` above 0 the brightness of circuit 1 is controlled to this value at **LUX**: a PI controller (`const_kp` % per lx, `const_ti_s`) starts at the brightness of the scene, works every `const_step_s` seconds and stays between `const_min_pct` and 100 %. It acts only while the automatic scene is on (not after a manual scene, not at night). It replaces the snippet Constant light.",
            },
            {
                "title": "House mode and central blocks",
                "text": "The house mode comes over the central bus from [[HOUSE_MODE]]. When the house is left (mode away or vacation) the light goes off if `on_leave` is `off`; with `keep` it stays. A central block of the light domain can lock the block (nothing changes), force the night state and send one command each: off, on (scene 99), a scene, back to automatic. A central off, on and scene override a manual pause; the last command wins.",
            },
            {
                "title": "Home Assistant entities",
                "text": "With `expose` (default on) the block offers a **select** of the scene (Off and the scenes by name; the select picks a scene like a manual command) and a **switch** *light automatic*: off stops the automatic like **EN** false (both must allow it); the switch is retained. The entities carry the plan name unless `title` is set. The select shows nothing while a lamp was changed by hand.",
            },
            {
                "title": "Outputs",
                "text": "**L1..L4** data per circuit (a circuit above `circuits` stays empty), **BRI** brightness of circuit 1, **SCENE**, **ON**, **HAND** (manual scene or change at the lamp), **NIGHT**, **WHY** and the bundle **STATUS** (`scene`, `source` auto / manual / central, `on`, `hand`, `night`, `present`, `lock`, `rearm`, `run_on_s`, `house`). The state (scene, pause, lock, run-on) is retained over a restart.",
            },
        ],
        "example": [
            {
                "title": "Living room with two scenes",
                "text": "One circuit, presence sensor at **PRES**, illuminance sensor at **LUX**, a button at **TAP**. Wire **L1** to an OUT_DATA block with `service` = `light.turn_on` and the lamp as `entity_id`. Keep `scenes` and `auto_scene` as they are: with presence and less than 30 lx the scene Bright (80 %, 3000 K) switches on, in the house mode sleep the scene Night (5 %, 2200 K); the button cycles Bright, Night, off.",
            }
        ],
        "see": ["OUT_DATA", "HAND_OVERRIDE", "SCHEDULE"],
    }
}
