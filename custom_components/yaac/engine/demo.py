"""Blinds demo: real covers follow a simulation for a while (customer demo). HA-free.

A demo session holds a few covers (position and slat tilt). While it runs

- the live plans do not write to these covers (``DemoRegistry.holds``; the manager blocks their
  writes and freezes the inputs that read them, so a moved cover is not taken for a manual move),
- the session writes the demo values: at most one change per cover and kind every
  ``MIN_INTERVAL`` seconds (a faster one waits and the latest value goes out then),
- the position and tilt of every cover are recorded at the start and written back at the end
  (stop, disconnect of the page, shutdown or the safety timeout of ``SAFETY_TIMEOUT``).

The writes go through the manager (same output path and event log as a plan's, marked ``demo``).
Must not import homeassistant."""

from __future__ import annotations

import math
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any, Protocol

from .clock import Clock, Timer

#: a demo ends by itself after this long (seconds)
SAFETY_TIMEOUT = 30 * 60.0
#: shortest time between two writes to the same cover and kind (seconds)
MIN_INTERVAL = 5.0
#: what is written to a cover: its height or the slats
KINDS = ("position", "tilt")
#: most covers one demo can hold
MAX_TARGETS = 8


class DemoError(Exception):
    """A demo cannot start or a write is refused."""


class DemoHost(Protocol):
    """What the registry needs from the plan manager."""

    def demo_read(self, entity: str, kind: str) -> float | None:
        """Position or tilt of a cover now (``None``: unknown)."""

    def demo_write(self, write: DemoWrite) -> None:
        """Write ``write.value`` to the cover through the plan output path (log + I/O)."""

    def demo_released(self, entity: str, restored: dict[str, float | None]) -> None:
        """The cover is free again and was set back to ``restored``: the plans take over."""

    def demo_ended(self, session: DemoSession, reason: str) -> None:
        """The session is over (``reason``: stopped, timeout, disconnect, shutdown, ...)."""


@dataclass
class DemoTarget:
    """One cover the demo drives: the OUT block that writes each kind (for the log)."""

    entity: str
    plan_id: str
    plan_name: str
    #: kind -> id of the plan's OUT block writing it
    blocks: dict[str, str] = field(default_factory=dict)


@dataclass
class DemoWrite:
    """One write to a cover for the host."""

    session: str
    target: DemoTarget
    kind: str
    value: float
    #: the value before (the last demo write, else the one recorded at the start)
    old: float | None
    #: a restore at the end of the demo, not a demo value
    restore: bool = False


class DemoSession:
    """Writes to a set of covers with a rate limit, and gives them back at the end."""

    def __init__(
        self,
        registry: DemoRegistry,
        sid: str,
        targets: list[DemoTarget],
        owner: Callable[[str], None] | None,
    ) -> None:
        self.registry = registry
        self.id = sid
        self.owner = owner
        self.targets = {t.entity: t for t in targets}
        clock = registry.clock
        self.started = clock.now()
        #: position and tilt of each cover at the start (``None``: not known)
        self.saved: dict[str, dict[str, float | None]] = {
            t.entity: {k: registry.host.demo_read(t.entity, k) for k in t.blocks} for t in targets
        }
        self.ended: str | None = None
        #: (entity, kind) -> last value written and when
        self._last: dict[tuple[str, str], tuple[float, float]] = {}
        self._pending: dict[tuple[str, str], float] = {}
        self._timers: dict[tuple[str, str], Timer] = {}
        self.writes = 0
        self._safety: Timer = clock.call_later(registry.timeout, lambda: self._stop_timeout())

    @property
    def remaining(self) -> float:
        """Seconds until the safety timeout."""
        return max(0.0, self.started + self.registry.timeout - self.registry.clock.now())

    def info(self) -> dict[str, Any]:
        return {
            "demo": self.id,
            "targets": {e: sorted(t.blocks) for e, t in self.targets.items()},
            "saved": {e: dict(v) for e, v in self.saved.items()},
            "timeout": self.registry.timeout,
            "min_interval": self.registry.min_interval,
            "remaining": round(self.remaining, 1),
            "writes": self.writes,
        }

    # -- writes --------------------------------------------------------------
    def write(self, entity: str, kind: str, value: Any) -> str:
        """Write a demo value (0..100 %, rounded). Result: ``written``, ``deferred`` (the rate
        limit holds it back; the latest value goes out when the interval is over) or
        ``unchanged``. Raises DemoError for an entity or kind the demo does not hold."""
        if self.ended is not None:
            raise DemoError("the demo has ended")
        target = self.targets.get(entity)
        if target is None or kind not in target.blocks:
            raise DemoError(f"{entity} ({kind}) is not part of the demo")
        if (
            isinstance(value, bool)
            or not isinstance(value, int | float)
            or not math.isfinite(value)
        ):
            raise DemoError("the value must be a number")
        pct = float(round(max(0.0, min(100.0, float(value)))))
        key = (entity, kind)
        now = self.registry.clock.now()
        last = self._last.get(key)
        if last is not None and now - last[1] < self.registry.min_interval:
            if pct == last[0] and key not in self._pending:
                return "unchanged"
            self._pending[key] = pct
            if key not in self._timers:
                due = last[1] + self.registry.min_interval - now
                self._timers[key] = self.registry.clock.call_later(due, lambda: self._flush(key))
            return "deferred"
        if last is not None and pct == last[0]:
            self._drop_pending(key)
            return "unchanged"
        self._drop_pending(key)
        self._emit(target, kind, pct)
        return "written"

    def _emit(self, target: DemoTarget, kind: str, pct: float) -> None:
        key = (target.entity, kind)
        last = self._last.get(key)
        old = last[0] if last else self.saved.get(target.entity, {}).get(kind)
        self._last[key] = (pct, self.registry.clock.now())
        self.writes += 1
        self.registry.host.demo_write(DemoWrite(self.id, target, kind, pct, old))

    def _flush(self, key: tuple[str, str]) -> None:
        self._timers.pop(key, None)
        pct = self._pending.pop(key, None)
        if pct is None or self.ended is not None:
            return
        last = self._last.get(key)
        if last is not None and last[0] == pct:
            return
        self._emit(self.targets[key[0]], key[1], pct)

    def _drop_pending(self, key: tuple[str, str]) -> None:
        self._pending.pop(key, None)
        timer = self._timers.pop(key, None)
        if timer is not None:
            timer.cancel()

    # -- end -----------------------------------------------------------------
    def _stop_timeout(self) -> None:
        self.stop("timeout")

    def stop(self, reason: str = "stopped") -> bool:
        """Give every cover back: position and tilt as recorded at the start (not rate
        limited), then free it for the plans. False when it had already ended."""
        if self.ended is not None:
            return False
        self.ended = reason
        self._safety.cancel()
        for timer in self._timers.values():
            timer.cancel()
        self._timers.clear()
        self._pending.clear()
        reg = self.registry
        reg.sessions.pop(self.id, None)
        for entity, target in self.targets.items():
            saved = self.saved[entity]
            for kind in KINDS:  # the height first, the slats once it is there
                value = saved.get(kind)
                if value is None or kind not in target.blocks:
                    continue
                last = self._last.get((entity, kind))
                reg.host.demo_write(
                    DemoWrite(self.id, target, kind, float(value), last[0] if last else value, True)
                )
            reg.host.demo_released(entity, saved)
        reg.host.demo_ended(self, reason)
        if self.owner is not None:
            self.owner(reason)
        return True


class DemoRegistry:
    """The running demo sessions of a manager; which covers are held."""

    def __init__(
        self,
        clock: Clock,
        host: DemoHost,
        *,
        timeout: float = SAFETY_TIMEOUT,
        min_interval: float = MIN_INTERVAL,
    ) -> None:
        self.clock = clock
        self.host = host
        self.timeout = timeout
        self.min_interval = min_interval
        self.sessions: dict[str, DemoSession] = {}
        self._seq = 0

    def holds(self, entity: str) -> bool:
        """A demo drives this entity: plans neither write it nor see it move."""
        return bool(entity) and any(entity in s.targets for s in self.sessions.values())

    def start(
        self, targets: list[DemoTarget], owner: Callable[[str], None] | None = None
    ) -> DemoSession:
        """Hold the covers of ``targets`` (several per cover: position and tilt blocks of one
        ``DemoTarget``). Raises DemoError when there are none, too many or one is already held."""
        if not targets:
            raise DemoError("no cover to drive")
        if len(targets) > MAX_TARGETS:
            raise DemoError(f"at most {MAX_TARGETS} covers")
        for t in targets:
            if self.holds(t.entity):
                raise DemoError(f"{t.entity} is already driven by a demo")
        self._seq += 1
        sid = f"demo{self._seq}"
        session = DemoSession(self, sid, targets, owner)
        self.sessions[sid] = session
        return session

    def get(self, sid: str) -> DemoSession | None:
        return self.sessions.get(sid)

    def stop_entity(self, entity: str, reason: str) -> None:
        """End the demo that drives ``entity``, in a moment (not inside the write that found it
        blocked): e.g. ``wind``, when the wind guard wants the cover up."""
        for session in list(self.sessions.values()):
            if entity in session.targets:
                self.clock.call_later(0, lambda s=session: s.stop(reason))  # type: ignore[misc]  # bool result is ignored

    def stop_all(self, reason: str = "shutdown") -> None:
        for session in list(self.sessions.values()):
            session.stop(reason)
