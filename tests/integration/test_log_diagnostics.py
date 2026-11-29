"""Websocket yaac/log/*, write counts in the plan list, diagnostics and its option."""

from __future__ import annotations

import json
from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_devices_repairs import _loop_plan
from test_init import IN, OUT, PASS_TYPE, SW, _mgr, _set, _setup, ramp_plan

from custom_components.yaac.const import (
    CONF_DEV_ONLY,
    CONF_DIAG_PLANS,
    CONF_EXPOSE_DEVICE,
    CONF_LOG_ENTRIES,
    CONF_LOG_MB,
    DOMAIN,
)
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.events import log_limits


async def _running(hass: HomeAssistant) -> Any:
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    return mgr


async def _call(ws: Any, iden: int, **msg: Any) -> dict[str, Any]:
    await ws.send_json({"id": iden, **msg})
    reply: dict[str, Any] = await ws.receive_json()
    return reply


async def test_log_get_filters_and_plan_write_counts(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 3)
    await _set(hass, IN, 4)
    ws = await hass_ws_client(hass)
    res = (await _call(ws, 1, type="yaac/log/get"))["result"]
    assert [e["kind"] for e in res["entries"]] == ["save", "plan", "write", "write"]
    assert res["seq"] == 4 and res["counts"]["entities"][OUT]["total"] == 2
    writes = (await _call(ws, 2, type="yaac/log/get", kind=["write"], limit=1))["result"]
    assert [(e["new"], e["trigger"]) for e in writes["entries"]] == [(4.0, f"entity:{IN}")]
    none = await _call(ws, 3, type="yaac/log/get", plan="other", entity=OUT, after_seq=2)
    assert none["result"]["entries"] == []
    bad = await _call(ws, 4, type="yaac/log/get", kind=["nope"])
    assert bad["error"]["code"] == "invalid_format"
    plans = (await _call(ws, 5, type="yaac/plans/list"))["result"]
    assert plans[0]["writes"] == {"total": 2, "hour": 2}


async def test_log_subscribe_backlog_batches_and_filter(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    ws = await hass_ws_client(hass)
    sub = await _call(ws, 1, type="yaac/log/subscribe", kind=["write"])
    assert sub["success"]
    backlog = (await ws.receive_json())["event"]
    assert backlog["backlog"] is True and backlog["entries"] == []
    await _set(hass, IN, 5)
    await _set(hass, IN, 6)
    _mgr(hass).set_enabled("ramp", False)  # a "plan" entry: filtered out
    freezer.tick(timedelta(seconds=0.3))
    async_fire_time_changed(hass)
    batch = (await ws.receive_json())["event"]
    assert [e["new"] for e in batch["entries"]] == [5.0, 6.0]  # one message for both
    # unsubscribe: no more messages, the dispatcher connection is gone
    unsub = await _call(ws, 2, type="unsubscribe_events", subscription=1)
    assert unsub["success"]
    _mgr(hass).set_enabled("ramp", True)
    await _set(hass, IN, 7)
    assert (await _call(ws, 3, type="yaac/log/get", limit=1))["id"] == 3


async def test_log_subscribe_closed_with_pending_batch(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    ws = await hass_ws_client(hass)
    await _call(ws, 1, type="yaac/log/subscribe", plan="ramp", entity=OUT)
    await ws.receive_json()  # backlog
    _mgr(hass).log.add("write", plan="ramp", entity="input_number.other")  # filtered out
    _mgr(hass).log.add("write", plan="x", entity=OUT)  # filtered out
    await _set(hass, IN, 5)  # batch pending
    assert (await _call(ws, 2, type="unsubscribe_events", subscription=1))["success"]
    await _set(hass, IN, 6)


async def test_log_clear(hass: HomeAssistant, hass_ws_client: Any, hass_storage: dict) -> None:
    entry = await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 5)
    ws = await hass_ws_client(hass)
    assert (await _call(ws, 1, type="yaac/log/clear"))["success"]
    res = (await _call(ws, 2, type="yaac/log/get"))["result"]
    assert res["entries"] == [] and res["counts"] == {"plans": {}, "entities": {}}
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage["yaac.plans.events"]["data"]["entries"] == []
    gone = await _call(ws, 3, type="yaac/log/get")
    assert gone["error"]["code"] == "not_loaded"


async def test_diagnostics_without_plans(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 5)
    mgr = _mgr(hass)
    mgr.save_type(PASS_TYPE)
    diag = await async_get_config_entry_diagnostics(hass, entry)
    json.dumps(diag)  # serializable
    assert diag["version"]
    plan = diag["plans"][0]
    assert (plan["id"], plan["name"], plan["status"], plan["rev"]) == ("ramp", "Ramp", "running", 1)
    assert plan["blocks"] == {"IN_REAL": 1, "OUT_REAL": 1, "RAMP": 1}
    assert plan["writes"]["total"] == 1 and plan["last_good_rev"] is None
    assert diag["types"] == [{"id": "pass", "name": "Pass", "rev": 1, "plans": [], "types": []}]
    assert diag["broken_types"] == 0 and "plans" in diag["load"]
    assert diag["issues"] == []
    assert diag["events"][-1]["kind"] == "save" and len(diag["events"]) <= 200
    assert "plan_data" not in diag and "type_data" not in diag
    text = json.dumps(diag)
    assert str(hass.config.latitude) not in text and '"wires"' not in text


async def test_diagnostics_with_plans_option_without_reload(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    await _running(hass)
    mgr = _mgr(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_DEV_ONLY: True, CONF_EXPOSE_DEVICE: "none", CONF_DIAG_PLANS: True}
    )
    await hass.async_block_till_done()
    assert _mgr(hass) is mgr  # the plans were not restarted
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["options"][CONF_DIAG_PLANS] is True
    assert diag["plan_data"][0]["id"] == "ramp" and diag["plan_data"][0]["wires"]
    assert diag["type_data"] == []
    # another option still reloads
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_DEV_ONLY: False, CONF_EXPOSE_DEVICE: "none", CONF_DIAG_PLANS: True}
    )
    await hass.async_block_till_done()
    assert _mgr(hass) is not mgr


async def test_diagnostics_lists_repair_issues(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    await hass.async_block_till_done()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "plan_loop") is not None
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["issues"] == ["loop"]
    assert diag["plans"][0]["status"] == "error"


async def test_event_log_limits_option_trims_and_saves_without_reload(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    entry = await _setup(hass)
    await _running(hass)
    mgr = _mgr(hass)
    log = mgr.log
    for i in range(300):
        log.add("tune", plan="ramp", text=str(i))
    assert len(log.entries) > 300 and log.maxlen == 2000 and log.max_bytes == 1_000_000
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_DEV_ONLY: True,
            CONF_EXPOSE_DEVICE: "none",
            CONF_DIAG_PLANS: False,
            CONF_LOG_ENTRIES: 100,
            CONF_LOG_MB: 0.5,
        },
    )
    await hass.async_block_till_done()
    assert _mgr(hass) is mgr  # the plans were not restarted
    assert (log.maxlen, log.max_bytes) == (100, 500_000)
    assert len(log.entries) == 100 and log.entries[-1]["text"] == "299"
    stored = hass_storage["yaac.plans.events"]["data"]["entries"]
    assert len(stored) == 100  # saved at once
    # growing keeps the entries; nothing to save
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_DEV_ONLY: True,
            CONF_EXPOSE_DEVICE: "none",
            CONF_DIAG_PLANS: False,
            CONF_LOG_ENTRIES: 5000,
            CONF_LOG_MB: 2,
        },
    )
    await hass.async_block_till_done()
    assert _mgr(hass) is mgr and len(log.entries) == 100 and log.maxlen == 5000


def test_log_limits_are_clamped() -> None:
    assert log_limits({}) == (2000, 1_000_000)
    assert log_limits({CONF_LOG_ENTRIES: 5, CONF_LOG_MB: 99}) == (100, 20_000_000)
    assert log_limits({CONF_LOG_ENTRIES: "x"}) == (2000, 1_000_000)
