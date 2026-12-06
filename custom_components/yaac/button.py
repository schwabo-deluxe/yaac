"""Buttons of the CENTRAL_SHADE blocks: all up, all down, back to automatic, shade now."""

from __future__ import annotations

from typing import Any

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .data import YaacConfigEntry
from .exposed import setup_platform
from .switch import _CentralBase

PARALLEL_UPDATES = 0


class YaacCentralButton(_CentralBase, ButtonEntity):
    """A momentary command to all linked blinds that are running."""

    def current(self, mgr: Any) -> Any:
        i = self.info
        return mgr.central_state(i["plan_id"], i["block_id"], "lock") is not None

    def apply(self, value: Any) -> None:
        self._attr_available = bool(value)

    async def async_press(self) -> None:
        self.call(lambda p, b: self.data.manager.central_press(p, b, self.info["port"]))


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("BUTTON",), YaacCentralButton, "central_controls", ".btn")
