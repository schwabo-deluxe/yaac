"""Manual value of REAL/INT hand-mode controls: "<name> manual value"."""

from __future__ import annotations

from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .data import YaacConfigEntry
from .exposed import setup_platform
from .switch import _CentralBase, _HandBase

PARALLEL_UPDATES = 0


class YaacHandNumber(_HandBase, NumberEntity):
    _attr_translation_key = "hand_value"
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


class YaacCentralPosition(_CentralBase, NumberEntity):
    """Position command (0 = closed .. 100 = open) of a central block: setting it sends the
    command to all linked blinds."""

    _attr_mode = NumberMode.BOX
    _attr_native_min_value = 0.0
    _attr_native_max_value = 100.0
    _attr_native_step = 1.0
    _attr_native_unit_of_measurement = "%"

    def current(self, mgr: Any) -> Any:
        i = self.info
        if mgr.central_state(i["plan_id"], i["block_id"], "lock") is None:
            return None
        return mgr.central_state(i["plan_id"], i["block_id"], "pos") or 0.0

    def apply(self, value: Any) -> None:
        self._attr_native_value = value
        self._attr_available = value is not None

    async def async_set_native_value(self, value: float) -> None:
        self.call(lambda p, b: self.data.manager.central_press(p, b, "pos", value))


class YaacCentralOffset(_CentralBase, NumberEntity):
    """Offset (K) of a CENTRAL_HEAT block: adds to its input OFS for all linked rooms."""

    _attr_mode = NumberMode.BOX
    _attr_native_min_value = -3.0
    _attr_native_max_value = 3.0
    _attr_native_step = 0.5
    _attr_native_unit_of_measurement = "K"

    def current(self, mgr: Any) -> Any:
        i = self.info
        return mgr.central_state(i["plan_id"], i["block_id"], "ofs")

    def apply(self, value: Any) -> None:
        self._attr_native_value = value
        self._attr_available = value is not None

    async def async_set_native_value(self, value: float) -> None:
        self.call(lambda p, b: self.data.manager.central_press(p, b, "ofs", value))


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(
        hass, entry, add, ("REAL", "INT"), YaacHandNumber, "hand_controls", ".hand_value"
    )
    setup_platform(hass, entry, add, ("POSITION",), YaacCentralPosition, "central_controls", ".pos")
    setup_platform(hass, entry, add, ("OFFSET",), YaacCentralOffset, "central_controls", ".ofs")
