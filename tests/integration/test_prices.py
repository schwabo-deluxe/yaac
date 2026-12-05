"""PRICES fetch through HassIO: Tibber and Nord Pool actions (faked), attribute sensors."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.yaac.engine import prices as pr
from custom_components.yaac.ha_io import HassIO


def _midnight() -> Any:
    return dt_util.start_of_local_day()


async def _fetch(hass: HomeAssistant, req: pr.PriceRequest) -> Any:
    got: list[Any] = []
    HassIO(hass).fetch_prices(req, got.append)
    await hass.async_block_till_done()
    assert len(got) == 1
    return got[0]


async def test_prices_from_attribute_sensor(hass: HomeAssistant) -> None:
    day = _midnight()
    today = [
        {"start": (day + timedelta(hours=h)).isoformat(), "value": 0.2 + h / 100} for h in range(24)
    ]
    hass.states.async_set(
        "sensor.epex", "0.3", {"raw_today": today, "unit_of_measurement": "EUR/kWh"}
    )
    pts, unit = await _fetch(hass, pr.PriceRequest("sensor.epex"))
    assert unit == "EUR/kWh" and len(pts) == 24
    assert pts[0] == (day.timestamp(), 0.2)
    assert await _fetch(hass, pr.PriceRequest("sensor.missing")) is None


async def test_prices_from_tibber_action(hass: HomeAssistant) -> None:
    day = _midnight()
    calls: list[dict[str, Any]] = []

    async def get_prices(call: ServiceCall) -> dict[str, Any]:
        calls.append(dict(call.data))
        rows = [
            {"start_time": (day + timedelta(hours=h)).isoformat(), "price": 0.25} for h in range(48)
        ]
        return {"prices": {"Home": rows, "Cabin": rows[:1]}}

    hass.services.async_register(
        "tibber", "get_prices", get_prices, supports_response=SupportsResponse.ONLY
    )
    pts, unit = await _fetch(hass, pr.PriceRequest("sensor.price", source="tibber"))
    assert unit == "currency/kWh" and len(pts) == 48
    assert calls[0]["start"] == day.isoformat()
    _, _ = await _fetch(hass, pr.PriceRequest("sensor.price", source="tibber", select="Cabin"))


async def test_prices_from_nordpool_action_auto(hass: HomeAssistant) -> None:
    day = _midnight()
    entry = MockConfigEntry(domain="nordpool")
    entry.add_to_hass(hass)
    ent = er.async_get(hass).async_get_or_create(
        "sensor", "nordpool", "se3_price", config_entry=entry, suggested_object_id="np"
    )
    calls: list[dict[str, Any]] = []

    async def indices(call: ServiceCall) -> dict[str, Any]:
        calls.append(dict(call.data))
        if call.data["date"] != day.date().isoformat():
            raise ServiceValidationError("tomorrow not published")
        rows = [
            {
                "start": (day + timedelta(minutes=15 * q)).isoformat(),
                "end": (day + timedelta(minutes=15 * q + 15)).isoformat(),
                "price": 100.0 + q,
            }
            for q in range(96)
        ]
        return {"SE3": rows}

    hass.services.async_register(
        "nordpool",
        "get_price_indices_for_date",
        indices,
        supports_response=SupportsResponse.ONLY,
    )
    pts, unit = await _fetch(hass, pr.PriceRequest(ent.entity_id))
    assert unit == "currency/MWh" and len(pts) == 96
    assert calls[0] == {
        "config_entry": entry.entry_id,
        "date": day.date().isoformat(),
        "resolution": 15,
    }
    assert len(calls) == 2  # tomorrow was asked for and failed quietly
    series, _ = pr.build(pts, day.timestamp() + 3600, pr.auto_factor(unit) or 1.0)
    assert series is not None and series["step"] == 900 and series["v"][1] == 10.1


async def test_compute_runs_in_executor_and_reports_failures(hass: HomeAssistant) -> None:
    """The planner compute hook: result on the loop, a raising job delivers None."""
    io = HassIO(hass)
    got: list[Any] = []
    io.compute("b", lambda: 21 * 2, got.append)
    io.compute("b", lambda: 1 / 0, got.append)
    await hass.async_block_till_done()
    assert sorted(got, key=str) == [42, None]


async def test_compute_failure_logged_once_until_success(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    """S14: a job failing repeatedly logs once per key; a success re-arms the log."""
    io = HassIO(hass)
    got: list[Any] = []
    for fn in (lambda: 1 / 0, lambda: 1 / 0, lambda: 1, lambda: 1 / 0):
        io.compute("p/b", fn, got.append)
        await hass.async_block_till_done()
    assert got == [None, None, 1, None]
    assert caplog.text.count("computation of p/b failed") == 2


async def test_forecast_missing_weather_entity_no_service_call(hass: HomeAssistant) -> None:
    from custom_components.yaac.engine.series import SeriesRequest

    calls: list[ServiceCall] = []

    async def _handler(call: ServiceCall) -> dict[str, Any]:
        calls.append(call)
        return {}

    hass.services.async_register(
        "weather", "get_forecasts", _handler, supports_response=SupportsResponse.ONLY
    )
    got: list[Any] = []
    req = SeriesRequest("weather.nope", "temperature", "", 0, 3, "")
    HassIO(hass).fetch_hourly(req, lambda *a: got.append(a))
    await hass.async_block_till_done()
    assert calls == [] and got and got[0][0] is None
    hass.states.async_set("weather.nope", "unavailable")
    HassIO(hass).fetch_hourly(req, lambda *a: got.append(a))
    await hass.async_block_till_done()
    assert calls == [] and got[1][0] is None
