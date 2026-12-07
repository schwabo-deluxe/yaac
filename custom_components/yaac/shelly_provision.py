"""Shelly provisioning: YAAC installs and restores the floor heating script on a Shelly.

Actions ``yaac.shelly_provision`` (install or update a role on a device), ``yaac.shelly_replace``
(restore a stored role onto a new device, e.g. after a defect), ``yaac.shelly_check`` (script
running, version, mode) and ``yaac.shelly_export`` (per-installation device list as Markdown
and JSON in ``<config>/yaac_shelly/``). The steps are in ``engine/shelly_fbh.py``; here the
Home Assistant side: HTTP JSON-RPC over HA's aiohttp session (digest auth when the device has a
password), the target from a host or a device of the Shelly integration (host and password
are taken from its config entry), the store ``yaac.shelly_devices`` (one entry per role, no
passwords), repair issues for a stopped or outdated script and moving the entity ids of the
old device to the new one on a replace, so plans keep working.
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
import secrets
from collections.abc import Mapping
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import aiohttp
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.storage import Store

from .const import CONF_SHELLY_AUTO_UPDATE, DOMAIN
from .engine import shelly_fbh as fbh
from .shelly_fallback import FallbackWatch

_LOGGER = logging.getLogger(__name__)

STORE_KEY = "yaac.shelly_devices"
STORE_VERSION = 1
DATA_KEY = f"{DOMAIN}_shelly"
EXPORT_DIR = "yaac_shelly"
TIMEOUT_S = 10
HISTORY_MAX = 20
#: background check of all stored devices (outdated script after a YAAC update, stopped)
CHECK_FIRST_S = 120
CHECK_EVERY = timedelta(hours=12)
ISSUE_STOPPED = "shelly_stopped"
ISSUE_OUTDATED = "shelly_outdated"
ISSUE_ACTUATOR = "shelly_actuator"
ISSUE_BLE = "shelly_ble"


def _actuator_text(power: list[dict[str, Any]]) -> str:
    """Channels with a power problem for the repair text: ``Room (no load), Room 2 (...)``."""
    names = {"fault": "no load", "overload": "overload"}
    return ", ".join(f"{p['name']} ({names[p['state']]})" for p in power if p.get("state") in names)


class HttpRpc:
    """``call(method, params)`` over ``POST http://<host>/rpc`` with digest auth on 401."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        host: str,
        password: str | None,
        username: str = fbh.DEFAULT_USER,
    ) -> None:
        self.session = session
        self.host = host
        self.password = password or None
        self.username = username or fbh.DEFAULT_USER
        self._challenge: dict[str, str] | None = None
        self._nc = 0
        self._id = 0

    async def __call__(self, method: str, params: dict[str, Any] | None = None) -> Any:
        self._id += 1
        body = {"id": self._id, "method": method, "params": params or {}}
        for attempt in range(2):
            headers = {}
            if self._challenge is not None and self.password:
                self._nc += 1
                headers["Authorization"] = fbh.digest_authorization(
                    self._challenge,
                    self.username,
                    self.password,
                    "POST",
                    "/rpc",
                    self._nc,
                    secrets.token_hex(8),
                )
            try:
                async with self.session.post(
                    f"http://{self.host}/rpc",
                    json=body,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=TIMEOUT_S),
                ) as resp:
                    if resp.status == 401:
                        challenge = fbh.parse_challenge(resp.headers.get("WWW-Authenticate", ""))
                        if not self.password or not challenge or attempt:
                            raise fbh.ShellyAuthError(method, 401, "authentication required")
                        self._challenge, self._nc = challenge, 0
                        continue
                    if resp.status != 200:
                        raise fbh.ShellyError(method, resp.status, f"HTTP {resp.status}")
                    answer = await resp.json(content_type=None)
            except (aiohttp.ClientError, TimeoutError, ValueError) as err:
                raise fbh.ShellyError(method, -1, str(err) or type(err).__name__) from err
            if not isinstance(answer, dict):
                raise fbh.ShellyError(method, -1, "no JSON-RPC answer")
            error = answer.get("error")
            if error:
                code = int(error.get("code", -1)) if isinstance(error, dict) else -1
                msg = str(error.get("message", "")) if isinstance(error, dict) else str(error)
                if code == 401:
                    raise fbh.ShellyAuthError(method, code, msg)
                raise fbh.ShellyError(method, code, msg)
            return answer.get("result")
        raise fbh.ShellyAuthError(method, 401, "authentication failed")


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def _entry_ids(device: dr.DeviceEntry) -> list[str]:
    """Config entries of a device (newer HA: one ``config_entry_id``; older: a set)."""
    single = getattr(device, "config_entry_id", None)
    if single:
        return [str(single)]
    return list(device.config_entries)


def _slug(role: str) -> str:
    return re.sub(r"[^a-z0-9_]+", "_", fbh.ascii_name(role).lower()).strip("_") or "role"


class ShellyDevices:
    """The stored roles and the background check."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
        self.devices: dict[str, dict[str, Any]] = {}
        self._template: str | None = None
        self._loaded = False
        self._lock = asyncio.Lock()
        self._unsubs: list[Any] = []
        self.fallback = FallbackWatch(hass, self)
        self._wanted = False

    async def async_load(self) -> None:
        if not self._loaded:
            stored = await self.store.async_load() or {}
            self.devices = dict(stored.get("devices") or {})
            self._loaded = True

    async def async_save(self) -> None:
        await self.store.async_save({"devices": self.devices})

    async def template(self) -> str:
        if self._template is None:
            self._template = await self.hass.async_add_executor_job(fbh.load_script)
        return self._template

    # ------------------------------------------------------------------ target --
    def target(
        self, host: str | None, device_id: str | None, password: str | None
    ) -> tuple[str, str | None, str, str | None]:
        """(host, password, username, HA device id) from a host or a Shelly device."""
        if device_id:
            device = dr.async_get(self.hass).async_get(device_id)
            entry = None
            if device is not None:
                entry = next(
                    (
                        e
                        for eid in _entry_ids(device)
                        if (e := self.hass.config_entries.async_get_entry(eid)) is not None
                        and e.domain == "shelly"
                    ),
                    None,
                )
            if entry is None or not entry.data.get("host"):
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="shelly_not_shelly"
                )
            port = entry.data.get("port")
            addr = str(entry.data["host"])
            if port and int(port) != 80:
                addr = f"{addr}:{port}"
            return (
                addr,
                password or entry.data.get("password"),
                str(entry.data.get("username") or fbh.DEFAULT_USER),
                device_id,
            )
        if host:
            return host.strip(), password, fbh.DEFAULT_USER, None
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="shelly_no_target")

    def rpc(self, host: str, password: str | None, username: str) -> HttpRpc:
        return HttpRpc(async_get_clientsession(self.hass), host, password, username)

    def ha_device_for_mac(self, mac: str) -> str | None:
        if not mac:
            return None
        # devices of the Shelly integration only (connections are not unique across entries)
        wanted = (dr.CONNECTION_NETWORK_MAC, dr.format_mac(mac))
        reg = dr.async_get(self.hass)
        for entry in self.hass.config_entries.async_entries("shelly"):
            for device in dr.async_entries_for_config_entry(reg, entry.entry_id):
                if wanted in device.connections:
                    return device.id
        return None

    # ----------------------------------------------------------------- actions --
    async def async_provision(
        self,
        role: dict[str, Any],
        host: str,
        password: str | None,
        username: str,
        ha_device: str | None,
        *,
        force: bool,
        action: str,
    ) -> dict[str, Any]:
        template = await self.template()
        call = self.rpc(host, password, username)
        async with self._lock:
            try:
                res = await fbh.provision(call, template, role, force=force)
            except fbh.RoleError as err:
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="shelly_role_invalid",
                    translation_placeholders={"error": str(err)},
                ) from err
            except fbh.ShellyError as err:
                raise _device_error(err, host) from err
            old = self.devices.get(role["role"]) or {}
            history = list(old.get("history") or [])
            history.append({"at": _now(), "action": action, "mac": res["device"]["mac"]})
            entry = {
                **role,
                "host": host,
                "ha_device_id": ha_device or self.ha_device_for_mac(res["device"]["mac"]),
                "device": res["device"],
                "script_id": res["script_id"],
                "version": res["version"],
                "hash": res["hash"],
                "provisioned": _now(),
                "history": history[-HISTORY_MAX:],
            }
            if old.get("fallback") and (old.get("device") or {}).get("mac") == res["device"]["mac"]:
                # learned on this device, kept until the next check
                entry["fallback"], entry["fallback_at"] = old["fallback"], old.get("fallback_at")
            self.devices[role["role"]] = entry
            await self.async_save()
        self.fallback.rescan()
        self._sync_issue(role["role"], [])
        _LOGGER.info(
            "shelly %s: %s on %s (%s)", action, role["role"], host, ", ".join(res["actions"]) or "-"
        )
        return {"role": role["role"], "host": host, **res}

    async def async_check(self, name: str) -> dict[str, Any]:
        entry = self.devices[name]
        role = {k: entry[k] for k in ("role", "channels", "heartbeat", "mode", "settings")}
        template = await self.template()
        host = str(entry.get("host") or "")
        password: str | None = None
        username = fbh.DEFAULT_USER
        ha_device = entry.get("ha_device_id")
        if ha_device and dr.async_get(self.hass).async_get(ha_device) is not None:
            try:
                host, password, username, _dev = self.target(None, ha_device, None)
            except ServiceValidationError:
                pass
        try:
            res = await fbh.check(self.rpc(host, password, username), template, role)
        except fbh.ShellyError as err:
            return {"role": name, "host": host, "error": str(err), "problems": ["unreachable"]}
        found = fbh.problems(res)
        if res["device"]["mac"] and res["device"]["mac"] != (entry.get("device") or {}).get("mac"):
            found.append("other_device")
        elif res["script"] != "missing":
            # learned fallback duties for the export (the script updates them hourly)
            entry["fallback"] = res["fallback"]
            entry["fallback_at"] = _now()
            await self.async_save()
        self._sync_issue(name, found, _actuator_text(res.get("power") or []))
        return {"role": name, "host": host, **res, "problems": found}

    @callback
    def _sync_issue(self, name: str, found: list[str], channels: str = "") -> None:
        slug = _slug(name)
        for key, codes in (
            (ISSUE_STOPPED, {"stopped", "missing"}),
            (ISSUE_OUTDATED, {"outdated", "changed"}),
            (ISSUE_ACTUATOR, {"actuator"}),
            (ISSUE_BLE, {"ble_off"}),
        ):
            issue = f"{key}_{slug}"
            if codes & set(found):
                ir.async_create_issue(
                    self.hass,
                    DOMAIN,
                    issue,
                    is_fixable=key == ISSUE_OUTDATED,
                    severity=ir.IssueSeverity.WARNING,
                    translation_key=key,
                    translation_placeholders={"role": name, "channels": channels}
                    if key == ISSUE_ACTUATOR
                    else {"role": name},
                    data={"role": name} if key == ISSUE_OUTDATED else None,
                )
            else:
                ir.async_delete_issue(self.hass, DOMAIN, issue)

    def move_entities(
        self, old_device: str | None, new_device: str | None, keys: list[str]
    ) -> dict[str, Any]:
        """Give the new device's entities of ``keys`` (``number:200`` …) the entity ids of the
        old device's, so plans and dashboards keep working. Old entities are removed."""
        out: dict[str, Any] = {"moved": [], "missing": []}
        if not old_device or not new_device or old_device == new_device:
            return out
        reg = er.async_get(self.hass)

        def by_key(device: str) -> dict[tuple[str, str], er.RegistryEntry]:
            found: dict[tuple[str, str], er.RegistryEntry] = {}
            for ent in er.async_entries_for_device(reg, device, include_disabled_entities=True):
                uid = f"-{ent.unique_id}-"
                for key in keys:
                    if f"-{key}-" in uid:
                        found[(key, ent.domain)] = ent
            return found

        old, new = by_key(old_device), by_key(new_device)
        for k, ent in sorted(old.items()):
            target = new.get(k)
            if target is None:
                out["missing"].append(ent.entity_id)
                continue
            if target.entity_id == ent.entity_id:
                continue
            reg.async_remove(ent.entity_id)
            reg.async_update_entity(target.entity_id, new_entity_id=ent.entity_id)
            out["moved"].append({"from": target.entity_id, "to": ent.entity_id})
        return out

    # -------------------------------------------------------------- background --
    @callback
    def start(self) -> None:
        self.stop()

        @callback
        def run(_now: Any) -> None:
            self.hass.async_create_background_task(
                self.async_check_all(auto_update=self.auto_update()), "yaac shelly check"
            )

        self._wanted = True

        async def watch() -> None:
            await self.async_load()
            if self._wanted:
                self.fallback.start()

        self.hass.async_create_background_task(watch(), "yaac shelly fallback watch")
        self._unsubs.append(async_call_later(self.hass, CHECK_FIRST_S, run))
        self._unsubs.append(async_track_time_interval(self.hass, run, CHECK_EVERY))

    @callback
    def stop(self) -> None:
        self._wanted = False
        self.fallback.stop()
        while self._unsubs:
            self._unsubs.pop()()

    def auto_update(self) -> bool:
        """The option "Update Shelly scripts automatically" of the integration."""
        return any(
            bool(entry.options.get(CONF_SHELLY_AUTO_UPDATE, False))
            for entry in self.hass.config_entries.async_entries(DOMAIN)
        )

    async def async_check_all(self, *, auto_update: bool = False) -> dict[str, Any]:
        """Check all stored devices; with ``auto_update`` an outdated or changed script is
        updated at once (never a stopped, missing or unreachable device, nor another one)."""
        await self.async_load()
        out: dict[str, Any] = {}
        for name in sorted(self.devices):
            out[name] = await self.async_check(name)
            found = set(out[name].get("problems") or [])
            if (
                auto_update
                and found & {"outdated", "changed"}
                and not found & {"stopped", "missing", "unreachable", "other_device"}
            ):
                try:
                    await async_provision_role(self.hass, {"role": name})
                except Exception as err:  # noqa: BLE001 - the repair issue stays
                    _LOGGER.warning("shelly auto update of %s failed: %s", name, err)
                else:
                    _LOGGER.info("shelly %s: script updated automatically", name)
                    out[name]["updated"] = True
        return out

    def export(self, version: str) -> dict[str, Any]:
        return {
            "markdown": fbh.export_markdown(self.devices, version),
            "devices": self.devices,
        }


def _device_error(err: fbh.ShellyError, host: str) -> HomeAssistantError:
    if isinstance(err, fbh.ShellyAuthError):
        return HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="shelly_auth",
            translation_placeholders={"host": host},
        )
    return HomeAssistantError(
        translation_domain=DOMAIN,
        translation_key="shelly_rpc",
        translation_placeholders={"host": host, "error": str(err)},
    )


def get_devices(hass: HomeAssistant) -> ShellyDevices:
    devices: ShellyDevices | None = hass.data.get(DATA_KEY)
    if devices is None:
        devices = hass.data[DATA_KEY] = ShellyDevices(hass)
    return devices


def _write_export(folder: Path, markdown: str, devices: dict[str, Any]) -> list[str]:
    folder.mkdir(parents=True, exist_ok=True)
    md, js = folder / "devices.md", folder / "devices.json"
    md.write_text(markdown, encoding="utf-8")
    js.write_text(json.dumps(devices, ensure_ascii=False, indent=1), encoding="utf-8")
    return [str(md), str(js)]


async def async_provision_role(hass: HomeAssistant, data: Mapping[str, Any]) -> dict[str, Any]:
    """What ``yaac.shelly_provision`` does; a stored role with only ``role`` in ``data`` is
    updated on its stored device with its stored rooms, inputs, sensors and settings."""
    devices = get_devices(hass)
    await devices.async_load()
    name = str(data["role"]).strip()
    stored = devices.devices.get(name)
    given = {k: data[k] for k in fbh.SETTINGS if k in data}
    rooms = data.get("rooms")
    inputs = data.get("inputs")
    blu = data.get("blu")
    if stored is not None and rooms is None:
        rooms = [c["name"] for c in stored["channels"]]
        if inputs is None:
            inputs = [c["input"] for c in stored["channels"]]
    if blu is None and stored is not None:
        # keep the stored sensor of every room that keeps its name (new rooms: none)
        by_name = {c["name"]: c.get("blu") for c in stored["channels"]}
        names = [str(r).strip() for r in rooms or [] if str(r).strip()] or [name]
        blu = [by_name.get(n) for n in names]
    base = dict(stored.get("settings") or {}) if stored is not None else {}
    try:
        role = fbh.make_role(name, rooms, inputs, {**base, **given}, blu)
    except fbh.RoleError as err:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="shelly_role_invalid",
            translation_placeholders={"error": str(err)},
        ) from err
    host, device_id = data.get("host"), data.get("device_id")
    if not host and not device_id and stored is not None:
        if stored.get("ha_device_id") and dr.async_get(hass).async_get(stored["ha_device_id"]):
            device_id = stored["ha_device_id"]
        else:
            host = stored.get("host")
    addr, password, user, ha_device = devices.target(host, device_id, data.get("password"))
    return await devices.async_provision(
        role,
        addr,
        password,
        user,
        ha_device,
        force=bool(data.get("force", False)),
        action="provision",
    )


def async_register_services(hass: HomeAssistant) -> None:
    """``yaac.shelly_provision``, ``yaac.shelly_replace``, ``yaac.shelly_check``,
    ``yaac.shelly_export`` (available while YAAC is set up, loaded or not)."""
    import voluptuous as vol
    from homeassistant.helpers import config_validation as cv

    devices = get_devices(hass)
    target = {
        vol.Optional("host"): cv.string,
        vol.Optional("device_id"): cv.string,
        vol.Optional("password"): cv.string,
    }
    settings = {vol.Optional(k): vol.Coerce(float) for k in fbh.SETTINGS}

    def _inputs(value: Any) -> list[int | None]:
        if not isinstance(value, list):
            raise vol.Invalid("list expected")
        out: list[int | None] = []
        for v in value:
            if v is None or (isinstance(v, str) and v.strip().lower() in ("", "none", "-")):
                out.append(None)
            else:
                out.append(int(v))
        return out

    async def provision_service(call: ServiceCall) -> dict[str, Any]:
        return await async_provision_role(hass, call.data)

    async def replace_service(call: ServiceCall) -> dict[str, Any]:
        await devices.async_load()
        name = str(call.data["role"]).strip()
        stored = devices.devices.get(name)
        if stored is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="shelly_unknown_role",
                translation_placeholders={
                    "role": name,
                    "roles": ", ".join(sorted(devices.devices)),
                },
            )
        if not call.data.get("host") and not call.data.get("device_id"):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="shelly_no_target"
            )
        addr, password, user, ha_device = devices.target(
            call.data.get("host"), call.data.get("device_id"), call.data.get("password")
        )
        role = {k: stored[k] for k in ("role", "channels", "heartbeat", "mode", "settings")}
        old_device = stored.get("ha_device_id")
        old_script = stored.get("script_id")
        res = await devices.async_provision(
            role, addr, password, user, ha_device, force=True, action="replace"
        )
        new_device = devices.devices[name].get("ha_device_id")
        entities: dict[str, Any] = {"moved": [], "missing": []}
        if call.data.get("move_entities", True) and new_device and new_device != old_device:
            # the Shelly integration creates entities for the new virtual components on a reload
            dev = dr.async_get(hass).async_get(new_device)
            for eid in _entry_ids(dev) if dev is not None else ():
                entry = hass.config_entries.async_get_entry(eid)
                if (
                    entry is not None
                    and entry.domain == "shelly"
                    and entry.state is ConfigEntryState.LOADED
                ):
                    await hass.config_entries.async_reload(eid)
            keys = [f"number:{c['duty']}" for c in role["channels"]]
            keys += [f"number:{c['sp']}" for c in role["channels"] if c.get("sp") is not None]
            keys += [f"number:{role['heartbeat']}", f"boolean:{role['mode']}"]
            if old_script == res["script_id"]:
                keys.append(f"script:{res['script_id']}")
            entities = devices.move_entities(old_device, new_device, keys)
        return {**res, "old_mac": (stored.get("device") or {}).get("mac"), "entities": entities}

    async def check_service(call: ServiceCall) -> dict[str, Any]:
        await devices.async_load()
        name = call.data.get("role")
        if not name:
            return await devices.async_check_all()
        name = str(name).strip()
        if name not in devices.devices:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="shelly_unknown_role",
                translation_placeholders={
                    "role": name,
                    "roles": ", ".join(sorted(devices.devices)),
                },
            )
        return {name: await devices.async_check(name)}

    async def export_service(_call: ServiceCall) -> dict[str, Any]:
        await devices.async_load()
        out = devices.export(fbh.script_version(await devices.template()))
        files = await hass.async_add_executor_job(
            _write_export, Path(hass.config.path(EXPORT_DIR)), out["markdown"], out["devices"]
        )
        return {**out, "files": files}

    hass.services.async_register(
        DOMAIN,
        "shelly_provision",
        provision_service,
        schema=vol.Schema(
            {
                vol.Required("role"): cv.string,
                **target,
                vol.Optional("rooms"): vol.All(cv.ensure_list, [cv.string]),
                vol.Optional("inputs"): _inputs,
                vol.Optional("blu"): vol.All(cv.ensure_list, [vol.Any(None, cv.string)]),
                **settings,
                vol.Optional("force", default=False): cv.boolean,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        "shelly_replace",
        replace_service,
        schema=vol.Schema(
            {
                vol.Required("role"): cv.string,
                **target,
                vol.Optional("move_entities", default=True): cv.boolean,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        "shelly_check",
        check_service,
        schema=vol.Schema({vol.Optional("role"): cv.string}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, "shelly_export", export_service, supports_response=SupportsResponse.OPTIONAL
    )
