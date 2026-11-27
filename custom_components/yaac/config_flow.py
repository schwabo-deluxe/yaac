"""Config flow (single step) and options (dev write guard)."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback

from .const import CONF_DEV_ONLY, DOMAIN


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
        current = self.config_entry.options.get(CONF_DEV_ONLY, True)
        schema = vol.Schema({vol.Required(CONF_DEV_ONLY, default=current): bool})
        return self.async_show_form(step_id="init", data_schema=schema)
