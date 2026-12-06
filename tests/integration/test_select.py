"""Block selects (``SelectHost``) as Home Assistant select entities."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup

from custom_components.yaac.const import DOMAIN
from tests.engine.select_block import OPTIONS, TYPE, registered

ENTITY = "select.house_mode"


def _plan(**params: object) -> dict[str, object]:
    return {
        "id": "house",
        "name": "House",
        "enabled": False,
        "blocks": [{"id": "m", "type": TYPE, "params": {"title": "House mode", **params}}],
        "wires": [],
    }


async def test_select_entity_writes_back_to_the_block(hass: HomeAssistant) -> None:
    with registered():
        await _setup(hass)
        mgr = _mgr(hass)
        mgr.save(_plan())
        await hass.async_block_till_done()
        assert hass.states.get(ENTITY).state == "unavailable"  # the plan does not run yet
        mgr.set_enabled("house", True)
        await hass.async_block_till_done()
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))  # entities poll
        await hass.async_block_till_done()
        state = hass.states.get(ENTITY)
        assert state.state == "Home"
        assert state.attributes["options"] == list(OPTIONS)
        assert state.attributes["icon"] == "mdi:home"
        assert er.async_get(hass).async_get(ENTITY).platform == DOMAIN

        await hass.services.async_call(
            "select", "select_option", {"entity_id": ENTITY, "option": "Night"}, blocking=True
        )
        await hass.async_block_till_done()
        assert hass.states.get(ENTITY).state == "Night"
        assert mgr.value("house", "m", "WHY") == "Night"
        assert mgr.value("house", "m", "OUT") == 2.0


async def test_invalid_option_and_removed_block(hass: HomeAssistant) -> None:
    with registered():
        await _setup(hass)
        mgr = _mgr(hass)
        mgr.save(_plan())
        mgr.set_enabled("house", True)
        await hass.async_block_till_done()
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
        await hass.async_block_till_done()
        with pytest.raises(HomeAssistantError):  # not an option: rejected by the select entity
            await hass.services.async_call(
                "select", "select_option", {"entity_id": ENTITY, "option": "Holiday"}, True
            )
        plan = _plan(expose=False)
        plan["rev"] = mgr.get("house").data["rev"]
        mgr.save(plan, plan["rev"])
        await hass.async_block_till_done()
        assert hass.states.get(ENTITY) is None
