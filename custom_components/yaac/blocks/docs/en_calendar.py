# ruff: noqa: E501  (text data)
"""Documentation of the calendar block (English); German in ``de_calendar``. Format: see ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "CALENDAR": {
        "description": "CALENDAR reads a Home Assistant calendar (`calendar.*`) and tells whether an event runs. It is the source for [[HOUSE_MODE]] (vacation, guests, ...) or for any plan that depends on appointments. Events are maintained in the block dialog (add, change, delete) or in Home Assistant. A **local calendar** (the Home Assistant integration *Local Calendar*) is the recommended target: it can be written, works offline and needs no account.",
        "function": [
            {
                "title": "What is read",
                "text": "A calendar entity is *on* while an event runs; its attributes describe the running event, otherwise the next one: title (`message`), start and end, all-day flag. The block builds `ACTIVE`, `TITLE`, `START`, `END` and `ALL_DAY` from that. Nothing running: `ACTIVE` false, `TITLE` empty, `START` and `END` 0. An unavailable calendar makes all outputs invalid.",
            },
            {
                "title": "Filter",
                "text": "`match` is a keyword or a regular expression on the title, case-insensitive (`vacation|urlaub`). Events that do not match count as no event. Empty = every event. Note that the entity shows only one event: while a non-matching event runs, a matching event that starts at the same time may not be visible.",
            },
            {
                "title": "Lead and follow-up time",
                "text": "`offset_before_min` makes `ACTIVE` true that many minutes before the start, `offset_after_min` that many minutes after the end. `START` and `END` are the edges of this window. The block remembers the matching events it has seen (retained), so the follow-up time also works after the entity has moved on to the next event.",
            },
            {
                "title": "House mode",
                "text": "Wire `TITLE` to `CAL` and `END` to `CAL_END` of [[HOUSE_MODE]]: an event titled *Vacation* (or any mode name, see `cal_map`) then chooses that mode until its end.",
            },
            {
                "title": "Maintaining events",
                "text": "The block dialog lists the events of the next 60 days and adds, changes and deletes them (title, start, end, all day, description). This works for calendars that support writing (a local calendar); for read-only calendars (a Google or CalDAV calendar) the buttons are disabled. Recurring events are shown read-only.",
            },
            {
                "title": "Not included",
                "text": "The entity shows only the running or the next event, so there is no output for the start of the next-but-one event. Writing events from a plan is not part of the block.",
            },
        ],
        "example": [
            {
                "text": "Local calendar *Home* with the event *Vacation* from 2026-12-20 to 2027-01-03, `match` = `vacation|urlaub`, `offset_before_min` = 120:",
                "table": {
                    "head": ["Time", "ACTIVE", "TITLE", "STATUS"],
                    "rows": [
                        ["2026-12-19 12:00", "false", "", "idle"],
                        ["2026-12-19 22:00", "true", "Vacation", "before"],
                        ["2026-12-21 10:00", "true", "Vacation", "active"],
                        ["2027-01-03 00:00", "false", "", "idle"],
                    ],
                },
            }
        ],
        "invalid": "An unavailable or missing calendar entity makes every output invalid (`STATUS` = invalid).",
        "start": "The state is read when the plan starts. The matching events seen are retained, so a follow-up time continues after a restart.",
        "see": ["HOUSE_MODE", "IN_BOOL"],
    },
    "DATE_PLAN": {
        "description": "DATE_PLAN is a calendar that lives in the plan itself: you enter dated events in the block dialog and the block tells whether one runs. No Home Assistant calendar and no account are needed, the events are saved, exported and replayed with the plan. Typical uses: the night of a heating step test ([[THERMAL_ID]] `STEP` and `WINDOW`), holiday periods, a one-off party or a monthly maintenance slot.",
        "function": [
            {
                "title": "Events",
                "text": "Each event has a title, a date and either times or *all day*:\n\n- `from` and `to` (`HH:MM`). A `to` that is earlier than or equal to `from` ends on the next day (22:00 to 06:00 is a night, 08:00 to 08:00 lasts 24 hours).\n- *All day* lasts from midnight to midnight of the date.\n- `repeat`: none, daily, weekly (same weekday), monthly (same day of the month) or yearly (same date), up to the optional `until` date (included). A monthly event on the 31st happens only in months that have a 31st; a yearly one on 29 February only in leap years.\n- `enabled` false keeps the event in the list but switches it off.\n\nAt most 200 events. Faulty events (date that does not exist, missing title or time) are reported when the plan is checked.",
            },
            {
                "title": "Outputs",
                "text": '- `Q` is true while at least one counted event runs.\n- `TITLE`, `START` and `END` (timestamps as in [[CALENDAR]]) belong to the running event that started last; `""` and 0 while nothing runs.\n- `NEXT` is the start of the next event that has not started yet (any of the counted events), 0 when there is none.\n- Two events that follow each other without a gap (A ends at 11:00, B starts at 11:00): `Q` stays true, it shows no edge between them. Tell them apart by `START` (or `TITLE`), which changes at 11:00.',
            },
            {
                "title": "Filter",
                "text": "`match` is a keyword or a regular expression on the title, case-insensitive (`step|test`), the same rule as in [[CALENDAR]]. Events that do not match count as no event; empty = every event. Use it to run several jobs from one calendar.",
            },
            {
                "title": "Times",
                "text": "Times are local time of the Home Assistant time zone. On a day with a clock change the event keeps its local times: 00:00 to 06:00 lasts 5 hours when the clocks go forward and 7 hours when they go back. A time that does not exist on that day is taken just after the gap.",
            },
            {
                "title": "Editor",
                "text": "The block dialog lists the events by their next occurrence (finished one-off events are listed separately, dimmed) with a preview of the next three occurrences and a line such as *Next: Thu 24 Dec, 00:00-03:00*. Events can be added, edited, duplicated, switched off and deleted (with undo). The changes apply with the dialog.",
            },
            {
                "title": "Effort",
                "text": "The block computes the answer once and keeps it until the next start or end of an event (at least once an hour); it does not recalculate on every cycle.",
            },
        ],
        "example": [
            {
                "text": "One event *Step test*, 2026-12-24, 00:00 to 03:00, no repeat, plus a daily *Night* event 22:00 to 06:00 from 2026-12-01 (no `match`). On 24 December:",
                "table": {
                    "head": ["Time", "Q", "TITLE", "NEXT"],
                    "rows": [
                        ["Dec 23, 12:00", "false", "", "Dec 23, 22:00"],
                        ["Dec 23, 23:00", "true", "Night", "Dec 24, 00:00"],
                        ["Dec 24, 01:00", "true", "Step test", "Dec 24, 22:00"],
                        ["Dec 24, 03:00", "true", "Night", "Dec 24, 22:00"],
                        ["Dec 24, 06:00", "false", "", "Dec 24, 22:00"],
                    ],
                },
            }
        ],
        "invalid": "The outputs are never invalid. An EVENTS list with faulty events is reported when the plan is checked; faulty events do not count while the plan runs.",
        "start": "The block has no state of its own: at the start the answer follows from the events and the clock. Nothing is retained.",
        "see": ["CALENDAR", "TIME_WINDOW", "SCHEDULE", "THERMAL_ID"],
    },
}
