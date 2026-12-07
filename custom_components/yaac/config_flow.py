"""Config flow (single step) and options (dev write guard, device grouping, diagnostics,
event log limits, Python code blocks, remote status; turning on imports needs a confirmation
step, the remote status settings have their own step)."""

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
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .const import (
    CONF_ALLOW_CODE,
    CONF_ALLOW_IMPORTS,
    CONF_CONFIRM,
    CONF_DEV_ONLY,
    CONF_DIAG_PLANS,
    CONF_EXPOSE_DEVICE,
    CONF_HAND_MAX_H,
    CONF_LOG_ENTRIES,
    CONF_LOG_MB,
    CONF_NOTIFY,
    CONF_NOTIFY_SERVICES,
    CONF_REMOTE,
    CONF_REMOTE_CUSTOMER,
    CONF_REMOTE_INTERVAL,
    CONF_REMOTE_SECRET,
    CONF_REMOTE_TOKEN,
    CONF_REMOTE_UPDATES,
    CONF_REMOTE_URL,
    CONF_SHELLY_AUTO_UPDATE,
    DEFAULT_HAND_MAX_H,
    DEFAULT_LOG_ENTRIES,
    DEFAULT_LOG_MB,
    DEFAULT_REMOTE_INTERVAL,
    DOMAIN,
    EXPOSE_DEVICE_MODES,
    EXPOSE_DEVICE_NONE,
    HAND_MAX_H_RANGE,
    LOG_ENTRIES_RANGE,
    LOG_MB_RANGE,
    REMOTE_INTERVAL_RANGE,
)
from .health import notify_services
from .remote_status import https_url

#: the remote status settings (kept when the option is turned off)
REMOTE_FIELDS = (
    CONF_REMOTE_URL,
    CONF_REMOTE_CUSTOMER,
    CONF_REMOTE_TOKEN,
    CONF_REMOTE_SECRET,
    CONF_REMOTE_INTERVAL,
    CONF_REMOTE_UPDATES,
)
#: shortest signing secret
MIN_SECRET = 16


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
            return await self._next(user_input)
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
                vol.Required(
                    CONF_HAND_MAX_H, default=options.get(CONF_HAND_MAX_H, DEFAULT_HAND_MAX_H)
                ): NumberSelector(
                    NumberSelectorConfig(
                        min=HAND_MAX_H_RANGE[0],
                        max=HAND_MAX_H_RANGE[1],
                        step=1,
                        unit_of_measurement="h",
                        mode=NumberSelectorMode.BOX,
                    )
                ),
                vol.Required(CONF_ALLOW_CODE, default=options.get(CONF_ALLOW_CODE, False)): bool,
                vol.Required(
                    CONF_ALLOW_IMPORTS, default=options.get(CONF_ALLOW_IMPORTS, False)
                ): bool,
                vol.Required(CONF_NOTIFY, default=options.get(CONF_NOTIFY, False)): bool,
                vol.Required(
                    CONF_NOTIFY_SERVICES, default=notify_services(options)
                ): SelectSelector(
                    SelectSelectorConfig(
                        options=sorted(
                            set(self.hass.services.async_services_for_domain("notify"))
                            | set(notify_services(options))
                        ),
                        multiple=True,
                        custom_value=True,
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                ),
                vol.Required(
                    CONF_SHELLY_AUTO_UPDATE, default=options.get(CONF_SHELLY_AUTO_UPDATE, False)
                ): bool,
                vol.Required(CONF_REMOTE, default=options.get(CONF_REMOTE, False)): bool,
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)

    async def _next(self, data: dict[str, Any]) -> ConfigFlowResult:
        """Remote status on: its settings next; else save (earlier settings are kept)."""
        self._pending = data
        if data.get(CONF_REMOTE):
            return await self.async_step_remote()
        return self._save({})

    def _save(self, remote: dict[str, Any]) -> ConfigFlowResult:
        old = self.config_entry.options
        kept = {k: old[k] for k in REMOTE_FIELDS if k in old}
        return self.async_create_entry(data={**kept, **self._pending, **remote})

    async def async_step_remote(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Collector URL (https only), customer id, token, signing secret and interval."""
        errors: dict[str, str] = {}
        values: dict[str, Any] = {
            k: self.config_entry.options[k] for k in REMOTE_FIELDS if k in self.config_entry.options
        }
        if user_input is not None:
            values = {**values, **user_input}
            values[CONF_REMOTE_URL] = str(values.get(CONF_REMOTE_URL, "")).strip()
            values[CONF_REMOTE_CUSTOMER] = str(values.get(CONF_REMOTE_CUSTOMER, "")).strip()
            if not https_url(values[CONF_REMOTE_URL]):
                errors[CONF_REMOTE_URL] = "url_https"
            if not values[CONF_REMOTE_CUSTOMER]:
                errors[CONF_REMOTE_CUSTOMER] = "empty"
            if not str(values.get(CONF_REMOTE_TOKEN, "")):
                errors[CONF_REMOTE_TOKEN] = "empty"
            if len(str(values.get(CONF_REMOTE_SECRET, ""))) < MIN_SECRET:
                errors[CONF_REMOTE_SECRET] = "secret_short"
            if not errors:
                return self._save({k: values[k] for k in REMOTE_FIELDS if k in values})
        password = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_REMOTE_URL, default=values.get(CONF_REMOTE_URL, "")
                ): TextSelector(TextSelectorConfig(type=TextSelectorType.URL)),
                vol.Required(
                    CONF_REMOTE_CUSTOMER, default=values.get(CONF_REMOTE_CUSTOMER, "")
                ): str,
                vol.Required(CONF_REMOTE_TOKEN, default=values.get(CONF_REMOTE_TOKEN, "")): (
                    password
                ),
                vol.Required(
                    CONF_REMOTE_SECRET, default=values.get(CONF_REMOTE_SECRET, "")
                ): password,
                vol.Required(
                    CONF_REMOTE_INTERVAL,
                    default=values.get(CONF_REMOTE_INTERVAL, DEFAULT_REMOTE_INTERVAL),
                ): vol.All(
                    NumberSelector(
                        NumberSelectorConfig(
                            min=REMOTE_INTERVAL_RANGE[0],
                            max=REMOTE_INTERVAL_RANGE[1],
                            step=1,
                            unit_of_measurement="min",
                            mode=NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Coerce(int),
                ),
                vol.Required(
                    CONF_REMOTE_UPDATES, default=values.get(CONF_REMOTE_UPDATES, False)
                ): bool,
            }
        )
        return self.async_show_form(step_id="remote", data_schema=schema, errors=errors)

    async def async_step_imports(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Imports give the code the full rights of Home Assistant: confirm it explicitly.
        Not confirmed: the other options are saved and imports stay off."""
        if user_input is not None:
            confirmed = bool(user_input.get(CONF_CONFIRM))
            return await self._next({**self._pending, CONF_ALLOW_IMPORTS: confirmed})
        return self.async_show_form(
            step_id="imports",
            data_schema=vol.Schema({vol.Required(CONF_CONFIRM, default=False): bool}),
        )
