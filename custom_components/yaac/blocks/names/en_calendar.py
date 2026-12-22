"""Port and parameter names (English) of the calendar block."""

from __future__ import annotations

NAMES: dict[str, dict[str, str]] = {
    "CALENDAR": {
        "ACTIVE": "Active",
        "TITLE": "Title",
        "START": "Start",
        "END": "End",
        "ALL_DAY": "All day",
        "WHY": "Reason",
        "STATUS": "Status",
        "entity_id": "Calendar",
        "match": "Title filter",
        "offset_before_min": "Lead time",
        "offset_after_min": "Follow-up time",
        "lang": "Language",
    },
    "DATE_PLAN": {
        "Q": "Event running",
        "TITLE": "Title",
        "START": "Start",
        "END": "End",
        "NEXT": "Next start",
        "EVENTS": "Events",
        "match": "Title filter",
    },
}
