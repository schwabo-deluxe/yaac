"""``CALENDAR``: reads a Home Assistant calendar entity (``calendar.*``). The state is on while an
event runs; the attributes describe the running event, else the next one. The block keeps the
matching events it has seen, so an event stays active ``offset_after_min`` after its end (the
entity has moved on by then). The manager feeds the snapshot (``accept``); this module only
interprets it. Must not import homeassistant."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
TX = PortType.TEXT

LANGS = ("en", "de")
#: wake at least this often (DST changes, clock jumps)
MAX_SLEEP = 3600.0
#: events remembered at most
MAX_EVENTS = 8
INF = float("inf")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "no_entity": "no calendar entity chosen",
        "invalid": "calendar {entity} is unavailable",
        "idle": "no matching event running",
        "active": "{title}: until {end}",
        "before": "{title}: starts {start} (lead time)",
        "after": "{title}: ended, follow-up until {end}",
        "running": "{title}: running (no end known)",
    },
    "de": {
        "no_entity": "keine Kalender-Entität gewählt",
        "invalid": "Kalender {entity} nicht verfügbar",
        "idle": "kein passender Termin läuft",
        "active": "{title}: bis {end}",
        "before": "{title}: beginnt {start} (Vorlauf)",
        "after": "{title}: beendet, Nachlauf bis {end}",
        "running": "{title}: läuft (Ende unbekannt)",
    },
}


def _stamp(ts: float, lang: str) -> str:
    return cal.local(ts).strftime("%d.%m. %H:%M" if lang == "de" else "%m-%d %H:%M")


def parse_time(raw: Any) -> float | None:
    """Epoch seconds of an attribute ``start_time`` / ``end_time`` (``2026-12-07 14:00:00``, local
    time of the site, or ISO with an offset); None when it is missing or unreadable."""
    if not isinstance(raw, str) or not raw.strip():
        return None
    try:
        t = datetime.fromisoformat(raw.strip().replace(" ", "T"))
    except ValueError:
        return None
    if t.tzinfo is None:
        t = t.replace(tzinfo=cal.SITE.tz)
    return t.timestamp()


def _minutes(v: Any) -> float:
    if isinstance(v, bool) or not isinstance(v, int | float) or v < 0:
        return 0.0
    return float(v)


def _pattern(text: Any) -> re.Pattern[str] | None:
    try:
        return re.compile(str(text), re.IGNORECASE) if str(text or "").strip() else None
    except re.error:
        return None


@register("CALENDAR", "io", "CAL")
class CalendarIn(Block):
    """A calendar entity: ``ACTIVE`` while an event whose title matches ``match`` runs (extended
    by ``offset_before_min`` / ``offset_after_min``). ``TITLE``, ``START``, ``END`` (timestamps,
    the edges of the active window incl. the offsets) and ``ALL_DAY`` describe that event; they
    are empty / 0 while nothing is active. An unavailable calendar makes all outputs invalid.
    ``TITLE`` and ``END`` wire to ``CAL`` and ``CAL_END`` of ``HOUSE_MODE``."""

    retain = True
    handles_invalid = True

    inputs: ClassVar[dict[str, PortType]] = {}
    outputs: ClassVar[dict[str, PortType]] = {
        "ACTIVE": B,
        "TITLE": TX,
        "START": R,
        "END": R,
        "ALL_DAY": B,
        "WHY": TX,
        "STATUS": TX,
    }
    params: ClassVar[dict[str, Any]] = {
        "entity_id": "",
        "match": "",
        "offset_before_min": 0.0,
        "offset_after_min": 0.0,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "entity_id": {"kind": "entity", "domains": ["calendar"], "desc": "calendar entity"},
        "match": {
            "desc": "keyword or regular expression on the title (case-insensitive); "
            "events that do not match count as no event, empty = all"
        },
        "offset_before_min": {"unit": "min", "min": 0, "desc": "ACTIVE this long before the start"},
        "offset_after_min": {"unit": "min", "min": 0, "desc": "ACTIVE this long after the end"},
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: the last snapshot of the entity (None = unavailable / not yet read)
        self.snap: dict[str, Any] | None = None
        #: matching events seen: {start, end, title, all_day}; start/end None = unknown
        self.seen: list[dict[str, Any]] = []

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out: list[str] = []
        m = params.get("match", "")
        if str(m or "").strip() and _pattern(m) is None:
            out.append("match: not a valid regular expression")
        for key in ("offset_before_min", "offset_after_min"):
            v = params.get(key, 0)
            if isinstance(v, bool) or not isinstance(v, int | float) or v < 0:
                out.append(f"{key}: must be a number from 0")
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    def accept(self, value: Any) -> None:
        """The snapshot of the entity: ``{state, title, start, end, all_day}`` (as the entity
        shows them), None while it is unavailable."""
        self.snap = value if isinstance(value, dict) else None

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> Any:
        return {"events": self.seen}

    def set_state(self, state: Any) -> None:
        raw = state.get("events") if isinstance(state, dict) else None
        if not isinstance(raw, list):
            return
        self.seen = [
            {
                "start": e.get("start"),
                "end": e.get("end"),
                "title": str(e.get("title") or ""),
                "all_day": e.get("all_day") is True,
            }
            for e in raw
            if isinstance(e, dict)
        ][:MAX_EVENTS]

    # -- execution ------------------------------------------------------------------------
    def _update(self, snap: dict[str, Any], now: float, after: float) -> str | None:
        """Bring the remembered events up to date with the snapshot. Returns the title of a
        matching event that runs without known times (state on only), else None."""
        pattern = _pattern(self.p.get("match"))
        on = str(snap.get("state") or "").lower() == "on"
        keep = []
        for e in self.seen:
            s, en = e["start"], e["end"]
            if s is not None and s > now:
                continue  # an upcoming event is only what the entity shows now
            if not on and s is not None and en is not None and s <= now < en:
                continue  # it was running and the entity says nothing runs: shortened / deleted
            if en is not None and en + after <= now:
                continue  # over
            keep.append(e)
        self.seen = keep
        title = str(snap.get("title") or "")
        start, end = parse_time(snap.get("start")), parse_time(snap.get("end"))
        if (start is None and end is None and not on) or (
            pattern is not None and not pattern.search(title)
        ):
            return None
        if start is None and end is None:
            return title
        ev = {"start": start, "end": end, "title": title, "all_day": snap.get("all_day") is True}
        self.seen = [e for e in self.seen if e["start"] != start or start is None]
        self.seen = [*self.seen, ev][-MAX_EVENTS:]
        return None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        lang = str(self.p.get("lang") if self.p.get("lang") in LANGS else "en")
        tx = _WHY[lang]
        entity = str(self.p.get("entity_id") or "")
        snap = self.snap
        if snap is None:
            return {
                "ACTIVE": None,
                "TITLE": None,
                "START": None,
                "END": None,
                "ALL_DAY": None,
                "WHY": tx["invalid" if entity else "no_entity"].format(entity=entity),
                "STATUS": "invalid",
            }
        now = cal.wall(self.clock)
        before = _minutes(self.p.get("offset_before_min")) * 60
        after = _minutes(self.p.get("offset_after_min")) * 60
        running = self._update(snap, now, after)

        wakes: list[float] = []
        best: tuple[float, float, dict[str, Any]] | None = None  # (window start, end, event)
        for e in self.seen:
            w0 = e["start"] - before if e["start"] is not None else -INF
            w1 = e["end"] + after if e["end"] is not None else INF
            edges = (w0, w1, e["start"] or -INF, e["end"] or -INF)
            wakes += [edge for edge in edges if now < edge < INF]
            if w0 <= now < w1 and (best is None or w0 < best[0]):
                best = (w0, w1, e)
        self.schedule(min([*(w - now for w in wakes), MAX_SLEEP]) + 0.001)

        if best is None and running is not None:
            return {
                "ACTIVE": True,
                "TITLE": running,
                "START": 0.0,
                "END": 0.0,
                "ALL_DAY": snap.get("all_day") is True,
                "WHY": tx["running"].format(title=running),
                "STATUS": "active",
            }
        if best is None:
            return {
                "ACTIVE": False,
                "TITLE": "",
                "START": 0.0,
                "END": 0.0,
                "ALL_DAY": False,
                "WHY": tx["idle"],
                "STATUS": "idle",
            }
        w0, w1, e = best
        s, en, title = e["start"], e["end"], e["title"]
        if s is not None and now < s:
            status, why = "before", tx["before"].format(title=title, start=_stamp(s, lang))
        elif en is not None and now >= en:
            status, why = "after", tx["after"].format(title=title, end=_stamp(w1, lang))
        elif en is None:
            status, why = "active", tx["running"].format(title=title)
        else:
            status, why = "active", tx["active"].format(title=title, end=_stamp(en, lang))
        return {
            "ACTIVE": True,
            "TITLE": title,
            "START": 0.0 if w0 == -INF else w0,
            "END": 0.0 if w1 == INF else w1,
            "ALL_DAY": e["all_day"],
            "WHY": why,
            "STATUS": status,
        }


# debug recording (engine/trace.py)
CalendarIn.debug_data = {"*": "summary"}
