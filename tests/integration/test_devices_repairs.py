"""Devices (expose_device option), translated entity names and repair issues."""

from __future__ import annotations

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import MockConfigEntry
from test_init import IN, SW, _mgr, _setup, ramp_plan

from custom_components.yaac.const import CONF_DEV_ONLY, CONF_EXPOSE_DEVICE, DOMAIN

SENSOR = "sensor.yaac_rampe"
HAND = "switch.ramp_r_out_manual"
HAND_VALUE = "number.ramp_r_out_manual_value"


def _exposed_plan(name: str = "Ramp") -> dict[str, Any]:
    plan = {**ramp_plan(), "name": name}
    plan["blocks"][1]["expose"] = {"OUT": {"name": "YAAC Rampe", "unit": "°C"}}
    plan["blocks"][1]["hand"] = {"OUT": {"on": False, "value": 5, "ha": True}}
    return plan


async def _with_plan(hass: HomeAssistant, **kw: Any) -> MockConfigEntry:
    entry = await _setup(hass, **kw)
    _mgr(hass).save(_exposed_plan())
    await hass.async_block_till_done()
    return entry


def _device_of(hass: HomeAssistant, entity_id: str) -> dr.DeviceEntry | None:
    ent = er.async_get(hass).async_get(entity_id)
    assert ent is not None, entity_id
    return dr.async_get(hass).async_get(ent.device_id) if ent.device_id else None


def _device(hass: HomeAssistant, entry: MockConfigEntry, suffix: str = "") -> dr.DeviceEntry:
    ident = (DOMAIN, entry.entry_id + suffix)
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    found = [d for d in devices if ident in d.identifiers]
    assert len(found) == 1, ident
    return found[0]


async def _set_mode(hass: HomeAssistant, entry: MockConfigEntry, mode: str) -> None:
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_DEV_ONLY: True, CONF_EXPOSE_DEVICE: mode}
    )
    await hass.async_block_till_done()


# -- devices -----------------------------------------------------------------------


async def test_default_only_the_load_sensor_has_a_device(hass: HomeAssistant) -> None:
    entry = await _with_plan(hass)
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert [(d.name, d.entry_type) for d in devices] == [("YAAC", dr.DeviceEntryType.SERVICE)]
    assert _device_of(hass, "sensor.yaac_compute_load") == devices[0]
    assert _device_of(hass, SENSOR) is None
    assert _device_of(hass, HAND) is None
    assert hass.states.get(SENSOR).attributes["friendly_name"] == "YAAC Rampe"
    assert hass.states.get(HAND).attributes["friendly_name"] == "Ramp r OUT manual"
    assert hass.states.get(HAND_VALUE).attributes["friendly_name"] == "Ramp r OUT manual value"


async def test_yaac_never_unpacks_a_device_info(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Home Assistant 2026.12 deprecates DeviceInfo.keys() / unpacking (``**info``) by custom
    integrations; YAAC passes plain arguments instead."""
    import sys

    from custom_components.yaac import exposed

    callers: list[str] = []

    class Watched(dict):  # type: ignore[type-arg]
        # an own __iter__ makes ``**info`` go through keys() (no dict fast path)
        def __iter__(self):  # type: ignore[no-untyped-def]
            return super().__iter__()

        def keys(self):  # type: ignore[no-untyped-def]
            callers.append(sys._getframe(1).f_code.co_filename)
            return super().keys()

    monkeypatch.setattr(exposed, "DeviceInfo", Watched)
    await _with_plan(hass, options={CONF_EXPOSE_DEVICE: "plan"})
    assert [c for c in callers if "custom_components" in c and "yaac" in c] == []


async def test_mode_yaac_puts_the_entities_on_the_yaac_device(hass: HomeAssistant) -> None:
    entry = await _with_plan(hass, options={CONF_EXPOSE_DEVICE: "yaac"})
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert [d.name for d in devices] == ["YAAC"]
    # new entities: HA derives the entity id from the device and the entity name
    assert _device_of(hass, "sensor.yaac_yaac_rampe") == devices[0]
    assert _device_of(hass, "switch.yaac_ramp_r_out_manual") == devices[0]
    assert hass.states.get("sensor.yaac_yaac_rampe").attributes["friendly_name"] == (
        "YAAC YAAC Rampe"
    )
    assert hass.states.get("switch.yaac_ramp_r_out_manual") is not None


async def test_mode_plan_has_one_device_per_plan(hass: HomeAssistant) -> None:
    entry = await _with_plan(hass, options={CONF_EXPOSE_DEVICE: "plan"})
    reg = dr.async_get(hass)
    plan_dev = _device(hass, entry, "_plan_ramp")
    yaac = _device(hass, entry)
    assert plan_dev is not None and yaac is not None
    assert (plan_dev.name, plan_dev.via_device_id) == ("Ramp", yaac.id)
    hand = "switch.ramp_r_out_manual"  # device "Ramp" + name "r OUT manual"
    assert _device_of(hass, hand) == plan_dev
    assert hass.states.get(hand).attributes["friendly_name"] == "Ramp r OUT manual"
    assert _device_of(hass, "sensor.ramp_yaac_rampe") == plan_dev

    mgr = _mgr(hass)  # a renamed plan renames its device
    mgr.save(_exposed_plan("Ramp 2"), mgr.get("ramp").data["rev"])
    await hass.async_block_till_done()
    assert reg.async_get(plan_dev.id).name == "Ramp 2"
    assert hass.states.get(hand).attributes["friendly_name"] == "Ramp 2 r OUT manual"

    mgr.delete("ramp")  # nothing exposed any more: the plan device goes
    await hass.async_block_till_done()
    assert reg.async_get(plan_dev.id) is None
    assert reg.async_get(yaac.id) is not None


async def test_switching_modes_keeps_ids_and_removes_orphaned_devices(
    hass: HomeAssistant,
) -> None:
    entry = await _with_plan(hass)
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    ids = {
        e.entity_id: e.unique_id for e in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
    }
    assert {SENSOR, HAND, HAND_VALUE} <= set(ids)
    ent_reg.async_update_entity(HAND_VALUE, disabled_by=er.RegistryEntryDisabler.USER)
    await hass.async_block_till_done()

    await _set_mode(hass, entry, "plan")
    plan_dev = _device(hass, entry, "_plan_ramp")
    assert plan_dev is not None
    assert _device_of(hass, SENSOR) == plan_dev
    assert hass.states.get(SENSOR).attributes["friendly_name"] == "Ramp YAAC Rampe"
    assert hass.states.get(HAND).attributes["friendly_name"] == "Ramp r OUT manual"

    await _set_mode(hass, entry, "yaac")
    yaac = _device(hass, entry)
    assert _device_of(hass, SENSOR) == yaac
    assert dev_reg.async_get(plan_dev.id) is None  # orphaned plan device removed
    assert hass.states.get(HAND).attributes["friendly_name"] == "YAAC Ramp r OUT manual"

    await _set_mode(hass, entry, "plan")
    plan_dev = _device(hass, entry, "_plan_ramp")
    await _set_mode(hass, entry, "none")
    assert dev_reg.async_get(plan_dev.id) is None
    assert _device_of(hass, SENSOR) is None
    assert hass.states.get(SENSOR).attributes["friendly_name"] == "YAAC Rampe"
    now = {
        e.entity_id: e.unique_id for e in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
    }
    assert now == ids  # same entities, same ids (the disabled one survived as well)
    assert ent_reg.async_get(HAND_VALUE).disabled_by is er.RegistryEntryDisabler.USER
    assert ent_reg.async_get(HAND_VALUE).device_id is None


# -- names of existing installations -----------------------------------------------


async def test_existing_hand_entities_keep_their_ids(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN)
    reg = er.async_get(hass)
    old = {
        ("switch", "yaac_ramp.r.OUT.hand"): "ramp_r_out_hand",
        ("number", "yaac_ramp.r.OUT.hand_value"): "ramp_r_out_handwert",
    }
    for (platform, uid), object_id in old.items():
        reg.async_get_or_create(platform, DOMAIN, uid, suggested_object_id=object_id)
    await _with_plan(hass, entry=entry)
    assert hass.states.get("switch.ramp_r_out_hand").attributes["friendly_name"] == (
        "Ramp r OUT manual"
    )
    assert hass.states.get("number.ramp_r_out_handwert") is not None
    assert hass.states.get(HAND) is None


async def test_names_follow_the_ha_language(hass: HomeAssistant) -> None:
    hass.config.language = "de"
    await _with_plan(hass)
    assert hass.states.get("switch.ramp_r_out_hand").attributes["friendly_name"] == (
        "Ramp r OUT Hand"
    )
    assert hass.states.get("number.ramp_r_out_handwert").attributes["friendly_name"] == (
        "Ramp r OUT Handwert"
    )
    assert er.async_get(hass).async_get("sensor.yaac_rechenlast") is not None


# -- repair issues -----------------------------------------------------------------


def _loop_plan(rev: int | None = None) -> dict[str, Any]:
    """Never settles while the switch is on (feedback through an XOR)."""
    plan: dict[str, Any] = {
        "id": "loop",
        "name": "Loop",
        "enabled": True,
        "blocks": [
            {"id": "a", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {"id": "x", "type": "XOR"},
        ],
        "wires": [
            {"from": ["a", "OUT"], "to": ["x", "IN1"]},
            {"from": ["x", "OUT"], "to": ["x", "IN2"], "delay": True},
        ],
    }
    if rev is not None:
        plan["rev"] = rev
    return plan


def _good_plan() -> dict[str, Any]:
    return {
        "id": "loop",
        "name": "Loop",
        "enabled": True,
        "blocks": [{"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}}],
        "wires": [],
    }


def _issue(hass: HomeAssistant) -> ir.IssueEntry | None:
    return ir.async_get(hass).async_get_issue(DOMAIN, "plan_loop")


async def _switch_on(hass: HomeAssistant) -> None:
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await hass.async_block_till_done()


async def test_error_issue_until_the_plan_runs_again(hass: HomeAssistant) -> None:
    await _setup(hass)
    await _switch_on(hass)
    mgr = _mgr(hass)
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    issue = _issue(hass)
    assert issue is not None
    assert (issue.severity, issue.translation_key) == (ir.IssueSeverity.ERROR, "plan_error")
    assert issue.translation_placeholders["plan"] == "Loop"
    assert "converge" in issue.translation_placeholders["error"]
    mgr.save(_good_plan(), mgr.get("loop").data["rev"])
    assert _issue(hass) is None


@pytest.mark.parametrize("action", ["disable", "delete", "unload"])
async def test_error_issue_goes_when_the_plan_goes(hass: HomeAssistant, action: str) -> None:
    entry = await _setup(hass)
    await _switch_on(hass)
    mgr = _mgr(hass)
    mgr.save(_loop_plan())
    mgr.set_enabled("loop", True)
    assert _issue(hass) is not None
    if action == "disable":
        mgr.set_enabled("loop", False)
    elif action == "delete":
        mgr.delete("loop")
    else:
        assert await hass.config_entries.async_unload(entry.entry_id)
    assert _issue(hass) is None


async def test_fallback_issue_is_a_warning(hass: HomeAssistant) -> None:
    await _setup(hass)
    await _switch_on(hass)
    mgr = _mgr(hass)
    mgr.save(_good_plan())
    mgr.set_enabled("loop", True)
    rev = mgr.get("loop").data["rev"]
    mgr.last_good["loop"] = {**_good_plan(), "rev": rev}
    mgr.save(_loop_plan(), rev)  # the edit never settles: the last working version runs
    assert mgr.get("loop").status == "fallback"
    issue = _issue(hass)
    assert issue is not None
    assert (issue.severity, issue.translation_key) == (ir.IssueSeverity.WARNING, "plan_fallback")
    placeholders = issue.translation_placeholders
    assert (placeholders["rev"], placeholders["fallback_rev"]) == (str(rev + 1), str(rev))
    mgr.save(_good_plan(), rev + 1)  # the current version runs again
    assert _issue(hass) is None


async def test_issue_for_a_stored_failing_plan_at_startup(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    from homeassistant.core import CoreState

    await _switch_on_before_setup(hass)
    hass_storage["yaac.plans"] = {
        "version": 1,
        "key": "yaac.plans",
        "data": {"plans": [_loop_plan(3), {"id": "bad", "blocks": "nope"}]},
    }
    hass.set_state(CoreState.starting)
    entry = await _setup(hass)
    # the broken plan is reported before HA has started, the failing one once it ran
    assert ir.async_get(hass).async_get_issue(DOMAIN, "plan_bad") is not None
    assert _issue(hass) is None
    hass.bus.async_fire("homeassistant_started")
    await hass.async_block_till_done()
    assert _issue(hass) is not None
    hass.set_state(CoreState.running)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert ir.async_get(hass).async_get_issue(DOMAIN, "plan_bad") is None


async def _switch_on_before_setup(hass: HomeAssistant) -> None:
    from homeassistant.setup import async_setup_component

    await async_setup_component(hass, "input_boolean", {"input_boolean": {"yaac_test_sw": {}}})
    await _switch_on(hass)
