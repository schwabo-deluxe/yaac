"""Minimal config flow: just add."""

from __future__ import annotations

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class YaacConfigFlow(ConfigFlow, domain=DOMAIN):
    """Single-step config flow."""

    VERSION = 1

    async def async_step_user(self, user_input: dict | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="YAAC", data={})
        return self.async_show_form(step_id="user")
