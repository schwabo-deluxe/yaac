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
                "title": "Presence override",
                "text": "With `pres_mode` = `off_only` (default) presence only switches on a light that is off; a manual scene, a change at the lamp or a lamp that is on elsewhere is left alone. With `override` the automatic scene is also applied over a light that is on, with the transition time `fade_s`:\n\n- It starts when presence begins (rising edge of **PRES**, **MOT** or the run-on) and nothing else was commanded in the same moment. Over a light that is off the lux check applies as usual; over a light that is on (a manual scene, a change at the lamp, or a lamp that reports `on` at **STATE1** to **STATE4** or **ACT1** to **ACT4**) there is no lux check. A central command (source `central`), the lock, **EN** false and the re-arm lock after a manual off still win.\n- At that moment the state of the lamps is saved as a snapshot: the whole state (on, brightness, colour temperature, `hs` or `rgb`) from the **STATE** inputs (wire an [[IN_LIGHT]] of the lamp to each circuit), else only the read back brightness from **ACT** (the brightness comes back, the colour does not), else what the block itself knows (hand brightness, scene). Without any of them a light that was off is restored as off.\n- When presence is gone (and the run-on is over): if `idle_scene` has a scene for the current house mode (mode, else class; 0 or missing = none) that scene is shown and stays until presence returns. Otherwise the snapshot is restored: a light that was off goes off, a light that was on gets back its brightness and colour. The restored state stays as it is (it ends no pause and is no change at the lamp, the settling time `hand_settle_s` plus the transition applies) until the next presence, which overrides it again.\n- A manual change during presence (button, **SCENE**, **OFF**, a change at the lamp, a central command) is the new state: the override session ends, nothing is restored and no idle scene is shown. The usual manual pause rules apply on leaving.\n- The snapshot and the session are retained over a restart: a restart in the middle of the presence still restores. **STATUS** shows `override` and `idle`.",
            },
            {
                "title": "Scenes from a LIGHT_SCENES block",
                "text": "A valid scene list at **SCENES** (output of a [[LIGHT_SCENES]] block, a list of `{id, name, l}`) replaces the `scenes` parameter and is taken again whenever it changes. An invalid list keeps the last valid one (the reason in **WHY** says so, **STATUS** `scenes` = `input_invalid`); as long as nothing valid arrived the parameter is used. The scene ids in `auto_scene`, `idle_scene` and `night_scene` should exist in the list; the select in Home Assistant lists the scenes of the parameter.",
            },
            {
                "title": "Manual operation",
                "text": "- A button, **SCENE** or **OFF** is manual. A manual scene is a manual pause: the automatic does not change it. The pause ends when the room is empty and `t_hand_min` minutes have passed since the change; then the light goes off.\n- A manual off (button, **OFF**, a scene 0, or switching all lamps off at the device) locks the automatic: it switches on again only after the room was empty for `t_rearm_s` seconds (after **OFF**: as soon as the room is empty). **OFF** and a central off also end a running pause.\n- With the read back brightness at **ACT1** to **ACT4** the block notices a change at the lamp: a deviation of more than `hand_tol_pct` that stays for 5 s, not within `hand_settle_s` seconds after the block wrote. The lamps are then left as they are (SCENE = -1), the output data follow the read back values and nothing is written until the next command.",
            },
            {
                "title": "Fading",
                "text": "With `fade_mode` = `transition` (default) the fade is the `transition` key of `light.turn_on`, with `fade_up_s` when the target brightness is higher than before and `fade_down_s` when it is lower or the light goes off (-1 = `fade_s`). Some lamps shorten long transitions. With `fade_mode` = `steps` the block ramps the brightness itself: successive `light.turn_on` data of 1 % steps, at least `fade_step_s` apart (bigger steps when the fade time is short, so the total time fits), without a `transition` key. When the lamp's current colour (**STATE**, else the last data sent) and the target colour are known and differ, the colour blends with the brightness: every step carries brightness and colour (colour temperature and hue/saturation blend directly, hue the short way round; any other pair blends as `rgb_color`), the last step sends the exact target colour, and the ramp then uses the full fade time in steps of `fade_step_s`; otherwise the colour of the target goes with the first step. Fading down to off keeps the colour and ends with brightness 0. The ramp starts from the brightness the lamp has now (**STATE**, else **ACT**, else what was sent last); a new scene or command during the ramp continues from the current intermediate value. The ramp end counts as the write time for the detection of changes at the lamp, so the steps and a lagging read-back are no manual change. **STATUS** shows `fading` while a ramp runs. A ramp does not survive a restart: the light jumps to its target.",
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
                "text": "**L1..L4** data per circuit (a circuit above `circuits` stays empty), **BRI** brightness of circuit 1, **SCENE**, **ON**, **HAND** (manual scene or change at the lamp), **NIGHT**, **WHY** and the bundle **STATUS** (`scene`, `source` auto / manual / central, `on`, `hand`, `night`, `present`, `lock`, `rearm`, `run_on_s`, `house`, `override`, `idle`, `scenes` = `param` / `input` / `input_invalid`). The state (scene, pause, lock, run-on) is retained over a restart.",
            },
        ],
        "example": [
            {
                "title": "Living room with two scenes",
                "text": "One circuit, presence sensor at **PRES**, illuminance sensor at **LUX**, a button at **TAP**. Wire **L1** to an OUT_DATA block with `service` = `light.turn_on` and the lamp as `entity_id`. Keep `scenes` and `auto_scene` as they are: with presence and less than 30 lx the scene Bright (80 %, 3000 K) switches on, in the house mode sleep the scene Night (5 %, 2200 K); the button cycles Bright, Night, off.",
            },
            {
                "title": "Kitchen lamp: motion scene over the night light, then back",
                "text": "The kitchen lamp `light.kuche_retro_leuchte` usually burns as a dim orange night light. Motion sensor `binary_sensor.kuche_ms605_kuche_belegung_2` at **MOT**, illuminance sensor `sensor.kuche_ms605_kuche_beleuchtungsstarke` at **LUX**, an [[IN_LIGHT]] on the lamp at **STATE1**, **L1** to an [[OUT_DATA]] block with `light.turn_on` on the lamp. Parameters: `circuits` 1, `lux_on` 30, `t_run_on_s` 60, `fade_s` 15, `pres_mode` `override`, `scenes` with the scene 1 `{bri: 60, ct: 2700}` and `auto_scene` 1 in every mode. With motion the lamp fades over 15 s from orange 10 % to 60 % at 2700 K (also in bright daylight, the lamp is on). One minute after the last motion it fades back to exactly the orange it had: brightness and `hs` colour from the snapshot. With the lamp off before, it goes off again. A scene 2 (for example 3 % at 2200 K) in `idle_scene` for `present` and `sleep` would show that scene instead of the old state.",
            },
        ],
        "see": ["OUT_DATA", "HAND_OVERRIDE", "SCHEDULE", "LIGHT_SCENES", "IN_LIGHT"],
    },
    "LIGHT_SCENES": {
        "description": "LIGHT_SCENES keeps the scenes of a room light in a block of its own and lets lights set them live. The parameter `scenes` is the same list as in [[LIGHT_CTRL]] (`{id, name, l}`, one entry per circuit with `bri` 0..100 % and one colour: `ct` in K, `rgb`, `hs` [hue, saturation] or `rgbww`). The output **SCENES** carries the merged list; wire it to the input **SCENES** of one or more LIGHT_CTRL blocks (several rooms can share one scene set).",
        "function": [
            {
                "title": "Live override with S1 to S10",
                "text": 'A wired input **S1** to **S10** overrides the scene with that id (**S3** = scene 3):\n\n- The value is the state of a light: the bundle of an [[IN_LIGHT]] (`on`, `bri`, `ct`, `hs`, `rgb`), the `LIGHT` output of an RGBWW block, or `light.turn_on` data (`brightness_pct` or `brightness`, `color_temp_kelvin`, `hs_color`, `rgb_color`, `rgbww_color`).\n- A single value replaces **circuit 1** of the scene; a list replaces one circuit per entry (`null` leaves a circuit as it is). Further circuits of the scene stay as the parameter defines them.\n- A new colour replaces the old colour of that circuit; a value without brightness keeps the old brightness. A light that is off sets the brightness 0.\n- A scene id that is not in the list is added as "Scene N" while there are fewer than 16 scenes.\n- An unwired or invalid input changes nothing. The parameter is never changed: with the input gone the scene is as configured again.',
            },
        ],
        "example": [
            {
                "title": "One scene set for two rooms",
                "text": "`scenes` holds Bright (60 %, 2700 K) and Dim (10 %, orange). The block's **SCENES** output goes to two [[LIGHT_CTRL]] blocks. An IN_LIGHT of the living room lamp at **S1** makes the Bright scene follow that lamp in both rooms.",
            }
        ],
        "port_notes": {
            "circuits": "Only for checking `scenes`: a scene must not define more circuits than this.",
            "SCENES": "Invalid (nothing is sent) while the parameter `scenes` is invalid.",
        },
        "invalid": "An invalid or missing S input is ignored. An invalid `scenes` parameter is refused when the plan is saved; the output is invalid then.",
        "start": "The block has no state: the output is computed from the parameter and the inputs.",
        "see": ["LIGHT_CTRL", "IN_LIGHT", "OUT_DATA"],
    },
}
