"""Actions ``yaac.set_house_mode`` / ``yaac.house_mode_auto`` and the attributes of the house
mode select (they feed the dashboard card ``yaac-house-card``)."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup

from custom_components.yaac.const import DOMAIN

ENTITY = "select.house_mode"


def _plan(pid: str = "house") -> dict[str, object]:
    return {
        "id": pid,
        "name": "House",
        "enabled": False,
        "blocks": [{"id": "m", "type": "HOUSE_MODE", "params": {"title": "House mode"}}],
        "wires": [],
    }


async def _ready(hass: HomeAssistant) -> None:
    await _setup(hass)
    _mgr(hass).save(_plan())
    _mgr(hass).set_enabled("house", True)
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))  # entities poll
    await hass.async_block_till_done()


async def _tick(hass: HomeAssistant, seconds: int = 2) -> None:
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=seconds))
    await hass.async_block_till_done()


async def test_set_mode_with_duration_and_back_to_automatic(hass: HomeAssistant) -> None:
    await _ready(hass)
    assert hass.services.has_service(DOMAIN, "set_house_mode")
    assert hass.states.get(ENTITY).attributes["manual"] is False
    result = await hass.services.async_call(
        DOMAIN,
        "set_house_mode",
        {"mode": "Vacation", "duration": {"hours": 2}},
        blocking=True,
        return_response=True,
    )
    assert result["mode"] == "vacation" and result["until"] > 0
    await hass.async_block_till_done()
    await _tick(hass)
    state = hass.states.get(ENTITY)
    assert state.state == "Vacation"
    attrs = state.attributes
    assert (attrs["mode"], attrs["source"], attrs["manual"]) == ("vacation", "manual", True)
    assert attrs["until"] is not None and attrs["since"] is not None and attrs["why"]
    assert [m["id"] for m in attrs["modes"]][:2] == ["present", "away"]

    await hass.services.async_call(DOMAIN, "house_mode_auto", {}, blocking=True)
    await hass.async_block_till_done()
    await _tick(hass, 4)
    state = hass.states.get(ENTITY)
    assert state.attributes["manual"] is False and state.attributes["mode"] != "vacation"


async def test_card_module_is_added_to_the_dashboards_and_removed(hass: HomeAssistant) -> None:
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL

    entry = await _setup(hass)
    urls = hass.data[DATA_EXTRA_MODULE_URL].urls
    assert any(u.startswith("/yaac_static/yaac-house-card.js?v=") for u in urls)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert not any("yaac-house-card" in u for u in hass.data[DATA_EXTRA_MODULE_URL].urls)


async def test_set_mode_until_a_time_and_errors(hass: HomeAssistant) -> None:
    await _ready(hass)
    end = dt_util.now() + timedelta(hours=5)
    result = await hass.services.async_call(
        DOMAIN,
        "set_house_mode",
        {"mode": "away", "until": end.isoformat()},
        blocking=True,
        return_response=True,
    )
    assert result["until"] == pytest.approx(end.timestamp())
    with pytest.raises(ServiceValidationError):  # unknown mode
        await hass.services.async_call(DOMAIN, "set_house_mode", {"mode": "nope"}, blocking=True)
    with pytest.raises(ServiceValidationError):  # an end in the past
        await hass.services.async_call(
            DOMAIN,
            "set_house_mode",
            {"mode": "away", "until": (dt_util.now() - timedelta(hours=1)).isoformat()},
            blocking=True,
        )
    with pytest.raises(Exception):  # noqa: B017 - duration and until together: schema error
        await hass.services.async_call(
            DOMAIN,
            "set_house_mode",
            {"mode": "away", "duration": {"hours": 1}, "until": end.isoformat()},
            blocking=True,
        )
