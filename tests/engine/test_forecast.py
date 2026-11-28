"""FORECAST block, hourly series helpers and AVG."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.series import HOUR, SeriesRequest, aggregate, hourly_means

from .test_manager import DST, FakeIO


class ForecastIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.requests: list[SeriesRequest] = []
        self.reply: list[float] | None = None

    def fetch_hourly(
        self, request: SeriesRequest, done: Callable[[list[float] | None], None]
    ) -> None:
        self.requests.append(request)
        done(self.reply)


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
    assert forecast_values(entries, req, now, "temperature", ts, solar=True) == [30.0, 22.0, 24.0]
    assert forecast_values(entries, req, now, "temperature", ts, solar=False) == [20.0, 22.0, 24.0]
    off = SeriesRequest("weather.dwd", "temperature", "", 0, 4, "sun_irradiance", 0.0)
    assert forecast_values(entries, off, now, "temperature", ts, solar=True) == [20.0, 22.0, 24.0]
    assert forecast_values(entries, SeriesRequest("w", "temperature", "", 0, 1, "", 0.0), now,
                           "temperature", ts, solar=True) == [20.0]  # fmt: skip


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
    vals = forecast_values(entries, req, now, "wind_bearing", float, solar=False)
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
