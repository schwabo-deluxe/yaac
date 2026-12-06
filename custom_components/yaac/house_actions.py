"""Actions of the house mode: ``yaac.set_house_mode`` (a manual mode with a duration or an end
time) and ``yaac.house_mode_auto`` (back to automatic). The dashboard card ``yaac-house-card``
calls them; they work for any automation as well. The logic is ``Manager.set_house_mode``."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .engine.runtime import EngineError


def _non_negative(value: timedelta) -> timedelta:
    import voluptuous as vol

    if value < timedelta(0):
        raise vol.Invalid("the duration must not be negative")
    return value


def async_register_services(hass: HomeAssistant) -> None:
    """``yaac.set_house_mode`` and ``yaac.house_mode_auto`` (they fail clearly while YAAC is not
    loaded)."""
    import voluptuous as vol
    from homeassistant.helpers import config_validation as cv

    from .data import loaded_data

    def _manager() -> Any:
        data = loaded_data(hass)
        if data is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        return data.manager

    def _fail(error: str) -> ServiceValidationError:
        return ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="house_mode_failed",
            translation_placeholders={"error": error},
        )

    def _wall(value: datetime) -> float:
        """The end time of the action as wall time (a naive time is local time)."""
        if value.tzinfo is None:
            value = value.replace(tzinfo=dt_util.get_default_time_zone())
        return value.timestamp()

    async def set_service(call: ServiceCall) -> dict[str, Any]:
        mgr = _manager()
        duration = call.data.get("duration")
        until = call.data.get("until")
        try:
            result: dict[str, Any] = mgr.set_house_mode(
                str(call.data["mode"]),
                minutes=None if duration is None else duration.total_seconds() / 60.0,
                until=None if until is None else _wall(until),
                plan_id=call.data.get("plan"),
                block_id=call.data.get("block"),
            )
        except EngineError as err:
            raise _fail(str(err)) from err
        return result

    async def auto_service(call: ServiceCall) -> dict[str, Any]:
        try:
            result: dict[str, Any] = _manager().house_mode_auto(
                call.data.get("plan"), call.data.get("block")
            )
        except EngineError as err:
            raise _fail(str(err)) from err
        return result

    target = {vol.Optional("plan"): cv.string, vol.Optional("block"): cv.string}
    hass.services.async_register(
        DOMAIN,
        "set_house_mode",
        set_service,
        schema=vol.Schema(
            {
                vol.Required("mode"): cv.string,
                vol.Exclusive("duration", "end"): vol.All(cv.time_period, _non_negative),
                vol.Exclusive("until", "end"): cv.datetime,
                **target,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        "house_mode_auto",
        auto_service,
        schema=vol.Schema(target),
        supports_response=SupportsResponse.OPTIONAL,
    )
