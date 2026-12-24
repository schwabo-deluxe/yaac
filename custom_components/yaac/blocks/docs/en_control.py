# ruff: noqa: E501  (text data)
"""Documentation of the control blocks (English); German in ``de_control``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "HAND_OVERRIDE": {
        "description": "The manual override pauses an automatic value while someone has changed the device by hand. **AUTO** is the value the plan wants, **ACT** the value read back from the device (same entity as the output, attribute if needed). As long as ACT follows AUTO, **OUT** = AUTO. When ACT leaves the value the block last sent (its last OUT) and stays away, the block assumes a manual change (a step of AUTO itself is no manual change and passes straight to OUT): for `t_pause_s` OUT holds the manual value (the ACT at detection), **HAND** is true and **REMAIN** counts the minutes left. Typical use: a room thermostat that is also operated at the device, between the schedule and the output block of the climate entity.",
        "function": [
            {
                "title": "Detecting a manual change",
                "text": "- A deviation |ACT − last OUT| above `tol` (the device left the value the block last sent) that stays for `t_stable_s` is a manual change. A change of AUTO (schedule, learned setpoint, central heating, saved base setpoint) is no deviation: OUT follows it at once, and until the device has followed (at most `t_stable_s`) it is not mistaken for a manual change. An ACT that equals AUTO is never a deviation.\n- `t_stable_s` is longer than the minimum interval of the writer (the output block), so YAAC's own writes, which reach ACT only after a while, never count. It is at least 1 s; a plan saved with 0 runs with 1.\n- `tol` must be above the dead band of the writer and the step of the device (rounding). Otherwise values that YAAC did not write because of the dead band, or that the device rounded, count as a manual change.\n- A deviation that ends before `t_stable_s` (for example the own write comes back) is ignored; the time starts again with the next deviation.",
            },
            {
                "title": "The pause",
                "text": "- For `t_pause_s` OUT holds the manual value (the ACT at detection) and HAND is true. REMAIN counts the minutes left (0 = no pause).\n- The pause ends early on a rising edge of RST, when EN turns false and, with `end_on_auto_change`, when AUTO has stood more than `tol` away from its value at the start of the pause for 5 seconds. A transient AUTO after a restart therefore does not end the pause.\n- With EN false there is no detection and OUT = AUTO.",
            },
            {
                "title": "Changes during the pause",
                "text": "In the pause ACT only becomes a new manual value when it leaves what the block put out and stays away for `t_stable_s`. The length of the pause does not start again.\n\nA constant offset that is applied after the block (for example a raise of the setpoint) is recognised from the echo of the block's own write: an ACT change within 120 s after OUT changed is taken as that offset and not for a hand. A new manual value is then ACT minus that offset.",
            },
            {
                "title": "After the pause",
                "text": "After the end of a pause the deviation is ignored until ACT matched AUTO once or `t_stable_s` has passed, so that the device, which has not been written yet, is not mistaken for another manual change.",
            },
            {
                "title": "Central reset",
                "text": "A [[CENTRAL_HEAT]] block can list this block as a target (feature `reset`, selection dialog of the central block). Its command RESET then ends the manual pause like a rising edge at `RST`, once, in every running linked block. Nothing else changes; without a central block the block works as before.",
            },
            {
                "title": "Setbacks written by the plan: FREEZE",
                "text": "FREEZE is needed for every setback that the plan itself writes after this block (window open, away); otherwise the written value counts as a manual change.\n\nWhile FREEZE is true, detection compares the ACT remembered at the rising edge of FREEZE instead of the live ACT, no new pause starts and a running pause keeps its manual value. After FREEZE ends the same grace time (`t_stable_s`) applies as after a pause.",
            },
        ],
        "timing": [
            {
                "title": "Hand change at 1, detected after t_stable_s, pause of t_pause_s, then back to AUTO (values arbitrary; 1 step = 15 min, t_stable_s = 15 min, t_pause_s = 4 h)",
                "unit": "×15 min",
                "signals": [
                    {"name": "AUTO", "points": [[0, 20]], "max": 100},
                    {
                        "name": "ACT",
                        "points": [[0, 20], [1, 20], [1, 60], [18, 60], [18, 20]],
                        "max": 100,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 20], [2, 20], [2, 60], [18, 60], [18, 20]],
                        "max": 100,
                    },
                    {"name": "HAND", "wave": "00111111111111111100"},
                    {"name": "REMAIN", "points": [[0, 0], [2, 0], [2, 240], [18, 0]], "max": 240},
                ],
                "marks": [
                    {"t": 1, "text": "hand"},
                    {"t": 2, "text": "t_stable_s"},
                    {"t": 18, "text": "t_pause_s"},
                ],
            },
            {
                "title": "AUTO changes in the pause (end_on_auto_change): the pause ends after 5 s",
                "unit": "×15 min",
                "signals": [
                    {"name": "AUTO", "points": [[0, 20], [6, 20], [6, 40]], "max": 100},
                    {
                        "name": "ACT",
                        "points": [[0, 20], [1, 20], [1, 60], [6, 60], [6, 40]],
                        "max": 100,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 20], [2, 20], [2, 60], [6, 60], [6, 40]],
                        "max": 100,
                    },
                    {"name": "HAND", "wave": "001111000000"},
                ],
                "marks": [
                    {"t": 1, "text": "hand"},
                    {"t": 2, "text": "pause"},
                    {"t": 6, "text": "AUTO"},
                ],
            },
        ],
        "example": [
            {
                "title": "Thermostat turned up by hand",
                "text": "tol = 0.3, t_stable_s = 900 s, t_pause_s = 14400 s; AUTO = 21. Someone sets the device to 23 at minute 10:",
                "table": {
                    "head": ["t [min]", "Event", "OUT", "HAND", "REMAIN [min]"],
                    "rows": [
                        ["0", "ACT = AUTO = 21", "21", "false", "0"],
                        ["10", "ACT becomes 23", "21", "false", "0"],
                        ["24", "deviation for 14 min", "21", "false", "0"],
                        ["25", "deviation for t_stable_s: pause starts", "23", "true", "240"],
                        ["145", "pause running", "23", "true", "120"],
                        ["265", "t_pause_s over", "21", "false", "0"],
                    ],
                },
            },
            {
                "title": "AUTO changes in the pause",
                "text": "The pause of the first example is running. At minute 85 the plan changes AUTO to 19 (more than `tol` away from the 21 at the start of the pause). OUT leaves the manual value 5 s later:",
                "table": {
                    "head": ["t", "Event", "OUT", "HAND"],
                    "rows": [
                        ["25 min", "pause running", "23", "true"],
                        ["85 min", "AUTO = 19", "23", "true"],
                        ["85 min 5 s", "AUTO stood away for 5 s", "19", "false"],
                    ],
                },
            },
            {
                "title": "Offset behind the block",
                "text": "A raise of +1 K is added after the block, so the device reports 24 while OUT is 23. The pause has just started (OUT = 23):",
                "table": {
                    "head": ["t", "Event", "ACT", "OUT"],
                    "rows": [
                        [
                            "+30 s",
                            "echo of the own write: ACT = OUT + 1, offset 1 learned",
                            "24",
                            "23",
                        ],
                        ["+34 min", "no new manual value: ACT = OUT + offset", "24", "23"],
                        [
                            "later",
                            "someone sets the device to 25 and ACT stays there for t_stable_s",
                            "25",
                            "24",
                        ],
                    ],
                },
            },
        ],
        "port_notes": {
            "tol": "Must be above the dead band of the writer and the step of the device (rounding), otherwise YAAC's own values that were not written or were rounded count as a manual change.",
            "t_stable_s": "Longer than the minimum interval of the writer, so that YAAC's own writes never count. At least 1.",
            "FREEZE": "Needed for every setback that the plan itself writes after this block (window, away); otherwise it counts as a manual change.",
            "hold_pending": "While a deviation is pending (before `t_stable_s` is over), OUT keeps the value it had when the deviation began, even if AUTO changes (a ramp). At a plan start the last OUT is retained: if ACT differs from it by more than `tol`, the hand change was made while the plan was not running, OUT = ACT is held and after `t_stable_s` it becomes a normal pause; if ACT still equals it, a changed AUTO (new base setpoint after a save) is written at once and raises no hand. Without a retained value (first start) it is unknown whether ACT is a hand change or an old setpoint: AUTO is written. Otherwise the writer would overwrite the hand value before it is taken over. With the deviation gone OUT follows AUTO again; with a pause OUT = the hand value. Not retained over a restart. Off = OUT = AUTO as before.",
            "end_on_auto_change": "AUTO must stay more than `tol` away from its value at the start of the pause for 5 s; a transient AUTO after a restart does not end the pause.",
        },
        "invalid": "AUTO invalid gives OUT invalid, unless a pause is running (OUT keeps the manual value). ACT invalid pauses the detection and keeps the state. EN invalid (for example a thermostat dropped out) keeps the state too; only an explicit false ends the pause and switches the detection off. RST or FREEZE that is not true count as false.",
        "start": "The pause survives a restart (start time, manual value and AUTO at the start are retained). After a restored pause the writer may write again, so an ACT change in the first 120 s counts as the echo of the block's own write. A deviation that has started but is not yet confirmed is not retained.",
        "see": ["SETPOINT_LEARN", "ASK"],
    },
    "ASK": {
        "description": 'The question block asks a question with two to five buttons and pulses the answer. It connects an automatic to the people at home: "Close the blinds?", "Raise the setpoint permanently?". The question goes to the phone (push), to Settings → Repairs (repair) or to both; the answer comes back at **YES**, **NO** or one of the optional **ALT**, **ALT2**, **ALT3**, or **TIMEOUT** when nobody answers in time.',
        "function": [
            {
                "title": "Channels",
                "text": "The parameter `channel` chooses where the question appears:",
                "table": {
                    "head": ["Value", "Meaning"],
                    "rows": [
                        [
                            "push",
                            "A notification with action buttons through the Home Assistant Companion app. `service` names the notify actions of the phones (for example `notify.mobile_app_pixel`, several separated by commas).",
                        ],
                        [
                            "repair",
                            "A fixable issue in Settings → Repairs; its fix dialog offers the buttons.",
                        ],
                        [
                            "both",
                            "On both channels. The first answer anywhere counts and removes the question from the other channel.",
                        ],
                    ],
                },
            },
            {
                "title": "Asking",
                "text": "- A rising edge of TRIG asks. TRIG already true at the plan start asks too, when no question is open (an open one survives the restart and is not asked twice).\n- A trigger that comes while the question is not allowed (EN false, CANCEL true) is asked as soon as it is allowed, as long as TRIG stays true.\n- While a question is open, a new rising edge asks again: the old answers no longer count and the timeout starts again.\n- To ask the next question right after an answer, TRIG must go low for one evaluation.\n- The optional text input MSG replaces `message` for a question when it is wired and not empty at the rising edge of TRIG. A change of MSG while the question is open sends nothing new.",
            },
            {
                "title": "Answers and outputs",
                "text": "YES, NO and, with a third, fourth and fifth button, ALT, ALT2 and ALT3 pulse true for one evaluation with the answer; TIMEOUT pulses when nobody answered in time. OPEN is true while the question waits. The ALT outputs exist only while `alt_label`, `alt2_label` or `alt3_label` is set. A button of an older question (an older notification) does not count; only the first answer to the open question does.\n\nANSWER holds the result of the last question:",
                "table": {
                    "head": ["ANSWER", "Meaning"],
                    "rows": [
                        ["yes", "first button (`yes_label`)"],
                        ["no", "second button (`no_label`)"],
                        ["alt", "third button (`alt_label`)"],
                        ["alt2", "fourth button (`alt2_label`)"],
                        ["alt3", "fifth button (`alt3_label`)"],
                        ["timeout", "nobody answered within `timeout_s`"],
                        ["cancel", "the question was withdrawn"],
                    ],
                },
            },
            {
                "title": "Withdrawing",
                "text": "CANCEL true or EN false withdraws an open question: no pulse, ANSWER = cancel. A withdrawal counts as no answer: while TRIG stays true, the question is asked again as soon as it is allowed again.",
            },
            {
                "title": "Timeout and clean-up",
                "text": "- `timeout_s` is the time to wait for an answer: -1 = automatic (1800 s with push, none for repair only), 0 = no timeout, at most 7 days.\n- When the question ends (answer, timeout or withdrawal) it is removed from the phone (clear notification with its `tag`, when `clear` is on) and from the repairs.\n- All notifications of a block share one tag (`tag`, empty = one per plan and block): a new question replaces the one before on the phone.\n- An open question survives a restart. A repair issue stays until it is answered or withdrawn and goes when the plan is disabled or deleted or the block removed.",
            },
            {
                "title": "Errors and test modes",
                "text": "- A failed notification shows as block error.\n- In dev mode no notifications are sent (repairs work).\n- In a simulation nothing is sent: answer by hand (force YES, NO, ALT, ALT2 or ALT3 true on the block) or with a scenario entry `answer`.",
            },
        ],
        "timing": [
            {
                "title": "Question answered with YES, then a question that times out (timeout_s = 4 min; pulses drawn one step wide)",
                "unit": "min",
                "signals": [
                    {"name": "TRIG", "wave": "0110000011100000"},
                    {"name": "OPEN", "wave": "0110000011110000"},
                    {"name": "YES", "wave": "0001000000000000"},
                    {"name": "TIMEOUT", "wave": "0000000000001000"},
                ],
                "marks": [
                    {"t": 1, "text": "ask"},
                    {"t": 3, "text": "tap Yes"},
                    {"t": 8, "text": "ask"},
                    {"t": 12, "text": "timeout_s"},
                ],
            },
            {
                "title": "CANCEL withdraws the question while TRIG stays true: it is asked again, then answered with NO",
                "unit": "min",
                "signals": [
                    {"name": "TRIG", "wave": "011111111111"},
                    {"name": "CANCEL", "wave": "000011100000"},
                    {"name": "OPEN", "wave": "011100011000"},
                    {"name": "NO", "wave": "000000000100"},
                ],
                "marks": [
                    {"t": 1, "text": "ask"},
                    {"t": 4, "text": "CANCEL"},
                    {"t": 7, "text": "ask again"},
                    {"t": 9, "text": "tap No"},
                ],
            },
        ],
        "example": [
            {
                "title": "Answer and timeout",
                "text": "`channel` push, `timeout_s` 240 (alt buttons unused). TRIG is a switch that is turned on twice:",
                "table": {
                    "head": ["t [min]", "Event", "OPEN", "Pulse", "ANSWER"],
                    "rows": [
                        ["0", "TRIG false", "false", "—", "(empty)"],
                        ["1", "TRIG rises: notification sent", "true", "—", "(empty)"],
                        ["3", "tap on Yes", "false", "YES", "yes"],
                        ["8", "TRIG off and on again: asked again", "true", "—", "yes"],
                        ["12", "timeout_s over, nobody answered", "false", "TIMEOUT", "timeout"],
                    ],
                },
            },
            {
                "title": "Question from a learner",
                "text": 'The learner SETPOINT_LEARN asks through ASK: its ASK_UP goes to TRIG, its QUESTION to MSG, the pulses YES, NO (and ALT, ALT2, ALT3 with `alt_label` "1 week", "2 weeks", "4 weeks") go back to YES, NO, SNZ1, SNZ2, SNZ3. Use `channel` repair (or both) and `timeout_s` 0, so the question stays until someone answers.',
            },
        ],
        "port_notes": {
            "MSG": "When wired and not empty at the rising edge of TRIG, the text replaces `message` for that question (notification and repair). A change while the question is open sends nothing new; the text of the open question is retained.",
            "timeout_s": "-1 = automatic: 1800 s with push, none for repair only. 0 = no timeout. At most 7 days.",
        },
        "invalid": "The block does not become invalid: an invalid TRIG or CANCEL counts as false, an invalid EN as false (an open question is withdrawn), an invalid or empty MSG as not wired.",
        "start": "An open question (id, deadline, text and the last answer) is retained, so a tap after the restart still counts and the question is not asked twice. TRIG already true at the plan start asks only when no question is open.",
        "see": ["SETPOINT_LEARN", "HAND_OVERRIDE"],
    },
    "SETPOINT_LEARN": {
        "description": "Learns from repeated manual changes how a room's setpoint should be shifted. The learned offset is a curve over the outdoor temperature **AT** (one for heating, one for cooling), so that \"too cold at 3 °C outside\" does not also raise the setpoint in spring. **OFS** is the curve at the current AT in K; add it to the room's base setpoint. The block never changes a curve on its own: after enough corrections in the same direction in one outdoor temperature range it asks (**ASK_UP**, **QUESTION**, to be wired to an ASK block) and only a YES changes the curve.",
        "function": [
            {
                "title": "Detecting a manual change",
                "text": "- A manual change is a change of the thermostat's target ACT away from the setpoint SP that YAAC commands (the value at the input of the output block) by at least `min_dev` that stays for `hold_s`.\n- YAAC's own writes move ACT towards SP and never count. A later change of SP (for example the hand pause taking over ACT) neither confirms nor cancels a change that has started. A change that is taken back before `hold_s` is dropped.\n- The size of the change is ACT minus SP at its start; the outdoor temperature AT at its start is remembered with it.\n- A change that ACT cannot confirm because ACT is invalid when the hold time ends is dropped. With ACT or SP missing or EN false there is no detection (for example while a window is open or the thermostat is not in its manual mode).",
            },
            {
                "title": "Counting corrections",
                "text": "- There is one AT segment per curve point, centred on it: the point ± `at_step`/2 (with `at_step` 4 the point 0 covers -2 to 2, the point 4 covers 2 to 6). The ends are open: below the first and above the last point the segment of that end point counts. `band` does not define segments. Without a wire at AT there is one segment.\n- Per season (heating, cooling while COOL is on) and segment every confirmed change counts +1 (raised) or -1 (lowered) at the AT of its start. An opposite change cancels one: raised, raised, lowered = +1. Without `lower` lowering only cancels (the counter never goes below 0).\n- Several clicks that form one held change count once.\n- As soon as the counter of a segment reaches `n_corr` (5), the question comes (-`n_corr` with `lower`). Other segments count on their own.\n- There is no time window: counters do not expire. YES, NO and SNZ1 to SNZ3 reset the counter of the segment that was asked.\n- COUNT shows the counter of the segment of the current AT, REMAIN the corrections still needed (`n_corr` - |COUNT|).",
            },
            {
                "title": "The question",
                "text": '- ASK_UP turns on and QUESTION holds the text with the curve point of the segment (for example "Living room: setpoint permanently +0.5 K at around 5 °C outside and colder?") until YES or NO arrives.\n- No question comes when the curve at that AT is already at the limit ±`max_ofs`, or inside the snooze time at that AT (`band` K around the point, 0: `at_step`).\n- ASK_UP and ASK_DOWN stay on while the question is open and go low for one execution after every answer, so that a second band that is ready gets its own rising edge.\n- Wire ASK_UP to TRIG and QUESTION to MSG of an ASK block and its answers back (for example with the repair channel and no timeout). A question withdrawn by CANCEL of the ASK block is no answer: it stays open and is asked again.\n- With `lower` the same works for lowering: ASK_DOWN, −`step`.',
                "sub": [
                    {
                        "title": "Answers",
                        "text": "All answers are rising edges (not at the plan start). All of them reset the counter of the segment.",
                        "table": {
                            "head": ["Input", "Effect"],
                            "rows": [
                                ["YES", "Changes the curve by `step` (see below)."],
                                [
                                    "NO",
                                    "No question at this AT (±`band` K) for `snooze_d` days (14).",
                                ],
                                [
                                    "SNZ1",
                                    'Like NO, for `snooze1_d` days (7: "don\'t ask for a week").',
                                ],
                                ["SNZ2", "Like NO, for `snooze2_d` days (14)."],
                                [
                                    "SNZ3",
                                    "Like NO, for `snooze3_d` days (28). SNZ1 to SNZ3 can come from the ALT, ALT2 and ALT3 buttons of ASK.",
                                ],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "What YES changes",
                "text": "YES changes the learned curve of the season (heating, or cooling while COOL is on) by `step` at the AT of the question and on one side of it. The points on the other side stay; the curve blends over the one segment in between.",
                "table": {
                    "head": ["Season, direction", "Points that get the full change"],
                    "rows": [
                        [
                            "Heating, raise",
                            "the first point at or above the AT and every colder point (too cold at 4 °C is at least as cold below)",
                        ],
                        [
                            "Heating, lowering",
                            "the last point at or below the AT and every warmer point",
                        ],
                        [
                            "Cooling, raise",
                            "the last point at or below the AT and every warmer point (overcooled at 24 °C is even more so when hotter)",
                        ],
                        [
                            "Cooling, lowering",
                            "the first point at or above the AT and every colder point",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Rules for the changed curve",
                        "text": "- The changed side is evened out so that it never ends up below (raise) or above (lowering) the level at the AT: the heating curve keeps falling with AT, the cooling curve rising.\n- Every point is limited to ±`max_ofs`.\n- An AT outside the points counts as the nearest end point.\n- Without AT (not wired) every point changes.",
                    },
                    {
                        "title": "apply: local",
                        "text": 'With `apply` `local` YES changes only the point of the segment of the question by `step` (no evening out). Use it for example for a shading correction in % over the sun elevation: `at_min` / `at_max` / `at_step` 0 … 60 … 5, `unit` "%", `at_unit` "°".',
                    },
                ],
            },
            {
                "title": "The offset curve",
                "text": "- OFS is the curve of the current season (COOL) at the current AT: points every `at_step` K from `at_min` to `at_max` (at most 20 points), linear between them, held outside. While AT is invalid OFS uses the last AT; before any AT it is the mean of the points.\n- OFS_HEAT and OFS_COOL give both curves at the current AT; CURVE_HEAT and CURVE_COOL give the points as text `x:y; x:y` (AT in °C : offset in K).\n- Add OFS to the base setpoint of the room. A wire back into the setpoint chain needs `delay`.\n- Changing `at_min`, `at_max` or `at_step` moves the learned curve to the new points.",
                "sub": [
                    {
                        "title": "Setting a curve by hand",
                        "text": "The properties show both curves in a curve editor (online: the learned curves CURVE_HEAT and CURVE_COOL). An edited curve (`curve_heat` / `curve_cool`, `x:y` like INTERP) or a flat value (`ofs_heat` / `ofs_cool`) is taken over when it is changed. An empty `curve_heat` or `curve_cool` means: learned only.",
                    }
                ],
            },
            {
                "title": "Without outdoor temperature",
                "text": "Without a wire at AT there is one counter and every YES raises the whole curve: one flat offset. The question uses the text `question` (without AT).",
            },
            {
                "title": "Feedback: COUNT, REMAIN, INFO",
                "text": '- COUNT is the signed counter of the segment of the current AT (+ raised, - lowered), REMAIN the corrections still needed there.\n- INFO says it in words in the language `lang`, for example "Warmer: 3 more corrections needed (outside around 0 °C)" ("Cooler" for lowering), or "No corrections in this range yet (outside around 0 °C)". With `apply` `local` the text has no "outside" and uses `at_unit`.\n- To see it in Home Assistant, switch on `expose` for REMAIN in the block properties (a sensor); INFO is a text and can be shown on a card through a TEXT output block.',
            },
            {
                "title": "Question text",
                "text": 'QUESTION is built from `question` (without AT) or `question_at` (with AT); empty = the default of `lang`. The defaults are "{room}: setpoint permanently {step}{unit}?" and "{room}: setpoint permanently {step}{unit} at {range}?". Placeholders:',
                "table": {
                    "head": ["Placeholder", "Meaning"],
                    "rows": [
                        ["{room}", "`room` (empty = block id)"],
                        ["{step}", "signed `step`; `decimal` sets . or , as decimal sign"],
                        ["{dir}", "raise or lower"],
                        ["{unit}", "`unit` of the step (K, %, ...) in the default texts"],
                        ["{at}", "outdoor temperature in whole °C"],
                        [
                            "{range}",
                            'where the change applies, for example "around 5 °C outside and colder" (heating raise) or "and warmer"; with `apply` `local`: "around 30 °" (`at_unit`)',
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "A change must stay for hold_s (10 min): the first one is taken back after 8 min and ignored, the second counts and COUNT becomes 1",
                "unit": "min",
                "signals": [
                    {
                        "name": "ACT−SP",
                        "points": [
                            [0, 0],
                            [2, 0],
                            [2, 0.5],
                            [10, 0.5],
                            [10, 0],
                            [14, 0],
                            [14, 0.5],
                            [28, 0.5],
                            [28, 0],
                        ],
                        "max": 1,
                    },
                    {"name": "COUNT", "points": [[0, 0], [24, 0], [24, 1]], "max": 5},
                ],
                "marks": [
                    {"t": 2, "text": "dropped"},
                    {"t": 14, "text": "change"},
                    {"t": 24, "text": "hold_s"},
                ],
            }
        ],
        "example": [
            {
                "title": "Five raises, then YES",
                "text": "Heating, AT wired and 3 °C, defaults (`n_corr` 5, `band` 5, `step` 0.5, `min_dev` 0.3, `hold_s` 600 s). Now and then someone sets the thermostat from 21 to 21.5 for more than 10 minutes; YAAC writes 21 back afterwards. A lowering at the same AT would cancel one:",
                "table": {
                    "head": ["Day", "Manual change", "COUNT", "REMAIN", "ASK_UP"],
                    "rows": [
                        ["0", "+0.5 K", "1", "4", "false"],
                        ["1", "+0.5 K", "2", "3", "false"],
                        ["2", "none", "2", "3", "false"],
                        ["3", "+0.5 K", "3", "2", "false"],
                        ["4", "+0.5 K", "4", "1", "false"],
                        ["5", "none", "4", "1", "false"],
                        ["6", "+0.5 K", "5", "0", "true"],
                    ],
                },
            },
            {
                "title": "The curve after YES",
                "text": 'QUESTION was "Living room: setpoint permanently +0.5 K at around 5 °C outside and colder?". After YES (`at_min` −15, `at_max` 25, `at_step` 5) the points up to 5 °C are raised; OFS is 0.5 at AT 3 °C, 0.25 at 7.5 °C and 0 from 10 °C on. COUNT is 0 again (REMAIN 5) and ASK_UP false.',
                "table": {
                    "head": ["AT [°C]", "before", "after YES"],
                    "rows": [
                        ["−15", "0", "0.5"],
                        ["−10", "0", "0.5"],
                        ["−5", "0", "0.5"],
                        ["0", "0", "0.5"],
                        ["5", "0", "0.5"],
                        ["10", "0", "0"],
                        ["15", "0", "0"],
                        ["20", "0", "0"],
                        ["25", "0", "0"],
                    ],
                },
            },
            {
                "title": "Lowering and cooling",
                "text": 'With `lower`, five lowerings of 0.5 K at 3 °C give the question "... −0.5 K at around 5 °C outside and warmer?" (ASK_DOWN). After YES the points 5 °C and warmer are −0.5 and the points 0 °C and colder stay 0.\n\nIn cooling (COOL on) a raise at 21 °C (point 20 °C) goes to the warmer side: the points 20 °C and 25 °C get +0.5, the points up to 15 °C stay 0 and OFS blends in between.',
            },
            {
                "title": "Shading correction (apply local)",
                "text": "`apply` `local`, `step` 5, `max_ofs` 30, `at_min` 0, `at_max` 60, `at_step` 5, AT = sun elevation 33 ° (the point 35 °). After YES only the point 35 ° changes, by 5 (the anchor is the point of the segment); all others stay 0. OFS at 35 ° is 5, at 33 ° it is 3 (linear between the points).",
            },
        ],
        "port_notes": {
            "question_at": 'Placeholders {room}, {step}, {dir}, {at} (the curve point of the segment in whole °C) and {range} (where the change applies, for example "around 5 °C outside and colder"). Empty = default of `lang`.',
            "apply": "season: YES changes one side of the curve (heating or cooling rule). local: only the point of the question's segment (for example a shading correction over the sun elevation).",
        },
        "invalid": "The block does not become invalid. ACT or SP invalid: no detection (an unconfirmed change is dropped when ACT is invalid at the end of the hold time). AT invalid: OFS uses the last valid AT; a change that starts meanwhile counts in the segment without AT. EN invalid counts as off, COOL invalid as heating, YES, NO and SNZ1 to SNZ3 invalid as false.",
        "start": "Curves, counters, open question and snoozes survive a restart (an old flat offset becomes a flat curve; day data of older versions and the params `n_days`, `window_days`, `day_min` and `window_en_days` are ignored). A change that is waiting for its hold time is not retained. Answers are rising edges: a level that is already true at the plan start is no answer.",
        "see": ["ASK", "HAND_OVERRIDE", "ROOM_RAISE", "INTERP"],
    },
    "HVAC_MODE": {
        "description": "Decides once for the whole building whether it heats, cools or does nothing. The decision comes from the outdoor temperature **T_OUT**, averaged over `avg_h` hours, so a cold night or a warm afternoon does not change the mode. **MODE** is 0 (off), 1 (heat) or 2 (cool); **HEAT** and **COOL** are the same as booleans, **WHY** says the reason in words, and the bundle **HVAC** (`mode`, `heat`, `cool`, `manual`, `t_avg`) carries everything over one wire to the room controllers.",
        "function": [
            {
                "title": "Automatic",
                "text": "- Heating starts when the average is below `t_heat_below` and ends when it is above `t_heat_below` + `hyst_k`.\n- Cooling starts when the average is above `t_cool_above` and ends when it is below `t_cool_above` - `hyst_k`.\n- In between the mode is off. The two ranges must not overlap (`t_heat_below` + `hyst_k` < `t_cool_above` - `hyst_k`).\n- The average is time weighted over the last `avg_h` hours (0 = the current value). Without a value yet the mode is off.",
            },
            {
                "title": "Minimum hold time",
                "text": "After an automatic change the next one waits `min_hold_h` hours, so a change of weather does not switch the building back and forth. WHY then says how long the change still waits. The first mode after a start without retained state is taken at once.",
            },
            {
                "title": "Manual override",
                "text": "MODE_SET = 0, 1 or 2 forces off, heat or cool at once, without hold time. -1 (default), a value that is not 0, 1 or 2, or an invalid value means automatic. The automatic keeps running meanwhile, so after the override it is already in the right mode (the hold time still applies to its next change). The bundle key `manual` is true while an override is active.",
            },
        ],
        "example": [
            {
                "title": "Autumn",
                "text": "With the defaults (heat below 15 °C, cool above 24 °C, 1 K hysteresis, 6 h hold, 24 h average) the building starts heating when the 24 h average falls below 15 °C and stops when it is above 16 °C, at the earliest 6 h after it started.",
            }
        ],
        "port_notes": {
            "MODE_SET": "-1 = automatic, 0 = off, 1 = heat, 2 = cool. Use a number input or a selection in the dashboard.",
            "HVAC": "Keys: `mode` (0, 1, 2), `heat`, `cool`, `manual` (override active), `t_avg` (average, null without data). Unpack it with UNPACK in the room plans.",
        },
        "invalid": "T_OUT invalid: the last value counts and the average continues (no data at all: mode off, WHY says so). MODE_SET invalid: automatic.",
        "start": "The automatic mode, its change time and the samples of the average are retained, so a restart neither changes the mode nor restarts the hold time or the averaging.",
        "see": ["HYST", "UNPACK", "SETPOINT_LEARN", "PREHEAT"],
    },
    "ETA": {
        "description": "Estimates in how many minutes a phone arrives at the home zone. The input is the distance of the phone (the `proximity` integration of Home Assistant gives it per person: `sensor.<name>_distance`, in the unit of the Home Assistant unit system) and optionally its direction of travel. The block measures the approach speed from the falling distance and turns it into **ETA_MIN**. **TOWARDS** says that somebody is really approaching: it is only true after `towards_updates` (2) updates with a falling distance, never when the direction sensor says otherwise. A phone reports irregularly (background service, battery saving), so data older than `stale_min` are invalid.",
        "function": [
            {
                "title": "Estimate",
                "text": "- With a measured approach speed: ETA_MIN = distance / speed. The speed is the fall of the distance over the last `measure_min` minutes (at least 60 s apart), smoothed, limited to `speed_min` .. `speed_max`. It is an air line speed, so the road factor is already inside it.\n- Without a measurement (the first reports): ETA_MIN = distance x `road_factor` / `speed_kmh` (40 km/h).\n- A turn (the distance rises) drops the measurement and TOWARDS.\n- Distance below `arrived_km`: ETA_MIN = 0, TOWARDS false.\n- The block wakes itself when the data become stale: VALID false, ETA_MIN invalid, TOWARDS false.",
            },
            {
                "title": "Wiring",
                "text": "- DIST: an `IN_REAL` on the distance sensor of the proximity integration. Set `unit` to the unit of that sensor (km, m or mi).\n- APPROACH (optional): an `IN_BOOL` on the direction sensor (`sensor.<name>_direction_of_travel`) with `match` = `towards`. Without it the direction is taken from the falling distance only.\n- A travel time sensor (Waze, Google Travel Time) gives the minutes including traffic directly: wire it to `PREHEAT.ETA_MIN` and `TOWARDS` from your own logic, ETA is not needed then.\n- ETA_MIN and TOWARDS go to [[PREHEAT]].",
            },
        ],
        "example": [
            {
                "title": "Approach",
                "text": "The phone reports 30 km, 28 km two minutes later and 26 km after another two minutes: TOWARDS turns true, the approach speed is 60 km/h and ETA_MIN is 26 minutes.",
            }
        ],
        "invalid": "DIST invalid or negative: all outputs invalid (TOWARDS false, VALID false). The state of the measurement stays.",
        "start": "Nothing is retained. After a restart the first report starts a new measurement; TOWARDS needs two further reports.",
        "see": ["PREHEAT", "THERMAL_ID"],
    },
    "PREHEAT": {
        "description": "Optimum start: the room is at its comfort setpoint when somebody arrives, not only after. PREHEAT is a drop-in replacement for the Q output of a schedule: **Q** is the comfort program with its rising edge brought forward by the time the room needs to heat up. The rest of the chain (setback selection, ramp, [[HAND_OVERRIDE]], controller or thermostat) stays as it is. The lead time comes from the room model of [[THERMAL_ID]] (`MODEL`), without a valid model from `min_per_k_min` minutes per K. A learned **FACTOR** corrects it from the runs of the last days.",
        "function": [
            {
                "title": "Principle",
                "text": "1. The next rising edge of `PROGRAM` is the planned arrival (comfort starts). A phone ETA is a second source (below). The earlier one counts.\n2. The lead time is simulated with the room model: heating at `u_max` (or with the regulator `kp`) from T_ROOM up to COMFORT_SP minus `tol_k`, with the outdoor temperature (T_OUT_FC, else T_OUT) and the sun (SUN_FC) and, when wired, the internal heat gain (GAIN, below). Without a gain to reach the target the lead is `max_lead_h` and WHY says so.\n3. Lead = model time x FACTOR x (1 + `margin_pct` / 100) + `margin_min`, at most `max_lead_h`.\n4. PRE and Q turn true at arrival minus lead. The run is latched: a changing forecast does not make PRE flutter. It ends at the program edge (Q stays true through the program, no glitch), early when T_ROOM rises `overshoot_k` above the setpoint, or by pause.\n5. No preheating when the room is less than `min_delta_k` below the setpoint.",
            },
            {
                "title": "Arrival sources",
                "table": {
                    "head": ["Source", "Condition", "Arrival"],
                    "rows": [
                        [
                            "Program",
                            "next rising edge of PROGRAM; not with HOLIDAY; with `sched_when_home` false only when HOME is false",
                            "edge of the program",
                        ],
                        [
                            "Phone",
                            "`eta_use`, HOME false, TOWARDS true, ETA_MIN valid and at most `eta_max_h`",
                            "now + ETA_MIN + `eta_buffer_min`",
                        ],
                    ],
                },
                "text": "When the ETA is shorter than the lead the preheating starts at once (best effort) and WHY says `Tight`. An ETA run ends `eta_hold_min` after the arrival and starts again only after TOWARDS was false. With floor heating the phone source is hardly of use (the lead is hours), the program carries.",
            },
            {
                "title": "Internal heat gain",
                "text": "A PC or another appliance heats the room too. When [[THERMAL_ID]] has learned this (its GAIN input is wired, MODEL carries `k_g` above 0), wire the same power value (W) to PREHEAT.GAIN: the model then heats towards a higher end temperature, `T_eq = T_out + k_s x SUN + k_0 + k_h x u + k_g x GAIN / 1000`, the lead gets shorter and the heating starts later.\n\n- The gain that counts is held constant over the lead time. It is a cautious value: a higher GAIN only counts after it has been there for a while (time constant `gain_rise_min`, 30 minutes: 63 % after 30 minutes, 95 % after 90), a lower GAIN counts at once. A PC that was just switched on, or a short peak of its power, hardly delays the start; with a fluctuating power the lower values count.\n- When the PC is switched off before the start, the lead grows at once and the heating starts at the latest then (a start that is late by more than 2 minutes is not learned from). The start is at most late by the minutes the gain had saved; the margin covers part of it.\n- STATUS `gain_w` shows the gain in W that counts (empty when it is not used).\n- GAIN unwired or invalid, `k_g` 0 or a MODEL without `k_g` (older version): the lead is exactly the one without a gain. The fallback `min_per_k_min` never uses GAIN. PREHEAT uses only the slow `k_g` of the MODEL and knowingly ignores `k_gf`: the measured start temperature already contains the fast part, so the prediction errs towards an earlier start.",
            },
            {
                "title": "Wiring",
                "text": "1. Replace the schedule: PREHEAT.Q goes where the schedule's Q went (setpoint selection between comfort and setback). Put the weekly program into `PROGRAM` (1 = comfort, 0 = setback).\n2. COMFORT_SP is the comfort setpoint including the learned offset of [[SETPOINT_LEARN]] but without a distance setback.\n3. MODEL from THERMAL_ID.MODEL, T_OUT from the outdoor sensor, T_ROOM from the external room sensor.\n4. WINDOW from the window detection, HAND from [[HAND_OVERRIDE]], LOCK from THERMAL_ID.STEP_ACTIVE (no preheating during a step test).\n5. Ramp bypass: a [[RAMP]] would raise the setpoint slowly and keep the control error small. Wire PRE to the `RESET` input of the ramp: while PRE is true the ramp output jumps to its input (the full comfort setpoint), afterwards it runs normally again.\n6. Phone: [[ETA]] gives ETA_MIN and TOWARDS; HOME from your presence logic.\n7. Internal heat gain (optional): the power sensor (W) that feeds THERMAL_ID.GAIN also goes to PREHEAT.GAIN.",
            },
            {
                "title": "Learning",
                "text": "With `learn` every clean run corrects FACTOR: the time until T_ROOM reached the setpoint minus `tol_k`, divided by the model time, blended in with weight `learn_alpha` (limits `factor_min` .. `factor_max`). A run that did not reach the target by the arrival raises FACTOR at once by 10 %. A run is clean without window, manual pause, step test lock, a changed setpoint, an outdoor temperature change of more than 5 K, a change of the internal gain worth more than 0.5 K and a tight start. Other runs are not learned from. STATUS shows the number of runs (`runs`) and the last one (`last_run`); WHY reports the last result for half an hour.",
            },
            {
                "title": "Pause",
                "text": "WINDOW, HAND and LOCK pause: a running preheat is dropped (no learning), a new one starts when the pause ends and the start is due. EN false: Q is the plain program, PRE false.",
            },
            {
                "title": "Radiators and floor heating",
                "table": {
                    "head": ["Param", "Radiator (TRV)", "Floor heating"],
                    "rows": [
                        ["`max_lead_h`", "2", "6"],
                        ["`margin_pct` / `margin_min`", "15 / 5", "20 / 15"],
                        ["`u_max` / `kp`", "1 / 0", "0.9 / 30 (as the PID: OUT_MAX / KP)"],
                        ["`min_per_k_min`", "20", "150"],
                        ["`eta_use`", "true", "false"],
                    ],
                },
                "text": "The defaults are those of a radiator. A floor heating is slow (about 3 h per K at full power in the pilot): preheating only pays for small setbacks of 1 to 1.5 K, a phone ETA does not help there. The PID stays in the control loop; `kp` and `u_max` describe it in the model, its integral part is ignored (conservative: earlier start).",
            },
            {
                "title": "STATUS and WHY",
                "text": "STATUS is a bundle: `state` (idle or pre), `source` (prog or eta), `arrival`, `model` (the lead comes from the model), `gain_w` (the internal gain in W the lead counts on, empty when not used), `lead_min`, `start_in_min`, `factor`, `runs`, `last_run`, `why`. WHY is the reason in words in the language `lang`, for example `Preheat from 05:12 for 06:30 (forecast 78 min, model)`, `Preheating: arrival in 18 min (phone ETA)`, `Tight: ETA 20 min, lead 45 min`, `Target not reachable (outdoor temperature too low)`, `Paused: window open`, `Nobody expected, no preheat`.",
            },
        ],
        "example": [
            {
                "title": "Bathroom, 06:30",
                "text": "The room is 18.0 K at 04:00, COMFORT_SP is 21 K, the model gives 90 minutes: with 15 % and 5 minutes of margin the lead is 109 minutes. Q rises at 04:41 instead of 06:30, PRE is true until 06:30. At 06:30 the program takes over, Q stays true without a gap.",
            }
        ],
        "port_notes": {
            "PROGRAM": "Format as `SCHEDULE`: `Mo-Fr 06:30=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0`. Every value other than 0 counts as comfort.",
            "lang": "The text of WHY only; the other outputs are language neutral.",
        },
        "invalid": "T_ROOM or COMFORT_SP invalid: no new start, a running run is kept and ends at the program edge. MODEL, T_OUT, T_OUT_FC, SUN_FC and ETA_MIN invalid or unwired: the model is not used (fallback, OK false) or the source is off. GAIN invalid or unwired: no gain is counted. HOME invalid counts as true, the pause inputs as false.",
        "start": "FACTOR, the number of runs, the last run and a running preheat survive a restart (a run continues until the arrival). The internal gain that counts starts at 0 and rises again with `gain_rise_min`. Q and PRE follow the clock at once, the program is evaluated anew.",
        "see": ["ETA", "THERMAL_ID", "SCHEDULE", "RAMP", "HAND_OVERRIDE", "SETPOINT_LEARN"],
    },
    "THERMAL_ID": {
        "description": "Finds the time constants of a heated room (floor heating) by itself: the room time constant **TAU** (`tau`, in h) and the screed / floor lag **TAU_FLOOR** (`tau_floor`, in h, usually 1 to 3.5 h). The block needs no measurement campaign: it records the room, the outdoor temperature, the sun and the valve and fits the room model (the one of the heat-pump planner: first-order room, first-order floor lag, gains for heat, sun and offset) to this history. An optional step test of the valve measures the floor lag directly.",
        "function": [
            {
                "title": "Sampling",
                "text": "- Every 15 minutes (the quarters of the wall clock) the block records the room temperature T_ROOM at the start of the quarter and the means over the quarter of the outdoor temperature T_OUT, the irradiance SUN (optional), the internal heat gain GAIN (optional) and the valve level that was actually applied (VALVE_OUT, 0 to 100 %, the mean heat demand of the room).\n- The samples are kept in a ring buffer of `buffer_days` days (28 days = 2688 samples). The buffer is retained, so a restart does not lose it.\n- Missing data is a gap: a quarter with less than half coverage. Short gaps are filled for the fit.\n- EN off pauses sampling and fitting and ends a running step test.",
            },
            {
                "title": "Fit and acceptance",
                "text": '- Once `min_days` days of complete samples are in the buffer, the block fits the room model to the whole buffer and repeats that every `refit_days` days (daily until the first fit is accepted).\n- The floor lag is always modelled (0.5 to 6 h), so the fit needs times with a changing valve level. A weak excitation shows in a higher RMSE and a rejected fit.\n- A fit is only accepted when a held-out week is predicted well enough at EVERY validation horizon of `eval_h` (default `6,12` hours, each 1 to 48): the RMSE must be at most 0.7 times the error of "the temperature stays" and below an absolute limit that grows with the horizon (0.25 K at 6 h, 0.35 K at 12 h, 0.5 K from 24 h on).\n- Only an accepted fit changes TAU and TAU_FLOOR; before that they are `tau_default` and `tau_floor_default`. OK is true when the last fit was accepted, RMSE is its validation error at the longest horizon.\n- Partial validity: the floor lag is often known long before the room tau. While the full fit is not accepted, a step test that really identified the floor lag still sets TAU_FLOOR and OK_FLOOR (and `floor_ok` in MODEL); TAU stays `tau_default` and OK / `ok` stay false, so [[PREHEAT]] and [[HEAT_BOOST]] keep waiting for a full model. A step counts as identified only when the room rose by at least 0.5 K, the fitted lag is inside the grid (0.5 to 6 h, never at its edge) and its error interval (SSE within 1 + 16/n of the minimum) is bounded at both ends with upper / lower at most 2. A small RMSE alone proves nothing: a flat response fits any lag. STATUS `step.fit` shows `ok`, the interval `lo` / `hi`, `rise_k` and the `reason` (`rise_small`, `edge`, `unbounded`, `wide`) of a rejected step; a rejected step seeds nothing.\n- The fit runs in the background and does not block the plan. A failed job (`failed`) is not repeated before `retry_at`, 6 hours later.\n- Unwired SUN: the sun gain is not fitted.\n- Internal heat gain: wire GAIN (W) with the power of an unmeasured heat source, e.g. a PC from a smart plug (an unwired GAIN is not measured). When it is measured on at least 80 % of the samples since it first appeared, for at least `min_days` days, and varies (standard deviation of at least 20 W), the model gets the term `k_g`: the room rises by `k_g` K per kW of GAIN at steady state (never negative), so waste heat is no longer mistaken for valve heating. Otherwise the fit is exactly the one without GAIN. MODEL carries `k_g` and `gain_used`; [[PREHEAT]] uses `k_g` when the same value is wired to its GAIN input. Samples recorded before GAIN was wired are not used by a fit with the gain term. With GAIN the fit also gets a fast term: the gain acts as a direct temperature offset `k_gf` (K per kW, never negative) through its own lag `tau_gain` (0.5, 1, 1.5 or 2 h, chosen by the fit; a PC reaches the room sensor within about an hour), next to the slow model; the slow term `k_g` is kept only when it lowers the fit error by more than 2 %. MODEL then carries `k_gf` and `tau_gain` (absent otherwise). The validation predicts with the GAIN held at its value at the start of each prediction (a planner does not know the future power); that is what decides the acceptance. STATUS `fit.horizons` lists per horizon the RMSE, the persistence error, the count and, as information, the RMSE with the recorded future GAIN. With GAIN the fit leaves out fast temperature falls that no drop of GAIN (100 W or more) explains, such as an opened window (a fall of 0.5 K within an hour, masked from 1 h before to 3 h after; the same hours are left out of the validation targets and the persistence); STATUS `fit.masked_h` and `fit.falls` report how much. Without GAIN nothing of this applies and the fit is the one without it. A fitted tau at the edge of its grid (10 to 1000 h) adds the warning `tau_edge` to `fit.warnings` and the fit is never accepted. A floor lag that a step test identified (`floor_ok`) is used as it is in the fit (not searched again). A step fit subtracts the fast gain effect (`k_gf`, `tau_gain` of the last fit, accepted or not, when `k_gf` is at least 0.1 K/kW and twice its standard error) so that a PC switching during the test is not taken for floor heating.',
            },
            {
                "title": "Step test",
                "text": "A step test measures the response of the room to a known valve step. A STEP that is true asks for it (EN must be on): a rising edge, or STEP already true when the plan starts (an input boolean left on). The request is retained with the time it was made: a plan or Home Assistant restart keeps it, a test aborted by a restart (STATUS `step` reason `restart`) is tried again in the next night window, and it expires after `step_request_d` days counted from when STEP became true. Only a test that ended (done, or aborted for another reason, or timeout) uses the request up: STEP must go false and true again for a new test. A state saved by an older version without the request time asks again at the first start when STEP is true. In addition the block asks once by itself (`step_auto`, default on): when EN becomes true (first start or off to on again) it makes the same request without a STEP edge, so the first quiet night after activation is used. The start time is set with `step_start` (HH:MM, for example later for a bedroom) and `step_window_h`. The automatic request is only valid for the coming night window: if no quiet start is found there it is dropped (STATUS `step` shows `auto: true`, result `timeout`), unlike a manual request which waits up to `step_request_d` days. The flag is retained, so a plan or Home Assistant restart does not request again; EN off and on again is a new activation. A state saved by an older version without the flag does not request again at the first start.",
                "sub": [
                    {
                        "title": "Sequence",
                        "text": "1. State `wait`: the block waits for a quiet start. From `step_start` (local time HH:MM), within `step_window_h` hours, the room must stay within ±`quiet_k` K (spread at most twice this) and the outdoor temperature must vary at most `out_jump_k` K for `quiet_h` hours. In addition the room temperature must show no trend: the least-squares slope over the last `trend_h` hours (all quarter samples plus the current value, default 3 h) must be at most `trend_k_h` K/h (default 0.05; a single 0.1 K step of the sensor within 3 h still passes, a room that cools steadily by 0.4 K in 3 h does not). Missing samples count as not quiet. The check runs at the quarters; until then VALVE_OUT follows VALVE. While the request waits, STATUS `step.blocked` says why it does not start yet (`window`, `no_data`, `unquiet`, `outdoor`, `trend`); a request that ends without a test keeps the last reason.\n2. State `heat`: VALVE_OUT is forced to `step_valve` % for `step_h` hours. STEP_ACTIVE is true.\n3. State `cool`: VALVE_OUT is forced to 0 % until the room peak has passed: T_ROOM `peak_drop_k` below the maximum, at least `step_min_wait_h` h and at most `step_wait_h` h after the heating.\n4. State `idle`: VALVE_OUT follows VALVE again. From the recorded response the floor lag (and tau, when the data bound it) is fitted at once; when it is identified (see partial validity) it seeds the next fit, which runs right after the test.\n5. Longer heating after a small rise: when the fit of a finished test is rejected with the reason `rise_small` (rise below 0.5 K), the next test (STEP, WINDOW or `step_auto`) heats 1 h longer than the one before, up to `step_h_max` (default 5 h). Other reasons and aborts keep the duration; an overshoot abort takes 1 h back off an extended duration (never below `step_h`); an identified test resets to `step_h`, as does changing `step_h` or `step_valve`. A test measured at another valve level adds nothing. The extension is retained. If the rise is still too small at the maximum, there is no further extension and an automatic test keeps its interval. STATUS `step` shows `plan_h` (planned heating hours of the running or next test) and `at_max`.",
                    },
                    {
                        "title": "Time window (WINDOW)",
                        "text": "Wire a BOOL that is true while a step test may run (a calendar, a weekly program, a time window). `WINDOW` only gives the allowed time: it replaces `step_start` and `step_window_h` (also the time of day) and never requests a test by itself. A test runs only when it is needed.\n\n- The wait to heat transition needs WINDOW true and the quiet conditions (`quiet_h`, `quiet_k`, `out_jump_k`). A running test goes on to its normal end after WINDOW goes false.\n- Requests: STEP as before (one test per on-phase; `step_request_d` applies, a short pulse outside the window is kept until the next window), and with `step_auto` an automatic request when WINDOW opens, the floor lag is not identified by a step test and the last test started at least `step_auto_days` days ago (default 7; never tested counts as allowed). Once the floor lag is identified there are no more automatic tests.\n- A waiting request is cancelled (STATUS `step`: result `timeout`, reason `window`) when WINDOW goes false after it was true at some time since the request. An event that passed without quiet conditions does not run its test in a later event unasked. A request made while WINDOW is false is kept for the next window.\n- WINDOW unknown (e.g. the calendar is unavailable at start) is no window and no edge: nothing starts, a waiting request is kept.\n- Restart: requests and the last test start are retained; a test aborted by the restart does not count as the last test.\n- Unwired: unchanged (`step_start`, `step_window_h`, `step_auto`).\n\nRecipes:\n1. Nightly: [[TIME_WINDOW]] 00:00 to 06:00 every night `Q` to `WINDOW`. The block tests once at the start (and again every `step_auto_days` days until the floor lag is identified), in the first quiet night.\n2. Weekly program: [[SCHEDULE]] `Q` (for example Sunday 02:00 to 08:00) to `WINDOW`; same behaviour, only on Sundays.\n3. Calendar: [[CALENDAR]] `ACTIVE` (`match` `Step test`) to both `STEP` and `WINDOW`: one test per calendar event, and only inside it.\n4. Own calendar without Home Assistant: [[DATE_PLAN]] `Q` (event *Step test*, `match` `step`) to both `STEP` and `WINDOW`; the dates are kept in the plan.",
                    },
                    {
                        "title": "Abort and drop",
                        "text": "An abort ends the forcing at once (VALVE_OUT follows VALVE). It is shown in STATUS under `step`.",
                        "table": {
                            "head": ["Reason", "Condition"],
                            "rows": [
                                [
                                    "overshoot",
                                    "T_ROOM rises more than `step_max_rise_k` K above its start",
                                ],
                                ["too_cold", "T_ROOM falls below `step_min_c`"],
                                ["no_data", "T_ROOM is missing for 30 minutes"],
                                ["disabled", "EN turns off (a waiting request only waits)"],
                                [
                                    "restart",
                                    "the plan restarted while the valve was forced; the response has a hole and the test does not go on",
                                ],
                                [
                                    "timeout",
                                    "a request that finds no quiet start within `step_request_d` days is dropped (an automatic request: after the first night window)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Wiring",
                        "text": "Put the block between the controller and the actuator chain: the valve command of the plan (for example the PID or PWM output in %) goes to VALVE, and VALVE_OUT goes on to the actuator chain instead of the controller output itself. Otherwise the step test cannot force the valve. Without the test the block can sit beside the chain (VALVE is only read).\n\nSTEP_ACTIVE is true while the valve is forced. Hold the integrator of the controller then (for example PID TRACK) and do not count those hours as normal operation.",
                    },
                ],
            },
            {
                "title": "Model output and radiators (TRV)",
                "text": "**MODEL** is a bundle with the fitted model: `tau`, `tau_floor`, `k_h` (also K_H), `k_s`, `k_0`, `ok` and `floor_ok` (the floor lag is known, see above). It is kept after the fit, retained, and feeds [[PREHEAT]]; `ok` is true after an accepted fit with all gains (a state of an older version has no `k_0` until the next fit). For a radiator with a thermostat (TRV) the valve command is not under control, so:\n\n- `preset` = `radiator` uses radiator defaults for `step_h` (0.5), `step_max_rise_k` (1.5), `step_wait_h` (2), `step_min_wait_h` (0.5) and `tau_floor_default` (0.3 h) wherever the param is left at its floor heating default, makes no automatic step test request and adds 0.25 h to the floor lag grid. A value that equals the floor default is replaced as well (a plan cannot mark a value as explicit), so `step_auto` = true is ignored under `radiator` (STATUS `note`); request a test with STEP.\n- `actuator` = `setpoint`: the step test forces the setpoint instead of the valve. SP_STEP is `step_sp_hi` (30 °C) while heating and `step_sp_lo` (5 °C) while cooling down, invalid otherwise; wire it (while STEP_ACTIVE) in place of the normal setpoint. VALVE_OUT stays VALVE: the duty of the thermostat is only measured.\n- VALVE needs a number in %. A TRV that reports only heat / idle (for example `running_state` of a Sonoff TRVZB) goes through `B2R` and a `SCALE` (0..1 to 0..100 %). The 15 minute mean over a quarter is then exactly the duty. A step test is optional for a TRV: its two-point control already excites the room.",
            },
            {
                "title": "STATUS",
                "text": "STATUS is a bundle; take it apart with Unbundle. The keys:",
                "table": {
                    "head": ["Key", "Meaning"],
                    "rows": [
                        ["state", "idle, wait, heat or cool (step test)"],
                        ["samples", "number of quarters in the buffer"],
                        ["days", "days of complete samples"],
                        ["source", "default (`tau_default`) or fit (accepted fit)"],
                        ["ok", "the last fit was accepted"],
                        [
                            "floor_ok",
                            "the floor lag is known (accepted fit or identified step test)",
                        ],
                        ["fitting", "a fit job is running"],
                        ["tau, tau_floor", "the values of TAU and TAU_FLOOR (h)"],
                        ["rmse", "validation error (K)"],
                        [
                            "last_fit, next_fit",
                            "time of the last fit and of the next one (epoch seconds)",
                        ],
                        ["failed", "the last fit job failed"],
                        [
                            "retry_at",
                            "no new fit job before this time (6 hours after a failed one)",
                        ],
                        ["fit", "details of the last fit (below)"],
                        ["step", "result of the last step test (below)"],
                        [
                            "seed_floor, seed_tau",
                            "floor lag and tau from the step test, used to seed the next fit",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Keys of fit",
                        "table": {
                            "head": ["Key", "Meaning"],
                            "rows": [
                                ["accepted", "the fit was accepted"],
                                ["rmse", "error of the fit (K)"],
                                [
                                    "horizons",
                                    'per validation horizon (h): [RMSE (K), error of "the temperature stays" (K), number of predictions]',
                                ],
                                ["hours", "hours of data used in the fit"],
                                ["k_h", "temperature rise at a fully open valve"],
                                ["warnings", "warnings of the fit"],
                                ["t", "time of the fit"],
                            ],
                        },
                    },
                    {
                        "title": "Keys of step",
                        "table": {
                            "head": ["Key", "Meaning"],
                            "rows": [
                                ["result", "waiting, running, aborted, timeout or done"],
                                ["reason", "with aborted: the reason (table above)"],
                                [
                                    "why",
                                    "with done: peak (the peak has passed) or max_wait (`step_wait_h` over)",
                                ],
                                [
                                    "t, t0, T0",
                                    "time of the entry, start of the step (t0) and room temperature at its start (T0)",
                                ],
                                [
                                    "rise_k, heat_h",
                                    "with done: rise of the room (K) and hours of heating",
                                ],
                                [
                                    "fit",
                                    "the step fit: tau_floor_h, tau_h (only when the data bound it), rmse, n, ok (floor lag identified), reason, lo / hi (error interval), rise_k",
                                ],
                            ],
                        },
                    },
                ],
            },
        ],
        "timing": [
            {
                "title": "Step test (schematic, step_valve 100 %, step_h 2 h, the VALVE command of the plan is 30 %)",
                "unit": "h",
                "signals": [
                    {"name": "STEP", "wave": "011000000000"},
                    {"name": "VALVE", "points": [[0, 30]], "max": 100},
                    {
                        "name": "VALVE_OUT",
                        "points": [
                            [0, 30],
                            [3, 30],
                            [3, 100],
                            [5, 100],
                            [5, 0],
                            [8, 0],
                            [8, 30],
                            [12, 30],
                        ],
                        "max": 100,
                    },
                    {"name": "STEP_ACTIVE", "wave": "000111110000"},
                ],
                "marks": [
                    {"t": 1, "text": "STEP"},
                    {"t": 3, "text": "quiet start"},
                    {"t": 5, "text": "step_h"},
                    {"t": 8, "text": "peak passed"},
                ],
            }
        ],
        "example": [
            {
                "title": "A step test night",
                "text": "Defaults (`step_start` 00:00, `step_window_h` 3, `step_valve` 100, `step_h` 2, `step_min_wait_h` 1, `step_wait_h` 4). STEP rises in the evening; the room and the outdoor temperature are quiet at 00:00:",
                "table": {
                    "head": ["Time", "Event", "state", "VALVE_OUT", "STEP_ACTIVE"],
                    "rows": [
                        ["18:00", "STEP true", "wait", "= VALVE", "false"],
                        [
                            "00:00",
                            "first quarter in the window with a quiet room",
                            "heat",
                            "100 %",
                            "true",
                        ],
                        ["02:00", "step_h over", "cool", "0 %", "true"],
                        [
                            "03:00 to 06:00",
                            "peak passed (T_ROOM 0.1 K below the maximum), at the latest after 4 h (why max_wait)",
                            "idle",
                            "= VALVE",
                            "false",
                        ],
                    ],
                },
            }
        ],
        "invalid": "The block does not become invalid. A missing or unwired T_ROOM, T_OUT or VALVE makes the quarter a gap; unwired SUN counts as 0 and the sun gain is not fitted. EN invalid counts as off (no sampling).",
        "start": "Samples, the last accepted fit, the fit details, the seeds and the step result are retained, so a restart loses nothing. A waiting step request survives a restart; a running step test is aborted (reason restart).",
        "see": ["THERMAL_PLAN", "PID", "PWM"],
    },
    "PID": {
        "description": "The PID controller controls the process value **PV** to the setpoint **SP**. It has anti-windup, bumpless switching between manual and automatic and derivative action on PV only. The output **OUT** is limited to OUT_MIN … OUT_MAX (default 0 … 100). For floor heating, OUT_MAX 90 and **TRACK** from a PWM block are recommended.",
        "function": [
            {
                "title": "Calculation",
                "text": "- The error is e = SP − PV; with `reverse` (for example cooling: the output rises when PV is above SP) e = PV − SP.\n- The form is the ideal (ISA) one: u = KP · (e + 1/TI · ∫e dt + TD · de/dt), with the D part taken from PV only: −KP · TD · dPV/dt (mirrored with `reverse`), so there is no kick when the setpoint changes. TI and TD are in seconds. TI = 0 switches the I part off (it then holds its value as a bias), TD = 0 switches the D part off.\n- The D part is updated every `cycle_s` seconds.\n- The I part integrates on every calculation over the elapsed time with the previous error. The block wakes every `cycle_s` seconds.\n- A gap of more than 2 × `cycle_s` (60 s when `cycle_s` is 0), for example while PV is invalid, is not integrated: the I part uses at most that much time and the D part restarts from the current PV, so the output does not jump when the sensor returns.\n- `deadband_k` (K, 0 = none): errors within ± the dead band count as 0. Only the part beyond it counts, so the output stays continuous.\n- `i_rate_pct_h` (0 = no limit): the error-driven change of the I part is at most this many % per hour.",
            },
            {
                "title": "Anti-windup",
                "text": "- Clamping: the I part stops at the output limits. It is frozen while it would push the output further into a limit.\n- Back-calculation: with TRACK wired (the duty that is really delivered, for example PWM TRACK over a delayed wire) the I part is pulled towards that value by (TRACK − u) / Tt per second. Tt = `track_ti`; 0 = TI / 2; a shorter Tt pulls faster. So a disabled valve or a limited actuator does not wind up the I part. TRACK is only used when it is ≥ 0; unwired (−1) = off, clamping only.",
            },
            {
                "title": "HOLD",
                "text": "With HOLD true the I part keeps its value (no integration, no back-calculation); P and D go on. [[HEAT_BOOST]] uses it while it doses the heat of a setpoint step. Unwired = false.",
            },
            {
                "title": "Manual mode",
                "text": "With MAN true the output is MAN_VAL (limited to OUT_MIN … OUT_MAX). The I part follows so that the output stays the same, so switching back to automatic is bumpless.",
            },
        ],
        "example": [
            {
                "title": "I part and limit",
                "text": "KP = 10, TI = 600 s, SP = 21, PV constant at 20 (e = 1 K), OUT_MAX 100. P gives 10, the I part adds 10 every 600 s:",
                "table": {
                    "head": ["t [s]", "OUT"],
                    "rows": [["1", "10.02"], ["300", "15"], ["600", "20"], ["1200", "30"]],
                },
            },
            {
                "title": "Anti-windup with TRACK",
                "text": "KP = 10, TI = 600 s, e = 5 K (PV 16). Without TRACK the output goes to OUT_MAX and the I part stops there. With TRACK = 0 (the valve is disabled) the I part is pulled down: the output settles where the error-driven rise equals the pull, at TRACK + Tt · KP · e / TI = 0 + 300 · 50 / 600 = 25 (Tt = TI / 2):",
                "table": {
                    "head": ["t [s]", "OUT without TRACK (OUT_MAX 90)", "OUT with TRACK = 0"],
                    "rows": [
                        ["1", "50.1", "49.9"],
                        ["60", "55", "45.5"],
                        ["300", "75", "34.2"],
                        ["1200", "89.9", "25.5"],
                    ],
                },
            },
        ],
        "invalid": "OUT_MIN above OUT_MAX makes OUT invalid. KP, TI, TD, OUT_MIN, OUT_MAX, TRACK and HOLD have defaults while unwired (KP 1, TI 0, TD 0, 0, 100, TRACK −1, HOLD false).",
        "start": "The I part, the D part and the last error are retained: after a restart the controller continues where it was.",
        "see": ["PWM", "HYST"],
    },
    "HEAT_BOOST": {
        "description": "The heating boost opens the valve for a while when the setpoint rises and the room is clearly colder. It sits between the **PID** and the valve (or the PWM): **IN** is the regulator's duty, **OUT** is IN, or `level` (100 %) during a boost. The length comes from the room model, so a slow floor heating gets the heat of the step at once instead of waiting for the I part. **HOLD** goes to the PID's HOLD input and keeps its I part from winding up meanwhile.",
        "function": [
            {
                "title": "Start",
                "text": "- A rise of SP by at least `step_k` is a step. Slow ramps add up until they reach `step_k`.\n- The boost starts when the room is at least `min_delta_k` below the new SP, EN is true, INHIBIT has been false for `inhibit_after_s` and the calculated length is at least `min_min` (scaled by the free valve range).\n- A second rise during a boost adds its heat to the running one (still within `max_min`).",
            },
            {
                "title": "Length",
                "text": "- rate = 60 · tau / k_h in valve minutes per K, from the MODEL output of [[THERMAL_ID]] (`ok` true). Example: tau 60 h, k_h 17 K gives 212 min/K.\n- Dose = `share` · rate · deficit (SP − T_ROOM). Only what goes beyond the duty before the step (u0, it covers the losses) counts.\n- Y = `share` · rate · deficit / (1 − u0) minutes at 100 %; at a lower `level` the valve minutes are spread over (level − u0). Y is limited to `max_min` and shown at **Y**, **REMAIN** counts down.\n- u0 is the IN at the start, at most 50 %. What an earlier boost gave is credited until the room shows it (`settle_h`).",
            },
            {
                "title": "End",
                "text": "The boost ends when the dose is delivered, when the room is within 0.1 K of SP, after `max_min`, or at INHIBIT / EN false (immediately, OUT = IN). A setpoint coming back from a window setback is no step.",
            },
            {
                "title": "HOLD",
                "text": "HOLD is true during the boost and for `settle_h` afterwards (0 = twice the floor lag of the model), because the floor still gives off the heat. It ends early when the room is within 0.1 K of SP. Wire it to HOLD of the PID.",
            },
            {
                "title": "Without a model",
                "text": "If MODEL is unwired or not `ok` the safe behaviour is no boost. With `min_per_k` above 0 that rate (valve minutes per K) replaces the model.",
            },
        ],
        "example": [
            {
                "title": "Setpoint 20 to 21 °C",
                "text": "Room 20 °C, regulator duty 10 %, model tau 60 h, k_h 17 K (rate 212 min/K), share 0.5, max_min 120:",
                "table": {
                    "head": ["Event", "OUT", "ACTIVE", "HOLD", "Y [min]"],
                    "rows": [
                        ["before", "10", "false", "false", "0"],
                        ["SP becomes 21", "100", "true", "true", "118"],
                        ["after 118 min", "10", "false", "true", "118"],
                        ["settle time over", "10", "false", "false", "118"],
                    ],
                },
            }
        ],
        "invalid": "IN, SP or T_ROOM invalid: no boost, OUT follows IN (invalid IN gives invalid OUT). A MODEL that is missing or not ok means no boost (see above).",
        "start": "The state (reference setpoint, running boost, credit, HOLD time) is retained: after a restart a running boost continues.",
        "see": ["PID", "THERMAL_ID", "PREHEAT", "PWM"],
    },
    "PWM": {
        "description": "The time-proportional output (pulse width modulation) turns a 0 to 100 % value, for example from a PID, into on/off pulses: **Q** is on for **IN** % of every **CYCLE**. 30 % of 20 min = 6 min on, 14 min off. Use it for floor-heating valves with thermal actuators or for a thermostat driven by setpoint shifting.",
        "function": [
            {
                "title": "Cycle",
                "text": "- The duty is taken at the start of a cycle (ON phase first, then OFF phase).\n- A change of IN during the ON phase shortens or extends it at once (a running pulse still lasts MIN_ON; a remaining pause shorter than MIN_OFF keeps Q on to the end of the cycle). A change during the OFF phase waits for the next cycle.\n- 0 % stays off and 100 % stays on, without toggling.\n- A missed cycle end (restart, time jump) starts the next cycle at once. Skipped cycles are not caught up.\n- EN false: Q off and all outputs 0; EN true again starts a new cycle at once.",
            },
            {
                "title": "Minimum times and quantize",
                "text": "A pulse shorter than MIN_ON or a pause shorter than MIN_OFF is not cut. With `quantize` (default) the missing or surplus energy is carried to the next cycles: 5 % is one MIN_ON pulse every few cycles, 95 % is full cycles and now and then a longer pause. So the mean duty is right and there is no dead zone. DEFICIT shows what is still owed (+) or delivered too much (−), in % of a cycle; 0 % and 100 % reset it.\n\nWithout `quantize` such pulses are dropped (0 %) and such pauses filled (100 %).",
            },
            {
                "title": "TRACK",
                "text": "TRACK is the duty that is really delivered: IN limited to 0 … 100 %, 0 while EN is false. Wire it over a delayed wire to TRACK of the PID, so that the controller does not wind up when the actuator cannot follow.",
            },
        ],
        "timing": [
            {
                "title": "IN = 30 %, CYCLE = 10 min, MIN_ON = 2 min: 3 min on in every cycle",
                "unit": "min",
                "signals": [
                    {"name": "Q", "wave": "111000000011100000001110000000"},
                ],
            },
            {
                "title": "IN = 5 %, quantize: 30 s wanted per cycle (below MIN_ON = 2 min), the energy is carried until one 2 min pulse is due",
                "unit": "min",
                "signals": [
                    {"name": "Q", "wave": "0000000000000000000000000000001100000000"},
                    {
                        "name": "DEFICIT",
                        "points": [
                            [0, 5],
                            [10, 5],
                            [10, 10],
                            [20, 10],
                            [20, 15],
                            [30, 15],
                            [30, 0],
                            [40, 0],
                        ],
                        "max": 20,
                    },
                ],
                "marks": [
                    {"t": 10, "text": "cycle"},
                    {"t": 20, "text": "cycle"},
                    {"t": 30, "text": "pulse"},
                ],
            },
        ],
        "example": [
            {
                "title": "Small duty",
                "text": "CYCLE 1200 s, MIN_ON 180 s, IN = 5 % (60 s wanted per cycle):",
                "table": {
                    "head": ["Cycle", "Wanted + carried", "On time", "DUTY", "DEFICIT"],
                    "rows": [
                        ["1", "60 s", "0 s", "0 %", "5 %"],
                        ["2", "120 s", "0 s", "0 %", "10 %"],
                        ["3", "180 s", "180 s", "15 %", "0 %"],
                    ],
                },
            },
            {
                "title": "Large duty",
                "text": "CYCLE 1200 s, MIN_OFF 180 s, IN = 95 % (1140 s wanted, the pause of 60 s is too short):",
                "table": {
                    "head": ["Cycle", "Wanted + carried", "On time", "DUTY", "DEFICIT"],
                    "rows": [
                        ["1", "1140 s", "1200 s", "100 %", "−5 %"],
                        ["2", "1080 s", "1200 s", "100 %", "−10 %"],
                        ["3", "1020 s", "1020 s", "85 %", "0 %"],
                    ],
                },
            },
        ],
        "invalid": "CYCLE below 1 s counts as 1 s, negative MIN_ON and MIN_OFF as 0; IN is limited to 0 … 100.",
        "start": "The position in the cycle and the carried energy are retained: after a restart the cycle continues; when its end has passed meanwhile, the next cycle starts at once.",
        "see": ["PID", "TON"],
    },
    "SEQ": {
        "description": "The sequence block plays a list of steps one after the other. A rising edge at **TRIG** starts it: **OUT** takes the value of each step for its time, afterwards OUT returns to `idle` and **DONE** is true for one evaluation. A typical use is a short jog of a cover or a pulse train for a device without a pulse input.",
        "function": [
            {
                "title": "Steps",
                "text": "- `steps` is a list of value:seconds pairs separated by commas, for example `-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5`. Steps of 0 seconds are skipped.\n- BUSY is true while the sequence plays.\n- INV mirrors the values (taken at the start): −1 becomes 1 and the other way round.\n- EN false skips the steps: DONE follows the trigger at once.\n- A trigger while the sequence plays is ignored.",
            },
            {
                "title": "Cover jog",
                "text": "With a Number output (cover = move) on a cover.* entity the sequence is a short jog: a value > 0 opens, < 0 closes, 0 stops. End with a 0 step so that the cover has stopped before DONE.",
            },
        ],
        "timing": [
            {
                "title": "steps = 1:2, 0:1, 1:1 with idle = 0 (pulses drawn one step wide)",
                "unit": "s",
                "signals": [
                    {"name": "TRIG", "wave": "01100000"},
                    {
                        "name": "OUT",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [1, 1],
                            [3, 1],
                            [3, 0],
                            [4, 0],
                            [4, 1],
                            [5, 1],
                            [5, 0],
                            [8, 0],
                        ],
                        "max": 1,
                    },
                    {"name": "BUSY", "wave": "01111000"},
                    {"name": "DONE", "wave": "00000100"},
                ],
                "marks": [{"t": 1, "text": "TRIG"}, {"t": 5, "text": "end"}],
            }
        ],
        "example": [
            {
                "title": "Default jog",
                "text": "`steps` -1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5 (default), `idle` 0, trigger at t = 0. With INV true the values of the steps are mirrored:",
                "table": {
                    "head": ["t [s]", "OUT", "OUT with INV", "BUSY", "DONE"],
                    "rows": [
                        ["0", "-1", "1", "true", "false"],
                        ["1", "1", "-1", "true", "false"],
                        ["1.5", "0", "0", "true", "false"],
                        ["1.7", "1", "-1", "true", "false"],
                        ["2.2", "0", "0", "true", "false"],
                        ["2.7", "idle (0)", "idle (0)", "false", "one evaluation true"],
                    ],
                },
            }
        ],
        "invalid": "The block does not become invalid (DONE often feeds a shared release): an invalid TRIG is no edge, an invalid EN counts as true, an invalid INV as false.",
        "start": "A sequence that is playing is not retained; after a restart the block is idle.",
        "see": ["CONFIRM_JOG", "TAPS"],
    },
    "TAPS": {
        "description": "The multi-tap detects a quick pattern of changes at **IN**: **Q** is true for one evaluation when IN has changed **N** times within **PT** seconds, for example a wall switch flipped on-off-on quickly or a button pressed three times. **CNT** shows the changes counted in the window.",
        "function": [
            {
                "title": "Operation",
                "text": "- `edges` picks what counts: both (every change, for switches), rising or falling (presses of a button).\n- The first valid IN is the reference, not a change.\n- Each counted change stays in the window for PT seconds. Q pulses when N changes are in the window together; after Q the count starts again.\n- N is rounded to a whole number, at least 1.",
            }
        ],
        "timing": [
            {
                "title": "N = 3, PT = 3 s, edges = both: three changes in 3 s give Q, three slower changes do not (pulses drawn one step wide)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01011100110000"},
                    {"name": "Q", "wave": "00010000000000"},
                    {
                        "name": "CNT",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [1, 1],
                            [2, 1],
                            [2, 2],
                            [3, 2],
                            [3, 3],
                            [4, 3],
                            [4, 0],
                            [6, 0],
                            [6, 1],
                            [8, 1],
                            [8, 2],
                            [9, 2],
                            [9, 1],
                            [10, 1],
                            [10, 2],
                            [11, 2],
                            [11, 1],
                            [13, 1],
                            [13, 0],
                            [14, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 3, "text": "N reached"}, {"t": 9, "text": "window over"}],
            }
        ],
        "example": [
            {
                "title": "Triple flip",
                "text": "N = 3, PT = 3 s, `edges` both. IN changes at the seconds 1, 2, 3 and later at 6, 8, 10:",
                "table": {
                    "head": ["t [s]", "IN change", "CNT", "Q"],
                    "rows": [
                        ["1", "false → true", "1", "false"],
                        ["2", "true → false", "2", "false"],
                        ["3", "false → true", "3", "true (one evaluation)"],
                        ["6", "true → false", "1", "false"],
                        ["8", "false → true", "2", "false"],
                        ["9", "(the change of second 6 leaves the window)", "1", "false"],
                        ["10", "true → false", "2", "false"],
                    ],
                },
            }
        ],
        "invalid": "An invalid IN, N or PT makes all outputs invalid. PT below 0 counts as 0.",
        "start": "The count is not retained: after a restart the first valid IN is the reference again.",
        "see": ["CONFIRM_JOG", "SEQ", "R_TRIG"],
    },
    "ROOM_RAISE": {
        "description": "The room raise lifts the setpoint of one room while the heat pump boosts. It sits AFTER the setpoint learner: **SP** is the setpoint of the room (base + SETPOINT_LEARN.OFS, schedule, presence ...), **OUT** = SP + **RAISE** goes to the thermostat. **OFS** is SG_READY.ROOM_OFS: positive = boost or force while heating, negative = while cooling (only with `cool`, off by default). The size of OFS does not matter: the room raises by its own `room_k` (0 = this room takes part in no boost).",
        "function": [
            {
                "title": "Does the room take part?",
                "text": "At the start of every boost block (OFS leaves 0) the room decides whether it takes part. The reason it does not shows in WHY and stays for the rest of the block:",
                "table": {
                    "head": ["WHY", "The room does not take part because ..."],
                    "rows": [
                        ["cool_off", "OFS is negative (cooling boost) and `cool` is off"],
                        ["no_raise", "`room_k` is 0"],
                        [
                            "short",
                            "the block is shorter than `min_boost_h` (BOOST_H from THERMAL_PLAN; unwired = not checked)",
                        ],
                        [
                            "sun",
                            "the irradiance SUN is at least `sun_max` (0 = off; unwired = not checked)",
                        ],
                        [
                            "warm",
                            "T_ROOM is already `margin_k` above SP (sun, stove; for a cooling boost below SP)",
                        ],
                    ],
                },
            },
            {
                "title": "During the block",
                "text": "- The raise ends for the rest of the block when T_ROOM reaches SP + `room_k` + `margin_k` (WHY warm) or SUN reaches `sun_max` (WHY sun). The raise does not flap on and off.\n- SP + RAISE never exceeds `room_max_c` (WHY max); a setpoint that is already above it is never lowered.\n- WHY shows: off (no boost), raise (raising), max (raise limited by `room_max_c`) or one of the reasons above.",
            },
            {
                "title": "Learner pause",
                "text": "LEARN is false while the room is raised and `learn_pause_h` hours after. Wire LEARN to SETPOINT_LEARN.EN and OUT to SETPOINT_LEARN.SP: the learner then neither learns the raise nor a resident who turns it back.",
            },
        ],
        "timing": [
            {
                "title": "Boost block of 3 h (OFS > 0), room_k = 0.8, learn_pause_h = 3",
                "unit": "h",
                "signals": [
                    {"name": "OFS > 0", "wave": "001110000000"},
                    {
                        "name": "RAISE",
                        "points": [[0, 0], [2, 0], [2, 0.8], [5, 0.8], [5, 0], [12, 0]],
                        "max": 1,
                    },
                    {"name": "LEARN", "wave": "110000001111"},
                ],
                "marks": [
                    {"t": 2, "text": "boost"},
                    {"t": 5, "text": "end"},
                    {"t": 8, "text": "learn_pause_h"},
                ],
            }
        ],
        "example": [
            {
                "title": "Raise and cap",
                "text": "`room_k` 0.8, SP = 21:",
                "table": {
                    "head": ["Event", "OUT", "RAISE", "WHY", "LEARN"],
                    "rows": [
                        ["OFS = 0", "21", "0", "off", "true"],
                        ["OFS = 1 (boost)", "21.8", "0.8", "raise", "false"],
                        ["SP moves to 21.5", "22.3", "0.8", "raise", "false"],
                        ["OFS = 0", "21.5", "0", "off", "false for 3 h"],
                    ],
                },
            },
            {
                "title": "Cap at room_max_c",
                "text": "`room_k` 1.5, `room_max_c` 22, T_ROOM 20.8:",
                "table": {
                    "head": ["Event", "OUT", "RAISE", "WHY"],
                    "rows": [
                        ["OFS = 1, SP = 21", "22", "1", "max"],
                        ["SP = 22.5 (already above the cap)", "22.5", "0", "max"],
                    ],
                },
            },
        ],
        "invalid": "T_ROOM, SUN and BOOST_H have defaults while unwired: −273 = not measured and −1 = not known (no check).",
        "start": "The state of the boost block (inside a block, taking part, the reason for skipping, the end of the last raise) is retained: after a restart a running raise continues and the decision made at the start of the block is not repeated.",
        "see": ["SETPOINT_LEARN", "SG_READY", "THERMAL_PLAN"],
    },
}
