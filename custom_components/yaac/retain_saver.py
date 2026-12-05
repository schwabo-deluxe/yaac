"""Debounced writing of the retained block states with a maximum delay.

``Store.async_delay_save`` pushes the write back on every call, so states that change more often
than the debounce (running timers, PID) were only written at HA stop. This scheduler writes

* ``DEBOUNCE_S`` after the last change (quiet period), but
* at the latest ``MAX_DELAY_S`` after the first unsaved change, and
* never sooner than ``MIN_INTERVAL_S`` after the previous write (the file holds the large
  THERMAL_ID buffers, about 65 kB each, and is rewritten as a whole).

``flush`` (HA stop) hands the pending data over to the store's final write.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

DEBOUNCE_S = 10.0
MAX_DELAY_S = 300.0
MIN_INTERVAL_S = 60.0


class RetainSaver:
    def __init__(
        self,
        call_later: Callable[[float, Callable[[], None]], Any],
        now: Callable[[], float],
        write: Callable[[float], None],
        *,
        debounce: float = DEBOUNCE_S,
        max_delay: float = MAX_DELAY_S,
        min_interval: float = MIN_INTERVAL_S,
    ) -> None:
        """``write(delay)`` hands the current data to the store (delay in seconds)."""
        self._call_later = call_later
        self._now = now
        self._write = write
        self._debounce = debounce
        self._max_delay = max_delay
        self._min_interval = min_interval
        self._first: float | None = None  # first unsaved change
        self._last_write = float("-inf")
        self._handle: Any = None

    def changed(self) -> None:
        now = self._now()
        if self._first is None:
            self._first = now
        due = min(now + self._debounce, self._first + self._max_delay)
        due = max(due, self._last_write + self._min_interval, now)
        if self._handle is not None:
            self._handle.cancel()
        self._handle = self._call_later(due - now, self._fire)

    def _fire(self) -> None:
        self._handle = None
        self._first = None
        self._last_write = self._now()
        self._write(0)

    def flush(self) -> None:
        """HA stop: write what is pending (the store flushes it in its final write)."""
        if self._handle is not None:
            self._handle.cancel()
            self._handle = None
        if self._first is not None:
            self._first = None
            self._write(10)
