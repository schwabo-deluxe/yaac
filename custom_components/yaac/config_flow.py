"""Config flow (single step) and options (dev write guard, device grouping, diagnostics)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .const import (
    CONF_DEV_ONLY,
    CONF_DIAG_PLANS,
    CONF_EXPOSE_DEVICE,
    DOMAIN,
    EXPOSE_DEVICE_MODES,
    EXPOSE_DEVICE_NONE,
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
    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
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
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
