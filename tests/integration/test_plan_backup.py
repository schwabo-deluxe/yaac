"""Plan backup/restore actions, automatic backup on a pending update, update check and
Tailscale state in the status report."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker
from test_init import _mgr, _setup, ramp_plan
from test_remote_status import REMOTE, URL

from custom_components.yaac import plan_backup, remote_status
from custom_components.yaac.const import CONF_DEV_ONLY, CONF_REMOTE, CONF_REMOTE_UPDATES, DOMAIN
from custom_components.yaac.data import loaded_data
from custom_components.yaac.engine import backup

UPDATE = "update.yaac_update"


@pytest.fixture
def folder(tmp_path: Path) -> Any:
    target = tmp_path / "yaac_backups"
    with patch.object(plan_backup, "backup_dir", lambda _hass: target):
        yield target


def _bundles(folder: Path) -> list[str]:
    return sorted(p.name for p in folder.iterdir()) if folder.is_dir() else []


def _set_update(hass: HomeAssistant, latest: str, state: str = "on") -> None:
    hass.states.async_set(
        UPDATE,
        state,
        {"title": "YAAC", "installed_version": "0.20.0", "latest_version": latest},
    )


async def test_backup_and_restore_round_trip(hass: HomeAssistant, folder: Path) -> None:
    await _setup(hass, {CONF_DEV_ONLY: True})
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.save({**ramp_plan(), "name": "Ramp 2"}, rev=1)  # the first version goes to the history
    await hass.async_block_till_done()

    result = await hass.services.async_call(
        DOMAIN, "backup_plans", {}, blocking=True, return_response=True
    )
    assert result is not None
    name = str(result["file"])
    assert backup.is_bundle_name(name) and "-manual-" in name
    assert result["counts"]["plans"] == 1 and "stores" not in result
    bundle = json.loads((folder / name).read_text(encoding="utf-8"))
    assert backup.check_bundle(bundle) == []
    assert [p["id"] for p in bundle["stores"]["yaac.plans"]["data"]["plans"]] == ["ramp"]
    assert bundle["stores"]["yaac.plans.history"]["data"]["plans"]  # revision of the save

    mgr.delete("ramp")
    await hass.async_block_till_done()
    assert "ramp" not in mgr.plans
    result = await hass.services.async_call(
        DOMAIN, "restore_plans", {"file": name}, blocking=True, return_response=True
    )
    await hass.async_block_till_done()
    assert result is not None and result["file"] == name
    assert "ramp" in _mgr(hass).plans  # set up again with the restored store
    assert any("-pre_restore-" in n for n in _bundles(folder))
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert entry.state.name == "LOADED"


async def test_restore_refuses_unknown_and_invalid(hass: HomeAssistant, folder: Path) -> None:
    await _setup(hass, {CONF_DEV_ONLY: True})
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN, "restore_plans", {"file": "../secrets.yaml"}, blocking=True
        )
    assert err.value.translation_key == "backup_not_found"
    folder.mkdir(parents=True)
    bad = "yaac-plans-20270115-080000-manual-1.json"
    (folder / bad).write_text('{"format": "other"}', encoding="utf-8")
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "restore_plans", {"file": bad}, blocking=True)
    assert err.value.translation_key == "backup_invalid"
    assert _bundles(folder) == [bad]  # nothing backed up, nothing unloaded


async def test_automatic_backup_once_per_pending_update(
    hass: HomeAssistant, folder: Path, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=200)
    await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE, CONF_REMOTE_UPDATES: True})
    data = loaded_data(hass)
    assert data is not None and data.update_backup is not None
    watcher = data.update_backup
    assert watcher._unsubs  # option on: watching

    assert await watcher.async_check() is None  # nothing pending
    _set_update(hass, "0.21.0")
    name = await watcher.async_check()
    assert name is not None and "-update-" in name
    bundle = json.loads((folder / name).read_text(encoding="utf-8"))
    assert bundle["pending"] == [[UPDATE, "0.21.0"]]
    assert await watcher.async_check() is None  # same update: no second backup

    # after a restart the newest automatic bundle tells what was covered
    watcher.known = None
    assert await watcher.async_check() is None
    _set_update(hass, "0.22.0")
    assert await watcher.async_check() is not None
    assert len([n for n in _bundles(folder) if "-update-" in n]) == 2

    # option off: no watching
    with patch.object(plan_backup, "update_check_on", return_value=False):
        watcher.start()
    assert not watcher._unsubs


async def test_report_update_details_and_tailscale(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=200)
    await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE})
    data = loaded_data(hass)
    assert data is not None and data.remote is not None
    _set_update(hass, "0.21.0")
    addons = [{"slug": "a0d7b954_tailscale", "name": "Tailscale", "state": "started"}]
    with patch.object(remote_status, "addons_list", return_value=addons):
        ok, _keys = await data.remote.async_send("heartbeat")
    assert ok
    report = json.loads(aioclient_mock.mock_calls[-1][2])
    assert report["tailscale_connected"] is True
    assert "pending" not in report["updates"]  # maintenance option off

    entry = hass.config_entries.async_entries(DOMAIN)[0]
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {CONF_DEV_ONLY: True, CONF_REMOTE: True})
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "remote"
    fields = {k: v for k, v in REMOTE.items() if k != CONF_REMOTE}
    result = await flow.async_configure(result["flow_id"], {**fields, CONF_REMOTE_UPDATES: True})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options[CONF_REMOTE_UPDATES] is True
    data = loaded_data(hass)
    assert data is not None and data.remote is not None
    assert data.update_backup is not None and data.update_backup._unsubs

    with patch.object(remote_status, "addons_list", return_value=None):
        ok, _keys = await data.remote.async_send("heartbeat")
    report = json.loads(aioclient_mock.mock_calls[-1][2])
    assert report["tailscale_connected"] is None
    assert report["updates"]["pending"] == [
        {"entity": UPDATE, "title": "YAAC", "installed": "0.20.0", "latest": "0.21.0"}
    ]
