"""Shelly provisioning actions against fake Shellies served over HTTP on 127.0.0.1."""

from __future__ import annotations

import json
from collections.abc import AsyncIterator, Awaitable, Callable
from datetime import timedelta
from pathlib import Path
from typing import Any

import pytest
from aiohttp import web
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from test_init import _setup

from custom_components.yaac import shelly_provision
from custom_components.yaac.const import DOMAIN
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.engine import shelly_fbh as fbh
from tests.engine.fake_shelly import FakeShelly

pytestmark = pytest.mark.usefixtures("socket_enabled")

Serve = Callable[[FakeShelly], Awaitable[str]]


@pytest.fixture
async def serve() -> AsyncIterator[Serve]:
    runners: list[web.AppRunner] = []

    async def start(dev: FakeShelly) -> str:
        runner = web.AppRunner(dev.app())
        await runner.setup()
        await web.TCPSite(runner, "127.0.0.1", 0).start()
        runners.append(runner)
        return f"127.0.0.1:{runner.addresses[0][1]}"

    yield start
    for runner in runners:
        await runner.cleanup()


async def _call(hass: HomeAssistant, service: str, data: dict[str, Any]) -> Any:
    return await hass.services.async_call(
        DOMAIN, service, data, blocking=True, return_response=True
    )


def _shelly_device(
    hass: HomeAssistant, dev: FakeShelly, addr: str, password: str | None = None
) -> str:
    """The device as the Shelly integration would have added it (entry not loaded), with
    entities for the FBH virtual components (unique id ``<mac>-<key>-<attribute>``)."""
    host, port = addr.split(":")
    data: dict[str, Any] = {"host": host, "port": int(port), "gen": dev.gen}
    if password:
        data |= {"username": "admin", "password": password}
    entry = MockConfigEntry(domain="shelly", data=data, unique_id=dev.mac)
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        connections={(dr.CONNECTION_NETWORK_MAC, dr.format_mac(dev.mac))},
        name=f"Shelly {dev.mac[-4:]}",
    )
    reg = er.async_get(hass)
    for domain, key in (
        ("number", "number:200"),
        ("number", "number:201"),
        ("binary_sensor", "boolean:202"),
    ):
        reg.async_get_or_create(
            domain,
            "shelly",
            f"{dev.mac.lower()}-{key}-{key.split(':')[0]}",
            config_entry=entry,
            device_id=device.id,
            suggested_object_id=f"shelly_{dev.mac[-4:].lower()}_{key.replace(':', '_')}",
        )
    return device.id


async def test_provision_from_scratch_again_export_and_diagnostics(
    hass: HomeAssistant, serve: Serve, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    entry = await _setup(hass)
    dev = FakeShelly(switches=1)
    addr = await serve(dev)
    res = await _call(
        hass,
        "shelly_provision",
        {"role": "Bath", "host": addr, "cycle_s": 900, "blu": ["AA:BB:CC:DD:EE:01"]},
    )
    assert res["uploaded"] and res["version"] == fbh.script_version(fbh.load_script())
    assert res["device"]["mac"] == dev.mac
    script = dev.script()
    assert script is not None and script["running"] and script["enable"]
    assert fbh.parse_cfg(script["code"])["cycle_s"] == 900
    # the real script file went up in ASCII chunks of at most CHUNK bytes
    puts = [p["code"] for m, p in dev.calls if m == "Script.PutCode"]
    assert len(puts) > 10 and all(len(c.encode()) <= fbh.CHUNK for c in puts)
    assert "".join(puts) == script["code"]
    assert dev.switch_cfg[0]["initial_state"] == "off"
    assert dev.switch_cfg[0]["in_mode"] == "detached"

    stored = shelly_provision.get_devices(hass).devices["Bath"]
    assert stored["host"] == addr and stored["device"]["mac"] == dev.mac
    assert stored["settings"] == {"cycle_s": 900}
    assert [h["action"] for h in stored["history"]] == ["provision"]
    assert "password" not in json.dumps(stored)

    # again, role only: host and settings from the store, nothing written on the device
    dev.calls.clear()
    res = await _call(hass, "shelly_provision", {"role": "Bath"})
    assert not res["uploaded"] and res["actions"] == [] and dev.writes() == []

    check = await _call(hass, "shelly_check", {})
    assert check["Bath"]["script"] == "running" and check["Bath"]["problems"] == []
    assert check["Bath"]["mode"] == "normal"
    assert check["Bath"]["fallback"][0]["thermostat"] is True
    stored = shelly_provision.get_devices(hass).devices["Bath"]
    assert stored["fallback"] == check["Bath"]["fallback"] and stored["fallback_at"]

    monkeypatch.setattr(shelly_provision, "EXPORT_DIR", str(tmp_path / "yaac_shelly"))
    out = await _call(hass, "shelly_export", {})
    assert "| O1 | Bath | number:200 | SW1 | thermostat |" in out["markdown"]
    md = (tmp_path / "yaac_shelly" / "devices.md").read_text(encoding="utf-8")
    assert md == out["markdown"]
    assert "Bath" in json.loads((tmp_path / "yaac_shelly" / "devices.json").read_text("utf-8"))

    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["shelly_devices"]["Bath"]["device"]["mac"] == dev.mac

    # the store survives a restart of the registry
    fresh = shelly_provision.ShellyDevices(hass)
    await fresh.async_load()
    assert fresh.devices["Bath"]["hash"] == stored["hash"]


async def test_new_script_version_raises_issue_and_provision_updates(
    hass: HomeAssistant, serve: Serve
) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=4, model="SPSW-104PE16EU", gen=2)
    addr = await serve(dev)
    await _call(
        hass,
        "shelly_provision",
        {
            "role": "Manifold",
            "host": addr,
            "rooms": ["Bath", "Kitchen", "Bed", "Hall"],
            "inputs": [0, 1, None, "none"],
        },
    )
    devices = shelly_provision.get_devices(hass)
    assert [c["input"] for c in devices.devices["Manifold"]["channels"]] == [0, 1, None, None]
    template = await devices.template()
    devices._template = template.replace(
        f'let FBH_VERSION = "{fbh.script_version(template)}";', 'let FBH_VERSION = "9.9.9";'
    )
    check = await _call(hass, "shelly_check", {"role": "Manifold"})
    assert check["Manifold"]["problems"] == ["outdated"]
    issues = ir.async_get(hass)
    assert issues.async_get_issue(DOMAIN, "shelly_outdated_manifold") is not None

    res = await _call(hass, "shelly_provision", {"role": "Manifold"})
    assert res["uploaded"] and res["version"] == "9.9.9"
    assert issues.async_get_issue(DOMAIN, "shelly_outdated_manifold") is None
    assert len(dev.scripts) == 1 and len(dev.schedules) == 1

    # learned fallback duties written by the script show up in the check and the export
    dev.kvs[fbh.LEARN_KEY] = json.dumps({"2": [22.5, 30], "3": [18, 4]})
    check = await _call(hass, "shelly_check", {"role": "Manifold"})
    duties = [(f["learned"], f["fallback_duty"]) for f in check["Manifold"]["fallback"]]
    assert duties == [(False, 35), (False, 35), (True, 22.5), (False, 35)]
    md = (await _call(hass, "shelly_export", {}))["markdown"]
    assert "| O3 | Bed | number:202 | - | 22.5 % learned (22.5 % avg, 30 h) |" in md
    assert "| O4 | Hall | number:203 | - | 35 % fixed (learning 4 h) |" in md

    # a channel without load (learned power in the script's KVS key): repair issue
    dev.kvs[fbh.POWER_KEY] = json.dumps({"1": [3.1, 50, "fault", 0], "2": [2.0, 9, "changed", 4.0]})
    check = await _call(hass, "shelly_check", {"role": "Manifold"})
    assert check["Manifold"]["problems"] == ["actuator"]
    assert [p["state"] for p in check["Manifold"]["power"]] == ["ok", "fault", "changed", "ok"]
    issue = issues.async_get_issue(DOMAIN, "shelly_actuator_manifold")
    assert issue is not None and issue.translation_placeholders is not None
    assert issue.translation_placeholders["channels"] == "Kitchen (no load)"
    dev.kvs[fbh.POWER_KEY] = json.dumps({"1": [3.1, 50, "ok", 0]})
    await _call(hass, "shelly_check", {"role": "Manifold"})
    assert issues.async_get_issue(DOMAIN, "shelly_actuator_manifold") is None

    # a stopped script: issue, background check finds it, provision starts it again
    dev.script()["running"] = False  # type: ignore[index]
    result = await devices.async_check_all()
    assert result["Manifold"]["problems"] == ["stopped"]
    assert issues.async_get_issue(DOMAIN, "shelly_stopped_manifold") is not None
    await _call(hass, "shelly_provision", {"role": "Manifold"})
    assert dev.script()["running"]  # type: ignore[index]
    assert issues.async_get_issue(DOMAIN, "shelly_stopped_manifold") is None


async def test_replace_restores_role_on_new_device_and_moves_entities(
    hass: HomeAssistant, serve: Serve
) -> None:
    await _setup(hass)
    old = FakeShelly(switches=1, mac="AABBCCDDEE01")
    old_addr = await serve(old)
    old_device = _shelly_device(hass, old, old_addr)
    await _call(
        hass,
        "shelly_provision",
        {"role": "Bath", "device_id": old_device, "fallback_duty_pct": 25},
    )
    reg = er.async_get(hass)
    old_ids = sorted(e.entity_id for e in er.async_entries_for_device(reg, old_device))
    stored = shelly_provision.get_devices(hass).devices["Bath"]
    assert stored["ha_device_id"] == old_device

    # the old device dies; a new one is added to the Shelly integration
    old.online = False
    check = await _call(hass, "shelly_check", {"role": "Bath"})
    assert check["Bath"]["problems"] == ["unreachable"]
    new = FakeShelly(switches=1, mac="AABBCCDDEE02")
    new_addr = await serve(new)
    new_device = _shelly_device(hass, new, new_addr)

    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "shelly_replace", {"role": "Kitchen", "device_id": new_device})
    assert err.value.translation_key == "shelly_unknown_role"
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "shelly_replace", {"role": "Bath"})
    assert err.value.translation_key == "shelly_no_target"

    res = await _call(hass, "shelly_replace", {"role": "Bath", "device_id": new_device})
    assert res["uploaded"] and res["old_mac"] == old.mac and res["device"]["mac"] == new.mac
    script = new.script()
    assert script is not None and script["running"]
    cfg = fbh.parse_cfg(script["code"])
    assert cfg["fallback_duty_pct"] == 25 and cfg["channels"][0]["name"] == "Bath"
    assert set(new.virtual) == {"number:200", "number:201", "boolean:202", "number:203"}
    assert new.switch_cfg[0]["in_mode"] == "detached"

    stored = shelly_provision.get_devices(hass).devices["Bath"]
    assert stored["host"] == new_addr and stored["device"]["mac"] == new.mac
    assert stored["ha_device_id"] == new_device
    assert [h["action"] for h in stored["history"]] == ["provision", "replace"]
    # the plans' entity ids now belong to the new device
    assert len(res["entities"]["moved"]) == 3 and res["entities"]["missing"] == []
    assert sorted(e.entity_id for e in er.async_entries_for_device(reg, new_device)) == old_ids
    assert er.async_entries_for_device(reg, old_device) == []

    check = await _call(hass, "shelly_check", {"role": "Bath"})
    assert check["Bath"]["problems"] == [] and check["Bath"]["device"]["mac"] == new.mac


async def test_auth_and_errors(hass: HomeAssistant, serve: Serve) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=1, password="s3cret")
    addr = await serve(dev)
    with pytest.raises(HomeAssistantError) as err:
        await _call(hass, "shelly_provision", {"role": "Bath", "host": addr})
    assert err.value.translation_key == "shelly_auth"
    with pytest.raises(HomeAssistantError) as err:
        await _call(hass, "shelly_provision", {"role": "Bath", "host": addr, "password": "wrong"})
    assert err.value.translation_key == "shelly_auth"
    assert dev.script() is None
    # password from the Shelly integration's entry
    device = _shelly_device(hass, dev, addr, password="s3cret")
    res = await _call(hass, "shelly_provision", {"role": "Bath", "device_id": device})
    assert res["uploaded"] and dev.script() is not None
    assert "s3cret" not in json.dumps(shelly_provision.get_devices(hass).devices)
    # check re-uses the entry's password
    check = await _call(hass, "shelly_check", {"role": "Bath"})
    assert check["Bath"]["problems"] == []

    # invalid role, device with too few channels, unknown device, no target
    with pytest.raises(ServiceValidationError) as err:
        await _call(
            hass,
            "shelly_provision",
            {"role": "X", "host": addr, "password": "s3cret", "rooms": ["a", "b"]},
        )
    assert err.value.translation_key == "shelly_role_invalid"
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "shelly_provision", {"role": "X", "host": addr, "cycle_s": 5})
    assert err.value.translation_key == "shelly_role_invalid"
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "shelly_provision", {"role": "X", "device_id": "nope"})
    assert err.value.translation_key == "shelly_not_shelly"
    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "shelly_provision", {"role": "X"})
    assert err.value.translation_key == "shelly_no_target"
    # unreachable host
    dev.online = False
    with pytest.raises(HomeAssistantError) as err:
        await _call(hass, "shelly_provision", {"role": "Bath", "host": addr, "password": "s3cret"})
    assert err.value.translation_key == "shelly_rpc"


async def test_fallback_and_unreachable_raise_issue_after_grace(
    hass: HomeAssistant, serve: Serve
) -> None:
    entry = await _setup(hass)
    dev = FakeShelly(switches=1, mac="AABBCCDDEE03")
    device = _shelly_device(hass, dev, await serve(dev))
    await _call(hass, "shelly_provision", {"role": "Bath Room", "device_id": device})
    devices = shelly_provision.get_devices(hass)
    watch = devices.fallback
    watch.start()
    entity = "binary_sensor.shelly_ee03_boolean_202"
    assert {r: w.entity_id for r, w in watch.watches.items()} == {"Bath Room": entity}
    issues = ir.async_get(hass)
    fallback, unreachable = "shelly_fallback_bath_room", "shelly_unreachable_bath_room"
    log = entry.runtime_data.events.log

    def raised() -> set[str]:
        return {i for i in (fallback, unreachable) if issues.async_get_issue(DOMAIN, i)}

    async def wait(seconds: float) -> None:
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=seconds))
        await hass.async_block_till_done()

    # unavailable: grace first, then "unreachable"
    hass.states.async_set(entity, "off")
    await hass.async_block_till_done()
    assert raised() == set()
    hass.states.async_set(entity, "unavailable")
    await wait(watch.grace_s - 10)
    assert raised() == set()
    await wait(watch.grace_s + 10)
    assert raised() == {unreachable}
    assert log.query(kind="shelly")[-1]["text"].startswith("Bath Room: unreachable since")

    # on: the unreachable issue goes, the fallback issue comes after its own grace
    hass.states.async_set(entity, "on")
    await hass.async_block_till_done()
    assert raised() == set()
    await wait(watch.grace_s - 10)
    assert raised() == set()
    await wait(watch.grace_s + 10)
    assert raised() == {fallback}
    issue = issues.async_get_issue(DOMAIN, fallback)
    assert issue is not None and issue.translation_placeholders["role"] == "Bath Room"
    assert issue.severity is ir.IssueSeverity.WARNING
    last = log.query(kind="shelly")[-1]
    assert last["text"].startswith("Bath Room: fallback since") and last["entity"] == entity

    # back to normal clears the issue and logs it
    hass.states.async_set(entity, "off")
    await hass.async_block_till_done()
    assert raised() == set()
    assert log.query(kind="shelly")[-1]["text"] == "Bath Room: back to normal"

    # a blip shorter than the grace raises and logs nothing
    count = len(log.query(kind="shelly"))
    hass.states.async_set(entity, "on")
    await hass.async_block_till_done()
    hass.states.async_set(entity, "off")
    await wait(2 * watch.grace_s)
    assert raised() == set() and len(log.query(kind="shelly")) == count

    # stop: a pending grace does not raise anything
    hass.states.async_set(entity, "on")
    await hass.async_block_till_done()
    devices.stop()
    assert watch.watches == {}
    await wait(2 * watch.grace_s)
    assert raised() == set()


async def test_fallback_watch_skips_devices_without_entity(
    hass: HomeAssistant, serve: Serve
) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=1, mac="AABBCCDDEE04")
    addr = await serve(dev)
    await _call(hass, "shelly_provision", {"role": "Kitchen", "host": addr})
    watch = shelly_provision.get_devices(hass).fallback
    watch.start()
    assert watch.watches == {}
    # the device appears in the Shelly integration later: the next scan finds it
    _shelly_device(hass, dev, addr)
    await hass.async_block_till_done()
    assert list(watch.watches) == ["Kitchen"]
    watch.stop()


async def test_reprovision_with_rooms_keeps_blu_and_ble_issue(
    hass: HomeAssistant, serve: Serve
) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=2)
    dev.ble["enable"] = False
    addr = await serve(dev)
    await _call(
        hass,
        "shelly_provision",
        {
            "role": "Duo",
            "host": addr,
            "rooms": ["Bath", "Kitchen"],
            "blu": ["AA:BB:CC:DD:EE:01", "-"],
        },
    )
    assert dev.ble["enable"] is True
    # new room list without blu: the sensor stays with the room of the same name
    await _call(hass, "shelly_provision", {"role": "Duo", "rooms": ["Hall", "Bath"]})
    stored = shelly_provision.get_devices(hass).devices["Duo"]
    assert [(c["name"], c["blu"]) for c in stored["channels"]] == [
        ("Hall", None),
        ("Bath", "aa:bb:cc:dd:ee:01"),
    ]
    # Bluetooth switched off later: the check raises the repair issue, then clears it
    dev.ble["enable"] = False
    check = await _call(hass, "shelly_check", {})
    assert "ble_off" in check["Duo"]["problems"]
    issues = ir.async_get(hass)
    assert issues.async_get_issue(DOMAIN, "shelly_ble_duo") is not None
    dev.ble["enable"] = True
    await _call(hass, "shelly_check", {})
    assert issues.async_get_issue(DOMAIN, "shelly_ble_duo") is None


async def test_reprovision_keeps_start_settings(hass: HomeAssistant, serve: Serve) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=1)
    addr = await serve(dev)
    await _call(
        hass, "shelly_provision", {"role": "Solo", "host": addr, "start_pct": 3, "start_on_s": 420}
    )
    cfg = fbh.parse_cfg(dev.script()["code"])  # type: ignore[index]
    assert cfg["start_pct"] == 3 and cfg["start_on_s"] == 420
    await _call(hass, "shelly_provision", {"role": "Solo"})
    stored = shelly_provision.get_devices(hass).devices["Solo"]
    assert stored["settings"]["start_pct"] == 3 and stored["settings"]["start_on_s"] == 420
    assert fbh.parse_cfg(dev.script()["code"])["start_on_s"] == 420  # type: ignore[index]


async def test_reprovision_keeps_rise_pct(hass: HomeAssistant, serve: Serve) -> None:
    await _setup(hass)
    dev = FakeShelly(switches=1)
    addr = await serve(dev)
    await _call(hass, "shelly_provision", {"role": "Solo", "host": addr, "rise_pct": 20})
    assert fbh.parse_cfg(dev.script()["code"])["rise_pct"] == 20  # type: ignore[index]
    await _call(hass, "shelly_provision", {"role": "Solo"})
    stored = shelly_provision.get_devices(hass).devices["Solo"]
    assert stored["settings"]["rise_pct"] == 20
    assert fbh.parse_cfg(dev.script()["code"])["rise_pct"] == 20  # type: ignore[index]
