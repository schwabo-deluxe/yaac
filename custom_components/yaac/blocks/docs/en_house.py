# ruff: noqa: E501  (text data)
"""Documentation of the house mode blocks (English); German in ``de_house``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "HOUSE_MODE": {
        "description": "HOUSE_MODE is the one place that knows what is going on in the house: at home, away, sleeping, vacation, guests or an own mode. It is a state of the house, not a command. The rooms decide for themselves what a mode means for them. There is exactly one HOUSE_MODE per installation (a second one is a repair issue).",
        "function": [
            {
                "title": "Modes and classes",
                "text": "The parameter `modes` is a list of `{id, class}`. The class is one of `present`, `away`, `sleep` and `vacation`; a mode may have `label_en`, `label_de`, `icon`, `guests` (guests are there, nobody-home does not count as away) and `manual_only` (never chosen by the automatic). The default list is present, away, away_far (*Away (far)*, class away, set by DIST_MODE), sleep, vacation and guests (class present, flag guests). Up to 12 own modes can be added, e.g. `homeoffice` or `party` with the class `present`. A room or block that does not know an own mode follows its **class**, so nothing has to be changed in all rooms. Every class needs at least one mode.",
            },
            {
                "title": "Priority of the sources",
                "text": "Highest first:\n\n1. `EN` off: frozen, the mode stays as it is.\n2. **Manual**: the select in Home Assistant, `SET`, `GO_AWAY`, `GOOD_NIGHT`.\n3. **Calendar** (`CAL`) and fixed **periods** (`periods`); the calendar wins over a period.\n4. **Distance mode** (`AUTO_MODE`, from [[DIST_MODE]]): a non-empty mode id replaces the presence automatic; empty gives it back.\n5. **Automatic**: vacation (away for `vacation_after_h`), away (`HOME` false for `t_away_min`), sleep (`ASLEEP` or `sleep_program`, only while somebody is home), present.",
            },
            {
                "title": "Manual mode",
                "text": "`SET` takes a mode id or label; a changed text is a choice, an empty one is none (an `input_select` works). `GO_AWAY` and `GOOD_NIGHT` are rising edges, `AUTO` ends the manual mode. In Home Assistant the select picks the mode and the button *back to automatic* ends it. How long it lasts is `manual_until`: `next_auto` ends it when the automatic changes its mode (guests: nobody-home does not count), `until` only by its duration (`manual_h`, 0 = open) and `forever` only by `AUTO`. A manual *away* ends at once when somebody arrives. A manual **vacation** is never ended by the automatic, only by its duration or the return of the residents.",
            },
            {
                "title": "Calendar and periods",
                "text": '`CAL` is the title of the running calendar entry (a calendar entity\'s `message` while it is on), `CAL_END` its end. The title chooses the mode named in it (id or label, upper or lower case; the longest name wins) or the mode that `cal_map` assigns to a part of the text. `periods` is a list `[{"from": "2026-12-24", "to": "2026-12-27", "mode": "guests"}]`, the last day included.',
            },
            {
                "title": "Presence and sleep",
                "text": "`HOME` true = somebody is home. It must stay false for `t_away_min` (default 10 min) to become away, and true for `t_home_s` to become present again. With `vacation_after_h` above 0 a long absence becomes the vacation by itself. `sleep_program` uses the SCHEDULE syntax (`22:30=1; 06:30=0`, also over midnight); `ASLEEP` is a level from a sensor. Sleeping only counts while somebody is home.",
            },
            {
                "title": "Vacation ends only by the return",
                "text": "While the mode is a vacation, `HOME` and motion at home change **nothing**: watering the plants or looking after the house must not end it, and there is no question to answer. It ends when the residents return: `DIST` is the distance of the nearest resident to the home zone in km. Once they were farther away than `return_km` during the vacation, being closer than `return_km` for `return_min` minutes ends it (a manual vacation, an automatic one, and a vacation of the calendar or a period). A vacation set at home waits for the residents to leave first. Without `DIST` a vacation ends only by its own end or by a new choice. A vacation that comes from `AUTO_MODE` (source `dist`) is **not** ended by `return_km`: [[DIST_MODE]] ends it with its own off distance and time, so the two rules never fight. Vacations of other sources keep the `return_km` rule.",
            },
            {
                "title": "Reaching the rooms",
                "text": "The state goes over the central bus (domain house) to the blocks in the target list `targets` (edit it in the selection dialog), in any plan, and a block that starts later gets it at once. The state holds `mode`, `class`, `flags` (one per class plus `guests`), `source`, `since`, `until`, `hvac` (the bundle of HVAC_MODE at `HVAC`: mode, heat, cool) and `seq`. A room sees the level, not the transitions: it compares `seq` and `since`. Blocks that read it without a built-in function use [[HOUSE_IN]].",
            },
            {
                "title": "Restart and stopped plan",
                "text": "The mode, the manual choice, its end, the presence timers and the vacation state are retained (wall clock). After a Home Assistant restart the retained mode is on the bus before the first plan starts, so the rooms see the vacation at once. If the plan of HOUSE_MODE stops, fails or is deleted, the last mode stays, flagged stale (`STALE` at [[HOUSE_IN]]), and a repair issue tells you. Nothing falls back by itself: a fault in the house plan must not heat a house on vacation or cool one down.",
            },
            {
                "title": "Home Assistant entities",
                "text": "With `expose` (default on) the block offers a **select** (the modes in the language `lang`, the current one shown) and a **button** *back to automatic*. The select sets the manual mode. Offer the outputs `SOURCE` and `MODE` as sensors in the plan's exposure if you want them in the dashboard; the recorder history of the select is a good source for replays.",
            },
        ],
        "example": [
            {
                "title": "Weekend trip, plants watered",
                "text": "The family leaves on Friday. `HOME` goes false, after 10 min the mode is `away` (source presence). On Saturday the mode is set to `vacation` in Home Assistant, `DIST` is 180 km: the return detection is armed. A neighbour waters the plants on Sunday, `HOME` is true for ten minutes: the mode stays `vacation`. On Monday `DIST` falls below 10 km for 2 min: the vacation ends, `HOME` is still false so the mode is `away`, and at the front door `present`.",
            }
        ],
        "invalid": "An invalid `HOME` or `DIST` does not change the mode (presence is held, a return is not detected). Invalid text or edge inputs are no choice. Only an explicit false at `EN` freezes the block.",
        "start": "Edges that are already there when the plan starts are no choices. The retained mode is published at once (stale until the block has run once).",
        "see": ["HOUSE_IN", "HVAC_MODE"],
    },
    "HOUSE_IN": {
        "description": "HOUSE_IN reads the house mode of [[HOUSE_MODE]] in any plan, for PY blocks, snippets and sheets that have no built-in house mode. Put the block into the target list of HOUSE_MODE (selection dialog of HOUSE_MODE).",
        "function": [
            {
                "title": "What it shows",
                "text": "`MODE` is the id of the mode, `CLASS` its class (present, away, sleep, vacation), `PRESENT` / `AWAY` / `SLEEP` / `VACATION` the class as a flag, `GUESTS` the guests flag. `HEAT` and `COOL` come from HVAC_MODE through the house mode and are invalid while that is unknown. `UNTIL` is the end of the current choice (0 = open). `CHANGED` is a pulse of one second after a change, `HOUSE` the whole state as a bundle.",
            },
            {
                "title": "Without a house mode",
                "text": "As long as no house state was delivered (no HOUSE_MODE, the block is not in its target list) the block shows `fallback_mode` (default present): everybody is at home and the rooms behave as before. `STALE` is true while the plan of HOUSE_MODE does not run; the last mode stays.",
            },
        ],
        "invalid": "A malformed house state counts as no house state.",
        "start": "The block gets the current state when its plan starts; a change that happened before is no pulse at `CHANGED`.",
        "see": ["HOUSE_MODE"],
    },
    "DIST_MODE": {
        "description": "DIST_MODE turns the distance of the nearest resident into a house mode, with stages that each have their own on and off timer and a hysteresis. It does not decide anything itself: its output `MODE` goes to the input `AUTO_MODE` of [[HOUSE_MODE]], which keeps the priority (manual, calendar and period win). Away (1) stays with HOUSE_MODE: `HOME` false for `t_away_min`.",
        "function": [
            {
                "title": "Stages",
                "text": "`stages` is a list of up to four stages `{mode, far_km, on_min, near_km, off_min}` (`on_h` / `off_h` instead of the minutes also work). A stage is **on** when `DIST` stayed farther than `far_km` for the on time without a break, and **off** when it stayed closer than `near_km` for the off time. `near_km` defaults to `far_km`; a smaller value gives a hysteresis (in between nothing happens). Interrupting the condition restarts the timer. The default: vacation (farther than 100 km for 12 h on, closer than 100 km for 1 h off) and `away_far` (farther than 10 km for 30 min on, closer than 10 km for 5 min off).",
            },
            {
                "title": "Priority and outputs",
                "text": "The list order is the priority: `MODE` is the mode id of the first active stage (vacation before away_far), empty when none is active. `S1` to `S4` are the stages as BOOL (only as many as there are stages). `WHY` names the reason and running timers, `STATUS` is `idle`, `active`, `pending` (a timer runs) or `hold` (distance invalid).",
            },
            {
                "title": "Wiring and combination with HOUSE_MODE",
                "text": "Wire `DIST` with the distance of the nearest resident in km (e.g. the minimum of the proximity sensors) and `MODE` to `AUTO_MODE`. HOUSE_MODE takes the id only if it is in its mode list (the default list has `away_far` with class away, so rooms and setpoint blocks treat it like away through the class fallback); an unknown id is ignored. Wiring the same distance to `DIST` of HOUSE_MODE as well is fine: for modes from `AUTO_MODE` the return rule `return_km` is switched off and DIST_MODE ends them.",
            },
            {
                "title": "Restart",
                "text": "Active stages and running timers are retained (wall clock). Time that passes while Home Assistant is down counts for a running timer.",
            },
        ],
        "example": [
            {
                "title": "Trip abroad",
                "text": "The residents leave, `DIST` goes beyond 10 km: after 30 min `away_far` is on. At 100 km for 12 h `vacation` is on and wins over `away_far`. On the way back `DIST` stays below 100 km for 1 h: vacation is off, `away_far` still holds until the distance is below 10 km for 5 min, then `MODE` is empty and HOUSE_MODE decides by presence again.",
            }
        ],
        "invalid": "An invalid `DIST` (unavailable, negative, not a number) holds all stages and pauses running timers (the invalid time does not count), nothing switches; `STATUS` is `hold`.",
        "start": "Without retained state all stages are off; the timers start with the first valid distance.",
        "see": ["HOUSE_MODE", "HOUSE_IN"],
    },
}
