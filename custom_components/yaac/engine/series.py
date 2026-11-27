"""Hourly series helpers for FORECAST (HA-free): request, hourly means, aggregation."""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass

HOUR = 3600.0
FUNCTIONS = ("mean", "min", "max")
# Numeric fields of HA's weather forecast entries (weather.get_forecasts).
FORECAST_FIELDS = (
    "temperature",
    "apparent_temperature",
    "dew_point",
    "humidity",
    "pressure",
    "wind_speed",
    "wind_gust_speed",
    "wind_bearing",
    "cloud_coverage",
    "uv_index",
    "precipitation",
    "precipitation_probability",
)


def is_weather(entity_id: str) -> bool:
    """Weather entity (forecast via service) vs. sensor with an hourly ``data`` attribute."""
    return entity_id.partition(".")[0] == "weather"


@dataclass(frozen=True)
class SeriesRequest:
    """Hourly values: ``hours_back`` from the recorder, ``hours_ahead`` from the forecast.

    Weather entity: forecast field ``field`` via ``weather.get_forecasts``; history from
    its attribute ``field``. Sensor (e.g. DWD): forecast from its attribute ``data``
    (``[{datetime, value}]``), history from its state; ``field`` is ignored.
    ``history_entity`` (state) overrides the history source in both cases."""

    entity_id: str
    field: str
    history_entity: str
    hours_back: int
    hours_ahead: int


def hourly_means(
    samples: Sequence[tuple[float, float | None]], start: float, end: float
) -> list[float]:
    """Time-weighted mean per full hour in ``[start, end)``.

    ``samples`` are ``(timestamp, value)`` change points sorted by time; a sample before
    ``start`` gives the value at ``start``. ``None``/NaN marks a gap. Hours without any
    valid coverage are skipped.
    """
    out: list[float] = []
    n_hours = int(math.floor((end - start) / HOUR + 1e-9))
    for h in range(n_hours):
        a, b = start + h * HOUR, start + (h + 1) * HOUR
        area = covered = 0.0
        for i, (t, v) in enumerate(samples):
            t_next = samples[i + 1][0] if i + 1 < len(samples) else end
            lo, hi = max(t, a), min(t_next, b)
            if hi <= lo or v is None or math.isnan(v):
                continue
            area += v * (hi - lo)
            covered += hi - lo
        if covered > 0:
            out.append(area / covered)
    return out


def aggregate(values: Sequence[float], function: str) -> float | None:
    """mean/min/max of ``values``; empty or unknown function -> None."""
    if not values:
        return None
    if function == "mean":
        return math.fsum(values) / len(values)
    if function == "min":
        return min(values)
    if function == "max":
        return max(values)
    return None
