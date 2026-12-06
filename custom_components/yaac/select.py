"""Selects offered by blocks (``SelectHost``, e.g. the house mode): the options of the block,
the chosen one as current option; picking one is written back to the block."""

from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .data import YaacConfigEntry
from .engine.graph import ValidationError
from .engine.manager import UnknownPlanError
from .engine.runtime import EngineError
from .exposed import ExposedMixin, setup_platform

PARALLEL_UPDATES = 0


class YaacBlockSelect(ExposedMixin, SelectEntity):
    """A select of a block; named by ``translation_key`` with the block's name as placeholder."""

    _attr_translation_key = "block_select"

    def __init__(self, info: dict[str, Any], data: Any) -> None:
        super().__init__(info, data)
        self._base_attrs = dict(self._attr_extra_state_attributes)
        self._extra: dict[str, Any] = {}

    def _set_name(self, info: dict[str, Any]) -> None:
        self._attr_translation_placeholders = {"name": info["name"]}
        self._attr_options = list(info["options"])
        if info.get("icon"):
            self._attr_icon = info["icon"]

    def current(self, mgr: Any) -> Any:
        i = self.info
        return mgr.select_state(i["plan_id"], i["block_id"], i["port"])

    @callback
    def refresh(self) -> None:
        """Also writes the state when only the extra attributes of the block changed."""
        i = self.info
        extra = self.data.manager.select_attributes(i["plan_id"], i["block_id"], i["port"])
        if extra != self._extra:
            self._extra = extra
            self._last = ...
        super().refresh()

    def apply(self, value: Any) -> None:
        self._attr_extra_state_attributes = {**self._base_attrs, **self._extra}
        self._attr_current_option = value if value in self._attr_options else None
        self._attr_available = value is not None

    async def async_select_option(self, option: str) -> None:
        i = self.info
        try:
            self.data.manager.select_option(i["plan_id"], i["block_id"], i["port"], option)
        except (UnknownPlanError, ValidationError, EngineError) as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="select_failed",
                translation_placeholders={
                    "plan": i["plan_id"],
                    "block": i["block_id"],
                    "error": str(err),
                },
            ) from err
        self.refresh()


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("SELECT",), YaacBlockSelect, "select_controls", ".select")
