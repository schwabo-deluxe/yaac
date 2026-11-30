"""Persistence of the plan revision history (store ``yaac.plans.history``).

Its own store keeps the main plans store small. Writes are delayed (``HISTORY_SAVE_DELAY``)
and serialized outside the event loop: the snapshot handed to the store has its own
containers, and archived revisions are never changed. Unload writes pending changes at
once; on HA stop the store's final write does.
"""

from __future__ import annotations

import time
from collections.abc import Callable, Collection, Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from homeassistant.helpers.storage import Store

from .const import HISTORY_SAVE_DELAY
from .engine.history import PlanHistory

if TYPE_CHECKING:
    from homeassistant.auth.models import User


@dataclass(frozen=True)
class Actor:
    """Who changes plans right now (websocket user, or None = YAAC/Home Assistant itself)."""

    user: str | None = None
    user_id: str | None = None
    #: overrides the kind the manager reports (``restore``)
    kind: str | None = None
    note: str | None = None
    restored_from: int | None = None


SYSTEM = Actor(user="system")


class HistoryStore:
    def __init__(
        self,
        store: Store[dict[str, Any]],
        history: PlanHistory,
        live: Callable[[], Collection[str]],
    ) -> None:
        self.store = store
        self.history = history
        self._live = live
        self._actor = SYSTEM
        self._dirty = False

    async def async_load(self) -> None:
        self.history.restore(await self.store.async_load())

    @contextmanager
    def acting(
        self,
        user: User | None,
        *,
        kind: str | None = None,
        note: str | None = None,
        restored_from: int | None = None,
    ) -> Iterator[None]:
        """Changes inside the block are recorded for ``user`` (manager calls are synchronous)."""
        previous = self._actor
        self._actor = Actor(
            user=(user.name or user.id) if user is not None else SYSTEM.user,
            user_id=user.id if user is not None else None,
            kind=kind,
            note=note or None,
            restored_from=restored_from,
        )
        try:
            yield
        finally:
            self._actor = previous

    def on_version(self, old: dict[str, Any] | None, new: dict[str, Any] | None, kind: str) -> None:
        """Manager hook: a plan got a new rev or was deleted."""
        a = self._actor
        self.history.record(
            old,
            new,
            kind=a.kind or kind,
            now=time.time(),
            live=self._live(),
            user=a.user,
            user_id=a.user_id,
            note=a.note,
            restored_from=a.restored_from,
        )
        self._dirty = True
        snap = self.history.snapshot()
        self.store.async_delay_save(lambda: snap, HISTORY_SAVE_DELAY)

    def stats(self) -> dict[str, Any]:
        return self.history.stats(self._live())

    def deleted(self) -> list[dict[str, Any]]:
        return self.history.deleted(self._live())

    async def async_close(self) -> None:
        """Unload: write pending changes now."""
        if self._dirty:
            self._dirty = False
            await self.store.async_save(self.history.snapshot())
