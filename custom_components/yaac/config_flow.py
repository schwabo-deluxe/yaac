"""Config flow (single step) and options (dev write guard, device grouping, diagnostics,
event log limits, Python code blocks; turning on imports needs a confirmation step)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .const import (
    CONF_ALLOW_CODE,
    CONF_ALLOW_IMPORTS,
    CONF_CONFIRM,
    CONF_DEV_ONLY,
    CONF_DIAG_PLANS,
    CONF_EXPOSE_DEVICE,
    CONF_LOG_ENTRIES,
    CONF_LOG_MB,
    DEFAULT_LOG_ENTRIES,
    DEFAULT_LOG_MB,
    DOMAIN,
    EXPOSE_DEVICE_MODES,
    EXPOSE_DEVICE_NONE,
    LOG_ENTRIES_RANGE,
    LOG_MB_RANGE,
)


class YaacConfigFlow(ConfigFlow, domain=DOMAIN):
    """Single-step config flow."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="YAAC", data={})
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return YaacOptionsFlow()


class YaacOptionsFlow(OptionsFlow):
    def __init__(self) -> None:
        self._pending: dict[str, Any] = {}

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            if user_input.get(CONF_ALLOW_IMPORTS) and not self.config_entry.options.get(
                CONF_ALLOW_IMPORTS
            ):
                self._pending = user_input  # newly turned on: ask for the confirmation first
                return await self.async_step_imports()
            return self.async_create_entry(data=user_input)
        options = self.config_entry.options
        schema = vol.Schema(
            {
                vol.Required(CONF_DEV_ONLY, default=options.get(CONF_DEV_ONLY, True)): bool,
                vol.Required(
                    CONF_EXPOSE_DEVICE,
                    default=options.get(CONF_EXPOSE_DEVICE, EXPOSE_DEVICE_NONE),
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=list(EXPOSE_DEVICE_MODES),
                        translation_key=CONF_EXPOSE_DEVICE,
                        mode=SelectSelectorMode.LIST,
                    )
                ),
                vol.Required(CONF_DIAG_PLANS, default=options.get(CONF_DIAG_PLANS, False)): bool,
                vol.Required(
                    CONF_LOG_ENTRIES, default=options.get(CONF_LOG_ENTRIES, DEFAULT_LOG_ENTRIES)
                ): vol.All(
                    NumberSelector(
                        NumberSelectorConfig(
                            min=LOG_ENTRIES_RANGE[0],
                            max=LOG_ENTRIES_RANGE[1],
                            step=100,
                            mode=NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Coerce(int),
                ),
                vol.Required(CONF_LOG_MB, default=options.get(CONF_LOG_MB, DEFAULT_LOG_MB)): (
                    NumberSelector(
                        NumberSelectorConfig(
                            min=LOG_MB_RANGE[0],
                            max=LOG_MB_RANGE[1],
                            step=0.1,
                            unit_of_measurement="MB",
                            mode=NumberSelectorMode.BOX,
                        )
                    )
                ),
                vol.Required(CONF_ALLOW_CODE, default=options.get(CONF_ALLOW_CODE, False)): bool,
                vol.Required(
                    CONF_ALLOW_IMPORTS, default=options.get(CONF_ALLOW_IMPORTS, False)
                ): bool,
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)

    async def async_step_imports(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Imports give the code the full rights of Home Assistant: confirm it explicitly.
        Not confirmed: the other options are saved and imports stay off."""
        if user_input is not None:
            confirmed = bool(user_input.get(CONF_CONFIRM))
            return self.async_create_entry(data={**self._pending, CONF_ALLOW_IMPORTS: confirmed})
        return self.async_show_form(
            step_id="imports",
            data_schema=vol.Schema({vol.Required(CONF_CONFIRM, default=False): bool}),
        )
