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
                "text": "The parameter `modes` is a list of `{id, class}`. The class is one of `present`, `away`, `sleep` and `vacation`; a mode may have `label_en`, `label_de`, `icon`, `guests` (guests are there, nobody-home does not count as away) and `manual_only` (never chosen by the automatic). The default list is present, away, sleep, vacation and guests (class present, flag guests). Up to 12 own modes can be added, e.g. `homeoffice` or `party` with the class `present`. A room or block that does not know an own mode follows its **class**, so nothing has to be changed in all rooms. Every class needs at least one mode.",
            },
            {
                "title": "Priority of the sources",
                "text": "Highest first:\n\n1. `EN` off: frozen, the mode stays as it is.\n2. **Manual**: the select in Home Assistant, `SET`, `GO_AWAY`, `GOOD_NIGHT`.\n3. **Calendar** (`CAL`) and fixed **periods** (`periods`); the calendar wins over a period.\n4. **Automatic**: vacation (away for `vacation_after_h`), away (`HOME` false for `t_away_min`), sleep (`ASLEEP` or `sleep_program`, only while somebody is home), present.",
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
                "text": "While the mode is a vacation, `HOME` and motion at home change **nothing**: watering the plants or looking after the house must not end it, and there is no question to answer. It ends when the residents return: `DIST` is the distance of the nearest resident to the home zone in km. Once they were farther away than `return_km` during the vacation, being closer than `return_km` for `return_min` minutes ends it (a manual vacation, an automatic one, and a vacation of the calendar or a period). A vacation set at home waits for the residents to leave first. Without `DIST` a vacation ends only by its own end or by a new choice.",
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
}
