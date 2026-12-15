"""Persistence of the debug recording (``.storage/yaac.plans.trace.json.gz``).

Not a Home Assistant ``Store`` (it is far bigger and gzipped): the snapshot of the recorder is
made in the event loop (array copies), encoded and written (``*.tmp``, then ``os.replace``) in an
executor. Flushed every ``FLUSH_S`` while there is something new, on unload and at HA stop.
"""

from __future__ import annotations

import asyncio
import logging
import os
from collections.abc import Callable
from datetime import datetime
from pathlib import Path

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_call_later

from .engine.trace import TraceRecorder

_LOGGER = logging.getLogger(__name__)

FLUSH_S = 900.0
FILE_NAME = "yaac.plans.trace.json.gz"


def _read(path: Path) -> bytes | None:
    try:
        return path.read_bytes()
    except FileNotFoundError:
        return None
    except OSError:
        _LOGGER.warning("debug recording %s cannot be read", path, exc_info=True)
        return None


def _write(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_bytes(data)
    os.replace(tmp, path)


class TraceStore:
    def __init__(self, hass: HomeAssistant, path: Path, recorder: TraceRecorder) -> None:
        self.hass = hass
        self.path = path
        self.recorder = recorder
        self._timer: Callable[[], None] | None = None
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Restore the saved recording (what is older than 24 h is dropped)."""
        data = await self.hass.async_add_executor_job(_read, self.path)
        if data:
            await self.hass.async_add_executor_job(self.recorder.restore, data)
        self.recorder.dirty = False

    @callback
    def mark_dirty(self) -> None:
        """Schedule a flush in ``FLUSH_S`` s unless one is pending (not pushed back)."""
        if self._timer is None:
            self._timer = async_call_later(self.hass, FLUSH_S, self._flush_cb)

    @callback
    def _flush_cb(self, _now: datetime) -> None:
        self._timer = None
        self.hass.async_create_task(self.async_flush())

    async def async_flush(self) -> None:
        """Write the recording now (snapshot here, encode and write in an executor)."""
        async with self._lock:
            if not self.recorder.dirty:
                return
            self.recorder.dirty = False
            snap = self.recorder.snapshot()
            try:
                data = await self.hass.async_add_executor_job(self.recorder.encode, snap)
                await self.hass.async_add_executor_job(_write, self.path, data)
            except OSError:
                self.recorder.dirty = True
                _LOGGER.warning("debug recording cannot be saved", exc_info=True)
                return
            self.recorder.saved = snap.saved

    async def async_close(self) -> None:
        """Unload: stop the sweep, write what is new."""
        self.recorder.close()
        if self._timer is not None:
            self._timer()
            self._timer = None
        await self.async_flush()
