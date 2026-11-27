"""Home Assistant adapter for the plan manager (state reads, listeners, service calls)."""

from __future__ import annotations

import logging
from collections.abc import Callable
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event

from .engine.io import parse_state
from .engine.types import PortType, Value

_LOGGER = logging.getLogger(__name__)

SET_VALUE_DOMAINS = {"number", "input_number"}
ON_OFF_DOMAINS = {"input_boolean", "switch", "light", "fan", "automation", "script", "siren"}


class HassIO:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    def read(self, entity_id: str, attribute: str, port_type: PortType) -> Value:
        state = self.hass.states.get(entity_id)
        if state is None:
            return None
        if attribute:
            return parse_state(state.attributes.get(attribute), port_type)
        if state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return None
        return parse_state(state.state, port_type)

    def subscribe(self, entity_id: str, cb: Callable[[], None]) -> Callable[[], None]:
        @callback
        def changed(event: Event[EventStateChangedData]) -> None:
            cb()

        return async_track_state_change_event(self.hass, [entity_id], changed)

    def write(self, entity_id: str, service: str, port_type: PortType, value: Value) -> None:
        call = service_for(entity_id, service, port_type, value)
        if call is None:
            _LOGGER.warning("yaac: no service to write %s to %s", value, entity_id)
            return
        domain, name, data = call
        self.hass.async_create_task(self._call(domain, name, data), eager_start=True)

    async def _call(self, domain: str, name: str, data: dict[str, Any]) -> None:
        try:
            await self.hass.services.async_call(domain, name, data, blocking=True)
        except Exception as err:  # noqa: BLE001 - a failed write must not stop the plan
            _LOGGER.warning("yaac: %s.%s %s failed: %s", domain, name, data, err)


def service_for(
    entity_id: str, service: str, port_type: PortType, value: Value
) -> tuple[str, str, dict[str, Any]] | None:
    """Pick the service call for writing ``value`` to ``entity_id``."""
    data: dict[str, Any] = {"entity_id": entity_id}
    if service:
        domain, _, name = service.partition(".")
        if not name:
            return None
        return domain, name, {**data, "value": value}
    domain = entity_id.partition(".")[0]
    if domain in SET_VALUE_DOMAINS:
        return domain, "set_value", {**data, "value": float(value or 0)}
    if port_type is PortType.BOOL and domain in ON_OFF_DOMAINS:
        return domain, "turn_on" if value else "turn_off", data
    return None
