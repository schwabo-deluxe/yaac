"""Pure core of the house mode (``HOUSE_MODE``): the mode list with class fallback, the priority
of the sources and the end rules of a manual mode. No clock, no state: everything is a function of
its arguments, so the tables can be tested without the engine. Must not import homeassistant.

Priority of the sources (highest first): manual > calendar > period > distance mode (``DIST_MODE``
via ``AUTO_MODE``) > automatic. The automatic mode is, in this order: vacation (away for a long
time), away (nobody home), sleep (only when somebody is home), present. A vacation ends only when
the residents return (distance to the home zone): short presence at home during the vacation
(watering the plants) changes nothing.
"""

from __future__ import annotations

import re
from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Any

from ..engine import calendar as cal

#: the classes a mode belongs to; a room that does not know a mode follows its class
CLASSES = ("present", "away", "sleep", "vacation")
#: where the current mode comes from
SOURCES = ("manual", "calendar", "period", "dist", "presence", "sleep", "default")
#: how long a manual mode lasts
MANUAL_RULES = ("next_auto", "until", "forever")
#: at most this many user modes besides the five default ones
MAX_USER_MODES = 12
_ID = re.compile(r"^[a-z][a-z0-9_]{0,23}$")

DEFAULT_MODES: list[dict[str, Any]] = [
    {"id": "present", "class": "present"},
    {"id": "away", "class": "away"},
    {"id": "away_far", "class": "away"},
    {"id": "sleep", "class": "sleep"},
    {"id": "vacation", "class": "vacation"},
    {"id": "guests", "class": "present", "guests": True},
]

_LABELS: dict[str, dict[str, str]] = {
    "en": {
        "present": "At home",
        "away": "Away",
        "away_far": "Away (far)",
        "sleep": "Sleeping",
        "vacation": "Vacation",
        "guests": "Guests",
    },
    "de": {
        "present": "Zu Hause",
        "away": "Abwesend",
        "away_far": "Abwesend (weit)",
        "sleep": "Schlafen",
        "vacation": "Urlaub",
        "guests": "Gäste",
    },
}
#: the automatic option of the select (a button does the same)
AUTOMATIC = {"en": "Automatic", "de": "Automatik"}


@dataclass(frozen=True)
class Mode:
    id: str
    cls: str
    guests: bool = False
    manual_only: bool = False
    icon: str = ""
    labels: tuple[tuple[str, str], ...] = field(default=())

    def label(self, lang: str = "en") -> str:
        """Shown name: ``label_<lang>`` of the mode, else the built-in one, else the id."""
        d = dict(self.labels)
        return d.get(lang) or d.get("en") or _LABELS.get(lang, {}).get(self.id) or self.id.title()

    def flags(self) -> dict[str, bool]:
        """One flag per class (exactly one is true) and ``guests``."""
        return {**{c: c == self.cls for c in CLASSES}, "guests": self.guests}


# -- the mode list ---------------------------------------------------------------------------
def parse_modes(raw: Any) -> tuple[list[Mode], list[str]]:
    """The modes of the ``modes`` param and the problems found (empty = fine). Every class needs
    at least one mode (the fallback of the automatic)."""
    problems: list[str] = []
    if not isinstance(raw, list) or not raw:
        return [], ["modes: a list of {id, class}"]
    modes: list[Mode] = []
    seen: set[str] = set()
    for i, m in enumerate(raw, 1):
        if not isinstance(m, dict):
            problems.append(f"modes[{i}]: must be a dict")
            continue
        mid, cls = m.get("id"), m.get("class")
        if not isinstance(mid, str) or not _ID.match(mid):
            problems.append(f"modes[{i}]: id of lowercase letters, digits and _")
            continue
        if cls not in CLASSES:
            problems.append(f"modes[{i}] {mid}: class one of {', '.join(CLASSES)}")
            continue
        if mid in seen:
            problems.append(f"modes[{i}]: id {mid} twice")
            continue
        seen.add(mid)
        labels = tuple(
            (lang, str(m[f"label_{lang}"]))
            for lang in ("en", "de")
            if isinstance(m.get(f"label_{lang}"), str) and m[f"label_{lang}"].strip()
        )
        modes.append(
            Mode(
                mid,
                str(cls),
                m.get("guests") is True,
                m.get("manual_only") is True,
                str(m.get("icon") or ""),
                labels,
            )
        )
    if not problems:
        user = [m for m in modes if m.id not in {d["id"] for d in DEFAULT_MODES}]
        if len(user) > MAX_USER_MODES:
            problems.append(f"modes: at most {MAX_USER_MODES} own modes")
        for c in CLASSES:
            if not any(m.cls == c for m in modes):
                problems.append(f"modes: no mode of class {c}")
        for lang in ("en", "de"):
            labels_l = [m.label(lang).casefold() for m in modes]
            if len(set(labels_l)) != len(labels_l):
                problems.append(f"modes: labels ({lang}) must differ")
    return modes, problems


def by_id(modes: Iterable[Mode], mode_id: str | None) -> Mode | None:
    return next((m for m in modes if m.id == mode_id), None)


def for_class(modes: Iterable[Mode], cls: str) -> Mode:
    """The mode the automatic uses for a class: the first one that is neither guests nor manual
    only, else the first of the class."""
    ms = [m for m in modes if m.cls == cls]
    pick = [m for m in ms if not m.guests and not m.manual_only] or ms
    return pick[0]


def find(modes: Iterable[Mode], text: Any) -> Mode | None:
    """A mode named by ``text``: its id or label (either language), case-insensitive."""
    t = str(text or "").strip().casefold()
    if not t:
        return None
    for m in modes:
        if t in (m.id, m.label("en").casefold(), m.label("de").casefold()):
            return m
    return None


def match_calendar(
    modes: Iterable[Mode], text: Any, cal_map: dict[str, Any] | None = None
) -> Mode | None:
    """The mode of a calendar entry title: first ``cal_map`` (text part -> mode id, case-
    insensitive), then a mode whose id or label is part of the title (the longest wins)."""
    ms = list(modes)
    title = str(text or "").strip().casefold()
    if not title:
        return None
    for part, mid in (cal_map or {}).items():
        if str(part).strip() and str(part).strip().casefold() in title:
            mode = by_id(ms, str(mid))
            if mode is not None:
                return mode
    exact = find(ms, title)
    if exact is not None:
        return exact
    best: tuple[int, Mode] | None = None
    for m in ms:
        for name in {m.id, m.label("en").casefold(), m.label("de").casefold()}:
            if name and name in title and (best is None or len(name) > best[0]):
                best = (len(name), m)
    return best[1] if best else None


# -- periods ---------------------------------------------------------------------------------
def parse_periods(
    raw: Any, modes: Iterable[Mode] = ()
) -> tuple[list[tuple[date, date, str]], list[str]]:
    """``[{"from": "2026-12-24", "to": "2026-12-27", "mode": "guests"}]`` as (from, to, mode id)
    and the problems. ``to`` is the last day (inclusive)."""
    if not isinstance(raw, list):
        return [], ["periods: a list of {from, to, mode}"]
    ids = {m.id for m in modes}
    out: list[tuple[date, date, str]] = []
    problems: list[str] = []
    for i, p in enumerate(raw, 1):
        try:
            a = date.fromisoformat(str(p["from"]))
            b = date.fromisoformat(str(p["to"]))
            mid = str(p["mode"])
        except (KeyError, TypeError, ValueError):
            problems.append(f"periods[{i}]: from and to as YYYY-MM-DD, and mode")
            continue
        if b < a:
            problems.append(f"periods[{i}]: to before from")
        elif ids and mid not in ids:
            problems.append(f"periods[{i}]: unknown mode {mid}")
        else:
            out.append((a, b, mid))
    return out, problems


def period_at(
    periods: list[tuple[date, date, str]], now: float
) -> tuple[str | None, float, float | None]:
    """(mode id, end timestamp, next boundary) of the period that holds at ``now`` (the first
    one in list order); the boundary is the next start or end of any period (None: none)."""
    hit: tuple[str, float] | None = None
    nxt: float | None = None
    for a, b, mid in periods:
        start = cal.at(a, (0, 0))
        end = cal.at(b + timedelta(days=1), (0, 0))
        if start <= now < end:
            if hit is None:
                hit = (mid, end)
            nxt = end if nxt is None else min(nxt, end)
        elif now < start:
            nxt = start if nxt is None else min(nxt, start)
    return (hit[0], hit[1], nxt) if hit else (None, 0.0, nxt)


# -- sleep program ---------------------------------------------------------------------------
def program_value(points: list[cal.Point], now: float) -> tuple[bool, float | None]:
    """(sleeping now, next switching time) of a SCHEDULE program (value != 0 = sleeping); not
    sleeping without any switching point."""
    start = cal.local(now).date() - timedelta(days=8)
    value: Any = None
    nxt: float | None = None
    for ts, v in cal.occurrences(points, start, 17):
        if ts <= now:
            value = v
        else:
            nxt = ts
            break
    return bool(value), nxt


# -- the decision ----------------------------------------------------------------------------
@dataclass(frozen=True)
class Facts:
    """What the decision depends on, already condensed by the block."""

    #: the mode of an active manual choice (id) and its end (wall time, 0 = open)
    manual: str | None = None
    manual_until: float = 0.0
    calendar: str | None = None
    calendar_until: float = 0.0
    period: str | None = None
    period_until: float = 0.0
    #: somebody home (debounced); None = unknown (no presence input): nobody is missed
    home: bool | None = None
    #: away for so long that the automatic is the vacation
    vacation_auto: bool = False
    sleeping: bool = False
    #: the residents returned: a vacation of the calendar / period is off until it ends
    released: bool = False
    #: the mode id ``DIST_MODE`` asks for (``AUTO_MODE``); None = none
    dist_mode: str | None = None


@dataclass(frozen=True)
class Resolved:
    mode: Mode
    source: str
    #: end of the source (wall time; 0 = open)
    until: float
    #: what the automatic alone would pick (for the end rule ``next_auto``)
    auto: Mode


def automatic(
    modes: Iterable[Mode],
    home: bool | None,
    vacation_auto: bool,
    sleeping: bool,
    suppress_away: bool = False,
    dist_mode: Mode | None = None,
) -> tuple[Mode, str]:
    """The automatic mode and its source. ``suppress_away``: guests are there (they may have no
    phone): nobody-home is no reason for away. ``dist_mode`` (``AUTO_MODE``) replaces the
    presence automatic; it is ignored like away when guests are there and the mode is away or
    vacation."""
    ms = list(modes)
    if dist_mode is not None and not (suppress_away and dist_mode.cls in ("away", "vacation")):
        return dist_mode, "dist"
    if vacation_auto and not suppress_away:
        return for_class(ms, "vacation"), "presence"
    if home is False and not suppress_away:
        return for_class(ms, "away"), "presence"
    if sleeping:
        return for_class(ms, "sleep"), "sleep"
    return for_class(ms, "present"), "default"


def resolve(modes: Iterable[Mode], f: Facts) -> Resolved:
    """The mode that holds: manual > calendar > period > automatic. A vacation of the calendar or
    a period is skipped after the residents returned (``released``)."""
    ms = list(modes)
    manual = by_id(ms, f.manual)
    auto, auto_src = automatic(
        ms,
        f.home,
        f.vacation_auto,
        f.sleeping,
        suppress_away=bool(manual and manual.guests),
        dist_mode=by_id(ms, f.dist_mode),
    )
    if manual is not None:
        return Resolved(manual, "manual", f.manual_until, auto)
    for mid, until, src in (
        (f.calendar, f.calendar_until, "calendar"),
        (f.period, f.period_until, "period"),
    ):
        mode = by_id(ms, mid)
        if mode is not None and not (f.released and mode.cls == "vacation"):
            return Resolved(mode, src, until, auto_for(ms, f, mode))
    return Resolved(auto, auto_src, 0.0, auto)


def auto_for(ms: list[Mode], f: Facts, chosen: Mode) -> Mode:
    """The automatic mode next to a chosen one (guests suppress away)."""
    return automatic(
        ms,
        f.home,
        f.vacation_auto,
        f.sleeping,
        suppress_away=chosen.guests,
        dist_mode=by_id(ms, f.dist_mode),
    )[0]


# -- manual mode -----------------------------------------------------------------------------
@dataclass(frozen=True)
class Manual:
    """A manual choice: the mode, when it was made, its end (wall time, 0 = open) and the mode
    the automatic had at that time. ``fixed``: the end was named by the caller (action, card), so
    a change of the automatic does not end it earlier (rule ``next_auto``)."""

    mode: str
    since: float
    until: float
    auto: str
    fixed: bool = False


def manual_until(rule: str, hours: float, now: float) -> float:
    """End of a new manual choice: ``hours`` from now for ``next_auto`` and ``until`` (0 = open),
    never for ``forever``."""
    if rule == "forever" or hours <= 0:
        return 0.0
    return now + hours * 3600.0


def manual_end(
    m: Manual, modes: Iterable[Mode], rule: str, now: float, auto_now: str
) -> str | None:
    """Why a manual choice ended (None: it holds): ``until`` its time came; ``mode`` the mode is
    gone; ``auto`` (rule ``next_auto``) the automatic changed its mode. A vacation is never ended
    by the automatic: only by its time or by the return of the residents."""
    mode = by_id(modes, m.mode)
    if mode is None:
        return "mode"
    if m.until > 0 and now >= m.until:
        return "until"
    if rule == "next_auto" and not m.fixed and mode.cls != "vacation" and auto_now != m.auto:
        return "auto"
    return None


def ends_on_arrival(mode: Mode | None) -> bool:
    """A manual away ends at once when somebody arrives (the automatic says present)."""
    return mode is not None and mode.cls == "away" and not mode.guests


# -- distance stages (DIST_MODE) ---------------------------------------------------------------
#: at most this many stages (one output each)
MAX_STAGES = 4
DEFAULT_STAGES: list[dict[str, Any]] = [
    {"mode": "vacation", "far_km": 100, "on_min": 720, "near_km": 100, "off_min": 60},
    {"mode": "away_far", "far_km": 10, "on_min": 30, "near_km": 10, "off_min": 5},
]


@dataclass(frozen=True)
class Stage:
    """One distance stage: on when farther than ``far_km`` for ``on_s`` seconds, off when closer
    than ``near_km`` (at most ``far_km``) for ``off_s`` seconds."""

    mode: str
    far_km: float
    on_s: float
    near_km: float
    off_s: float


def _seconds(
    raw: dict[str, Any], key: str, default_min: float, problems: list[str], tag: str
) -> float:
    """``<key>_min`` or ``<key>_h`` of a stage as seconds (both together is a problem)."""
    mins, hours = raw.get(f"{key}_min"), raw.get(f"{key}_h")
    if mins is not None and hours is not None:
        problems.append(f"{tag}: {key}_min or {key}_h, not both")
        return default_min * 60
    val, unit = (hours, 3600.0) if hours is not None else (mins, 60.0)
    if val is None:
        return default_min * 60
    if (
        isinstance(val, bool)
        or not isinstance(val, int | float)
        or not 0 <= val * unit <= 7 * 86400
    ):
        problems.append(f"{tag}: {key} a duration from 0 to 7 days")
        return default_min * 60
    return float(val) * unit


def parse_stages(raw: Any) -> tuple[list[Stage], list[str]]:
    """The ``stages`` param of ``DIST_MODE`` as stages (list order = priority) and the problems.
    ``near_km`` defaults to ``far_km``; ``on`` / ``off`` are ``on_min`` / ``off_min`` (or ``on_h`` /
    ``off_h``)."""
    if not isinstance(raw, list) or not 1 <= len(raw) <= MAX_STAGES:
        return [], [f"stages: a list of 1 to {MAX_STAGES} stages"]
    out: list[Stage] = []
    problems: list[str] = []
    seen: set[str] = set()
    for i, st in enumerate(raw, 1):
        tag = f"stages[{i}]"
        if not isinstance(st, dict):
            problems.append(f"{tag}: must be a dict")
            continue
        mid = st.get("mode")
        if not isinstance(mid, str) or not _ID.match(mid):
            problems.append(f"{tag}: mode id of lowercase letters, digits and _")
            continue
        if mid in seen:
            problems.append(f"{tag}: mode {mid} twice")
            continue
        seen.add(mid)
        far = st.get("far_km")
        if isinstance(far, bool) or not isinstance(far, int | float) or not 0 <= far <= 1000:
            problems.append(f"{tag}: far_km a number from 0 to 1000")
            continue
        near = st.get("near_km", far)
        if isinstance(near, bool) or not isinstance(near, int | float) or not 0 <= near <= far:
            problems.append(f"{tag}: near_km a number from 0 to far_km")
            continue
        n_before = len(problems)
        on_s = _seconds(st, "on", 0.0, problems, tag)
        off_s = _seconds(st, "off", 0.0, problems, tag)
        if len(problems) == n_before:
            out.append(Stage(mid, float(far), on_s, float(near), off_s))
    return out, problems


def stage_step(
    stage: Stage, active: bool, since: float | None, dist: float | None, now: float
) -> tuple[bool, float | None, float | None]:
    """One stage at ``now``: (active, start of the running timer or None, wake-up or None). An
    invalid distance (None) changes nothing (the block pauses the timer). Off: farther than
    ``far_km`` starts the on timer; active: closer than ``near_km`` starts the off timer; in
    between (hysteresis) nothing runs. A timer survives only while its condition holds."""
    if dist is None:
        return active, since, None
    cond = dist < stage.near_km if active else dist > stage.far_km
    if not cond:
        return active, None, None
    start = now if since is None else since
    need = stage.off_s if active else stage.on_s
    if now - start >= need:
        return (not active), None, None
    return active, start, start + need


# -- the state of the house ------------------------------------------------------------------
def house_state(
    r: Resolved,
    seq: int,
    since: float,
    hvac: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """The dict the bus carries (see ``engine.central.house_view``)."""
    return {
        "mode": r.mode.id,
        "class": r.mode.cls,
        "flags": r.mode.flags(),
        "source": r.source,
        "since": since,
        "until": r.until,
        "hvac": dict(hvac or {}),
        "seq": seq,
    }


def clean_hvac(raw: Any) -> dict[str, Any]:
    """The part of an HVAC_MODE bundle that goes into the house state (JSON-safe)."""
    if not isinstance(raw, dict):
        return {}
    out: dict[str, Any] = {}
    for k in ("mode", "heat", "cool", "manual"):
        v = raw.get(k)
        if isinstance(v, bool | int | float | str):
            out[k] = v
    t = raw.get("t_avg")
    if isinstance(t, int | float) and not isinstance(t, bool):
        out["t_avg"] = round(float(t), 1)
    return out
