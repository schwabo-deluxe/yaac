"""Hourly series helpers for FORECAST (HA-free): request, hourly means, aggregation."""

from __future__ import annotations

import math
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from typing import Any

HOUR = 3600.0
FUNCTIONS = ("mean", "median", "min", "max")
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
# 16-point compass rose (English letters; German O = Ost is mapped to E), clockwise from north.
_COMPASS = (
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
)  # fmt: skip
#: forecast fields that are angles in degrees (averaged on the circle)
ANGLE_FIELDS = ("wind_bearing",)


def compass_degrees(raw: Any) -> float | None:
    """Compass direction text ("SO", "nne", "W") -> degrees; anything else -> None."""
    if not isinstance(raw, str):
        return None
    text = raw.strip().upper().replace("O", "E")
    return _COMPASS.index(text) * 22.5 if text in _COMPASS else None


#: sensor attributes holding a forecast series, tried in this order when none is set:
#: DWD (``data``), Solcast (``detailedHourly``/``detailedForecast``, kW),
#: Open-Meteo Solar Forecast (``wh_period`` Wh, ``watts`` W)
SERIES_ATTRIBUTES = ("data", "detailedHourly", "detailedForecast", "wh_period", "watts")
_TIME_KEYS = ("datetime", "period_start", "time", "start")
_VALUE_KEYS = ("value", "pv_estimate")

# Irradiance fields (W/m²) of forecast entries, for the solar correction (e.g. DWD).
SOLAR_FIELDS = ("sun_irradiance",)


def is_weather(entity_id: str) -> bool:
    """Weather entity (forecast via service) vs. sensor with an hourly ``data`` attribute."""
    return entity_id.partition(".")[0] == "weather"


@dataclass(frozen=True)
class SeriesRequest:
    """Hourly values: ``hours_back`` from the recorder, ``hours_ahead`` from the forecast.

    Weather entity: forecast field ``field`` via ``weather.get_forecasts``; history from
    its attribute ``field``. Sensor: forecast from its attribute ``attribute`` (empty = the
    first of SERIES_ATTRIBUTES present), merged with the same attribute of ``more_entities``
    (e.g. Solcast/Open-Meteo split the days over several sensors), averaged per hour;
    history from its state; ``field`` is ignored.
    ``history_entity`` (state) overrides the history source in both cases.

    ``solar_factor`` != 0 adds ``solar_factor * <solar_field>`` (irradiance in W/m²) to each
    forecast hour of a weather entity, e.g. 0.0125 K per W/m² turns 20 °C at 800 W/m² into
    30 °C. History hours and sensors stay uncorrected."""

    entity_id: str
    field: str
    history_entity: str
    hours_back: int
    hours_ahead: int
    solar_field: str = ""
    solar_factor: float = 0.0
    attribute: str = ""
    more_entities: tuple[str, ...] = ()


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


def forecast_values(
    entries: Sequence[Any],
    req: SeriesRequest,
    now: float,
    key: str,
    parse_time: Callable[[str], float | None],
    solar: bool,
) -> tuple[list[float], list[float]]:
    """Hourly forecast values from ``now`` (current hour included) for ``hours_ahead`` hours.

    Returns ``(values, offsets)``: the uncorrected values and per hour the solar offset
    ``solar_factor * irradiance`` (0 without ``solar`` or factor; an entry without the
    irradiance field counts as 0 W/m²). ``solar``: weather entities only.
    """
    end = now + req.hours_ahead * HOUR
    out: list[float] = []
    offsets: list[float] = []
    for e in entries:
        if not isinstance(e, dict):
            continue
        when = parse_time(str(e.get("datetime", "")))
        v = _num(e.get(key))
        # the current hour's entry starts up to an hour before now
        if when is None or v is None or not now - HOUR < when < end:
            continue
        off = 0.0
        if solar and req.solar_factor and req.solar_field:
            off = req.solar_factor * (_num(e.get(req.solar_field)) or 0.0)
        out.append(v)
        offsets.append(off)
    return out[: req.hours_ahead], offsets[: req.hours_ahead]


def sensor_series(attributes: Mapping[str, Any], name: str) -> Any:
    """The forecast series of a sensor: attribute ``name`` or the first known one present."""
    if name:
        return attributes.get(name)
    return next((attributes[k] for k in SERIES_ATTRIBUTES if attributes.get(k)), None)


def series_points(raw: Any, parse_time: Callable[[str], float | None]) -> list[tuple[float, float]]:
    """Forecast series -> ``(timestamp, value)`` points sorted by time.

    A list of dicts takes the time from datetime/period_start/time/start and the value from
    value/pv_estimate (DWD, Solcast); a dict maps ISO times to values (Open-Meteo Solar
    Forecast). Unparsable entries are skipped.
    """
    items: list[tuple[Any, Any]] = []
    if isinstance(raw, Mapping):
        items = list(raw.items())
    elif isinstance(raw, list):
        for e in raw:
            if isinstance(e, Mapping):
                t = next((e[k] for k in _TIME_KEYS if k in e), None)
                v = next((e[k] for k in _VALUE_KEYS if k in e), None)
                items.append((t, v))
    points: list[tuple[float, float]] = []
    for t, v in items:
        when = parse_time(str(t)) if t is not None else None
        x = _num(v)
        if when is not None and x is not None:
            points.append((when, x))
    return sorted(points)


def hourly_buckets(points: Sequence[tuple[float, float]], now: float, hours: int) -> list[float]:
    """Mean of the points per hour from the start of the current hour, ``hours`` hours.

    Points are labelled with their period start, so 15-/30-minute series are averaged to
    hours and hourly series pass through; hours without points are skipped.
    """
    start = now - now % HOUR
    out: list[float] = []
    for h in range(hours):
        a = start + h * HOUR
        vals = [v for t, v in points if a <= t < a + HOUR]
        if vals:
            out.append(math.fsum(vals) / len(vals))
    return out


def _num(raw: Any) -> float | None:
    """Number, numeric text or compass direction (degrees); anything else -> None."""
    if isinstance(raw, bool) or raw is None:
        return None
    try:
        v = float(raw)
    except (TypeError, ValueError):
        return compass_degrees(raw)
    return None if math.isnan(v) or math.isinf(v) else v


def aggregate(values: Sequence[float], function: str, angle: bool = False) -> float | None:
    """mean/median/min/max of ``values``; empty or unknown function -> None.

    ``angle``: values are directions in degrees; mean is the circular mean in [0, 360)
    (350° and 10° -> 0°), calm/opposite directions that cancel out -> None.
    """
    if not values:
        return None
    if function == "mean" and angle:
        x = math.fsum(math.cos(math.radians(v)) for v in values)
        y = math.fsum(math.sin(math.radians(v)) for v in values)
        if math.hypot(x, y) < 1e-9 * len(values):
            return None
        return round(math.degrees(math.atan2(y, x)), 9) % 360.0
    if function == "mean":
        return math.fsum(values) / len(values)
    if function == "median":
        ordered = sorted(values)
        mid = len(ordered) // 2
        return ordered[mid] if len(ordered) % 2 else (ordered[mid - 1] + ordered[mid]) / 2
    if function == "min":
        return min(values)
    if function == "max":
        return max(values)
    return None


def next_refresh(now: float, step: float) -> float:
    """The next fetch after ``now`` on the clock grid of ``step`` seconds (15 min -> :00, :15,
    :30, :45; 60 min -> full hours), so a forecast hour is picked up as soon as it starts."""
    step = max(step, 60.0)
    return (now // step + 1) * step
