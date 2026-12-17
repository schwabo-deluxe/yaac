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
                "text": "With `fade_mode` = `transition` (default) the fade is the `transition` key of `light.turn_on`, with `fade_up_s` when presence or a scene switches the light on (a session starts), whatever the brightness does, and `fade_down_s` when the light goes off or the state from before is restored on leaving; any other change uses the brightness direction (`fade_up_s` when higher or equal, `fade_down_s` when lower) (-1 = `fade_s`). Some lamps shorten long transitions. With `fade_mode` = `steps` the block ramps the brightness itself: successive `light.turn_on` data of 1 % steps, at least `fade_step_s` apart (bigger steps when the fade time is short, so the total time fits), without a `transition` key. When the lamp's current colour (**STATE**, else the last data sent) and the target colour are known and differ, the colour blends with the brightness: every step carries brightness and colour (colour temperature and hue/saturation blend directly, hue the short way round; any other pair blends as `rgb_color`), the last step sends the exact target colour, and the ramp ends within the fade time: at most fade time / `fade_step_s` steps, each as small as that allows (a large colour distance takes bigger colour steps, a short one gets 1-unit steps, never a repeated value), brightness and colour arrive together; otherwise the colour of the target goes with the first step. Fading down to off keeps the colour and ends with brightness 0. The ramp starts from the brightness the lamp has now (**STATE**, else **ACT**, else what was sent last); a new scene or command during the ramp continues from the current intermediate value. The ramp end counts as the write time for the detection of changes at the lamp, so the steps and a lagging read-back are no manual change. **STATUS** shows `fading` while a ramp runs. A ramp does not survive a restart: the light jumps to its target.",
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
    "LAMP": {
        "description": "LAMP is the only writer of one physical lamp or light group, in any plan. It writes nothing on its own initiative: scene managers ([[LIGHT_SCENE_MGR]]) send claims over the central bus (domain `lamp`) and the block decides which claim wins, fades to it and puts the `light.turn_on` data on **OUT**. Wire **OUT** to an [[OUT_DATA]] block with `service` = `light.turn_on` and the lamp as `entity_id`, and an [[IN_LIGHT]] of the lamp to **STATE**. The `lamp` id must be unique over all plans; a second LAMP with the same id or entity is refused when the plan is saved.",
        "function": [
            {
                "title": "Arbitration",
                "text": "From highest to lowest:\n\n1. Central lock (nothing is written), central off and central on.\n2. Hand pause: a change at the lamp (the read-back differs from what the block commanded for a few seconds) suppresses the claims of kind `auto` and `time` until a claim with `room_empty` arrives. The claims that were active at the change stay suppressed until their content changes. While a claim holds the lamp the hand level is kept but is **not** the base (the scene manager learns it into the scene); a change while no claim holds the lamp is the new base.\n   A hand change made while a manager of the lamp was in its room-empty state (no presence) does not wait for the next empty room: the next automatic claim of that manager (presence again) ends the pause and applies.\n   A claim with `room_empty` may come without a level: it only ends the hand pause and releases the claim of its key, no level is written; the lamp returns to its base.\n3. The highest `prio` wins, the newest claim on a tie. Defaults: manual 50, auto 20, time 10.\n4. No claim: the base state, the state the lamp had before it was first claimed (colour included).\n\nA claim that loses stays registered: when the winner ends, the next one takes over with its own fade times, else the base state comes back with the `down_s` of the claim that ended.",
            },
            {
                "title": "Learning",
                "text": "When the hand pause starts while a claim with a scene was active, **LEARN** carries `{src, source, scene, lamp, level}` (`level` is the new brightness and colour). Wire it to **LEARN** of the [[LIGHT_SCENE_MGR]] that sent the claim: it stores the level as the scene's level for this lamp.",
            },
            {
                "title": "Resume",
                "text": "After a short change by hand during a scene the scene keeps running in the background. A rising edge at **RESUME** (or the button *Resume* of the lamp in Home Assistant, offered unless `expose` is off) ends the hand pause at once: the claims that were held back count again and the lamp fades, with its normal fade times, to the claim that wins now: the manual scene, the automatic scene, the current value of the time curve, or the state from before if no claim is left. The claims are not released (unlike a room that is empty). Without a hand pause nothing happens.\n\nQuestion on the phone: once the last hand change is `hand_ask_s` old (default 60 s, so short colour changes while searching restart the timer; 0 = never) and a claim still holds the lamp, **ASK** goes true (one edge per hand change, false again on resume, save or the end of the pause). Wire **ASK** to **TRIG** of an [[ASK]] block with the buttons *Resume* and *Save*, **YES** (or the button for resume) to **RESUME** and the other to **SAVE**. **SAVE** keeps the hand change: it stays learned, a later **RESUME** no longer takes it back, **ASK** ends and the hand pause goes on as before. No answer changes nothing. With `expose` the lamp also has the button *Save* in Home Assistant.\n\nThe hand change is not kept: if the pause had sent a message at **LEARN**, **LEARN** sends the same `{src, source, scene, lamp, level}` again with `revert` = true. The [[LIGHT_SCENE_MGR]] then brings back what it had before that change: the level of the scene and lamp that existed before (or none), and for a time scene the factor and colour of the current window and the stored factor. Without a wire at **LEARN** nothing more happens. If the hand changed several times in one pause, only the first change is taken back. **SAVE** and a pause that ends by itself (room empty, daily reset) send the same message with `commit` = true: the manager then forgets what it kept for a revert, so a later pause never brings back an old state; the first change after a **SAVE** counts as a new first change.",
            },
            {
                "title": "Recent colours",
                "text": "With `recent_colors` (default on) and a light `entity` the lamp remembers every colour that stayed unchanged and on for at least `recent_min_s` (default 900 s = 15 min), whoever set it: hand, scene or program. The brightness is ignored. A change of colour restarts the timer, an off lamp or one without a colour (brightness only) resets it. Newest first, at most 8; colours that differ by less than 20 K (colour temperature), 3 degrees hue and 3 % saturation (hs) or 8 per channel (rgb) are the same and are merged. The list is retained. Whenever it changes it is written as the favourite colours of the light entity in Home Assistant (all 8 circles of the colour dialog; the fixed defaults are replaced, other options of the entity stay). Nothing is written while the list is empty or when the entity is not in the entity registry.",
            },
            {
                "title": "Daily hand reset",
                "text": "With `hand_reset_at` (HH:MM, default empty = off) a running hand pause ends once per day at that local time, like **RESUME** but without dropping what was learned: the claims that were held back count again. If the lamp was switched off by hand, it stays off: the claims running at that moment stay held back until they start anew (a new start time), so the reset never switches a lamp on. Use it so that a change by hand in the evening does not block the time scene of the next day (e.g. `04:00`). A restart that missed the time catches it up; the first run after the parameter is set only notes the time.",
            },
            {
                "title": "Colour-only claims",
                "text": "A claim with `keep_bri` and a level without brightness (sent by time scene points with `bri: keep`) changes only the colour. The lamp applies it while it is on (read back, or driven on by this block) and keeps its brightness; it never switches an off lamp on and does not take over an off lamp. A switch-off by hand pauses it like any hand change and becomes the base of the lamp. A change of the brightness by hand is taken over silently (no pause, no question); only a colour change or switching off is a hand change. The claim only takes a lamp that is on without this block: a lamp that another claim or the preview switched on does not count. When the claim ends the lamp is released as it is: nothing is written back.",
            },
            {
                "title": "Fading",
                "text": "`fade_mode` `transition`: the lamp fades itself with the `transition` of the claim (`up_s` / `down_s`, else the defaults of the block). `steps`: the block ramps brightness and colour in small steps of at least `fade_step_s`, for lamps that shorten the transition.",
            },
        ],
        "example": [
            {
                "title": "Question after a hand change",
                "text": '`hand_ask_s` = 60. **ASK** to **TRIG** of an ASK block (`message` e.g. "Keep the light as it is?", `yes_label` Save, `no_label` Resume); **YES** to **SAVE**, **NO** to **RESUME**.',
            },
            {
                "title": "One lamp in the living room plan",
                "text": "`lamp` = `wz_stehleuchte`, **STATE** from an IN_LIGHT, **OUT** to an OUT_DATA with `light.turn_on`. A scene manager in another plan lists this block in its `targets` and has the lamp in its scenes: the lamp follows its claims.",
            },
        ],
        "port_notes": {
            "OWNER": "`plan/block:scene` of the winning claim, empty when the lamp is not driven.",
            "LEARN": "A message: the same change twice arrives once. A message with `revert` = true takes back the last learned change (after **RESUME**); `fresh` = true marks the first change of a pause.",
            "RESUME": "Rising edge, like the Home Assistant button. The value at the start is no edge.",
        },
        "invalid": "An invalid **STATE** or **ACT** means no hand detection and no base state from the read-back. Malformed claims are ignored.",
        "start": "The base state, hand pause and the claim table are retained. After a restart the claims wait up to 30 s for the scene managers; if nobody delivers, they are dropped. A running fade does not survive a restart.",
        "see": ["LIGHT_SCENE_MGR", "IN_LIGHT", "OUT_DATA", "LIGHT_CTRL", "ASK"],
    },
    "LIGHT_SCENE_MGR": {
        "description": 'LIGHT_SCENE_MGR holds the scenes of a room or a group of rooms and decides which lamps get which level. It never writes a lamp: it sends one claim per lamp of the active scenes to the [[LAMP]] blocks listed in `targets` (any plan), over the central bus. Presence, house mode and brightness choose the automatic scene; a manual scene (select in Home Assistant, **SCENE**, **TAP**) wins where it has the lamp. A lamp that is not in the active scene gets no claim and stays as it is; "off" is an explicit `bri: 0`.',
        "function": [
            {
                "title": "Scenes",
                "text": "`scenes` is a list of `{id, name, kind, prio, lamps}`. `lamps` maps a lamp id (the `lamp` of a LAMP block) to a level: `bri` 0..100 and optionally one colour (`ct` in K, `hs`, `rgb`), `up_s` / `down_s` for the fade times. `kind`: `base` (no claim), `auto` (chosen by `auto_scene`), `manual` (select, **SCENE**, **TAP**) or `time` (a curve over the clock or the sunset, see Time scenes). `prio` defaults to 50 for manual, 20 for auto and 10 for time scenes.",
            },
            {
                "title": "Automatic scene",
                "text": "`auto_scene` maps the house mode (`present`, `sleep`, `guests`, `away`, `vacation`) to the id of an `auto` scene, 0 = none. With **PRES** or **MOT** true the scene is claimed once the brightness **LUX** is below `lux_on` (only while it is not claimed yet). When the room is empty and the run-on `t_run_on_s` is over, the manager sends one last claim with `room_empty` and no level (this ends a hand pause at the lamps and releases the claim) and drops it a few seconds later; the lamps return at once to their base state, the state from before the first scene claim took them (colour included). A hand change during a scene does not become the base: it is learned into the scene.",
            },
            {
                "title": "Scene editor window",
                "text": "The button *Scenes…* in the header of the block (and in its dialog) opens a large editor. Left the scene list (add, duplicate, delete, move, kind, priority, how many lamps and how many may be overridden) and the automatic scene per house mode; right one card per lamp of the targets: not in the scene / off / level, brightness, colour (white temperature slider, colour wheel or RGB), the recent colours of the lamp as circles, *Like now* (takes brightness and colour the lamp has now), fade times, *Automation may override* and the colour cycle. A time scene shows a curve editor instead: drag the points over the clock or, with the axis *relative to sunset*, minutes before and after sunset; double-click adds a point, each point has its own colour. The short form `from` / `to` / `duration` / `start` is converted into points when the window opens. Save writes `scenes` and `auto_scene` exactly like the table editor in the dialog.\n\nLive preview (on while the plan runs): the lamp whose card you edit shows the level at once, with top priority below the central lock, for 60 s at a time (the window refreshes it) and until the window closes. It is not learned, does not count as a change by hand, is not retained, and the lamp then fades back to the winning claim. Websocket command `yaac/lamp/preview` (`plan`, `block`, `level` or null).",
            },
            {
                "title": "Manual scenes",
                "text": "A manual scene starts with the select, **SCENE** (the id) or **TAP** (the last manual scene). It ends with the select option Auto, **SCENE** = 0, **TAP** again, **END** or after `manual_timeout_s` (default 4 h, 0 = never). While it runs, the automatic scene keeps its claims: lamps that are not in the manual scene stay automatic, and when the manual scene ends the automatic one takes over again.",
            },
            {
                "title": "Colour cycle",
                "text": 'A lamp entry of a manual or automatic scene may carry `cycle`, a list of at least 2 colour entries (`rgb`, `hs` or `ct`, each with an optional `bri`, else the entry\'s), and `period_s` (default 30, at least 5): `{"bri": 60, "cycle": [{"rgb": [255, 0, 0]}, {"hs": [120, 100]}, {"ct": 3000, "bri": 20}], "period_s": 30}`. While the scene is active the manager claims colour 1, after `period_s` colour 2, and so on, wrapping after the last. Each claim fades over `period_s` (`up_s` and `down_s` are replaced), so the colour moves smoothly; the lamp\'s `fade_mode` decides how it fades. The block wakes itself every period. A hand change at a cycling lamp is learned like any other: the learned static level replaces the cycle of that lamp (the other lamps keep cycling) until the learned level is cleared or the entry is edited. Because the lamp is fading all the time, it only notices a hand change once its fade is over and it has settled, so the change is often not seen while the cycle runs; end the scene to take over. The cycle ends with the scene.',
            },
            {
                "title": "Automation may override",
                "text": 'A lamp entry of a manual scene may carry `"yield": true` (in the scene editor: *Automation may override*), for example `{"kuche_retro": {"bri": 20, "ct": 2200, "yield": true}}`. The claim of that entry then has the priority 15 instead of 50 (a lower `prio` of the scene stays): it still beats time scenes (10) but loses to automatic scenes with a higher priority (default 20) of any manager that claims the same lamp. A scene `prio` below 15 makes the flag pointless (the scene claim is below 15 anyway) and is reported. Example: the scenes Cinema and Cosy of the living room dim the kitchen lamp, and the kitchen manager has an automatic motion scene (60 %, warm white, or the night scene in sleep mode). With motion in the kitchen the lamp goes to the motion level; when the kitchen is empty again (the automatic scene sends only a claim without a level then, which takes no part) the lamp returns to the level of Cinema. In the scenes Party and Romantic, without the flag, the room scene keeps winning. A hand change while the yielded entry is the winner is learned into the scene as usual, and the next motion (a new or changed automatic claim) overrides it again; if the hand change comes while the automatic claim wins, it is learned into the automatic scene and, when the room is empty, the yielded entry returns with its own level. Only manual scenes use the flag; it must be true or false.',
            },
            {
                "title": "Time scenes",
                "text": 'A scene of `kind` `time` follows a curve per lamp: `lamps` = `{lamp id: {curve: [{t, bri, ct | hs | rgb}, ...]}}`, 2 to 20 points with `t` ascending (minutes) and `bri` 0..100; the level is interpolated linearly, the colour is blended. The scene key `anchor` says what `t` means: `clock` (minutes after midnight, up to 2880 for a curve that passes midnight), `sunset` (minutes relative to the sunset, negative = before) or `trigger` (minutes after the start by the **START** input, see below). The short form for "from X dim to Y over a duration" is `{from: {bri, ct}, to: {bri, ct}, duration: minutes, start: minutes}`. `days` (e.g. `Mo-Fr`) and `active` = false limit it. The scene is active from its first to its last curve point; then it releases the lamps (they return to their base state).\n\nThe parameter `time_gate` (default `house`) switches the time scenes off while the house mode is away or vacation (present, sleep and guests count as present; without house information they stay active); **WHY** then says so. `always` ignores the house mode.\n\nThe sunset is the hours value at **SUN** (wire the **SET** output of a [[SUN]] block); without a wire or with an invalid value the parameter `sunset_fallback` (default `19:00`) is used and **STATUS** shows `sunset: fallback`.\n\nThe manager sends claims of kind `time` (priority 10) with the interpolated level and sends a new one only when the brightness changes by 1 % or the colour by one step (20 K, 1 degree, 2 per RGB channel); it wakes for the next change instead of polling. While a time scene holds a lamp, the automatic claim (motion, presence) for that lamp is capped to the current curve brightness: it can only be dimmer. Manual scenes are not capped. \n\n**Start from the current level.** The first point of a curve may be `{"t": 0, "bri": null}` (no colour; scene editor: *Start from the current level*). The first segment then fades from whatever the lamp shows when the window starts to the next point, e.g. a morning ramp `[{t: 0, bri: null}, {t: 30, bri: 0}]` dims from the actual level to off in 30 minutes. The manager sends one claim with the next point\'s level and the segment length as fade time, the lamp does the fade; the colour stays as it is unless the next point has one. A hand change during that first segment is not adopted (plain hand pause).\n\n**Hand change during a time claim.** The user\'s colour is taken over for the rest of the curve and the curve is scaled by *factor = hand brightness / curve brightness at that moment* (clamped to 0..100): in a hold phase at 15 % a hand change to 30 % holds 30 % and doubles the later points. If the curve is below 2 % at that moment, the next curve point at or above 2 % is the reference (it becomes the hand level); without one only the colour is taken. A hand level below 1 % (switched off) is not adopted: the lamp pauses as before. The time claim then carries `follow`, so the lamp keeps following the curve although it is hand-paused. This lasts until the window ends. With `learn` on, the factor and colour are stored per time scene and lamp (retained) and applied in every following window; **CLEAR_LEARN** / `scene_clear_learned` and editing the lamp\'s curve drop them. **STATUS** shows them as `time_adapt`. Wire **LEARN** as for other scenes; with `learn` off only the current window is adapted.',
            },
            {
                "title": "Clock points, colour-only points, start trigger",
                "text": '**Clock point.** A curve point may carry `at: "HH:MM"` (local clock) instead of `t` (a `t` next to it is only the position in the editor and is ignored), e.g. `{"t": 0, "bri": 30}, {"at": "22:00", "bri": 5}` in a `sunset` scene: the start follows the sunset, the end stays at 22:00. It is resolved against the real clock of each day (also on days the clocks change). A clock time more than 12 hours before the point before it belongs to the next day (`22:00`, then `00:30`); a smaller step back (the sunset moved behind the clock point) is clamped to the point before (it takes effect at once). `at` is not allowed with `anchor` `trigger`; `at` points must ascend among themselves (a wrap over midnight counts as ascending).\n\n**Colour-only point.** `{"t": -120, "bri": "keep", "rgb": [255, 167, 87]}` (scene editor: *Keep brightness*) changes only the colour. A segment that has a keep point at either end blends the colour and sends claims with `keep_bri: true` and no brightness: the LAMP applies them only while the lamp is on and keeps its brightness, it never switches the lamp on. A keep point needs exactly one colour and cannot follow a start-from-current point. Put the next numeric point at least 1 minute after the last keep point (the segment up to it is still colour only). A hand change in a colour-only segment is not adopted into the curve (plain hand pause).\n\n**Start trigger.** A scene with `anchor` `trigger` has `t` = minutes after the start; the start is the first moment **START** is true inside the scene\'s `window` `{"from": "04:00", "to": "07:30" | "sunrise"}` (default the whole day; `sunrise` = the clock time of **RISE**, fallback 07:00, `sun` is the old name; a window may wrap midnight), at most once per local day, only while **EN** is on, the house gate allows and on the scene\'s `days`. A **START** that is already true when the window opens starts it; one that is true outside the window, while **EN** is off or the house gate blocks is not kept for later. A running curve (also past midnight) is never restarted. Before the start it does not claim. The run is retained (a restart goes on mid-curve); **STATUS** `trigger` shows the start time per scene.',
            },
            {
                "title": "Learning",
                "text": "A change at a lamp during a scene arrives at **LEARN** (wire the **LEARN** outputs of the LAMP blocks, or one wire per plan through a reference). The manager stores the new level as an override of the scene's level for that lamp and sends the claim again. The override is retained and valid as long as the level of that scene and lamp in `scenes` is unchanged; editing the level drops it. **STATUS** lists the learned levels. `learn` = false turns it off; **CLEAR_LEARN** drops all of them.",
            },
            {
                "title": "Home Assistant",
                "text": 'With `expose` the block offers a select (Auto, Off, each manual scene) and the switch "light automation" (EN): off means no claims at all. The option Off is a manual claim with brightness 0 on every lamp that appears in a scene. With `expose_scenes` (default on) every manual scene also appears as a Home Assistant `scene.*` entity named "<title or plan name> <scene name>"; activating it starts that scene like the select. Renaming a scene renames the entity, deleting it removes the entity.',
            },
        ],
        "example": [
            {
                "title": "Kitchen and living room",
                "text": "Two LAMP blocks, `kuche_retro` in the kitchen plan and `wz_stehleuchte` in the living room plan. The manager lists both in `targets`. The auto scene Motion has both lamps, the manual scene Cinema only the floor lamp: during Cinema the kitchen lamp stays on Motion, the floor lamp shows Cinema.",
            }
        ],
        "port_notes": {
            "SUN": "The **SET** output of a SUN block: sunset in hours of the local day (0..24).",
            "RISE": "The **RISE** output of a SUN block: sunrise in hours of the local day (0..24); the end of a trigger window with `to: sunrise` (without a wire: 07:00).",
            "SCENE": "As an input the id of a manual scene (0 = automatic); as an output the active scene (the manual one, else the automatic one, 0 = none).",
            "targets": "Only LAMP blocks can be linked. The scenes address the lamps by their `lamp` id.",
        },
        "invalid": "An invalid presence input keeps the last value, an invalid **LUX** is not checked. Invalid scene parameters are refused when the plan is saved.",
        "start": "The manual scene (and its start time), the automatic scene, the claim times and the learned levels are retained. The claims are sent again at the start; the lamps keep their state meanwhile.",
        "see": ["LAMP", "LIGHT_CTRL", "HOUSE_MODE", "SUN"],
    },
}
