"""Dynamic electricity prices (HA-free): provider data -> compact price series.

The compact series is the DATA value on wires (``PRICES.SERIES``, planner inputs)::

    {"t0": <epoch s of slot 0, UTC>, "step": 900 | 1800 | 3600, "v": [<ct/kWh or null>, ...]}

``PRICES`` builds it from local midnight of today to the end of the known data (at most
``MAX_DAYS`` days), values rounded to 3 decimals. Slots are uniform in UTC, so a DST day simply
has 92 or 100 quarter hours. ``None`` = no price for that slot.

Provider shapes (energy plan 4.1; [v] = checked against the integration source, [u] = from
the documentation, unverified):

- Tibber (core, [v]) ``tibber.get_prices`` -> ``{"prices": {home: [{start_time, price}]}}``,
  currency/kWh all-in (factor 100).
- Nord Pool (core, [v]) ``nordpool.get_price_indices_for_date`` / ``get_prices_for_date`` ->
  ``{AREA: [{start, end, price}]}``, currency/MWh (factor 0.1), one call per day.
- EPEX Spot (HACS, [u]) attribute ``data``: ``[{start_time, end_time, price_per_kwh}]``, €/kWh.
- Nord Pool HACS / Energi Data Service ([u]) ``raw_today`` + ``raw_tomorrow``:
  ``[{start, end, value}]``; plain ``today``/``tomorrow`` number lists (no times) as well.
- ENTSO-e (HACS, [u]) ``prices_today`` + ``prices_tomorrow`` / ``prices``: ``[{time, price}]``.
- aWATTar REST ([u]) ``data``: ``[{start_timestamp (ms), end_timestamp, marketprice}]``, EUR/MWh.
- evcc ([u]) ``rates``: ``[{start, end, value}]`` (or ``price``), currency/kWh.
"""

from __future__ import annotations

import bisect
import math
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from . import calendar as cal
from .series import _num, series_points

Series = dict[str, Any]
Point = tuple[float, float]
ParseTime = Callable[[str], float | None]

STEPS = (900, 1800, 3600)
DAY = 86400.0
#: longest series (days from local midnight of today)
MAX_DAYS = 4
#: price sources of a ``PRICES`` block
SOURCES = ("auto", "attribute", "tibber", "nordpool")
#: attribute groups tried in this order when ``attribute`` is empty; a group is merged
PRICE_ATTRIBUTES: tuple[tuple[str, ...], ...] = (
    ("data",),
    ("raw_today", "raw_tomorrow"),
    ("prices_today", "prices_tomorrow"),
    ("prices",),
    ("today", "tomorrow"),
    ("forecast",),
    ("rates",),
)
#: currencies in hundredths that are already "ct" (factor 1)
_SUB_UNITS = ("ct", "cent", "cents", "¢", "c", "öre", "ore", "øre", "p", "pence", "gr", "rp")


@dataclass(frozen=True)
class PriceRequest:
    """What a ``PRICES`` block fetches: ``source`` auto/attribute/tibber/nordpool, the
    ``attribute`` (group, comma-separated; empty = auto), ``select`` = Tibber home / Nord Pool
    area (empty = the only or first one), ``days`` = today and the following days."""

    entity_id: str
    source: str = "auto"
    attribute: str = ""
    select: str = ""
    days: int = 2


def request(p: Mapping[str, Any]) -> PriceRequest:
    """The request of a ``PRICES`` block with the params ``p``."""
    source = str(p.get("source") or "auto")
    return PriceRequest(
        entity_id=str(p.get("entity_id") or ""),
        source=source if source in SOURCES else "auto",
        attribute=str(p.get("attribute") or ""),
        select=str(p.get("select") or ""),
    )


def parse_iso(text: str) -> float | None:
    """ISO time (``Z``, offset or naive = site time zone) -> epoch seconds; else None."""
    try:
        t = datetime.fromisoformat(str(text).strip().replace("Z", "+00:00"))
    except ValueError:
        return None
    if t.tzinfo is None:
        t = t.replace(tzinfo=cal.SITE.tz)
    return t.timestamp()


def auto_factor(unit: str) -> float | None:
    """Factor from a unit to ct/kWh: ``…/MWh`` 0.1, ``ct/kWh`` (¢, öre …) 1, other
    ``<currency>/kWh`` 100; unknown -> None."""
    u = str(unit or "").replace(" ", "").lower()
    cur, _, per = u.rpartition("/")
    if per == "mwh":
        return 0.1
    if per == "kwh":
        return 1.0 if cur in _SUB_UNITS else 100.0
    return None


def midnight(ts: float, days: int = 0) -> float:
    """Local midnight of the day of ``ts`` plus ``days`` days (DST-safe)."""
    return cal.at(cal.local(ts).date() + timedelta(days=days), (0, 0))


def points(raw: Any, parse_time: ParseTime = parse_iso) -> list[Point]:
    """Provider entries -> ``(timestamp, raw value)`` sorted by time (see module doc)."""
    return series_points(raw, parse_time)


def day_points(raw: Any, day_start: float) -> list[Point]:
    """A plain number list for one local day (``today``/``tomorrow`` of Nord Pool HACS): the
    values spread evenly over the day (24 -> hourly, 96 -> quarter hours)."""
    if not isinstance(raw, list) or not raw or isinstance(raw[0], Mapping):
        return []
    step = (midnight(day_start, 1) - day_start) / len(raw)
    out = []
    for i, v in enumerate(raw):
        x = _num(v)
        if x is not None:
            out.append((day_start + i * step, x))
    return out


def attribute_points(
    attributes: Mapping[str, Any], attribute: str, now: float, parse_time: ParseTime = parse_iso
) -> list[Point]:
    """Points of a price sensor: the attributes ``attribute`` (comma-separated, merged) or the
    first group of ``PRICE_ATTRIBUTES`` that has data. A plain number list counts as the day
    of its position in the group (first = today)."""
    groups: Sequence[tuple[str, ...]]
    if attribute.strip():
        groups = (tuple(a.strip() for a in attribute.split(",") if a.strip()),)
    else:
        groups = PRICE_ATTRIBUTES
    for group in groups:
        found = False
        pts: list[Point] = []
        for day, name in enumerate(group):
            raw = attributes.get(name)
            if not raw:
                continue
            found = True
            pts += points(raw, parse_time) or day_points(raw, midnight(now, day))
        if found and pts:
            return sorted(pts)
    return []


def _step(times: Sequence[float]) -> int:
    gaps = [b - a for a, b in zip(times, times[1:], strict=False) if b - a > 1]
    if not gaps:
        return 3600
    gap = min(gaps)
    return next((s for s in STEPS if gap <= s * 1.1), 3600)


def program_points(program: str) -> list[cal.Point]:
    """Parsed ``adder_program`` (``SCHEDULE`` syntax, values in ct/kWh); raises ValueError."""
    return cal.parse_program(program)


def _program_values(program: list[cal.Point], t0: float, times: Sequence[float]) -> list[float]:
    """Value of ``program`` at each of the sorted ``times`` (0 before the first point)."""
    if not program:
        return [0.0] * len(times)
    start = cal.local(t0).date() - timedelta(days=8)
    days = int((times[-1] - t0) / DAY) + 11 if times else 11
    occ = list(cal.occurrences(program, start, days))
    out: list[float] = []
    i, cur = 0, 0.0
    for t in times:
        while i < len(occ) and occ[i][0] <= t:
            cur = float(occ[i][1])
            i += 1
        out.append(cur)
    return out


def build(
    pts: Sequence[Point],
    now: float,
    factor: float,
    adder: float = 0.0,
    vat_pct: float = 0.0,
    program: list[cal.Point] | None = None,
) -> tuple[Series | None, Series | None]:
    """``(all-in series, spot series)`` in ct/kWh from raw points, from local midnight of
    ``now`` for at most ``MAX_DAYS`` days; ``(None, None)`` without points in that range.

    step = smallest gap between points snapped to 900/1800/3600; a point covers up to the next
    point when that is at most an hour away (hourly points in mixed data fill the finer
    slots), before a hole as long as its gap to the previous point; duplicates:
    the last wins; holes stay ``None``. price = (spot + adder + program) * (1 + vat_pct/100),
    spot = raw * factor."""
    t0 = midnight(now)
    t_max = midnight(now, MAX_DAYS)
    data: dict[float, float] = {}
    for t, v in pts:
        data[float(t)] = float(v)  # duplicates: last wins
    times = sorted(t for t in data if t0 - 3600 < t < t_max)
    if not times:
        return None, None
    step = _step(times)
    gaps = [b - a for a, b in zip(times, times[1:], strict=False)]
    # contiguous (next point within an hour): up to the next point; before a hole or at the
    # end: as long as the gap to the previous point (its resolution), at most an hour
    ends = [
        g if g <= 3600 else min(gaps[i - 1] if i else float(step), 3600.0)
        for i, g in enumerate(gaps)
    ]
    ends.append(float(min(gaps[-1], 3600.0)) if gaps else float(step))
    n = int(math.ceil((min(times[-1] + ends[-1], t_max) - t0) / step - 1e-9))
    if n <= 0:
        return None, None
    spot: list[float | None] = [None] * n
    for t, dur in zip(times, ends, strict=True):
        a = max(int(math.ceil((t - t0) / step - 1e-9)), 0)
        b = min(int(math.ceil((t + dur - t0) / step - 1e-9)), n)
        for k in range(a, b):
            spot[k] = data[t] * factor
    slots = [t0 + k * step for k in range(n)]
    extra = _program_values(program or [], t0, slots)
    mul = 1 + vat_pct / 100
    total = [
        None if s is None else round((s + adder + x) * mul, 3)
        for s, x in zip(spot, extra, strict=True)
    ]
    spot_r = [None if s is None else round(s, 3) for s in spot]
    return (
        {"t0": t0, "step": step, "v": total},
        {"t0": t0, "step": step, "v": spot_r},
    )


def flat(price: float, now: float, hours: float = 48.0, step: int = 3600) -> Series:
    """A constant series from local midnight of ``now`` (a hand-set price in a simulation)."""
    t0 = midnight(now)
    n = max(int(math.ceil((now + hours * 3600 - t0) / step)), 1)
    return {"t0": t0, "step": step, "v": [round(float(price), 3)] * n}


def normalize(value: Any, parse_time: ParseTime = parse_iso, factor: float = 1.0) -> Series | None:
    """A compact series (checked and copied) or a raw entry list (evcc ``rates``, a provider
    list; values times ``factor``, taken from the first entry on); else None."""
    if isinstance(value, Mapping):
        try:
            t0, step = float(value["t0"]), int(value["step"])
            raw = value["v"]
        except (KeyError, TypeError, ValueError):
            return None
        if step <= 0 or not isinstance(raw, list):
            return None
        return {"t0": t0, "step": step, "v": [_num(v) for v in raw]}
    if isinstance(value, list):
        pts = points(value, parse_time)
        if not pts:
            return None
        step = _step([t for t, _ in pts])
        t0 = pts[0][0] - pts[0][0] % step
        n = int(math.ceil((pts[-1][0] - t0) / step)) + 1
        v: list[float | None] = [None] * n
        for t, x in pts:
            k = int((t - t0) // step)
            if 0 <= k < n:
                v[k] = round(x * factor, 3)
        return {"t0": t0, "step": step, "v": v}
    return None


def at(series: Series | None, t: float) -> float | None:
    """Price of the slot containing ``t``; None outside the series or for a hole."""
    if not series:
        return None
    k = int(math.floor((t - series["t0"]) / series["step"]))
    v = series["v"]
    return v[k] if 0 <= k < len(v) else None


def end(series: Series | None) -> float:
    """End of the last slot with a price (``t0`` without any)."""
    if not series:
        return 0.0
    v = series["v"]
    last = max((k for k, x in enumerate(v) if x is not None), default=-1)
    return float(series["t0"] + (last + 1) * series["step"])


def chunks(
    series: Series | None, slot_s: float, t_from: float, t_to: float
) -> list[tuple[float, float, float | None]]:
    """``(start, end, mean price)`` of the planning chunks of ``slot_s`` (at least the series
    step) from the chunk containing ``t_from`` to ``t_to`` (the last one clipped), aligned to
    the series start; the mean is None when a slot inside is missing."""
    if t_to <= t_from:
        return []
    step = float(series["step"]) if series else 3600.0
    base = float(series["t0"]) if series else 0.0
    size = max(float(slot_s), step)
    start = base + math.floor((t_from - base) / size) * size
    out: list[tuple[float, float, float | None]] = []
    while start < t_to - 1e-6:
        stop = min(start + size, t_to)
        vals = []
        t = start
        while t < stop - 1e-6:
            vals.append(at(series, t))
            t += step
        mean = None if not vals or any(v is None for v in vals) else math.fsum(vals) / len(vals)  # type: ignore[arg-type]
        out.append((start, stop, mean))
        start += size
    return out


def day_stats(series: Series | None, now: float) -> tuple[float | None, float | None, float | None]:
    """``(min, max, mean)`` of the known prices of the local day of ``now``."""
    if not series:
        return None, None, None
    a, b = midnight(now), midnight(now, 1)
    step = series["step"]
    vals = [
        x for k, x in enumerate(series["v"]) if x is not None and a <= series["t0"] + k * step < b
    ]
    if not vals:
        return None, None, None
    return min(vals), max(vals), round(math.fsum(vals) / len(vals), 3)


def has_tomorrow(series: Series | None, now: float) -> bool:
    """Tomorrow's prices are there: known up to at least the last hour of tomorrow."""
    return end(series) >= midnight(now, 2) - 3600


def replay_inputs(
    samples: Sequence[tuple[float, float | None]],
    t0: float,
    t1: float,
    unit: str,
    known_until: float,
    publish_hour: float = 13.0,
) -> list[tuple[float, Any]]:
    """``PRICES`` input for a backtest from the recorded current-price states, with realistic
    knowledge: at every local midnight and at ``publish_hour`` the block gets the recorded slot
    prices from local midnight to the end of today, plus tomorrow from ``publish_hour`` on,
    never beyond ``known_until``. Values are ``(points, unit)`` like a live fetch."""
    clean = [(t, v) for t, v in samples if v is not None]
    if not clean:
        return [(t0, None)]
    step = _step([t for t, _ in clean])
    times = [t for t, _ in clean]

    def value_at(t: float) -> float | None:
        i = bisect.bisect_right(times, t) - 1
        return clean[i][1] if i >= 0 else None

    out: list[tuple[float, Any]] = []
    t = t0
    while t <= t1:
        today = midnight(t)
        publish = today + publish_hour * 3600  # DST days: close enough for a backtest
        until = midnight(t, 2) if t >= publish else midnight(t, 1)
        stop = min(until, known_until)
        pts: list[Point] = []
        s = today
        while s < stop:
            v = value_at(s + step / 2)  # the sensor switches a little after the slot start
            if v is not None:
                pts.append((s, v))
            s += step
        out.append((t, (pts, unit) if pts else None))
        nxt = [x for x in (publish, midnight(t, 1)) if x > t]
        t = min(nxt)
    return out
