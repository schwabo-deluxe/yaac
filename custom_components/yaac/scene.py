"""Scenes offered by blocks (``SelectHost.scene_specs``, e.g. the manual scenes of a light scene
manager): activating one tells the block to start that scene."""

from __future__ import annotations

from typing import Any

from homeassistant.components.scene import Scene
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .data import YaacConfigEntry
from .engine.manager import UnknownPlanError
from .engine.runtime import EngineError
from .exposed import ExposedMixin, setup_platform

PARALLEL_UPDATES = 0


class YaacBlockScene(ExposedMixin, Scene):
    """A scene of a block; available while the block runs."""

    def _set_name(self, info: dict[str, Any]) -> None:
        self._attr_name = info["name"]
        if info.get("icon"):
            self._attr_icon = info["icon"]

    def current(self, mgr: Any) -> Any:
        i = self.info
        return True if mgr.scene_running(i["plan_id"], i["block_id"]) else None

    def apply(self, value: Any) -> None:
        self._attr_available = value is not None

    async def async_added_to_hass(self) -> None:
        await Scene.async_added_to_hass(self)
        self.refresh()

    async def async_activate(self, **kwargs: Any) -> None:
        i = self.info
        try:
            self.data.manager.scene_activate(i["plan_id"], i["block_id"], i["port"])
        except (UnknownPlanError, EngineError) as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="select_failed",
                translation_placeholders={
                    "plan": i["plan_id"],
                    "block": i["block_id"],
                    "error": str(err),
                },
            ) from err


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    setup_platform(hass, entry, add, ("SCENE",), YaacBlockScene, "scene_controls", ".scene")
