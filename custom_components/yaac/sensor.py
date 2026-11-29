"""Exposed REAL/INT block outputs as sensors, and the compute load sensor."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.const import PERCENTAGE, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .data import YaacConfigEntry, YaacData
from .exposed import ExposedMixin, service_device, setup_platform

PARALLEL_UPDATES = 0


class YaacSensor(ExposedMixin, SensorEntity):
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, info: dict[str, Any], data: YaacData) -> None:
        super().__init__(info, data)
        self._attr_native_unit_of_measurement = info["unit"] or None

    def update_info(self, info: dict[str, Any]) -> None:
        super().update_info(info)
        self._attr_native_unit_of_measurement = info["unit"] or None

    def apply(self, value: Any) -> None:
        self._attr_native_value = value


class YaacLoadSensor(SensorEntity):
    """Compute time of all running plans in % of one CPU core (last minute).

    Disabled by default for new installations; existing registry entries keep their state.
    """

    _attr_has_entity_name = True
    _attr_translation_key = "load"
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = False
    _attr_suggested_display_precision = 3
    _attr_should_poll = True

    def __init__(self, entry: YaacConfigEntry) -> None:
        self.data = entry.runtime_data
        self._attr_unique_id = f"{entry.entry_id}_load"
        self._attr_device_info = service_device(entry)

    async def async_update(self) -> None:
        """Runs on the event loop, so the plans cannot change while they are read."""
        load = self.data.manager.compute_load()
        self._attr_native_value = load["total"]["cpu_pct"]
        self._attr_extra_state_attributes = {
            "runs_per_min": load["total"]["runs_per_min"],
            "ms_per_min": load["total"]["ms_per_min"],
            "plans": {pid: p["cpu_pct"] for pid, p in load["plans"].items()},
        }


SCAN_INTERVAL = timedelta(seconds=60)


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("REAL", "INT"), YaacSensor)
    add([YaacLoadSensor(entry)])
