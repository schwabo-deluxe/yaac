"""Backtest: run a plan against recorded input series with a FakeClock. HA-free, writes nothing.

The run itself is ``sim.SimSession``; this module keeps the batch helpers (thinning, forecast).

Inputs are given per input block (IN_*, REF_IN_*, FORECAST) as ``[(t, value), ...]``, already
parsed for that block (number/bool/None; FORECAST: list of hourly values or
``(values, offsets, past)``; PRICES: ``(points, unit)``). The value at ``t0`` is
the last sample at or before ``t0``. Every block output is recorded as change points; OUT/REF_OUT
blocks record their input, and OUT blocks also the values their output gate would have written
(deadband, minimum interval, fallback).
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Any

from .series import HOUR, SeriesRequest, ahead_hours, hourly_means, next_refresh
from .sim import MAX_SPAN, Budget, ReplayResult, Sample, SimSession, replay
from .types import Value

__all__ = [
    "MAX_SPAN",
    "Budget",
    "ReplayResult",
    "Sample",
    "SimSession",
    "forecast_inputs",
    "replay",
    "thin",
]


def thin(
    points: Sequence[tuple[float, Value]], t0: float, t1: float, n: int
) -> list[tuple[float, Value]]:
    """At most ~``n`` buckets: per bucket keep first, min, max and last point (shape-preserving);
    BOOL/None keep every change, TEXT/DATA only the first and last point of a bucket."""
    if len(points) <= n * 2 or n <= 0:
        return list(points)
    width = (t1 - t0) / n
    out: list[tuple[float, Value]] = []
    bucket: list[tuple[float, Value]] = []
    current = None

    def flush() -> None:
        if not bucket:
            return
        # indices, not points: TEXT/DATA values (dict, list) are not hashable
        nums = [
            i
            for i, p in enumerate(bucket)
            if isinstance(p[1], int | float) and not isinstance(p[1], bool)
        ]
        keep = {0, len(bucket) - 1}
        if nums:
            keep.add(min(nums, key=lambda i: bucket[i][1]))  # type: ignore[arg-type,return-value]
            keep.add(max(nums, key=lambda i: bucket[i][1]))  # type: ignore[arg-type,return-value]
        elif all(p[1] is None or isinstance(p[1], bool) for p in bucket):
            # BOOL/None: keep every change inside the bucket boundaries only
            keep.update(i for i in range(1, len(bucket)) if bucket[i][1] != bucket[i - 1][1])
        out.extend(bucket[i] for i in sorted(keep))

    for pt in points:
        b = int((pt[0] - t0) // width) if width > 0 else 0
        if b != current:
            flush()
            bucket = []
            current = b
        bucket.append(pt)
    flush()
    return out


def forecast_inputs(
    samples: Sequence[tuple[float, float | None]],
    t0: float,
    t1: float,
    hours_back: float,
    hours_ahead: float,
    refresh_s: float,
    known_until: float,
    until: str = "",
) -> list[Sample]:
    """FORECAST input for a backtest with "perfect foresight": at every refresh the block gets
    the hourly means of the *measured* values ``hours_back`` before and ``hours_ahead`` after
    (``until`` "midnight": at most up to local midnight), the future limited to
    ``known_until`` (end of the recorded data). With forecast hours the value is
    ``(values, None, number of history values)``; the forecast hours start at the refresh
    time, not at the full hour (SERIES labels them with the hour start)."""
    out: list[Sample] = []
    t = t0
    step = max(refresh_s, 60.0)
    while t <= t1:
        if hours_back <= 0 and hours_ahead <= 0:  # current value
            cur = [v for ts, v in samples if ts <= t]
            out.append((t, [cur[-1]] if cur and cur[-1] is not None else None))
            t = next_refresh(t, step)
            continue
        past = hourly_means(samples, t - hours_back * HOUR, t) if hours_back > 0 else []
        hours = ahead_hours(SeriesRequest("", "", "", 0, int(hours_ahead), until=until), t)
        end = min(t + hours * HOUR, known_until)
        ahead = hourly_means(samples, t, end) if hours > 0 and end > t else []
        values = past + ahead
        value: Any = values or None
        if values and hours_ahead > 0:
            value = (values, None, len(past))
        out.append((t, value))
        t = next_refresh(t, step)
    return out
