# ruff: noqa: E501  (text data)
"""English block texts of the family ``calendar`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CALENDAR": {
        "title": "Calendar (Home Assistant)",
        "text": "Reads a Home Assistant calendar (calendar.*): ACTIVE is true while an event runs whose title matches the filter, optionally extended by a lead and a follow-up time. Title and end go to CAL and CAL_END of HOUSE_MODE. Events can be added, changed and deleted in the block dialog; a local calendar is the recommended target.",
        "ports": {
            "ACTIVE": "An event matching the filter runs (including lead and follow-up time); invalid while the calendar is unavailable",
            "TITLE": "Title of the running event, empty = none; wire it to CAL of HOUSE_MODE",
            "START": "Start of the active window (timestamp, event start minus lead time), 0 = none",
            "END": "End of the active window (timestamp, event end plus follow-up time), 0 = none or unknown; wire it to CAL_END of HOUSE_MODE",
            "ALL_DAY": "The running event lasts all day",
            "WHY": "Reason in words (language per lang)",
            "STATUS": "idle (nothing), before (lead time), active, after (follow-up time) or invalid (calendar unavailable)",
            "entity_id": "Calendar entity (calendar.*)",
            "match": "Keyword or regular expression on the title, case-insensitive; events that do not match count as no event, empty = all events",
            "offset_before_min": "ACTIVE this many minutes before the start of an event",
            "offset_after_min": "ACTIVE this many minutes after the end of an event",
            "lang": "Language of WHY",
        },
    },
    "DATE_PLAN": {
        "title": "Calendar (YAAC)",
        "text": "A calendar inside the plan, without a Home Assistant calendar: dated events with times and an optional repeat (daily, weekly, monthly, yearly). Q is true while an event runs. Use it for one-off or recurring periods, e.g. the night of a heating step test.",
        "ports": {
            "Q": "An event (matching the filter) runs; true while any runs, also across two events that follow each other",
            "TITLE": "Title of the running event that started last, empty = none",
            "START": "Start of that event (timestamp), 0 = none; differs between two back-to-back events",
            "END": "End of that event (timestamp), 0 = none",
            "NEXT": "Start of the next event (timestamp), 0 = no further event",
            "EVENTS": "The events: title, date, from, to, all day, repeat, until, on/off; edited in the block dialog, at most 200",
            "match": "Keyword or regular expression on the title, case-insensitive; events that do not match count as no event, empty = all events",
        },
    },
}
