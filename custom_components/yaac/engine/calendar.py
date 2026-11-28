"""Wall-clock helpers for time-of-day blocks: site (time zone, location), day lists,
switching times and the sun position. HA-free; the HA layer calls ``configure``."""

from __future__ import annotations

import math
import time
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta, tzinfo
from typing import Any

DAY_NAMES = {
    "mo": 0, "mon": 0, "montag": 0, "monday": 0,
    "di": 1, "tu": 1, "tue": 1, "dienstag": 1, "tuesday": 1,
    "mi": 2, "we": 2, "wed": 2, "mittwoch": 2, "wednesday": 2,
    "do": 3, "th": 3, "thu": 3, "donnerstag": 3, "thursday": 3,
    "fr": 4, "fri": 4, "freitag": 4, "friday": 4,
    "sa": 5, "sat": 5, "samstag": 5, "saturday": 5,
    "so": 6, "su": 6, "sun": 6, "sonntag": 6, "sunday": 6,
}  # fmt: skip
ALL_DAYS = frozenset(range(7))
#: sun elevation at sunrise/sunset (refraction + radius)
HORIZON = -0.833
Point = tuple[frozenset[int], tuple[int, int], Any]
#: wake up at least this often, so DST changes and clock jumps are picked up
MAX_SLEEP = 3600.0


@dataclass
class Site:
    tz: tzinfo = UTC
    lat: float = 0.0
    lon: float = 0.0


SITE = Site()


def configure(tz: tzinfo | None = None, lat: float | None = None, lon: float | None = None) -> None:
    if tz is not None:
        SITE.tz = tz
    if lat is not None:
        SITE.lat = float(lat)
    if lon is not None:
        SITE.lon = float(lon)


def wall(clock: Any) -> float:
    """Epoch seconds of ``clock`` (``wall()`` if it has one, else ``now()``, else system time)."""
    if clock is None:
        return time.time()
    fn = getattr(clock, "wall", None) or clock.now
    return float(fn())


def local(ts: float) -> datetime:
    return datetime.fromtimestamp(ts, SITE.tz)


def parse_days(text: str) -> frozenset[int]:
    """``"Mo-Fr"``, ``"Sa,So"``, ``"Fr-Mo"`` (wraps); empty = every day. Raises ValueError."""
    text = (text or "").strip().lower()
    if not text or text in ("*", "täglich", "daily", "mo-so", "mon-sun"):
        return ALL_DAYS
    days: set[int] = set()
    for part in text.replace(";", ",").split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            ends = [p.strip() for p in part.split("-", 1)]
            if not all(e in DAY_NAMES for e in ends):
                raise ValueError(f"unknown days {part!r}")
            d, b = DAY_NAMES[ends[0]], DAY_NAMES[ends[1]]
            while True:
                days.add(d)
                if d == b:
                    break
                d = (d + 1) % 7
        elif part in DAY_NAMES:
            days.add(DAY_NAMES[part])
        else:
            raise ValueError(f"unknown day {part!r}")
    return frozenset(days)


def parse_time(text: str) -> tuple[int, int]:
    """``"6"``, ``"06:30"`` -> (hour, minute). ``"24:00"`` is not allowed. Raises ValueError."""
    raw = str(text).strip()
    h, _, m = raw.partition(":")
    hour, minute = int(h), int(m or 0)
    if not (0 <= hour < 24 and 0 <= minute < 60):
        raise ValueError(f"bad time {raw!r}")
    return hour, minute


def at(day: date, hm: tuple[int, int]) -> float:
    """Epoch seconds of local ``hm`` on ``day`` (skipped DST times land after the gap)."""
    naive = datetime(day.year, day.month, day.day, hm[0], hm[1])
    return naive.replace(tzinfo=SITE.tz).timestamp()


def parse_program(text: str) -> list[Point]:
    """``"Mo-Fr 06:30=21; Sa,So 08:00=21; 22:00=18"`` -> [(days, (h, m), value)]."""
    out = []
    for entry in (text or "").replace("\n", ";").split(";"):
        entry = entry.strip()
        if not entry:
            continue
        left, sep, value = entry.partition("=")
        if not sep:
            raise ValueError(f"missing '=' in {entry!r}")
        parts = left.split()
        if not parts:
            raise ValueError(f"missing time in {entry!r}")
        try:
            val = float(value.strip().replace(",", "."))
        except ValueError as err:
            raise ValueError(f"bad value in {entry!r}") from err
        out.append((parse_days(" ".join(parts[:-1])), parse_time(parts[-1]), val))
    return out


def occurrences(points: list[Point], start: date, n_days: int) -> Iterator[tuple[float, Any]]:
    """Sorted switching instants ``(ts, value)`` on ``n_days`` days from ``start``."""
    items = []
    for i in range(n_days):
        day = start + timedelta(days=i)
        for idx, (days, hm, value) in enumerate(points):
            if day.weekday() in days:
                items.append((at(day, hm), idx, value))
    for ts, _, value in sorted(items):
        yield ts, value


# -- sun ----------------------------------------------------------------------


def sun_position(ts: float, lat: float, lon: float) -> tuple[float, float]:
    """(elevation, azimuth) in degrees; azimuth from north clockwise (90 = east, 180 = south).

    Low-precision almanac, ~0.1°."""
    d = ts / 86400.0 + 2440587.5 - 2451545.0
    g = math.radians((357.529 + 0.98560028 * d) % 360)
    q = (280.459 + 0.98564736 * d) % 360
    ecl_lon = math.radians((q + 1.915 * math.sin(g) + 0.020 * math.sin(2 * g)) % 360)
    eps = math.radians(23.439 - 0.00000036 * d)
    ra = math.atan2(math.cos(eps) * math.sin(ecl_lon), math.cos(ecl_lon))
    dec = math.asin(math.sin(eps) * math.sin(ecl_lon))
    gmst = (18.697374558 + 24.06570982441908 * d) % 24
    ha = math.radians(gmst * 15 + lon) - ra
    phi = math.radians(lat)
    s = math.sin(phi) * math.sin(dec) + math.cos(phi) * math.cos(dec) * math.cos(ha)
    elev = math.degrees(math.asin(max(-1.0, min(1.0, s))))
    az = math.atan2(-math.sin(ha), math.tan(dec) * math.cos(phi) - math.sin(phi) * math.cos(ha))
    return elev, math.degrees(az) % 360


def sun_elevation(ts: float, lat: float, lon: float) -> float:
    """Sun elevation in degrees (low-precision almanac, ~0.1°)."""
    return sun_position(ts, lat, lon)[0]


def sun_events(day: date, lat: float, lon: float) -> tuple[float | None, float | None]:
    """(sunrise, sunset) epoch seconds of local ``day``; None if the sun does not cross."""
    t0 = datetime(day.year, day.month, day.day).replace(tzinfo=SITE.tz).timestamp()
    t1 = (
        datetime.combine(day + timedelta(days=1), datetime.min.time())
        .replace(tzinfo=SITE.tz)
        .timestamp()
    )
    step = 600.0
    rise = sett = None

    def f(t: float) -> float:
        return sun_elevation(t, lat, lon) - HORIZON

    t, prev = t0, f(t0)
    while t < t1:
        nt = min(t + step, t1)
        cur = f(nt)
        if (prev < 0) != (cur < 0):
            a, b, fa = t, nt, prev
            for _ in range(30):
                m = (a + b) / 2
                fm = f(m)
                if (fa < 0) == (fm < 0):
                    a, fa = m, fm
                else:
                    b = m
            x = (a + b) / 2
            if prev < 0 and rise is None:
                rise = x
            elif prev >= 0:
                sett = x
        t, prev = nt, cur
    return rise, sett
