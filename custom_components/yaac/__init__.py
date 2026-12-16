"""YAAC – Yet Another Automation Canvas."""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import TYPE_CHECKING, Any

from .const import (
    CONF_ALLOW_CODE,
    CONF_ALLOW_IMPORTS,
    CONF_DEV_ONLY,
    CONF_EXPOSE_DEVICE,
    CONF_HAND_MAX_H,
    DEFAULT_HAND_MAX_H,
    DOMAIN,
    EXPOSE_DEVICE_NONE,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL,
    STATIC_URL,
    STORE_KEY,
    STORE_VERSION,
)

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant, ServiceCall
    from homeassistant.helpers.typing import ConfigType

    from .data import YaacConfigEntry
    from .engine.types import CodePolicy

# HA imports stay inside functions so engine/ tests run without homeassistant.
try:
    from homeassistant.helpers import config_validation as cv
except ImportError:  # engine/ and blocks/ tests (no homeassistant installed)
    pass
else:
    CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = ["sensor", "binary_sensor", "switch", "number", "button", "select", "scene"]
_FRONTEND = Path(__file__).parent / "frontend" / "yaac-panel.js"
#: dashboard cards: modules added to every dashboard page (``frontend.add_extra_js_url``)
_CARDS = (Path(__file__).parent / "frontend" / "yaac-house-card.js",)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the actions ``yaac.reload``, ``yaac.backup_plans`` and ``yaac.restore_plans``
    (they fail with a clear error while YAAC is not loaded) and the Shelly actions
    (``shelly_provision.py``)."""
    from homeassistant.exceptions import ServiceValidationError
    from homeassistant.loader import async_get_integration

    from . import house_actions, shelly_provision
    from .data import loaded_data
    from .plan_backup import async_register_services

    async def reload_service(_call: ServiceCall) -> None:
        data = loaded_data(hass)
        if data is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        stored = await data.store.async_load() or {}
        data.manager.reload(stored.get("plans", []), stored.get("types", []))

    hass.services.async_register(DOMAIN, "reload", reload_service)
    integration = await async_get_integration(hass, DOMAIN)
    version = str(integration.version or "")
    async_register_services(hass, lambda: version)
    shelly_provision.async_register_services(hass)
    house_actions.async_register_services(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: YaacConfigEntry) -> bool:
    """Register panel, websocket API and start the plan manager after HA has started."""
    from homeassistant.components import frontend, panel_custom
    from homeassistant.const import EVENT_HOMEASSISTANT_STOP
    from homeassistant.core import CoreState, callback
    from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
    from homeassistant.helpers.storage import Store
    from homeassistant.loader import async_get_integration
    from homeassistant.util import dt as dt_util

    from . import websocket
    from .builtin_snippets import load_builtin_snippets
    from .data import YaacData
    from .doc_view import DocView
    from .engine import calendar
    from .engine.clock import SystemClock
    from .engine.eventlog import EventLog
    from .engine.history import PlanHistory
    from .engine.manager import Manager
    from .engine.trace import TraceRecorder
    from .events import EventStore, log_limits
    from .exposed import SIGNAL_PLANS_CHANGED, async_rename_entities, async_sync_devices
    from .ha_io import HassIO
    from .health import async_check_store, async_clear_store_issue, async_notify_plan_problems
    from .history import HistoryStore
    from .issues import async_sync_issues
    from .plan_backup import UpdateBackup
    from .remote_status import RemoteStatus
    from .retain_saver import RetainSaver
    from .shelly_provision import get_devices
    from .static import FrontendView
    from .trace_store import FILE_NAME, TraceStore

    calendar.configure(dt_util.get_default_time_zone(), hass.config.latitude, hass.config.longitude)
    store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
    stored = await store.async_load() or {}

    def persist() -> None:
        store.async_delay_save(
            lambda: {
                "plans": manager.dump(),
                "types": manager.dump_types(),
                "snippets": data.snippets,
                "last_good": manager.last_good,
            },
            1,
        )

    # retained block states (MOVE ...) in their own store: they change often, plans rarely
    retain_store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, f"{STORE_KEY}.retain")
    retained = await retain_store.async_load() or {}

    def write_retained(delay: float) -> None:
        retain_store.async_delay_save(lambda: {"plans": manager.retained}, delay)

    # HA's async_delay_save pushes the write back on every call, so continuous changes (running
    # timers, PID) would never reach the disk: own debounce with a maximum delay
    retain_saver = RetainSaver(hass.loop.call_later, hass.loop.time, write_retained)
    persist_retained = retain_saver.changed
    entry.async_on_unload(retain_saver.flush)

    @callback
    def save_later(_plan_id: str) -> None:
        persist()
        async_sync_issues(hass, data)
        async_notify_plan_problems(hass, data, entry.options)
        if manager.plans:
            async_clear_store_issue(hass)  # plans exist again: no "store empty" issue
        async_dispatcher_send(hass, SIGNAL_PLANS_CHANGED)

    # event log (what YAAC switched and why), persisted with a throttled save
    clock = SystemClock()
    max_entries, max_bytes = log_limits(entry.options)
    events = EventStore(
        hass,
        Store(hass, STORE_VERSION, f"{STORE_KEY}.events"),
        EventLog(lambda: calendar.wall(clock), max_entries, max_bytes),
    )
    await events.async_load()

    # revision history (earlier versions, deleted plans) in its own, larger store
    history = HistoryStore(
        Store(
            hass,
            STORE_VERSION,
            f"{STORE_KEY}.history",
            atomic_writes=True,
            serialize_in_event_loop=False,
        ),
        PlanHistory(),
        lambda: manager.plans.keys(),
    )
    await history.async_load()

    # debug recording: 24 h of every block output, saved to its own gzip file
    recorder = TraceRecorder(clock, on_dirty=lambda: trace.mark_dirty())
    trace = TraceStore(hass, Path(hass.config.path(".storage", FILE_NAME)), recorder)
    await trace.async_load()
    recorder.start()

    io = HassIO(hass)
    manager = Manager(
        clock,
        io,
        dev_only_test_entities=entry.options.get(CONF_DEV_ONLY, True),
        policy=code_policy(entry.options),
        hand_max_h=hand_max_h(entry.options),
        on_change=save_later,
        on_retain=persist_retained,
        on_types=lambda: save_later(""),
        on_version=history.on_version,
        log=events.log,
        on_record=recorder.record,
        on_record_meta=recorder.meta,
    )
    data = YaacData(
        manager=manager,
        store=store,
        io=io,
        persist=persist,
        events=events,
        history=history,
        snippets=list(stored.get("snippets", [])),
        builtin_snippets=await hass.async_add_executor_job(load_builtin_snippets),
        trace=trace,
    )
    entry.runtime_data = data

    def renamed(plan_id: str, renames: dict[str, str]) -> None:
        # (repair issues keyed by block id follow by themselves: ``async_sync_issues``)
        async_rename_entities(hass, entry, plan_id, renames)

    manager.on_rename = renamed
    integration = await async_get_integration(hass, DOMAIN)
    data.remote = RemoteStatus(
        hass, data, clock, lambda: entry.options, str(integration.version or "")
    )
    data.update_backup = UpdateBackup(
        hass, data, lambda: entry.options, str(integration.version or "")
    )
    manager.load(stored.get("plans", []), stored.get("types", []))
    manager.retained = dict(retained.get("plans", {}))
    manager.last_good = dict(stored.get("last_good", {}))

    @callback
    def start(_event: Any = None) -> None:
        data.unsub_start = None
        manager.start()
        async_sync_issues(hass, data)
        if data.remote is not None:
            data.remote.start()
        if data.update_backup is not None:
            data.update_backup.start()
        get_devices(hass).start()

    @callback
    def shutdown(_event: Any) -> None:
        # stop the plans before the final write, so the retained states (timers ...) are stored
        if data.remote is not None:
            data.remote.stop()
        if data.update_backup is not None:
            data.update_backup.stop()
        get_devices(hass).stop()
        manager.stop()
        retain_saver.flush()
        events.flush_on_stop()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, shutdown))

    async def shutdown_trace(_event: Any) -> None:
        # after the plans stopped (``shutdown`` is a callback and runs first): write the recording
        await trace.async_flush()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, shutdown_trace))

    if hass.state is CoreState.running:
        start()
    else:
        data.unsub_start = hass.bus.async_listen_once("homeassistant_started", start)
        async_sync_issues(hass, data)  # plans that cannot even be loaded

    entry.async_create_background_task(hass, async_check_store(hass, data), "yaac store check")
    websocket.async_register(hass)
    async_sync_devices(hass, entry)  # the YAAC device exists before entities link to it
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    async_sync_devices(hass, entry)  # drop devices of another grouping mode

    @callback
    def plans_changed() -> None:
        async_sync_devices(hass, entry)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_PLANS_CHANGED, plans_changed))
    setup_options = dict(entry.options)

    async def options_updated(hass: HomeAssistant, entry: YaacConfigEntry) -> None:
        # the diagnostics option is read when the download is made and the event log limits
        # apply at once: no restart of the plans for them
        def relevant(options: Any) -> tuple[Any, ...]:
            return (
                options.get(CONF_DEV_ONLY, True),
                options.get(CONF_EXPOSE_DEVICE, EXPOSE_DEVICE_NONE),
                code_policy(options),
            )

        if relevant(entry.options) != relevant(setup_options):
            await hass.config_entries.async_reload(entry.entry_id)
            return
        await events.async_set_limits(*log_limits(entry.options))
        manager.set_hand_max_h(hand_max_h(entry.options))
        # remote status settings apply at once (no restart of the plans)
        if data.remote is not None and data.unsub_start is None:
            data.remote.start()
        if data.update_backup is not None and data.unsub_start is None:
            data.update_backup.start()

    entry.async_on_unload(entry.add_update_listener(options_updated))

    version = await hass.async_add_executor_job(_frontend_hash)
    if not hass.data.get(f"{DOMAIN}_static"):
        # yaac-panel.js always revalidated: a new build shows on the next page load (static.py)
        hass.http.register_view(FrontendView(hass, _FRONTEND.parent))
        hass.data[f"{DOMAIN}_static"] = True
        # block documentation, rendered on request (the panel's "?" opens it in a new tab)
        hass.http.register_view(DocView(hass))
    # Lovelace cards (yaac-house-card): loaded on every dashboard page, URL carries the file hash
    card_urls: list[str] = []
    for card in _CARDS:
        if await hass.async_add_executor_job(card.exists):
            card_hash = await hass.async_add_executor_job(_frontend_hash, card)
            card_urls.append(f"{STATIC_URL}/{card.name}?v={card_hash}")
            frontend.add_extra_js_url(hass, card_urls[-1])
    hass.data[f"{DOMAIN}_card_urls"] = card_urls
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


def hand_max_h(options: Any) -> float:
    """Hours a manual value of an output lasts (option ``hand_max_h``, 0 = never)."""
    try:
        return max(float(options.get(CONF_HAND_MAX_H, DEFAULT_HAND_MAX_H)), 0.0)
    except (TypeError, ValueError):
        return DEFAULT_HAND_MAX_H


def code_policy(options: Any) -> CodePolicy:
    """What Python code blocks may do, from the integration options."""
    from .engine.types import CodePolicy

    code = bool(options.get(CONF_ALLOW_CODE, False))
    return CodePolicy(code=code, imports=code and bool(options.get(CONF_ALLOW_IMPORTS, False)))


def _frontend_hash(path: Path | None = None) -> str:
    path = path or _FRONTEND  # looked up at call time (tests patch it)
    if not path.exists():
        return "0"
    return hashlib.md5(path.read_bytes()).hexdigest()[:8]  # noqa: S324


async def async_unload_entry(hass: HomeAssistant, entry: YaacConfigEntry) -> bool:
    """Stop all plans and timers, flush the store, remove the panel and the repair issues.

    Nothing is torn down when a platform fails to unload (HA then marks the entry as failed
    to unload).
    """
    from homeassistant.components import frontend

    from .health import async_clear_store_issue
    from .issues import async_clear_issues
    from .net_listen import close_udp
    from .poll_io import close_modbus
    from .shelly_provision import get_devices

    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    frontend.async_remove_panel(hass, PANEL_URL)
    for url in hass.data.pop(f"{DOMAIN}_card_urls", []):
        frontend.remove_extra_js_url(hass, url)
    data = entry.runtime_data
    if data.unsub_start is not None:
        data.unsub_start()
        data.unsub_start = None
    if data.remote is not None:
        data.remote.stop()
    if data.update_backup is not None:
        data.update_backup.stop()
    get_devices(hass).stop()
    data.manager.stop()
    close_udp(hass)
    close_modbus(hass)
    if data.trace is not None:
        await data.trace.async_close()
    await data.events.async_close()
    await data.history.async_close()
    async_clear_issues(hass, data)
    async_clear_store_issue(hass)
    await data.store.async_save(
        {
            "plans": data.manager.dump(),
            "types": data.manager.dump_types(),
            "snippets": data.snippets,
            "last_good": data.manager.last_good,
        }
    )
    return True
