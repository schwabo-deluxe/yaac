"""Websocket command ``yaac/scene_mgr/clear_learned``: drops learned levels of a running
LIGHT_SCENE_MGR (all, one scene, one lamp)."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from test_init import _mgr, _setup

from custom_components.yaac.blocks.scene_mgr_core import level_sig

SCENES = [
    {"id": 1, "name": "Motion", "kind": "auto", "lamps": {"a": {"bri": 60}, "b": {"bri": 40}}},
    {"id": 2, "name": "Cinema", "kind": "manual", "lamps": {"a": {"bri": 10}}},
]


def _plan() -> dict[str, Any]:
    return {
        "id": "room",
        "name": "Room",
        "enabled": False,
        "blocks": [
            {"id": "la", "type": "LAMP", "params": {"lamp": "a"}},
            {"id": "lb", "type": "LAMP", "params": {"lamp": "b"}},
            {
                "id": "m",
                "type": "LIGHT_SCENE_MGR",
                "params": {
                    "scenes": SCENES,
                    "targets": [{"plan": "room", "block": "la"}, {"plan": "room", "block": "lb"}],
                },
            },
        ],
        "wires": [],
    }


def _learn(mgr: Any) -> Any:
    logic = mgr.plans["room"].runtime.blocks["m"].logic
    one, two = SCENES[0]["lamps"], SCENES[1]["lamps"]  # type: ignore[index]
    logic.learned = {
        "1": {
            "a": {"sig": level_sig(one["a"]), "level": {"bri": 50.0}},
            "b": {"sig": level_sig(one["b"]), "level": {"bri": 30.0}},
        },
        "2": {"a": {"sig": level_sig(two["a"]), "level": {"bri": 5.0}}},
    }
    return logic


async def test_clear_learned_all_scene_or_lamp(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())
    mgr.set_enabled("room", True)
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    logic = _learn(mgr)

    async def call(i: int, **kw: Any) -> dict[str, Any]:
        await ws.send_json(
            {"id": i, "type": "yaac/scene_mgr/clear_learned", "plan": "room", "block": "m", **kw}
        )
        res = await ws.receive_json()
        await hass.async_block_till_done()
        return res  # type: ignore[no-any-return]

    assert (await call(1, scene=1, lamp="b"))["success"]  # one lamp of one scene
    assert set(logic.learned["1"]) == {"a"} and set(logic.learned["2"]) == {"a"}
    assert (await call(2, scene=2))["success"]  # one scene
    assert set(logic.learned) == {"1"}
    _learn(mgr)
    assert (await call(3, lamp="a"))["success"]  # one lamp in every scene
    assert set(logic.learned) == {"1"} and set(logic.learned["1"]) == {"b"}
    _learn(mgr)
    assert (await call(4))["success"]  # everything
    assert logic.learned == {}


async def test_clear_learned_errors(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_plan())  # saved but not running
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    await ws.send_json(
        {"id": 1, "type": "yaac/scene_mgr/clear_learned", "plan": "room", "block": "m"}
    )
    res = await ws.receive_json()
    assert not res["success"] and res["error"]["code"] == "engine_error"
    await ws.send_json({"id": 2, "type": "yaac/scene_mgr/clear_learned", "plan": "room"})
    assert not (await ws.receive_json())["success"]  # block is required
