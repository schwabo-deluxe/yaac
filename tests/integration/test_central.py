"""Central blocks in Home Assistant: the functions as entities (switches, buttons, number), the
repair issues and the websocket commands of the selection dialog."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup

from custom_components.yaac.const import DOMAIN

ENV = {
    "elev": 40.0, "az": 180.0, "sun": 1000.0, "t_max": 30.0, "t_room": 20.0,
    "presence": False, "home": 1, "gust": 0.0,
}  # fmt: skip


def _target() -> dict[str, Any]:
    return {
        "id": "room", "name": "Living room", "enabled": True,
        "blocks": [{"id": "b", "type": "BLINDS", "params": {"env": ENV, "room": "Living"}}],
        "wires": [],
    }  # fmt: skip


def _central(targets: list[dict[str, str]] | None = None) -> dict[str, Any]:
    return {
        "id": "house", "name": "House", "enabled": True,
        "blocks": [
            {
                "id": "z",
                "type": "CENTRAL_SHADE",
                "params": {
                    "title": "House",
                    "targets": targets if targets is not None else [{"plan": "room", "block": "b"}],
                },
            }
        ],
        "wires": [],
    }  # fmt: skip


def _status(hass: HomeAssistant) -> dict[str, Any]:
    out = _mgr(hass).plans["room"].runtime.get_output("b", "status")
    assert isinstance(out, dict)
    return out


async def test_entities_drive_the_target(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_target())
    mgr.set_enabled("room", True)
    mgr.save(_central())
    mgr.set_enabled("house", True)
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    ids = {e.entity_id for e in reg.entities.values() if e.platform == DOMAIN}
    for domain, name in (
        ("switch", "house_lock"),
        ("switch", "house_wind_protection"),
        ("switch", "house_sun_protection_off"),
        ("button", "house_all_up"),
        ("button", "house_all_down"),
        ("button", "house_back_to_automatic"),
        ("button", "house_shade_now"),
        ("number", "house_position"),
    ):
        assert f"{domain}.{name}" in ids, (name, sorted(ids))
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))  # the entities poll
    await hass.async_block_till_done()
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.house_lock"}, blocking=True
    )
    await hass.async_block_till_done()
    assert _status(hass)["central"] is True
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.house_lock"}, blocking=True
    )
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.house_all_down"}, blocking=True
    )
    await hass.async_block_till_done()
    assert _status(hass)["hand_blind"] is True
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.house_back_to_automatic"}, blocking=True
    )
    await hass.async_block_till_done()
    assert _status(hass)["hand_blind"] is False


async def test_issue_for_a_stopped_central_plan_and_a_missing_target(
    hass: HomeAssistant,
) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_target())
    mgr.set_enabled("room", True)
    mgr.save(_central([{"plan": "room", "block": "b"}, {"plan": "room", "block": "gone"}]))
    mgr.set_enabled("house", True)
    await hass.async_block_till_done()
    issues = ir.async_get(hass).issues
    keys = {k for d, k in issues if d == DOMAIN and k.startswith("central_")}
    assert keys == {"central_missing_target_house_z_room/gone"}
    # a central plan that is enabled but does not run (an error) gets its own issue
    state = mgr.plans["house"]
    state.status = "error"
    mgr.on_change("house")
    await hass.async_block_till_done()
    keys = {k for d, k in issues if d == DOMAIN and k.startswith("central_")}
    assert "central_plan_stopped_house_z" in keys
    mgr.delete("house")
    await hass.async_block_till_done()
    assert not {k for d, k in issues if d == DOMAIN and k.startswith("central_")}


async def test_websocket_candidates_and_links(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_target())
    mgr.set_enabled("room", True)
    mgr.save(_central())
    mgr.set_enabled("house", True)
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/central/candidates", "domain": "shading"})
    res = await ws.receive_json()
    assert res["success"]
    (cand,) = res["result"]
    assert cand["block"] == "b" and cand["room"] == "Living" and cand["state"] == "ok"
    assert "lock" in cand["features"] and cand["also_in"][0]["plan"] == "house"
    await ws.send_json(
        {
            "id": 2, "type": "yaac/central/candidates", "domain": "shading",
            "plan_id": "house", "block_id": "z",
        }
    )  # fmt: skip
    assert (await ws.receive_json())["result"][0]["also_in"] == []
    await ws.send_json({"id": 3, "type": "yaac/central/links"})
    res = await ws.receive_json()
    assert res["result"]["room/b"][0]["name"] == "House"


async def test_plan_device_is_kept_for_a_plan_with_only_central_entities(
    hass: HomeAssistant,
) -> None:
    from homeassistant.helpers import device_registry as dr

    from custom_components.yaac.const import CONF_EXPOSE_DEVICE

    entry = await _setup(hass, options={CONF_EXPOSE_DEVICE: "plan"})
    mgr = _mgr(hass)
    mgr.save(_central())
    mgr.set_enabled("house", True)
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert "House" in [d.name for d in devices]
    mgr.save(_target())  # another plan change runs the device sync again
    await hass.async_block_till_done()
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert "House" in [d.name for d in devices]


def _room() -> dict[str, Any]:
    return {
        "id": "heat_room", "name": "Heat room", "enabled": True,
        "blocks": [
            {"id": "s", "type": "SETPOINT_MODE", "params": {"SP": 21.0}},
            {"id": "h", "type": "HAND_OVERRIDE", "params": {}},
        ],
        "wires": [{"from": ["s", "OUT"], "to": ["h", "AUTO"]}],
    }  # fmt: skip


def _heat() -> dict[str, Any]:
    targets = [{"plan": "heat_room", "block": "s"}, {"plan": "heat_room", "block": "h"}]
    return {
        "id": "heat", "name": "Heat", "enabled": True,
        "blocks": [
            {"id": "z", "type": "CENTRAL_HEAT", "params": {"title": "House", "targets": targets}}
        ],
        "wires": [],
    }  # fmt: skip


async def test_heating_entities_drive_the_rooms(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_room())
    mgr.set_enabled("heat_room", True)
    mgr.save(_heat())
    mgr.set_enabled("heat", True)
    await hass.async_block_till_done()
    ids = {e.entity_id for e in er.async_get(hass).entities.values() if e.platform == DOMAIN}
    for entity in (
        "number.house_heating_offset",
        "select.house_heating_mode",
        "button.house_end_manual_pauses",
    ):
        assert entity in ids, (entity, sorted(ids))
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))  # the entities poll
    await hass.async_block_till_done()
    rt = mgr.plans["heat_room"].runtime
    await hass.services.async_call(
        "number", "set_value", {"entity_id": "number.house_heating_offset", "value": 1.5},
        blocking=True,
    )  # fmt: skip
    await hass.async_block_till_done()
    assert rt.get_output("s", "OUT") == 22.5
    await hass.services.async_call(
        "select", "select_option",
        {"entity_id": "select.house_heating_mode", "option": "eco"}, blocking=True,
    )  # fmt: skip
    await hass.async_block_till_done()
    assert rt.get_output("s", "OS") == "eco" and rt.get_output("s", "OUT") == 20.5
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()
    assert hass.states.get("select.house_heating_mode").state == "eco"
    assert hass.states.get("number.house_heating_offset").state == "1.5"
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.house_end_manual_pauses"}, blocking=True
    )
    await hass.async_block_till_done()
    await hass.services.async_call(
        "select", "select_option",
        {"entity_id": "select.house_heating_mode", "option": "none"}, blocking=True,
    )  # fmt: skip
    await hass.async_block_till_done()
    assert rt.get_output("s", "OS") == "comfort"
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/central/candidates", "domain": "heating"})
    res = await ws.receive_json()
    assert {c["block"]: c["features"] for c in res["result"]} == {
        "s": ["force", "offset"],
        "h": ["reset"],
    }
    await ws.send_json({"id": 2, "type": "yaac/central/links", "domain": "heating"})
    res = await ws.receive_json()
    assert res["result"]["heat_room/s"][0]["domain"] == "heating"
