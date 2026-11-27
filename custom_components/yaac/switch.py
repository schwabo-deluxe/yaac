"""Hand-mode controls as switches: "<name> Hand" (on/off) and, for BOOL outputs,
"<name> Handwert" (the manual value)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .exposed import ExposedMixin, setup_platform


class _HandBase(ExposedMixin):
    _attr_icon = "mdi:hand-back-right"

    def _hand(self, mgr: Any) -> dict[str, Any]:
        i = self.info
        return mgr.hand_state(i["plan_id"], i["block_id"], i["port"]) or {}

    def _set(self, **kw: Any) -> None:
        mgr = self.hass.data[DOMAIN]["manager"]
        i = self.info
        mgr.set_hand(i["plan_id"], i["block_id"], i["port"], **kw)
        self.refresh()


class YaacHandSwitch(_HandBase, SwitchEntity):
    def current(self, mgr: Any) -> Any:
        return bool(self._hand(mgr).get("on", False))

    def apply(self, value: Any) -> None:
        self._attr_is_on = bool(value)
        self._attr_available = True

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._set(on=True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._set(on=False)


class YaacHandValueSwitch(_HandBase, SwitchEntity):
    _attr_icon = "mdi:toggle-switch-outline"

    def current(self, mgr: Any) -> Any:
        return bool(self._hand(mgr).get("value") or False)

    def apply(self, value: Any) -> None:
        self._attr_is_on = bool(value)
        self._attr_available = True

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._set(value=True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._set(value=False)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, add: AddEntitiesCallback
) -> None:
    types = ("BOOL", "REAL", "INT")
    setup_platform(hass, entry, add, types, YaacHandSwitch, "hand_controls", ".hand")
    setup_platform(hass, entry, add, ("BOOL",), YaacHandValueSwitch, "hand_controls", ".hand_value")
