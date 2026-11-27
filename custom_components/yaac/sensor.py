"""Exposed REAL/INT block outputs as sensors."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .exposed import ExposedMixin, setup_platform


class YaacSensor(ExposedMixin, SensorEntity):
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, info: dict[str, Any]) -> None:
        super().__init__(info)
        self._attr_native_unit_of_measurement = info["unit"] or None

    def update_info(self, info: dict[str, Any]) -> None:
        super().update_info(info)
        self._attr_native_unit_of_measurement = info["unit"] or None

    def apply(self, value: Any) -> None:
        self._attr_native_value = value


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("REAL", "INT"), YaacSensor)
