# ruff: noqa: E501  (text data)
"""Documentation of the central blocks (English); German in ``de_central``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "CENTRAL_SHADE": {
        "description": "CENTRAL_SHADE is one central control for the blinds of many rooms and plans, like the central blind block of a building system. It sends commands and states to the linked [[BLINDS]] blocks without wires and without changing their plans, and counts what they report.",
        "function": [
            {
                "title": "Linking",
                "text": "The parameter `targets` is a list of `{plan, block}`. Open the selection dialog of the block (button Targets): it lists every block of every plan that can follow a central block, with name, room, plan, sheet, type, the functions it supports, its run state and the other central blocks that already address it. Filter, tick, save; only the plan of the central block changes (one revision). A block that is removed from its plan stays in the list as missing (a repair issue tells you) until you remove the link. A copy of a target is not linked.",
            },
            {
                "title": "Commands and states",
                "text": "- **Commands** are edges: `UP`, `DOWN`, `AUTO`, `SHADE_NOW`, and a new value at `POS` (0 = closed, 100 = open). Every linked block that is running executes the command once. A target that is off (plan or sheet off) misses it, the command is never made up for later (a blind must not move hours afterwards). An edge that is already there when the plan starts is no command. With several central blocks on one target, the last command wins.\n- **States** are levels: `LOCK`, `WIND`, `FROST`, `RAIN`, `SHADE_OFF`. The bus keeps them: a target that starts later (after a restart, a save or a switched-on sheet) gets them at once. With several central blocks they are OR-ed.\n- `LOCK` ends after `lock_max_h` (default 4 h) even if the input stays on; the time counts only while the plan runs. `WIND` and `RAIN` stay on `protect_hold_min` (default 10 min) after the input ended. `FROST` holds the linked blinds at their frost position or higher (`pos_frost`); `RAIN` only drives the blinds that retract for rain (`rain_retract`, e.g. awnings).",
            },
            {
                "title": "What the targets do",
                "text": "Priority, highest first: lock, protection (wind, frost, rain), command, manual position, sun protection off, automation. See [[BLINDS]], section Central control. The position of a command is kept like a manual position and ends by the same rules, or at the end of the day with `central_hand_until` = `day_end`.",
            },
            {
                "title": "When the central plan does not run",
                "text": "If the plan of the central block stops, is disabled or fails, its states end at once (the blinds follow their own automation), the wind, frost and rain protection is held for 5 more minutes, and a repair issue shows when an enabled plan does not run. A save of the plan is no stop: nothing changes for the targets.",
            },
            {
                "title": "Feedback",
                "text": "The outputs count the targets by what they report: `N` linked, `N_ON` running, `N_UP` / `N_DOWN` completely up / down, `N_HAND` manual, `N_PROTECT` in protection, `N_LOCK` locked, `FAULT` when a target is missing or faulty. `STATUS` holds the counters and one entry per target (name, room, plan, state, position, manual, protection, reason); `WHY` summarises it, e.g. 3 of 5 down, 1 manual (Kitchen), 1 offline (Bath).",
            },
            {
                "title": "Home Assistant entities",
                "text": "With `expose` (default on) the block offers its functions as entities: switches for lock, wind, frost and rain protection and sun protection off, buttons for all up, all down, back to automatic and shade now, and a number for the position. They work like the inputs (switches are OR-ed with the inputs, the lock too counts towards `lock_max_h`) and the switch states survive a restart.",
            },
        ],
        "example": [
            {
                "title": "Lock for cleaning the windows",
                "text": "`lock_max_h` 4, three blinds in two plans are linked. LOCK goes on at 9:00: nothing moves, `N_LOCK` = 3, WHY ends with Lock on. The window cleaner is done at 11:00 and LOCK goes off: the blinds drive to their automatic target. Had LOCK stayed on, the lock would have ended at 13:00.",
            }
        ],
        "invalid": "Invalid inputs count as off; an invalid `POS` is no command. A target that is missing or faulty is counted in `FAULT` and does not hold up the others.",
        "start": "The lock time and the switches of Home Assistant are retained. Edges that are already there at the start are no commands; the states are published at once.",
        "see": ["BLINDS", "UNPACK"],
    },
    "CENTRAL_HEAT": {
        "description": "CENTRAL_HEAT is one central control for the heating of many rooms and plans. It sends a continuous offset, a forced operating mode and a reset command to the linked [[SETPOINT_MODE]] and [[HAND_OVERRIDE]] blocks without wires and without changing their plans, and counts what they report. It works like [[CENTRAL_SHADE]] for the blinds.",
        "function": [
            {
                "title": "Linking",
                "text": "The parameter `targets` is a list of `{plan, block}`, edited in the selection dialog of the block (button Targets). It lists every SETPOINT_MODE and HAND_OVERRIDE of every plan with the functions it supports: `offset` and `force` (SETPOINT_MODE), `reset` (HAND_OVERRIDE). Only the plan of the central block changes. A linked block shows the central symbol; a block that is removed stays in the list as missing (a repair issue tells you) until you remove the link.",
            },
            {
                "title": "Offset, mode and reset",
                "text": "- `OFS` (K) is a state: every linked room adds it to its comfort and eco setpoint (not to protection), weighted by its `ofs_gain` and limited to its `max_ofs_k`.\n- `FORCE` (`comfort`, `eco`, `protect`, empty = none) is a state: the linked rooms take this mode instead of the house mode and the program. A local mode of a room still outranks it. With `FORCE_H` > 0 the mode ends after that many hours (the time counts while the plan runs); it then stays off until `FORCE` changes. 0 = until taken back.\n- `RESET` is a command (rising edge): every running linked HAND_OVERRIDE ends its manual pause once. A target that is off misses it, it is never made up later. An edge that is already there when the plan starts is no command.\nStates reach a target again whenever its plan starts.",
            },
            {
                "title": "Several central heating blocks on one room",
                "text": "The offsets add up (the room limits the sum to its `max_ofs_k`). The strongest mode wins: `protect` over `eco` over `comfort`. For `RESET` the last command wins. The inputs and the Home Assistant entities of one block combine the same way: the offsets add up, the strongest mode counts.",
            },
            {
                "title": "When the central plan does not run",
                "text": "If the plan of the block stops, is disabled or fails, its offset becomes 0 and its mode ends at once (the frost limit is in the room, no hold time is needed). A repair issue shows when an enabled plan does not run. A save of the plan is no stop.",
            },
            {
                "title": "Feedback",
                "text": "`N` linked, `N_ON` running, `N_HAND` in a manual pause, `N_ECO` / `N_PROTECT` in eco / protection (the operating mode of SETPOINT_MODE), `SP_MIN` / `SP_MAX` lowest and highest setpoint, `FAULT` when a target is missing or faulty. `STATUS` holds the counters and one entry per target; `WHY` summarises it, e.g. Mode eco (2.0 h left), 3 of 4 running, 3 eco.",
            },
            {
                "title": "Home Assistant entities",
                "text": "With `expose` (default on) the block offers a number for the offset (-3 to +3 K, step 0.5; it adds to the input `OFS`), a select for the mode (none, comfort, eco, protect; it shows the mode in force and ends with `FORCE_H`) and a button that ends the manual pauses. The number and the select survive a restart. Entity ids follow the title of the block, e.g. `number.<name>_heating_offset`, `select.<name>_heating_mode`, `button.<name>_end_manual_pauses`.",
            },
        ],
        "example": [
            {
                "title": "Everybody to the party, but eco for 3 hours",
                "text": "FORCE `eco` with FORCE_H 3 at 20:00: all linked rooms go to eco, `N_ECO` = 6. At 23:00 the mode ends, the rooms follow the house mode and program again. A second CENTRAL_HEAT with `OFS` 0.5 in parallel adds half a kelvin to every room that is in comfort.",
            }
        ],
        "invalid": "An invalid `OFS` counts as 0, an invalid `FORCE` as none. A target that is missing or faulty is counted in `FAULT` and does not hold up the others.",
        "start": "The offset and mode of the Home Assistant entities and the remaining time of the mode are retained. Edges that are already there at the start are no commands; the states are published at once.",
        "see": ["SETPOINT_MODE", "HAND_OVERRIDE", "CENTRAL_SHADE"],
    },
}
