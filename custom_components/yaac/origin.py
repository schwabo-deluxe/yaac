"""Where a state change of an entity came from, as a plain word for the debug recording.

The classification works on the ids of the Home Assistant context of the state (no Home
Assistant import: ``ha_io`` reads them), so the engine only ever sees the word.
"""

from __future__ import annotations

from collections.abc import Container

#: the origin classes (the debug view shows a label for each)
YAAC = "yaac"
USER = "user"
AUTOMATION = "automation"
OTHER = "other"


def classify(
    context_id: str | None,
    parent_id: str | None,
    user_id: str | None,
    own: Container[str],
) -> str:
    """``yaac``: the change came from a write of YAAC (its own context, or a child of it);
    ``user``: a person (frontend, app, API); ``automation``: caused by another context
    (an automation, script or scene); ``other``: nothing known (the device itself, an
    integration)."""
    if (context_id is not None and context_id in own) or (
        parent_id is not None and parent_id in own
    ):
        return YAAC
    if user_id:
        return USER
    if parent_id:
        return AUTOMATION
    return OTHER
