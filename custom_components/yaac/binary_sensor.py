"""Exposed BOOL block outputs as binary sensors."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .exposed import ExposedMixin, setup_platform

PARALLEL_UPDATES = 0


class YaacBinarySensor(ExposedMixin, BinarySensorEntity):
    def apply(self, value: Any) -> None:
        self._attr_is_on = None if value is None else bool(value)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("BOOL",), YaacBinarySensor)
