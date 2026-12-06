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
}
