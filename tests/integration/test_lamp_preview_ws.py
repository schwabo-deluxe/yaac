"""Websocket command ``yaac/lamp/preview``: the scene editor shows a level at a running LAMP and
ends it again; errors for a lamp that does not run."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from test_init import _mgr, _setup


def _plan() -> dict[str, Any]:
    return {
        "id": "room",
        "name": "Room",
        "enabled": False,
        "blocks": [{"id": "la", "type": "LAMP", "params": {"lamp": "a"}}],
        "wires": [],
    }


async def _call(ws: Any, hass: HomeAssistant, i: int, **kw: Any) -> dict[str, Any]:
    await ws.send_json({"id": i, "type": "yaac/lamp/preview", "plan": "room", "block": "la", **kw})
    res = await ws.receive_json()
    await hass.async_block_till_done()
    return res  # type: ignore[no-any-return]


async def test_preview_sets_and_clears(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())
    mgr.set_enabled("room", True)
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    lamp = mgr.plans["room"].runtime.blocks["la"]
    assert (await _call(ws, hass, 1, level={"bri": 70, "ct": 2700}, ttl_s=30))["success"]
    assert lamp.logic.preview == {"bri": 70.0, "ct": 2700}
    assert (await _call(ws, hass, 2, level=None))["success"]
    assert lamp.logic.preview is None
    bad = await _call(ws, hass, 3, level={"ct": 2700})
    assert not bad["success"]


async def test_preview_needs_a_running_lamp(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())  # saved but not running
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    assert not (await _call(ws, hass, 1, level={"bri": 50}))["success"]
