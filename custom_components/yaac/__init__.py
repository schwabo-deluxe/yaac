"""YAAC – Yet Another Automation Canvas."""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import TYPE_CHECKING, Any

from .const import (
    CONF_DEV_ONLY,
    DOMAIN,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL,
    STATIC_URL,
    STORE_KEY,
    STORE_VERSION,
)

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant, ServiceCall
    from homeassistant.helpers.typing import ConfigType

# HA imports stay inside functions so engine/ tests run without homeassistant.
try:
    from homeassistant.helpers import config_validation as cv
except ImportError:  # engine/ and blocks/ tests (no homeassistant installed)
    pass
else:
    CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = ["sensor", "binary_sensor", "switch", "number"]
_FRONTEND = Path(__file__).parent / "frontend" / "yaac-panel.js"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the ``yaac.reload`` action (it fails with a clear error while not loaded)."""
    from homeassistant.exceptions import ServiceValidationError

    async def reload_service(_call: ServiceCall) -> None:
        data = hass.data.get(DOMAIN)
        if not data:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        stored = await data["store"].async_load() or {}
        data["manager"].reload(stored.get("plans", []), stored.get("types", []))

    hass.services.async_register(DOMAIN, "reload", reload_service)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Register panel, websocket API and start the plan manager after HA has started."""
    from homeassistant.components import panel_custom
    from homeassistant.components.http import StaticPathConfig
    from homeassistant.const import EVENT_HOMEASSISTANT_STOP
    from homeassistant.core import CoreState, callback
    from homeassistant.helpers.dispatcher import async_dispatcher_send
    from homeassistant.helpers.storage import Store
    from homeassistant.util import dt as dt_util

    from . import websocket
    from .builtin_snippets import load_builtin_snippets
    from .engine import calendar
    from .engine.clock import SystemClock
    from .engine.manager import Manager
    from .exposed import SIGNAL_PLANS_CHANGED
    from .ha_io import HassIO

    calendar.configure(dt_util.get_default_time_zone(), hass.config.latitude, hass.config.longitude)
    store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
    stored = await store.async_load() or {}
    data: dict[str, Any] = {
        "store": store,
        "snippets": list(stored.get("snippets", [])),
        "builtin_snippets": await hass.async_add_executor_job(load_builtin_snippets),
    }

    def persist() -> None:
        store.async_delay_save(
            lambda: {
                "plans": manager.dump(),
                "types": manager.dump_types(),
                "snippets": data["snippets"],
                "last_good": manager.last_good,
            },
            1,
        )

    data["persist"] = persist
    # retained block states (MOVE ...) in their own store: they change often, plans rarely
    retain_store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, f"{STORE_KEY}.retain")
    retained = await retain_store.async_load() or {}

    def persist_retained() -> None:
        retain_store.async_delay_save(lambda: {"plans": manager.retained}, 10)

    @callback
    def save_later(_plan_id: str) -> None:
        persist()
        async_dispatcher_send(hass, SIGNAL_PLANS_CHANGED)

    io = HassIO(hass)
    data["io"] = io
    manager = Manager(
        SystemClock(),
        io,
        dev_only_test_entities=entry.options.get(CONF_DEV_ONLY, True),
        on_change=save_later,
        on_retain=persist_retained,
        on_types=lambda: save_later(""),
    )
    manager.load(stored.get("plans", []), stored.get("types", []))
    manager.retained = dict(retained.get("plans", {}))
    manager.last_good = dict(stored.get("last_good", {}))
    data["manager"] = manager
    hass.data[DOMAIN] = data

    @callback
    def start(_event: Any = None) -> None:
        if hass.data.get(DOMAIN, {}).get("manager") is manager:
            manager.start()

    @callback
    def shutdown(_event: Any) -> None:
        # stop the plans before the final write, so the retained states (timers ...) are stored
        if hass.data.get(DOMAIN, {}).get("manager") is manager:
            manager.stop()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, shutdown))

    if hass.state is CoreState.running:
        start()
    else:
        data["unsub_start"] = hass.bus.async_listen_once("homeassistant_started", start)

    websocket.async_register(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_options_updated))

    version = await hass.async_add_executor_job(_frontend_hash)
    if not hass.data.get(f"{DOMAIN}_static"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(_FRONTEND.parent), cache_headers=False)]
        )
        hass.data[f"{DOMAIN}_static"] = True
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_ELEMENT,
        frontend_url_path=PANEL_URL,
        module_url=f"{STATIC_URL}/yaac-panel.js?v={version}",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        require_admin=True,
    )
    return True


def _frontend_hash() -> str:
    if not _FRONTEND.exists():
        return "0"
    return hashlib.md5(_FRONTEND.read_bytes()).hexdigest()[:8]  # noqa: S324


async def _options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Stop all plans and timers, flush the store, remove the panel.

    Nothing is torn down when a platform fails to unload (HA then marks the entry as failed
    to unload).
    """
    from homeassistant.components import frontend

    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    frontend.async_remove_panel(hass, PANEL_URL)
    data = hass.data.pop(DOMAIN, None)
    if data:
        if "unsub_start" in data and not data["manager"].started:
            data["unsub_start"]()
        data["manager"].stop()
        await data["store"].async_save(
            {
                "plans": data["manager"].dump(),
                "types": data["manager"].dump_types(),
                "snippets": data.get("snippets", []),
                "last_good": data["manager"].last_good,
            }
        )
    return True
