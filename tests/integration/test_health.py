"""Health features: heartbeat sensor, push notification on plan problems, "store empty,
backup available" repair issue, options flow fields."""

from __future__ import annotations

import json
from datetime import timedelta
from pathlib import Path
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_devices_repairs import _good_plan, _loop_plan, _switch_on
from test_init import _mgr, _setup, ramp_plan

from custom_components.yaac import health, plan_backup
from custom_components.yaac.const import (
    CONF_DEV_ONLY,
    CONF_NOTIFY,
    CONF_NOTIFY_SERVICES,
    DOMAIN,
    HEARTBEAT_INTERVAL,
)
from custom_components.yaac.engine import backup

HEARTBEAT = "sensor.yaac_heartbeat"


@pytest.fixture
def folder(tmp_path: Path) -> Any:
    target = tmp_path / "yaac_backups"
    with patch.object(plan_backup, "backup_dir", lambda _hass: target):
        yield target


async def test_heartbeat_sensor_ticks_with_plan_counts(hass: HomeAssistant, freezer: Any) -> None:
    await _setup(hass, {CONF_DEV_ONLY: True})
    await _switch_on(hass)
    state = hass.states.get(HEARTBEAT)
    assert state is not None
    first = dt_util.parse_datetime(state.state)
    assert first is not None
    assert state.attributes["device_class"] == "timestamp"
    assert state.attributes["plans_running"] == 0

    mgr = _mgr(hass)
    mgr.save({**ramp_plan(), "enabled": True})
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    freezer.tick(timedelta(seconds=HEARTBEAT_INTERVAL + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    state = hass.states.get(HEARTBEAT)
    assert state is not None
    second = dt_util.parse_datetime(state.state)
    assert second is not None and second > first
    assert state.attributes["plans_error"] == 1
    assert state.attributes[f"plans_{mgr.get('ramp').status}"] == 1


def _calls(hass: HomeAssistant) -> list[ServiceCall]:
    calls: list[ServiceCall] = []
    hass.services.async_register("notify", "phone", calls.append)
    return calls


async def test_notification_default_off(hass: HomeAssistant) -> None:
    await _setup(hass)
    await _switch_on(hass)
    calls = _calls(hass)
    mgr = _mgr(hass)
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    await hass.async_block_till_done()
    assert calls == []


async def test_notification_on_error_and_fallback_once(hass: HomeAssistant) -> None:
    await _setup(hass, {CONF_NOTIFY: True, CONF_NOTIFY_SERVICES: ["notify.phone", "missing"]})
    await _switch_on(hass)
    calls = _calls(hass)
    mgr = _mgr(hass)
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    await hass.async_block_till_done()
    assert mgr.get("loop").status == "error"
    assert len(calls) == 1
    assert "Loop" in calls[0].data["title"] and "converge" in calls[0].data["message"]
    # no repeat while it stays in error
    mgr.save(_loop_plan(), mgr.get("loop").data["rev"])
    await hass.async_block_till_done()
    assert len(calls) == 1
    # runs again, then falls back
    mgr.save(_good_plan(), mgr.get("loop").data["rev"])
    rev = mgr.get("loop").data["rev"]
    mgr.last_good["loop"] = {**_good_plan(), "rev": rev}
    mgr.save(_loop_plan(), rev)
    await hass.async_block_till_done()
    assert mgr.get("loop").status == "fallback"
    assert len(calls) == 2
    assert "last working" in calls[1].data["message"]


def test_notification_texts_german_and_english() -> None:
    assert "gestoppt" in health.message("de", "P", "error", "x")[0]
    assert "stopped" in health.message("en", "P", "error", "x")[0]
    assert "letzten" in health.message("de-AT", "P", "fallback", "x")[1]
    assert health.notify_services({CONF_NOTIFY_SERVICES: ["notify.a", " b ", ""]}) == ["a", "b"]


def _bundle(folder: Path, plans: int) -> str:
    folder.mkdir(parents=True, exist_ok=True)
    store = backup.store_file("yaac.plans", {"plans": [{"id": f"p{i}"} for i in range(plans)]}, 1)
    bundle = backup.make_bundle(
        stores={backup.STORE_PLANS: store},
        created=1_700_000_000 + plans,
        reason="manual",
        versions={"yaac": "0.0.0"},
    )
    name = backup.bundle_name(1_700_000_000 + plans, "manual", "0.0.0")
    (folder / name).write_text(json.dumps(bundle), encoding="utf-8")
    return name


def _store_issue(hass: HomeAssistant) -> ir.IssueEntry | None:
    return ir.async_get(hass).async_get_issue(DOMAIN, health.STORE_ISSUE_ID)


async def test_store_empty_issue_with_backup_and_cleared_by_plans(
    hass: HomeAssistant, folder: Path
) -> None:
    _bundle(folder, 0)  # a bundle without plans does not count
    good = _bundle(folder, 2)
    await _setup(hass)
    issue = _store_issue(hass)
    assert issue is not None and issue.translation_key == "store_empty_backup"
    assert issue.translation_placeholders == {"file": good}
    assert _mgr(hass).plans == {}  # nothing was restored
    _mgr(hass).save(ramp_plan())
    await hass.async_block_till_done()
    assert _store_issue(hass) is None


async def test_no_store_issue_without_backup_or_with_plans(
    hass: HomeAssistant, folder: Path, hass_storage: dict[str, Any]
) -> None:
    entry = await _setup(hass)
    assert _store_issue(hass) is None  # empty store, no backup (fresh install)
    assert await hass.config_entries.async_unload(entry.entry_id)
    _bundle(folder, 1)
    hass_storage["yaac.plans"] = {
        "version": 1,
        "key": "yaac.plans",
        "data": {"plans": [{**ramp_plan(), "enabled": False}]},
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert _store_issue(hass) is None


async def test_options_flow_notification_fields(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    hass.services.async_register("notify", "phone", lambda call: None)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    schema_keys = {str(k) for k in result["data_schema"].schema}
    assert {CONF_NOTIFY, CONF_NOTIFY_SERVICES} <= schema_keys
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_DEV_ONLY: True,
            "expose_device": "none",
            "diagnostics_plans": False,
            "event_log_entries": 2000,
            "event_log_mb": 1.0,
            "allow_code": False,
            "allow_imports": False,
            CONF_NOTIFY: True,
            CONF_NOTIFY_SERVICES: ["phone"],
            "remote_status": False,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_NOTIFY] is True
    assert entry.options[CONF_NOTIFY_SERVICES] == ["phone"]
