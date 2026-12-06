"""Hand-mode controls as switches: "<name> manual" (on/off) and, for BOOL outputs,
"<name> manual value" (the manual value). Names follow the HA language."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .data import YaacConfigEntry
from .engine.graph import ValidationError
from .engine.manager import UnknownPlanError
from .engine.runtime import EngineError
from .exposed import ExposedMixin, setup_platform

# entities only read the manager on the event loop, so no limit is needed
PARALLEL_UPDATES = 0


class _HandBase(ExposedMixin):
    """Named by ``translation_key`` with the control's name as placeholder."""

    def _set_name(self, info: dict[str, Any]) -> None:
        self._attr_translation_placeholders = {"name": info["name"]}

    def _hand(self, mgr: Any) -> dict[str, Any]:
        i = self.info
        return mgr.hand_state(i["plan_id"], i["block_id"], i["port"]) or {}

    def _set(self, **kw: Any) -> None:
        mgr = self.data.manager
        i = self.info
        where = {"plan": i["plan_id"], "block": i["block_id"], "port": i["port"]}
        try:
            mgr.set_hand(i["plan_id"], i["block_id"], i["port"], **kw)
        except UnknownPlanError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="unknown_plan",
                translation_placeholders=where,
            ) from err
        except (ValidationError, EngineError) as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="hand_failed",
                translation_placeholders={**where, "error": str(err)},
            ) from err
        self.refresh()


class YaacHandSwitch(_HandBase, SwitchEntity):
    _attr_translation_key = "hand"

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
    _attr_translation_key = "hand_value"

    def current(self, mgr: Any) -> Any:
        return bool(self._hand(mgr).get("value") or False)

    def apply(self, value: Any) -> None:
        self._attr_is_on = bool(value)
        self._attr_available = True

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._set(value=True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._set(value=False)


class _CentralBase(ExposedMixin):
    """A function of a CENTRAL_SHADE block, named by ``central_<function>`` and the block name."""

    def _set_name(self, info: dict[str, Any]) -> None:
        self._attr_translation_key = f"central_{info['port']}"
        self._attr_translation_placeholders = {"name": info["name"]}

    def call(self, fn: Any, *args: Any) -> None:
        i = self.info
        try:
            fn(i["plan_id"], i["block_id"], *args)
        except (UnknownPlanError, ValidationError, EngineError) as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="central_failed",
                translation_placeholders={
                    "plan": i["plan_id"],
                    "block": i["block_id"],
                    "error": str(err),
                },
            ) from err
        self.refresh()


class YaacCentralSwitch(_CentralBase, SwitchEntity):
    """Lock, wind protection or sun protection off of a central block."""

    def current(self, mgr: Any) -> Any:
        i = self.info
        return mgr.central_state(i["plan_id"], i["block_id"], i["port"])

    def apply(self, value: Any) -> None:
        self._attr_is_on = bool(value)
        self._attr_available = value is not None

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.call(lambda p, b: self.data.manager.central_set(p, b, self.info["port"], True))

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.call(lambda p, b: self.data.manager.central_set(p, b, self.info["port"], False))


async def async_setup_entry(
    hass: HomeAssistant, entry: YaacConfigEntry, add: AddEntitiesCallback
) -> None:
    types = ("BOOL", "REAL", "INT")
    setup_platform(hass, entry, add, types, YaacHandSwitch, "hand_controls", ".hand")
    setup_platform(hass, entry, add, ("BOOL",), YaacHandValueSwitch, "hand_controls", ".hand_value")
    setup_platform(hass, entry, add, ("SWITCH",), YaacCentralSwitch, "central_controls", ".sw")
