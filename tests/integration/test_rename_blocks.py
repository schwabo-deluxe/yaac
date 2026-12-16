"""Lossless block rename in HA: the exposed entities keep their entity id and history."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, _mgr, _set, _setup, ramp_plan

from custom_components.yaac.const import DOMAIN


async def _call(ws: Any, iden: int, **msg: Any) -> dict[str, Any]:
    await ws.send_json({"id": iden, **msg})
    res: dict[str, Any] = await ws.receive_json()
    return res


async def test_rename_keeps_entity_id_and_moves_unique_id(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][1]["expose"] = {"OUT": {"name": "YAAC Rampe", "unit": "°C"}}
    plan["blocks"][1]["hand"] = {"OUT": {"on": False, "value": 5, "ha": True}}
    mgr.save(plan)
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 42)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()
    reg = er.async_get(hass)
    sensor = reg.async_get("sensor.yaac_rampe")
    switch = reg.async_get("switch.ramp_r_out_manual")
    assert sensor is not None and switch is not None
    assert sensor.unique_id == "yaac_ramp.r.OUT"

    ws = await hass_ws_client(hass)
    rev = mgr.get("ramp").data.get("rev", 0)
    bad = await _call(
        ws,
        1,
        type="yaac/plans/rename_blocks",
        plan_id="ramp",
        rev=rev + 3,
        renames={"r": "ramp_core"},
    )
    assert not bad["success"] and bad["error"]["code"] == "conflict"
    dup = await _call(
        ws, 2, type="yaac/plans/rename_blocks", plan_id="ramp", rev=rev, renames={"r": "i"}
    )
    assert not dup["success"] and dup["error"]["code"] == "invalid_plan"
    assert reg.async_get("sensor.yaac_rampe").unique_id == "yaac_ramp.r.OUT"

    res = await _call(
        ws, 3, type="yaac/plans/rename_blocks", plan_id="ramp", rev=rev, renames={"r": "ramp_core"}
    )
    assert res["success"], res
    assert {b["id"] for b in res["result"]["plan"]["blocks"]} == {"i", "ramp_core", "o"}
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=4))
    await hass.async_block_till_done()

    # same entities (entity id, registry id), new unique ids; no duplicates
    after = reg.async_get("sensor.yaac_rampe")
    assert after is not None and after.id == sensor.id
    assert after.unique_id == "yaac_ramp.ramp_core.OUT"
    assert reg.async_get("switch.ramp_r_out_manual").id == switch.id
    assert reg.async_get("switch.ramp_r_out_manual").unique_id == "yaac_ramp.ramp_core.OUT.hand"
    assert reg.async_get("sensor.yaac_rampe_2") is None
    st = hass.states.get("sensor.yaac_rampe")
    assert float(st.state) == 42.0 and st.attributes["block_id"] == "ramp_core"
    owned = [e.unique_id for e in er.async_entries_for_config_entry(reg, _entry_id(hass))]
    assert all(".ramp_core." in u or ".r." not in u for u in owned)


def _entry_id(hass: HomeAssistant) -> str:
    return hass.config_entries.async_entries(DOMAIN)[0].entry_id
