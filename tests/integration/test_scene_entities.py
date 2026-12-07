"""LIGHT_SCENE_MGR manual scenes as Home Assistant ``scene.*`` entities (phase 7)."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup

from custom_components.yaac.const import DOMAIN

CINEMA = "scene.living_room_cinema"
DINNER = "scene.living_room_dinner"
SELECT = "select.living_room_light_scene"


def _scenes(*, cinema: str = "Cinema", dinner: bool = True) -> list[dict[str, Any]]:
    out = [
        {"id": 1, "name": "Motion", "kind": "auto", "lamps": {"a": {"bri": 60}}},
        {"id": 2, "name": cinema, "kind": "manual", "lamps": {"a": {"bri": 10}}},
    ]
    if dinner:
        out.append({"id": 3, "name": "Dinner", "kind": "manual", "lamps": {"a": {"bri": 45}}})
    return out


def _plan(rev: int | None = None, **params: Any) -> dict[str, Any]:
    plan: dict[str, Any] = {
        "id": "room",
        "name": "Living room",
        "enabled": True,
        "blocks": [
            {
                "id": "m",
                "type": "LIGHT_SCENE_MGR",
                "params": {"scenes": _scenes(), **params},
            }
        ],
        "wires": [],
    }
    if rev is not None:
        plan["rev"] = rev
    return plan


async def _tick(hass: HomeAssistant) -> None:
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()


async def test_scene_entities_activate_rename_and_delete(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())
    mgr.set_enabled("room", True)
    await hass.async_block_till_done()
    await _tick(hass)
    reg = er.async_get(hass)
    assert hass.states.get(CINEMA).state != "unavailable"
    assert hass.states.get(DINNER) is not None
    assert hass.states.get("scene.living_room_motion") is None  # auto scenes are not offered
    assert reg.async_get(CINEMA).platform == DOMAIN
    assert reg.async_get(CINEMA).unique_id == "yaac_room.m.scene_2.scene"

    await hass.services.async_call("scene", "turn_on", {"entity_id": DINNER}, blocking=True)
    await _tick(hass)
    assert hass.states.get(SELECT).state == "Dinner"
    assert mgr.value("room", "m", "SCENE") == 3.0

    # rename: same entity (unique id), new friendly name
    rev = mgr.get("room").data["rev"]
    plan = _plan(rev)
    plan["blocks"][0]["params"]["scenes"] = _scenes(cinema="Movie")
    mgr.save(plan, rev)
    await hass.async_block_till_done()
    await _tick(hass)
    assert hass.states.get(CINEMA).attributes["friendly_name"] == "Living room Movie"

    # delete a scene: its entity is gone
    rev = mgr.get("room").data["rev"]
    plan = _plan(rev)
    plan["blocks"][0]["params"]["scenes"] = _scenes(dinner=False)
    mgr.save(plan, rev)
    await hass.async_block_till_done()
    await _tick(hass)
    assert hass.states.get(DINNER) is None
    assert reg.async_get(DINNER) is None
    assert hass.states.get(CINEMA) is not None


async def test_expose_scenes_off_removes_the_entities(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())
    mgr.set_enabled("room", True)
    await hass.async_block_till_done()
    await _tick(hass)
    assert hass.states.get(CINEMA) is not None
    rev = mgr.get("room").data["rev"]
    mgr.save(_plan(rev, expose_scenes=False), rev)
    await hass.async_block_till_done()
    await _tick(hass)
    assert hass.states.get(CINEMA) is None
    assert hass.states.get(SELECT) is not None  # the select stays
