"""Block outputs published as HA entities: sensors (``Manager.exposures()``) and the
hand-mode controls (``Manager.hand_controls()``: switch / number).

The set of entities follows the manager (re-synced on every plan change); values are
polled once per second and written only when they change.
"""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_interval

from .const import DOMAIN

SIGNAL_PLANS_CHANGED = f"{DOMAIN}_plans_changed"
POLL = timedelta(seconds=1)


_SUFFIX_NAMES = {".hand": " Hand", ".hand_value": " Handwert"}


def unique_id(key: str) -> str:
    return f"{DOMAIN}_{key}"


class ExposedMixin(Entity):
    """Common part of the exposed sensor entities."""

    _attr_should_poll = False
    _attr_has_entity_name = False

    def __init__(self, info: dict[str, Any]) -> None:
        self.info = info
        self._attr_unique_id = unique_id(info["key"])
        self._attr_name = info["name"]
        self._attr_extra_state_attributes = {
            "plan_id": info["plan_id"],
            "block_id": info["block_id"],
            "port": info["port"],
        }
        self._last: Any = ...

    def update_info(self, info: dict[str, Any]) -> None:
        self.info = info
        self._attr_name = info["name"]
        self._last = ...  # force a state write

    def apply(self, value: Any) -> None:
        raise NotImplementedError

    def current(self, mgr: Any) -> Any:
        """Value shown by the entity (default: the live output value)."""
        return mgr.value(self.info["plan_id"], self.info["block_id"], self.info["port"])

    async def async_added_to_hass(self) -> None:
        self.refresh()

    @callback
    def refresh(self) -> None:
        mgr = self.hass.data.get(DOMAIN, {}).get("manager")
        value = None if mgr is None else self.current(mgr)
        if value == self._last and type(value) is type(self._last):
            return
        self._last = value
        self._attr_available = value is not None
        self.apply(value)
        self.async_write_ha_state()


@callback
def setup_platform(
    hass: HomeAssistant,
    entry: Any,
    add: AddEntitiesCallback,
    types: tuple[str, ...],
    factory: Any,
    source: str = "exposures",
    suffix: str = "",
) -> None:
    """Keep one kind of entity in sync with ``getattr(manager, source)()``.

    ``suffix`` is appended to the key (unique id) and to the name.
    """
    entities: dict[str, ExposedMixin] = {}

    @callback
    def sync() -> None:
        mgr = hass.data.get(DOMAIN, {}).get("manager")
        items = getattr(mgr, source)() if mgr else []
        wanted = {
            e["key"] + suffix: {
                **e,
                "key": e["key"] + suffix,
                "name": e["name"] + _SUFFIX_NAMES.get(suffix, ""),
            }
            for e in items
            if e["type"] in types
        }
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
                entities[key] = factory(info)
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
