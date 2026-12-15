"""Time-of-day blocks: clock, time window, weekly schedule, sun. They read the wall clock
(``engine.calendar``) and wake themselves at the next change (at least hourly, for DST)."""

from __future__ import annotations

from collections.abc import Callable
from datetime import timedelta
from typing import Any

from ..engine import calendar as cal
from ..engine.types import PortType, Value
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL


class _Daytime(Block):
    def now(self) -> float:
        return cal.wall(self.clock)

    def wake_at(self, now: float, ts: float | None) -> None:
        delay = cal.MAX_SLEEP if ts is None else min(max(ts - now, 0.0), cal.MAX_SLEEP)
        self.schedule(delay + 0.001)

    def program_value(self, points: list[cal.Point]) -> Value:
        """Value of the last switching point at or before now; wakes at the next one."""
        now = self.now()
        start = cal.local(now).date() - timedelta(days=8)
        value: Value = None
        nxt = None
        for ts, v in cal.occurrences(points, start, 17):
            if ts <= now:
                value = v
            else:
                nxt = ts
                break
        self.wake_at(now, nxt)
        return value


def _err(fn: Callable[[Any], Any], arg: Any) -> list[str]:
    try:
        fn(arg)
    except (ValueError, TypeError) as err:
        return [str(err)]
    return []


def _hours(ts: float | None) -> float | None:
    if ts is None:
        return None
    t = cal.local(ts)
    return round(t.hour + t.minute / 60 + t.second / 3600, 4)


@register("CLOCK", "timer", "CLOCK")
class Clock(_Daytime):
    """Local time: HOUR as decimal hours (6.5 = 06:30), WDAY 1 = Monday … 7 = Sunday."""

    outputs = {"HOUR": R, "WDAY": R, "WEEKEND": B}
    params = {"step_s": 60.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.now()
        t = cal.local(now)
        step = max(float(self.p.get("step_s") or 60), 1.0)
        self.wake_at(now, now + step - (now % step))
        return {"HOUR": _hours(now), "WDAY": float(t.isoweekday()), "WEEKEND": t.weekday() >= 5}


@register("TIME_WINDOW", "timer", "TIME")
class TimeWindow(_Daytime):
    """Q is true from ON to OFF on the given days; OFF before ON runs over midnight."""

    outputs = {"Q": B}
    params = {"ON": "06:00", "OFF": "22:00", "DAYS": ""}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return (
            _err(cal.parse_time, params.get("ON"))
            + _err(cal.parse_time, params.get("OFF"))
            + _err(cal.parse_days, params.get("DAYS", ""))
        )

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        on, off = cal.parse_time(self.p["ON"]), cal.parse_time(self.p["OFF"])
        days = cal.parse_days(self.p.get("DAYS", ""))
        points: list[cal.Point]
        if on == off:  # whole day on the given days
            points = [(days, on, True), (cal.ALL_DAYS - days, on, False)]
        elif off < on:  # OFF belongs to the day after ON
            points = [(days, on, True), (frozenset((d + 1) % 7 for d in days), off, False)]
        else:
            points = [(days, on, True), (days, off, False)]
        return {"Q": bool(self.program_value(points))}


@register("SCHEDULE", "timer", "PROG")
class Schedule(_Daytime):
    """Weekly program: each switching point sets OUT from its time on, e.g. ``Mo-Fr 06:30=21``."""

    outputs = {"OUT": R, "Q": B}
    params = {"PROGRAM": "Mo-Fr 06:00=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0"}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return _err(cal.parse_program, params.get("PROGRAM", ""))

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        value = self.program_value(cal.parse_program(self.p.get("PROGRAM", "")))
        if value is None:
            return {"OUT": None, "Q": None}
        return {"OUT": value, "Q": value != 0}


@register("SUN", "timer", "SUN")
class Sun(_Daytime):
    """DAY is true from sunrise to sunset (each shifted by minutes); ELEV = sun elevation,
    AZ = azimuth (0 = north, 90 = east, 180 = south, 270 = west)."""

    outputs = {"DAY": B, "ELEV": R, "AZ": R, "RISE": R, "SET": R}
    params = {"RISE_OFFSET_MIN": 0.0, "SET_OFFSET_MIN": 0.0, "step_s": 300.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.now()
        lat, lon = cal.SITE.lat, cal.SITE.lon
        elev, az = cal.sun_position(now, lat, lon)
        rise, sett = cal.sun_events(cal.local(now).date(), lat, lon)
        r_off = float(self.p.get("RISE_OFFSET_MIN") or 0) * 60
        s_off = float(self.p.get("SET_OFFSET_MIN") or 0) * 60
        if rise is None and sett is None:  # polar day/night
            day = elev > cal.HORIZON
            edges: list[float] = []
        else:
            a = rise + r_off if rise is not None else float("-inf")
            b = sett + s_off if sett is not None else float("inf")
            day = a <= now < b
            edges = [t for t in (a, b) if now < t < float("inf")]
        step = max(float(self.p.get("step_s") or 300), 10.0)
        self.wake_at(now, min([now + step - (now % step), *edges]))
        return {
            "DAY": day,
            "ELEV": round(elev, 2),
            "AZ": round(az, 1),
            "RISE": _hours(rise),
            "SET": _hours(sett),
        }


# debug recording (engine/trace.py)
Clock.debug_record = "coarse"
Sun.debug_record = "coarse"
