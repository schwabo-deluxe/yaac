"""LIGHT_CTRL as Home Assistant entities: the scene select and the switch "light automatic"."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup

SELECT = "select.living_room_light_scene"
SWITCH = "switch.living_room_light_automatic"
SCENES = [
    {"id": 1, "name": "Bright", "l": [{"bri": 80}]},
    {"id": 2, "name": "Night", "l": [{"bri": 5}]},
]


async def _tick(hass: HomeAssistant) -> None:
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()


async def test_scene_select_and_automatic_switch(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(
        {
            "id": "room",
            "name": "Living room",
            "enabled": False,
            "blocks": [{"id": "l", "type": "LIGHT_CTRL", "params": {"scenes": SCENES}}],
            "wires": [],
        }
    )
    mgr.set_enabled("room", True)
    await hass.async_block_till_done()
    await _tick(hass)
    assert hass.states.get(SELECT).state == "Off"
    assert hass.states.get(SELECT).attributes["options"] == ["Off", "Bright", "Night"]
    assert hass.states.get(SWITCH).state == "on"

    await hass.services.async_call(
        "select", "select_option", {"entity_id": SELECT, "option": "Night"}, blocking=True
    )
    await _tick(hass)
    assert hass.states.get(SELECT).state == "Night"
    assert hass.states.get(SELECT).attributes["scene"] == 2

    await hass.services.async_call("switch", "turn_off", {"entity_id": SWITCH}, blocking=True)
    await _tick(hass)
    assert hass.states.get(SWITCH).state == "off"
    assert hass.states.get(SELECT).attributes["automatic"] is False
