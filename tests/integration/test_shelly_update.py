"""Update of an outdated floor heating Shelly script: repair fix flow and automatic option."""

from __future__ import annotations

from typing import Any

import pytest
import test_shelly_provision as _base
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from test_init import _setup
from test_shelly_provision import Serve, _call

from custom_components.yaac import shelly_provision
from custom_components.yaac.const import CONF_SHELLY_AUTO_UPDATE, DOMAIN
from custom_components.yaac.engine import shelly_fbh as fbh
from custom_components.yaac.repairs import async_create_fix_flow
from tests.engine.fake_shelly import FakeShelly

serve = _base.serve

pytestmark = pytest.mark.usefixtures("socket_enabled")

ISSUE = "shelly_outdated_manifold"


async def _outdated_manifold(
    hass: HomeAssistant, serve: Serve
) -> tuple[FakeShelly, shelly_provision.ShellyDevices]:
    """A provisioned role whose shipped script is newer than the one on the device."""
    await _setup(hass)
    dev = FakeShelly(switches=2, model="SPSW-102PE16EU", gen=2)
    addr = await serve(dev)
    await _call(hass, "shelly_provision", {"role": "Manifold", "host": addr, "rooms": ["A", "B"]})
    devices = shelly_provision.get_devices(hass)
    template = await devices.template()
    devices._template = template.replace(
        f'let FBH_VERSION = "{fbh.script_version(template)}";', 'let FBH_VERSION = "9.9.9";'
    )
    return dev, devices


async def _flow(hass: HomeAssistant, issue_id: str, data: dict[str, Any] | None) -> Any:
    flow = await async_create_fix_flow(hass, issue_id, data)
    flow.hass = hass
    return flow


async def test_fix_flow_updates_and_deletes_issue(hass: HomeAssistant, serve: Serve) -> None:
    _dev, devices = await _outdated_manifold(hass, serve)
    await devices.async_check("Manifold")
    issues = ir.async_get(hass)
    issue = issues.async_get_issue(DOMAIN, ISSUE)
    assert issue is not None and issue.is_fixable and issue.data == {"role": "Manifold"}

    flow = await _flow(hass, issue.issue_id, issue.data)
    shown = await flow.async_step_init()
    assert shown["type"] == "form" and shown["step_id"] == "confirm"
    assert shown["description_placeholders"] == {"role": "Manifold"}
    done = await flow.async_step_confirm({})
    assert done["type"] == "create_entry"
    assert devices.devices["Manifold"]["version"] == "9.9.9"
    assert issues.async_get_issue(DOMAIN, ISSUE) is None


async def test_fix_flow_error_aborts_and_keeps_issue(hass: HomeAssistant, serve: Serve) -> None:
    _dev, devices = await _outdated_manifold(hass, serve)
    await devices.async_check("Manifold")
    issues = ir.async_get(hass)
    issue = issues.async_get_issue(DOMAIN, ISSUE)
    assert issue is not None
    flow = await _flow(hass, issue.issue_id, issue.data)
    devices.devices["Manifold"]["host"] = "127.0.0.1:1"
    devices.devices["Manifold"]["ha_device_id"] = None
    done = await flow.async_step_confirm({})
    assert done["type"] == "abort" and done["reason"] == "update_failed"
    assert done["description_placeholders"]["error"]
    assert issues.async_get_issue(DOMAIN, ISSUE) is not None

    unknown = await _flow(hass, "shelly_outdated_other", {"role": "Other"})
    done = await unknown.async_step_confirm({})
    assert done["type"] == "abort" and done["reason"] == "unknown_role"


async def test_auto_update_on_updates_without_issue(hass: HomeAssistant, serve: Serve) -> None:
    _dev, devices = await _outdated_manifold(hass, serve)
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    hass.config_entries.async_update_entry(entry, options={CONF_SHELLY_AUTO_UPDATE: True})
    assert devices.auto_update()
    res = await devices.async_check_all(auto_update=devices.auto_update())
    assert res["Manifold"]["updated"]
    assert devices.devices["Manifold"]["version"] == "9.9.9"
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


async def test_auto_update_off_only_raises_issue(hass: HomeAssistant, serve: Serve) -> None:
    _dev, devices = await _outdated_manifold(hass, serve)
    old = devices.devices["Manifold"]["version"]
    assert not devices.auto_update()
    await devices.async_check_all(auto_update=devices.auto_update())
    assert devices.devices["Manifold"]["version"] == old
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is not None


async def test_auto_update_never_touches_stopped_device(hass: HomeAssistant, serve: Serve) -> None:
    dev, devices = await _outdated_manifold(hass, serve)
    old = devices.devices["Manifold"]["version"]
    dev.script()["running"] = False  # type: ignore[index]
    res = await devices.async_check_all(auto_update=True)
    assert "stopped" in res["Manifold"]["problems"] and "updated" not in res["Manifold"]
    assert devices.devices["Manifold"]["version"] == old
    assert ir.async_get(hass).async_get_issue(DOMAIN, "shelly_stopped_manifold") is not None
