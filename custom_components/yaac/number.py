"""Manual value of REAL/INT hand-mode controls: "<name> Handwert"."""

from __future__ import annotations

from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .exposed import setup_platform
from .switch import _HandBase

PARALLEL_UPDATES = 0


class YaacHandNumber(_HandBase, NumberEntity):
    _attr_icon = "mdi:hand-back-right-outline"
    _attr_mode = NumberMode.BOX
    _attr_native_min_value = -100000.0
    _attr_native_max_value = 100000.0
    _attr_native_step = 0.1

    def current(self, mgr: Any) -> Any:
        value = self._hand(mgr).get("value")
        return None if value is None else float(value)

    def apply(self, value: Any) -> None:
        self._attr_native_value = value
        self._attr_available = True

    async def async_set_native_value(self, value: float) -> None:
        self._set(value=value)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(
        hass, entry, add, ("REAL", "INT"), YaacHandNumber, "hand_controls", ".hand_value"
    )
