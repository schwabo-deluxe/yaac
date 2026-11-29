"""Clock abstraction: real (asyncio) and fake (tests)."""

from __future__ import annotations

import asyncio
import heapq
import itertools
import time
from collections.abc import Callable
from typing import Protocol


class Timer(Protocol):
    def cancel(self) -> None: ...


class Clock(Protocol):
    def now(self) -> float: ...
    def call_later(self, delay: float, callback: Callable[[], None]) -> Timer: ...


class SystemClock:
    """Event-loop clock (monotonic); timers run on the running asyncio loop."""

    def now(self) -> float:
        try:
            return asyncio.get_running_loop().time()
        except RuntimeError:
            return time.monotonic()

    def wall(self) -> float:
        """Epoch seconds (for time-of-day blocks)."""
        return time.time()

    def call_later(self, delay: float, callback: Callable[[], None]) -> Timer:
        return asyncio.get_running_loop().call_later(max(delay, 0.0), callback)


class _FakeTimer:
    def __init__(self) -> None:
        self.cancelled = False

    def cancel(self) -> None:
        self.cancelled = True


class FakeClock:
    """Deterministic clock; ``advance`` fires due timers in order."""

    def __init__(self, start: float = 0.0) -> None:
        self._now = start
        self._heap: list[tuple[float, int, Callable[[], None], _FakeTimer]] = []
        self._seq = itertools.count()

    def now(self) -> float:
        return self._now

    def wall(self) -> float:
        """Fake time doubles as epoch seconds (replay starts at the real ``t0``)."""
        return self._now

    def call_later(self, delay: float, callback: Callable[[], None]) -> Timer:
        timer = _FakeTimer()
        due = self._now + max(delay, 0.0)
        heapq.heappush(self._heap, (due, next(self._seq), callback, timer))
        return timer

    def advance(self, seconds: float, halt: Callable[[], bool] | None = None) -> bool:
        """Fire due timers up to ``now + seconds``; ``halt()`` is asked after each timer and
        stops the advance at that timer's time (returns ``False``)."""
        target = self._now + seconds
        while self._heap and self._heap[0][0] <= target:
            when, _, callback, timer = heapq.heappop(self._heap)
            self._now = when
            if not timer.cancelled:
                callback()
                if halt is not None and halt():
                    return False
        self._now = target
        return True

    def next_due(self) -> float | None:
        """Time of the next pending timer (``None``: none)."""
        while self._heap and self._heap[0][3].cancelled:
            heapq.heappop(self._heap)
        return self._heap[0][0] if self._heap else None

    @property
    def pending(self) -> int:
        return sum(1 for entry in self._heap if not entry[3].cancelled)
