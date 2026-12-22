"""``DATE_PLAN``: a calendar kept inside the plan (param ``EVENTS``), without a Home Assistant
calendar. Q is true while a dated event runs; TITLE, START and END describe the event that
started last, NEXT is the start of the next one. The recurrence maths is ``engine/dateplan.py``.
Must not import homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import dateplan as dp
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .calendar_in import _pattern

B = PortType.BOOL
R = PortType.REAL
TX = PortType.TEXT


@register("DATE_PLAN", "timer", "DATE")
class DatePlan(Block):
    """Dated events with optional repetition. ``Q`` is true while any event runs (events that
    do not match ``match`` do not count); ``TITLE`` / ``START`` / ``END`` are those of the running
    event that started last (``""`` / 0 while none runs), ``NEXT`` is the start of the next event
    (0 when there is none). Two events that follow each other without a gap keep Q true: tell
    them apart by ``START``. The answer is cached until the next start or end."""

    inputs: ClassVar[dict[str, PortType]] = {}
    outputs: ClassVar[dict[str, PortType]] = {"Q": B, "TITLE": TX, "START": R, "END": R, "NEXT": R}
    params: ClassVar[dict[str, Any]] = {"EVENTS": [], "match": ""}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "EVENTS": {
            "kind": "json",
            "desc": "events: list of {title, date, from, to, all_day, repeat, until, enabled}",
        },
        "match": {
            "desc": "keyword or regular expression on the title (case-insensitive); "
            "events that do not match count as no event, empty = all"
        },
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._key: str | None = None
        self._events: list[dp.Event] = []
        self._snap: dp.Snapshot | None = None

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = dp.parse_events(params.get("EVENTS", []))[1]
        m = params.get("match", "")
        if str(m or "").strip() and _pattern(m) is None:
            out.append("match: not a valid regular expression")
        return out

    def _events_now(self) -> list[dp.Event]:
        key = repr((self.p.get("EVENTS"), self.p.get("match")))
        if key != self._key:
            self._key = key
            self._events = dp.parse_events(self.p.get("EVENTS"))[0]
            self._snap = None
        return self._events

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        events = self._events_now()
        now = cal.wall(self.clock)
        snap = self._snap
        if snap is None or not (snap.now <= now < snap.valid_until):
            snap = self._snap = dp.evaluate(events, now, _pattern(self.p.get("match")))
        self.schedule(min(snap.valid_until - now, cal.MAX_SLEEP) + 0.001)
        cur = snap.current()
        return {
            "Q": cur is not None,
            "TITLE": cur[2] if cur else "",
            "START": cur[0] if cur else 0.0,
            "END": cur[1] if cur else 0.0,
            "NEXT": snap.next_start or 0.0,
        }
