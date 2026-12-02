"""FORECAST block, hourly series helpers and AVG."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.manager import Manager, forecast_request
from custom_components.yaac.engine.series import HOUR, SeriesRequest, aggregate, hourly_means

from .test_manager import DST, FakeIO


class ForecastIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.requests: list[SeriesRequest] = []
        self.reply: list[float] | None = None
        self.offsets: list[float] | None = None

    def fetch_hourly(
        self,
        request: SeriesRequest,
        done: Callable[[list[float] | None, list[float] | None], None],
    ) -> None:
        self.requests.append(request)
        done(self.reply, self.offsets)


def forecast_plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "f",
        "enabled": True,
        "blocks": [
            {"id": "fc", "type": "FORECAST", "params": {"entity_id": "weather.dwd", **params}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [{"from": ["fc", "OUT"], "to": ["o", "IN"]}],
    }


def test_hourly_means_time_weighted_and_gaps() -> None:
    # 0..30 min: 10, 30..60 min: 20 -> 15; second hour unavailable; third hour 5 (value from before)
    samples = [(-100.0, 10.0), (1800.0, 20.0), (HOUR, None), (2 * HOUR, 5.0)]
    assert hourly_means(samples, 0.0, 3 * HOUR) == [15.0, 5.0]
    assert hourly_means([], 0.0, HOUR) == []


def test_aggregate() -> None:
    assert aggregate([1.0, 2.0, 6.0], "mean") == 3.0
    assert aggregate([1.0, 2.0, 6.0], "min") == 1.0
    assert aggregate([1.0, 2.0, 6.0], "max") == 6.0
    assert aggregate([1.0, 2.0, 6.0], "median") == 2.0
    assert aggregate([6.0, 1.0, 2.0, 10.0], "median") == 4.0
    assert aggregate([], "mean") is None
    assert aggregate([1.0], "mode") is None


def test_forecast_fetches_periodically_and_holds_on_failure() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    io.reply = [10.0, 20.0, 30.0]
    mgr.load([forecast_plan(hours_back=12, hours_ahead=6, refresh_min=30)])
    mgr.start()
    clock.advance(0)
    assert io.requests == [SeriesRequest("weather.dwd", "temperature", "", 12, 6, "sun_irradiance")]
    rt = mgr.get("f").runtime
    assert rt is not None
    assert (rt.get_output("fc"), rt.get_output("fc", "N"), rt.get_output("fc", "VALID")) == (
        20.0,
        3.0,
        True,
    )
    assert io.writes[-1] == (DST, "", 20.0)

    io.reply = None  # fetch fails: OUT holds, VALID false
    clock.advance(30 * 60)
    assert len(io.requests) == 2
    assert (rt.get_output("fc"), rt.get_output("fc", "VALID")) == (20.0, False)

    mgr.stop()
    clock.advance(3 * HOUR)
    assert len(io.requests) == 2


def test_forecast_function_param() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    io.reply = [10.0, 20.0, 30.0]
    mgr.load([forecast_plan(function="max")])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None and rt.get_output("fc") == 30.0
    io.reply = [10.0, 11.0, 30.0]
    mgr.load([forecast_plan(function="median")])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None and rt.get_output("fc") == 11.0


def test_forecast_rejects_unknown_function() -> None:
    errors = validate(Plan.from_dict(forecast_plan(function="mode")))
    assert any("function" in e for e in errors)


@pytest.mark.parametrize(("n", "vals", "expected"), [(2, [1, 3], 2.0), (4, [1, 2, 3, 6], 3.0)])
def test_avg(n: int, vals: list[float], expected: float) -> None:
    from custom_components.yaac.blocks.base import REGISTRY

    cls = REGISTRY["AVG"]
    block = cls("a", {"n_inputs": n}, lambda s: None)
    assert block.execute({f"IN{i + 1}": v for i, v in enumerate(vals)}, 0.0) == {"OUT": expected}


def test_forecast_values_solar_correction() -> None:
    from custom_components.yaac.engine.series import forecast_values

    now = 10 * HOUR
    entries = [
        {"datetime": str(9 * HOUR), "temperature": 18.0, "sun_irradiance": 0},  # before now
        {"datetime": str(now - 1800), "temperature": 20.0, "sun_irradiance": 800},  # current
        {"datetime": str(now + HOUR), "temperature": 22.0},  # no irradiance -> 0 W/m²
        {"datetime": str(now + 2 * HOUR), "temperature": 24.0, "sun_irradiance": "x"},
        {"datetime": str(now + 3 * HOUR), "temperature": None, "sun_irradiance": 500},
        {"datetime": str(now + 9 * HOUR), "temperature": 1.0, "sun_irradiance": 500},  # too far
        "junk",
    ]
    ts = lambda raw: float(raw) if raw else None  # noqa: E731
    req = SeriesRequest("weather.dwd", "temperature", "", 0, 4, "sun_irradiance", 0.0125)
    base = [20.0, 22.0, 24.0]
    assert forecast_values(entries, req, now, "temperature", ts, solar=True) == (
        base,
        [10.0, 0.0, 0.0],
    )
    assert forecast_values(entries, req, now, "temperature", ts, solar=False) == (base, [0.0] * 3)
    off = SeriesRequest("weather.dwd", "temperature", "", 0, 4, "sun_irradiance", 0.0)
    assert forecast_values(entries, off, now, "temperature", ts, solar=True) == (base, [0.0] * 3)
    assert forecast_values(entries, SeriesRequest("w", "temperature", "", 0, 1, "", 0.0), now,
                           "temperature", ts, solar=True) == ([20.0], [0.0])  # fmt: skip


def test_forecast_request_carries_solar_params() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    mgr.load([forecast_plan(solar_factor=0.01, solar_field="sun_irradiance")])
    mgr.start()
    clock.advance(0)
    assert io.requests[-1].solar_factor == 0.01
    assert io.requests[-1].solar_field == "sun_irradiance"


def test_compass_directions_and_circular_mean() -> None:
    from custom_components.yaac.engine.series import compass_degrees, forecast_values

    assert [compass_degrees(x) for x in ("N", "SO", "se", "NNO", "WSW", " O ")] == [
        0.0, 135.0, 135.0, 22.5, 247.5, 90.0,
    ]  # fmt: skip
    assert compass_degrees("north") is None and compass_degrees(90) is None
    now = 10 * HOUR
    entries = [
        {"datetime": str(now + h * HOUR), "wind_bearing": v}
        for h, v in enumerate(("NW", 350.0, "10", "N", "x"))
    ]
    req = SeriesRequest("weather.dwd", "wind_bearing", "", 0, 5)
    vals, _ = forecast_values(entries, req, now, "wind_bearing", float, solar=False)
    assert vals == [315.0, 350.0, 10.0, 0.0]
    assert aggregate([350.0, 10.0], "mean", angle=True) == 0.0
    assert aggregate([80.0, 100.0], "mean", angle=True) == 90.0
    assert aggregate([0.0, 180.0], "mean", angle=True) is None  # cancel out
    assert aggregate([350.0, 10.0], "mean") == 180.0


def test_forecast_wind_bearing_mean_on_the_circle() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    io.reply = [350.0, 10.0, 20.0, 340.0]
    mgr.load([forecast_plan(field="wind_bearing", hours_ahead=4)])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None and rt.get_output("fc") == 0.0


def test_sensor_series_formats_and_hourly_buckets() -> None:
    from custom_components.yaac.engine.series import hourly_buckets, sensor_series, series_points

    ts = lambda raw: float(raw) if raw.replace(".", "").isdigit() else None  # noqa: E731
    dwd = {"data": [{"datetime": "3600", "value": 5}, {"datetime": "x", "value": 1}]}
    solcast = {
        "detailedForecast": [{"period_start": "0", "pv_estimate": 9}],
        "detailedHourly": [
            {"period_start": "3600", "pv_estimate": 1.5, "pv_estimate10": 0.5},
            {"period_start": "0", "pv_estimate": "0.5"},
        ],
    }
    om = {"wh_period": {"0": 100, "1800": 300, "3600": None}, "watts": {"0": 1}}
    assert series_points(sensor_series(dwd, ""), ts) == [(3600.0, 5.0)]
    assert series_points(sensor_series(solcast, ""), ts) == [(0.0, 0.5), (3600.0, 1.5)]
    assert series_points(sensor_series(solcast, "detailedForecast"), ts) == [(0.0, 9.0)]
    assert series_points(sensor_series(om, ""), ts) == [(0.0, 100.0), (1800.0, 300.0)]
    assert sensor_series({"other": 1}, "") is None and series_points(None, ts) == []
    # 15-minute values -> hourly means from the start of the current hour; empty hours skipped
    pts = [(0.0, 1.0), (900.0, 3.0), (HOUR, 5.0), (3 * HOUR, 7.0), (9 * HOUR, 1.0)]
    assert hourly_buckets(pts, 1800.0, 4) == [2.0, 5.0, 7.0]
    assert hourly_buckets(pts, HOUR + 10, 1) == [5.0]


def test_forecast_request_carries_sensor_params() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    mgr.load([forecast_plan(attribute="detailedHourly", more_entities=" sensor.b , ,sensor.c")])
    mgr.start()
    clock.advance(0)
    assert io.requests[-1].attribute == "detailedHourly"
    assert io.requests[-1].more_entities == ("sensor.b", "sensor.c")


def test_forecast_outputs_with_and_without_sun() -> None:
    clock, io = FakeClock(), ForecastIO()
    mgr = Manager(clock, io)
    io.reply, io.offsets = [10.0, 20.0, 30.0, 0.0], [0.0, 3.0, 6.0, 1.0]
    mgr.load([forecast_plan(solar_factor=0.01)])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None
    out = {p: rt.get_output("fc", p) for p in ("OUT", "BASE", "SUN")}
    assert out == {"OUT": 17.5, "BASE": 15.0, "SUN": 2.5}
    io.reply = None  # failure: all three hold
    clock.advance(3600)
    assert {p: rt.get_output("fc", p) for p in ("OUT", "BASE", "SUN")} == out
    assert rt.get_output("fc", "VALID") is False
    # median: SUN is the shift of the result, not the median of the offsets
    io.reply, io.offsets = [10.0, 11.0, 30.0], [0.0, 0.0, 5.0]
    mgr.load([forecast_plan(function="median")])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None
    assert [rt.get_output("fc", p) for p in ("OUT", "BASE", "SUN")] == [11.0, 11.0, 0.0]
    # no offsets (plain list, e.g. replay): SUN 0
    io.reply, io.offsets = [4.0, 6.0], None
    clock.advance(3600)
    assert [rt.get_output("fc", p) for p in ("OUT", "BASE", "SUN")] == [5.0, 5.0, 0.0]


def test_forecast_request_from_params() -> None:
    req = forecast_request(
        {
            "entity_id": "weather.w",
            "field": "",
            "hours_back": "2.7",
            "hours_ahead": -3,
            "solar_factor": 0.5,
            "more_entities": " sensor.a, ,sensor.b ",
        }
    )
    assert req == SeriesRequest(
        entity_id="weather.w",
        field="temperature",
        history_entity="",
        hours_back=2,
        hours_ahead=0,
        solar_field="",
        solar_factor=0.5,
        attribute="",
        more_entities=("sensor.a", "sensor.b"),
    )


def test_forecast_refresh_on_the_clock_grid() -> None:
    """After the first fetch at the start, fetches follow the clock: 15 min -> :00, :15, ..."""
    clock, io = FakeClock(10 * HOUR + 7 * 60), ForecastIO()  # start 10:07
    mgr = Manager(clock, io)
    mgr.load([forecast_plan(hours_back=0, hours_ahead=1, refresh_min=15)])
    mgr.start()
    clock.advance(0)
    assert len(io.requests) == 1
    clock.advance(7 * 60)  # 10:14
    assert len(io.requests) == 1
    clock.advance(60)  # 10:15
    assert len(io.requests) == 2
    clock.advance(15 * 60)  # 10:30
    assert len(io.requests) == 3
