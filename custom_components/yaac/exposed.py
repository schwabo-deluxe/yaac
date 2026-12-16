"""Block outputs published as HA entities: sensors (``Manager.exposures()``) and the
hand-mode controls (``Manager.hand_controls()``: switch / number).

The set of entities follows the manager (re-synced on every plan change); values are
polled once per second and written only when they change.

Devices: the service device "YAAC" holds the load sensor. The option ``expose_device``
puts the exposed entities on no device (default), on one device per plan or on the YAAC
device; switching keeps unique ids and entity ids, only the device (and with it the
friendly name prefix) changes.
"""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_interval

from .const import (
    CONF_EXPOSE_DEVICE,
    DOMAIN,
    EXPOSE_DEVICE_NONE,
    EXPOSE_DEVICE_PLAN,
    EXPOSE_DEVICE_YAAC,
)
from .data import YaacConfigEntry, YaacData

SIGNAL_PLANS_CHANGED = f"{DOMAIN}_plans_changed"
POLL = timedelta(seconds=1)
DEVICE_NAME = "YAAC"


def unique_id(key: str) -> str:
    return f"{DOMAIN}_{key}"


def renamed_key(key: str, pairs: list[tuple[str, str]]) -> str:
    """``key`` with the prefix of a renamed block replaced (``plan.old.`` -> ``plan.new.``)."""
    for old, new in pairs:
        if key.startswith(old):
            return new + key[len(old) :]
    return key


@callback
def async_rename_entities(
    hass: HomeAssistant, entry: YaacConfigEntry, plan_id: str, renames: dict[str, str]
) -> None:
    """Blocks of ``plan_id`` got new ids: the entity registry entries of their exposed outputs,
    hand controls, central functions, selects and scenes move to the new unique ids (entity id,
    name, history and dashboards stay) and the live entities are re-keyed on the next sync.
    Call before the plans-changed signal of the renamed plan."""
    data = entry.runtime_data
    pairs = [(f"{plan_id}.{old}.", f"{plan_id}.{new}.") for old, new in renames.items()]
    data.key_renames = pairs
    data.rename_gen += 1
    ent_reg = er.async_get(hass)
    moves: list[tuple[str, str]] = []  # entity id, new unique id
    for ent in er.async_entries_for_config_entry(ent_reg, entry.entry_id):
        key = ent.unique_id.removeprefix(f"{DOMAIN}_")
        new_key = renamed_key(key, pairs)
        if new_key != key and ent.unique_id.startswith(f"{DOMAIN}_"):
            moves.append((ent.entity_id, unique_id(new_key)))
    moving = {entity_id for entity_id, _ in moves}
    for entity_id, new_uid in moves:  # step 1: out of the way (a swap would collide)
        ent_reg.async_update_entity(entity_id, new_unique_id=f"{new_uid}.renaming")
    for entity_id, new_uid in moves:
        domain = entity_id.split(".", 1)[0]
        clash = ent_reg.async_get_entity_id(domain, DOMAIN, new_uid)
        if clash is not None and clash not in moving:  # an orphan of a block that was deleted
            ent_reg.async_remove(clash)
        ent_reg.async_update_entity(entity_id, new_unique_id=new_uid)


def _service_device_args(entry: YaacConfigEntry) -> dict[str, Any]:
    return {
        "identifiers": {(DOMAIN, entry.entry_id)},
        "name": DEVICE_NAME,
        "entry_type": DeviceEntryType.SERVICE,
    }


def service_device(entry: YaacConfigEntry) -> DeviceInfo:
    """The YAAC service device (load sensor; exposed entities in mode ``yaac``)."""
    return DeviceInfo(**_service_device_args(entry))


def _plan_identifier(entry: YaacConfigEntry, plan_id: str) -> tuple[str, str]:
    return DOMAIN, f"{entry.entry_id}_plan_{plan_id}"


def _plan_name(data: YaacData, plan_id: str) -> str:
    state = data.manager.plans.get(plan_id)
    return str((state.data.get("name") if state else "") or plan_id)


def device_mode(entry: YaacConfigEntry) -> str:
    return str(entry.options.get(CONF_EXPOSE_DEVICE, EXPOSE_DEVICE_NONE))


def _device_for(entry: YaacConfigEntry, plan_id: str) -> DeviceInfo | None:
    mode = device_mode(entry)
    if mode == EXPOSE_DEVICE_YAAC:
        return service_device(entry)
    if mode == EXPOSE_DEVICE_PLAN:
        return DeviceInfo(
            identifiers={_plan_identifier(entry, plan_id)},
            name=_plan_name(entry.runtime_data, plan_id),
            entry_type=DeviceEntryType.SERVICE,
        )  # linked to the YAAC device by async_sync_devices (via_device_id)
    return None


@callback
def async_sync_devices(hass: HomeAssistant, entry: YaacConfigEntry) -> None:
    """Create the YAAC device, rename plan devices, remove devices nothing needs.

    Entities still attached to a removed device (e.g. disabled ones, which are not
    re-added) are detached first, so their registry entries and entity ids survive.
    """
    dev_reg = dr.async_get(hass)
    ent_reg = er.async_get(hass)
    data = entry.runtime_data
    # plain arguments: unpacking a DeviceInfo is deprecated (Home Assistant 2026.12)
    yaac = dev_reg.async_get_or_create(
        config_entry_id=entry.entry_id, **_service_device_args(entry)
    )
    devices = dr.async_entries_for_config_entry(dev_reg, entry.entry_id)
    keep = {yaac.id}
    if device_mode(entry) == EXPOSE_DEVICE_PLAN:
        by_identifier = {i: dev for dev in devices for i in dev.identifiers}
        plans = {
            e["plan_id"]
            for e in (
                *data.manager.exposures(),
                *data.manager.hand_controls(),
                *data.manager.central_controls(),
                *data.manager.select_controls(),
                *data.manager.scene_controls(),
            )
        }
        for plan_id in plans:
            dev = by_identifier.get(_plan_identifier(entry, plan_id))
            if dev is None:
                continue  # created with its first entity
            keep.add(dev.id)
            name = _plan_name(data, plan_id)
            if (dev.name, dev.via_device_id) != (name, yaac.id):
                dev_reg.async_update_device(dev.id, name=name, via_device_id=yaac.id)
    for dev in devices:
        if dev.id in keep:
            continue
        for ent in er.async_entries_for_device(ent_reg, dev.id, include_disabled_entities=True):
            ent_reg.async_update_entity(ent.entity_id, device_id=None)
        dev_reg.async_remove_device(dev.id)


class ExposedMixin(Entity):
    """Common part of the exposed entities (``has_entity_name``: a device prefixes it)."""

    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(self, info: dict[str, Any], data: YaacData) -> None:
        self.info = info
        self.data = data
        self._attr_unique_id = unique_id(info["key"])
        self._attr_device_info = info.get("device")
        self._set_name(info)
        self._attr_extra_state_attributes = {
            "plan_id": info["plan_id"],
            "block_id": info["block_id"],
            "port": info["port"],
        }
        self._last: Any = ...
        self._extra_attrs: dict[str, Any] = {}

    def _set_name(self, info: dict[str, Any]) -> None:
        """Exposed outputs carry the user's name; hand controls override this."""
        self._attr_name = info["name"]

    def update_info(self, info: dict[str, Any]) -> None:
        self.info = info
        self._set_name(info)
        self._last = ...  # force a state write

    def apply(self, value: Any) -> None:
        raise NotImplementedError

    def current(self, mgr: Any) -> Any:
        """Value shown by the entity (default: the live output value)."""
        return mgr.value(self.info["plan_id"], self.info["block_id"], self.info["port"])

    async def async_added_to_hass(self) -> None:
        self.refresh()

    def extra_attributes(self, mgr: Any) -> dict[str, Any]:
        """Attributes of the block type next to the fixed ones (``info["attrs"]``)."""
        out: dict[str, Any] = {}
        for name, src in (self.info.get("attrs") or {}).items():
            if isinstance(src, dict):
                out[name] = mgr.value(self.info["plan_id"], self.info["block_id"], src["port"])
            else:
                out[name] = src
        return out

    @callback
    def refresh(self) -> None:
        value = self.current(self.data.manager)
        extra = self.extra_attributes(self.data.manager)
        if value == self._last and type(value) is type(self._last) and extra == self._extra_attrs:
            return
        self._last, self._extra_attrs = value, extra
        self._attr_available = value is not None
        self._attr_extra_state_attributes = {
            "plan_id": self.info["plan_id"],
            "block_id": self.info["block_id"],
            "port": self.info["port"],
            **extra,
        }
        self.apply(value)
        self.async_write_ha_state()


@callback
def setup_platform(
    hass: HomeAssistant,
    entry: YaacConfigEntry,
    add: AddEntitiesCallback,
    types: tuple[str, ...],
    factory: Any,
    source: str = "exposures",
    suffix: str = "",
) -> None:
    """Keep one kind of entity in sync with ``getattr(manager, source)()``.

    ``suffix`` is appended to the key (unique id).
    """
    entities: dict[str, ExposedMixin] = {}
    data = entry.runtime_data
    seen_gen = data.rename_gen
    per_plan = device_mode(entry) == EXPOSE_DEVICE_PLAN

    def info_for(e: dict[str, Any]) -> dict[str, Any]:
        info = {**e, "key": e["key"] + suffix, "device": _device_for(entry, e["plan_id"])}
        if per_plan and source == "hand_controls":
            info["name"] = f"{e['block_id']} {e['port']}"  # the device names the plan
        return info

    @callback
    def sync() -> None:
        nonlocal seen_gen
        if seen_gen != data.rename_gen:  # blocks were renamed: their entities keep their identity
            seen_gen = data.rename_gen
            moved = {k: renamed_key(k, data.key_renames) for k in entities}
            live = {k: entities.pop(k) for k, new in moved.items() if new != k}
            for k, ent in live.items():
                ent._attr_unique_id = unique_id(moved[k])
                entities[moved[k]] = ent
        items = getattr(data.manager, source)()
        wanted = {e["key"] + suffix: info_for(e) for e in items if e["type"] in types}
        registry = er.async_get(hass)
        for key in [k for k in entities if k not in wanted]:
            ent = entities.pop(key)
            if ent.entity_id and registry.async_get(ent.entity_id):
                registry.async_remove(ent.entity_id)
            else:
                hass.async_create_task(ent.async_remove())
        new = []
        for key, info in wanted.items():
            if key in entities:
                if entities[key].info != info:
                    entities[key].update_info(info)
                    entities[key].refresh()
            else:
                entities[key] = factory(info, data)
                new.append(entities[key])
        if new:
            add(new)

    @callback
    def tick(_now: Any) -> None:
        for ent in entities.values():
            if ent.hass is not None and ent.entity_id:
                ent.refresh()

    sync()
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_PLANS_CHANGED, sync))
    entry.async_on_unload(async_track_time_interval(hass, tick, POLL))
