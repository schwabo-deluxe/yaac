"""Hourly series helpers for FORECAST (HA-free): request, hourly means, aggregation."""

from __future__ import annotations

import math
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from . import calendar as cal

HOUR = 3600.0
FUNCTIONS = ("mean", "median", "min", "max", "sum")
#: ``until`` options of FORECAST: "" = hours_ahead only, "midnight" = also end at local midnight
UNTIL = ("", "midnight")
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
#: attributes holding energies per period (Wh): sub-hourly values are summed per hour, not
#: averaged (Open-Meteo Solar Forecast ``wh_period`` at 15 min -> Wh per hour)
SUM_ATTRIBUTES = ("wh_period",)
#: time and value keys of series entries; the extra ones serve price lists (``prices``):
#: Tibber/EPEX ``start_time``, ``from``, aWATTar ``start_timestamp`` (ms), ENTSO-e ``time``;
#: values ``price``/``price_per_kwh``/``total``/``marketprice``
_TIME_KEYS = (
    "datetime", "period_start", "time", "start", "start_time", "startsAt", "hour", "from",
    "start_timestamp",
)  # fmt: skip
_VALUE_KEYS = (
    "value", "pv_estimate", "price", "price_per_kwh", "total", "marketprice", "price_ct_per_kwh",
)  # fmt: skip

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
    #: "midnight": the forecast also ends at the next local midnight (rest of today)
    until: str = ""


def forecast_request(p: Mapping[str, Any]) -> SeriesRequest:
    """The hourly series a FORECAST block with the params ``p`` fetches."""
    return SeriesRequest(
        entity_id=str(p.get("entity_id") or ""),
        field=str(p.get("field") or "temperature"),
        history_entity=str(p.get("history_entity") or ""),
        hours_back=max(int(float(p.get("hours_back") or 0)), 0),
        hours_ahead=max(int(float(p.get("hours_ahead") or 0)), 0),
        solar_field=str(p.get("solar_field") or ""),
        solar_factor=float(p.get("solar_factor") or 0),
        attribute=str(p.get("attribute") or ""),
        more_entities=tuple(
            e.strip() for e in str(p.get("more_entities") or "").split(",") if e.strip()
        ),
        until=str(p.get("until") or ""),
    )


def ahead_hours(req: SeriesRequest, now: float) -> int:
    """Forecast hours from the current hour: ``hours_ahead``, with ``until`` "midnight" at
    most up to the next local midnight (23:10 -> 1 hour)."""
    hours = req.hours_ahead
    if req.until == "midnight":
        start = now - now % HOUR
        midnight = cal.at(cal.local(now).date() + timedelta(days=1), (0, 0))
        hours = min(hours, max(int(math.ceil((midnight - start) / HOUR - 1e-9)), 0))
    return hours


def trim(values: list[float | None]) -> list[float | None]:
    """``values`` without trailing gaps (``None``)."""
    n = len(values)
    while n and values[n - 1] is None:
        n -= 1
    return values[:n]


def known(values: Sequence[float | None]) -> list[float]:
    """The values that are not gaps."""
    return [v for v in values if v is not None]


def hourly_means(
    samples: Sequence[tuple[float, float | None]], start: float, end: float
) -> list[float | None]:
    """Time-weighted mean per full hour in ``[start, end)``.

    ``samples`` are ``(timestamp, value)`` change points sorted by time; a sample before
    ``start`` gives the value at ``start``. ``None``/NaN marks a gap. An hour without any
    valid coverage is ``None``, so the list keeps the hour grid (index h = hour h).
    """
    out: list[float | None] = []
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
        out.append(area / covered if covered > 0 else None)
    return out


def forecast_values(
    entries: Sequence[Any],
    req: SeriesRequest,
    now: float,
    key: str,
    parse_time: Callable[[str], float | None],
    solar: bool,
) -> tuple[list[float | None], list[float]]:
    """Hourly forecast values from the current hour for ``hours_ahead`` hours.

    Returns ``(values, offsets)``: the uncorrected values and per hour the solar offset
    ``solar_factor * irradiance`` (0 without ``solar`` or factor; an entry without the
    irradiance field counts as 0 W/m²). ``solar``: weather entities only. Index h is the
    hour h after the start of the current hour; an hour without an entry is ``None`` (a gap
    never shifts later hours), trailing gaps are left out.
    """
    hours = ahead_hours(req, now)
    start = now - now % HOUR
    end = now + hours * HOUR
    out: list[float | None] = [None] * hours
    offsets: list[float] = [0.0] * hours
    for e in entries:
        if not isinstance(e, dict):
            continue
        when = parse_time(str(e.get("datetime", "")))
        v = _num(e.get(key))
        # the current hour's entry starts up to an hour before now
        if when is None or v is None or not now - HOUR < when < end:
            continue
        # the current hour's entry may start before the hour (e.g. 09:45 at 10:20): slot 0
        h = max(int(math.floor((when - start) / HOUR + 1e-6)), 0)
        if h >= hours or out[h] is not None:
            continue
        off = 0.0
        if solar and req.solar_factor and req.solar_field:
            off = req.solar_factor * (_num(e.get(req.solar_field)) or 0.0)
        out[h] = v
        offsets[h] = off
    out = trim(out)
    return out, offsets[: len(out)]


def sensor_series(attributes: Mapping[str, Any], name: str) -> Any:
    """The forecast series of a sensor: attribute ``name`` or the first known one present."""
    if name:
        return attributes.get(name)
    return next((attributes[k] for k in SERIES_ATTRIBUTES if attributes.get(k)), None)


def series_attribute(attributes: Mapping[str, Any], name: str) -> str:
    """The attribute ``sensor_series`` reads: ``name`` or the first known one present."""
    if name:
        return name
    return next((k for k in SERIES_ATTRIBUTES if attributes.get(k)), "")


def series_points(raw: Any, parse_time: Callable[[str], float | None]) -> list[tuple[float, float]]:
    """Forecast series -> ``(timestamp, value)`` points sorted by time.

    A list of dicts takes the time from the first of ``_TIME_KEYS`` present and the value from
    the first of ``_VALUE_KEYS`` (DWD, Solcast, price lists); a dict maps ISO times to values
    (Open-Meteo Solar Forecast). A number as time is epoch seconds (milliseconds above
    1e11). Unparsable entries are skipped.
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
        when: float | None
        if isinstance(t, int | float) and not isinstance(t, bool):
            when = float(t) / 1000 if t > 1e11 else float(t)
        else:
            when = parse_time(str(t)) if t is not None else None
        x = _num(v)
        if when is not None and x is not None:
            points.append((when, x))
    return sorted(points)


def hourly_buckets(
    points: Sequence[tuple[float, float]], now: float, hours: int, total: bool = False
) -> list[float | None]:
    """Mean (``total``: sum) of the points per hour from the start of the current hour,
    ``hours`` hours.

    Points are labelled with their period start, so 15-/30-minute series are averaged
    (energies per period: summed) to hours and hourly series pass through; an hour without
    points is ``None`` (the list keeps the hour grid), trailing gaps are left out.
    """
    start = now - now % HOUR
    out: list[float | None] = []
    for h in range(hours):
        a = start + h * HOUR
        vals = [v for t, v in points if a <= t < a + HOUR]
        if not vals:
            out.append(None)
        else:
            out.append(math.fsum(vals) if total else math.fsum(vals) / len(vals))
    return trim(out)


def _num(raw: Any) -> float | None:
    """Number, numeric text or compass direction (degrees); anything else -> None."""
    if isinstance(raw, bool) or raw is None:
        return None
    try:
        v = float(raw)
    except (TypeError, ValueError):
        return compass_degrees(raw)
    return None if math.isnan(v) or math.isinf(v) else v


def aggregate(raw: Sequence[float | None], function: str, angle: bool = False) -> float | None:
    """mean/median/min/max/sum of ``raw`` without its gaps (``None``); empty or unknown
    function -> None.

    ``angle``: values are directions in degrees; mean is the circular mean in [0, 360)
    (350° and 10° -> 0°), calm/opposite directions that cancel out -> None.
    """
    values = known(raw)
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
    if function == "sum":
        return math.fsum(values)
    return None


def next_refresh(now: float, step: float) -> float:
    """The next fetch after ``now`` on the clock grid of ``step`` seconds (15 min -> :00, :15,
    :30, :45; 60 min -> full hours), so a forecast hour is picked up as soon as it starts."""
    step = max(step, 60.0)
    return (now // step + 1) * step
