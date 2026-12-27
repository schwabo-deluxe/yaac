"""Dated events with simple repetition (block ``DATE_PLAN``): validation, recurrence maths and the
state at a point in time. Pure (no Home Assistant); local times go through ``engine.calendar`` so
daylight saving changes are right (an event is a fixed local time, its length in real seconds may
differ on the day of the change)."""

from __future__ import annotations

import re
from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Any

from . import calendar as cal

MAX_EVENTS = 200
REPEATS = ("none", "daily", "weekly", "monthly", "yearly")
#: how far ahead the next start is searched (a Feb 29 event needs up to 8 years)
HORIZON_DAYS = 9 * 366
#: an occurrence is never longer than this (24 h plus a DST hour), so it started at most 2 days ago
LOOKBACK_DAYS = 2
INF = float("inf")

_DATE = re.compile(r"^(\d{4})-(\d{2})-(\d{2})$")
_TIME = re.compile(r"^(\d{1,2}):(\d{2})$")


@dataclass(frozen=True)
class Event:
    title: str
    day: date
    start: tuple[int, int] = (0, 0)
    end: tuple[int, int] = (0, 0)
    all_day: bool = False
    repeat: str = "none"
    until: date | None = None
    enabled: bool = True


@dataclass
class Snapshot:
    """State at ``now``: ``running`` = (start, end, title) of every running occurrence,
    ``next_start`` = start of the next occurrence of any counted event (None = none),
    ``valid_until`` = first instant at which the answer can change (a start or an end)."""

    running: list[tuple[float, float, str]] = field(default_factory=list)
    next_start: float | None = None
    valid_until: float = INF
    now: float = 0.0

    def current(self) -> tuple[float, float, str] | None:
        """The running occurrence that started last (a tie: the later one in the list)."""
        return max(self.running, key=lambda r: r[0]) if self.running else None


def parse_day(raw: Any) -> date | None:
    if not isinstance(raw, str):
        return None
    m = _DATE.match(raw.strip())
    if not m:
        return None
    try:
        return date(int(m[1]), int(m[2]), int(m[3]))
    except ValueError:
        return None


def parse_hm(raw: Any) -> tuple[int, int] | None:
    if not isinstance(raw, str):
        return None
    m = _TIME.match(raw.strip())
    if not m or int(m[1]) > 23 or int(m[2]) > 59:
        return None
    return int(m[1]), int(m[2])


def parse_events(raw: Any) -> tuple[list[Event], list[str]]:
    """Events and readable problems of the param ``EVENTS`` (a list of dicts). Events with
    problems are left out of the list."""
    if raw is None or raw == "":
        return [], []
    if not isinstance(raw, list):
        return [], ["EVENTS: must be a list of events"]
    errors: list[str] = []
    if len(raw) > MAX_EVENTS:
        errors.append(f"EVENTS: at most {MAX_EVENTS} events (there are {len(raw)})")
    out: list[Event] = []
    for i, item in enumerate(raw[:MAX_EVENTS], 1):
        ev, problems = _parse_one(item)
        errors += [
            f"event {i}{f' ({ev_title(item)})' if ev_title(item) else ''}: {p}" for p in problems
        ]
        if ev is not None and not problems:
            out.append(ev)
    return out, errors


def ev_title(item: Any) -> str:
    return str(item.get("title") or "").strip()[:30] if isinstance(item, dict) else ""


def _flag(item: dict[str, Any], key: str, default: bool, problems: list[str]) -> bool:
    v = item.get(key, default)
    if v is None:
        return default
    if not isinstance(v, bool):
        problems.append(f"{key} must be true or false")
        return default
    return v


def _parse_one(item: Any) -> tuple[Event | None, list[str]]:
    if not isinstance(item, dict):
        return None, ["is not an event (title, date, from, to ...)"]
    problems: list[str] = []
    title = item.get("title")
    if not isinstance(title, str) or not title.strip():
        problems.append("title is empty")
    day = parse_day(item.get("date"))
    if day is None:
        problems.append("date must be a real date as YYYY-MM-DD")
    all_day = _flag(item, "all_day", False, problems)
    enabled = _flag(item, "enabled", True, problems)
    start = end = (0, 0)
    if not all_day:
        s, e = parse_hm(item.get("from")), parse_hm(item.get("to"))
        if s is None:
            problems.append("from must be a time as HH:MM")
        if e is None:
            problems.append("to must be a time as HH:MM")
        if s is not None and e is not None:
            start, end = s, e
    repeat = item.get("repeat", "none")
    if repeat is None or repeat == "":
        repeat = "none"
    if repeat not in REPEATS:
        problems.append(f"repeat must be one of {', '.join(REPEATS)}")
    until: date | None = None
    raw_until = item.get("until")
    if raw_until not in (None, ""):
        until = parse_day(raw_until)
        if until is None:
            problems.append("until must be a real date as YYYY-MM-DD")
        elif day is not None and until < day:
            problems.append("until is before the date")
    if problems or day is None or not isinstance(title, str):
        return None, problems
    return Event(
        title.strip(),
        day,
        start,
        end,
        all_day,
        repeat,
        until if repeat != "none" else None,
        enabled,
    ), []


def _month_index(d: date) -> int:
    return d.year * 12 + d.month - 1


def starts(ev: Event, lo: date, hi: date) -> Iterator[date]:
    """Dates (ascending) between ``lo`` and ``hi`` (inclusive) on which ``ev`` starts. A monthly
    event on day 31 skips months with fewer days, a yearly one on Feb 29 skips common years."""
    last = min(hi, ev.until) if ev.until else hi
    first = max(lo, ev.day)
    if first > last:
        return
    if ev.repeat == "none":
        if first <= ev.day <= last:
            yield ev.day
    elif ev.repeat == "daily":
        d = first
        while d <= last:
            yield d
            d += timedelta(days=1)
    elif ev.repeat == "weekly":
        d = ev.day + timedelta(days=-(-(first - ev.day).days // 7) * 7)
        while d <= last:
            yield d
            d += timedelta(days=7)
    elif ev.repeat == "monthly":
        m = _month_index(first)
        while m <= _month_index(last):
            try:
                d = date(m // 12, m % 12 + 1, ev.day.day)
            except ValueError:
                m += 1  # no such day in this month
                continue
            if first <= d <= last:
                yield d
            m += 1
    elif ev.repeat == "yearly":
        for y in range(first.year, last.year + 1):
            try:
                d = date(y, ev.day.month, ev.day.day)
            except ValueError:
                continue  # Feb 29 in a common year
            if first <= d <= last:
                yield d


def span(ev: Event, d: date) -> tuple[float, float]:
    """Start and end (epoch seconds) of the occurrence that starts on ``d``. ``to`` at or before
    ``from`` ends on the next day; an all-day event lasts from midnight to midnight."""
    nxt = d + timedelta(days=1)
    if ev.all_day:
        return cal.at(d, (0, 0)), cal.at(nxt, (0, 0))
    if ev.end > ev.start:
        return cal.at(d, ev.start), cal.at(d, ev.end)
    return cal.at(d, ev.start), cal.at(nxt, ev.end)


def evaluate(events: list[Event], now: float, pattern: re.Pattern[str] | None = None) -> Snapshot:
    """Which occurrences run at ``now``, when the next one starts, how long the answer holds."""
    snap = Snapshot(now=now)
    today = cal.local(now).date()
    lo, hi = today - timedelta(days=LOOKBACK_DAYS), today + timedelta(days=HORIZON_DAYS)
    for ev in events:
        if not ev.enabled or (pattern is not None and not pattern.search(ev.title)):
            continue
        for d in starts(ev, lo, hi):
            s, e = span(ev, d)
            if s <= now < e:
                snap.running.append((s, e, ev.title))
                snap.valid_until = min(snap.valid_until, e)
            elif s > now:
                if snap.next_start is None or s < snap.next_start:
                    snap.next_start = s
                snap.valid_until = min(snap.valid_until, s)
                break  # later occurrences start later
    return snap


def upcoming(ev: Event, now: float, n: int = 3) -> list[tuple[float, float]]:
    """The next ``n`` occurrences of one event that have not ended yet (running ones included)."""
    today = cal.local(now).date()
    out: list[tuple[float, float]] = []
    for d in starts(
        ev, today - timedelta(days=LOOKBACK_DAYS), today + timedelta(days=HORIZON_DAYS)
    ):
        s, e = span(ev, d)
        if e > now:
            out.append((s, e))
            if len(out) >= n:
                break
    return out
