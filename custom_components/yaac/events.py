"""Persistence of the event log: saved at most every ``SAVE_DELAY`` seconds while it has
new entries (no write per event, SD cards wear out), flushed on unload and HA stop."""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store

from .engine.eventlog import EventLog

SAVE_DELAY = 60.0
#: dispatcher signal with each new entry (websocket live tail; survives a reload of YAAC)
SIGNAL_LOG_ENTRY = "yaac_log_entry"


class EventStore:
    def __init__(self, hass: HomeAssistant, store: Store[dict[str, Any]], log: EventLog) -> None:
        self.hass = hass
        self.store = store
        self.log = log
        self._timer: Callable[[], None] | None = None
        self._unsub_log: Callable[[], None] | None = None

    async def async_load(self) -> None:
        """Restore the stored log and start watching it."""
        self.log.restore(await self.store.async_load())
        self._unsub_log = self.log.add_listener(self._added)

    @callback
    def _added(self, entry: dict[str, Any]) -> None:
        self.mark_dirty()
        async_dispatcher_send(self.hass, SIGNAL_LOG_ENTRY, entry)

    @callback
    def clear(self) -> None:
        """Empty the log (and the stored copy with the next save)."""
        self.log.clear()
        self.mark_dirty()

    @callback
    def mark_dirty(self) -> None:
        """Schedule a save in ``SAVE_DELAY`` s unless one is pending (it is not pushed back)."""
        if self._timer is None:
            self._timer = async_call_later(self.hass, SAVE_DELAY, self._save)

    @callback
    def _save(self, _now: datetime) -> None:
        self._timer = None
        self.hass.async_create_task(self.store.async_save(self.log.export()))

    def _cancel(self) -> bool:
        pending = self._timer is not None
        if self._timer is not None:
            self._timer()
            self._timer = None
        return pending

    @callback
    def flush_on_stop(self) -> None:
        """HA stops: write pending entries now (HA's final write waits for the store)."""
        if self._cancel():
            self.store.async_delay_save(self.log.export, 0)

    async def async_close(self) -> None:
        """Unload: write pending entries and stop watching the log."""
        if self._unsub_log is not None:
            self._unsub_log()
            self._unsub_log = None
        if self._cancel():
            await self.store.async_save(self.log.export())
