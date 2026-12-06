# ruff: noqa: E501  (text data)
"""English block texts of the family ``central`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CENTRAL_SHADE": {
        "title": "Central blinds",
        "text": "One central control for the blinds of many rooms and plans. Edges at UP, DOWN, POS, AUTO and SHADE_NOW are commands that every running linked BLINDS block executes once; LOCK, WIND and SHADE_OFF are states that reach a linked block again whenever its plan starts. The outputs count what the targets report.",
        "ports": {
            "UP": "Rising edge: all linked blinds up (kept like a manual position)",
            "DOWN": "Rising edge: all linked blinds down (kept like a manual position)",
            "POS": "A new value 0..100 (0 = closed): all linked blinds drive there (kept like a manual position)",
            "AUTO": "Rising edge: back to automatic, ends manual and central positions",
            "SHADE_NOW": "Rising edge: shade now in all linked blinds",
            "SHADE_OFF": "true = sun protection off in all linked blinds (the other functions stay)",
            "LOCK": "true = the linked blinds do not move at all (not even for protection); ends after lock_max_h",
            "WIND": "true = wind protection: the linked blinds drive up (per blind over a manual position or not)",
            "FROST": "true = frost protection: the linked blinds do not go lower than their frost position (per blind over a manual position or not)",
            "RAIN": "true = rain protection: the linked blinds that retract for rain (rain_retract, e.g. awnings) drive to their rain position (per blind over a manual position or not)",
            "N": "Number of linked targets",
            "N_ON": "Targets that run and answer",
            "N_UP": "Targets that are completely up",
            "N_DOWN": "Targets that are completely down",
            "N_HAND": "Targets in a manual position",
            "N_PROTECT": "Targets in protection (wind)",
            "N_LOCK": "Targets that are locked",
            "LOCKED": "The lock is on (false after it ran out)",
            "FAULT": "A target is missing or faulty",
            "STATUS": "Status bundle: counters and one entry per target (name, room, plan, state, position, manual, protection)",
            "WHY": "Summary in words (language per lang)",
            "title": "Name of the central block in lists and Home Assistant entities (empty = the plan name)",
            "targets": "Linked blocks as a list of plan and block (edit in the selection dialog)",
            "lock_max_h": "The lock ends after this many hours",
            "protect_hold_min": "Wind and rain protection stay on this many minutes after WIND / RAIN end",
            "central_hand_until": "rules: a commanded position ends like a manual one; day_end: at the end of the day",
            "expose": "Offer the central functions as Home Assistant entities",
            "lang": "Language of WHY",
        },
    },
}
