"""Event log: what YAAC switched, when and why. No homeassistant imports.

A ring buffer of entries ``{seq, ts, kind, plan, block, port, entity, old, new, trigger, text}``
plus write counters per plan and per entity that survive the wrap-around of the buffer.
The buffer is bounded by a number of entries and by the size of the entries as JSON, whichever
limit is reached first drops the oldest entries (the counters are not affected).
``export``/``restore`` hand the whole log to a store (the HA layer persists it).
"""

from __future__ import annotations

import json
from collections import deque
from collections.abc import Callable, Iterable
from typing import Any

#: default number of entries kept (the oldest are dropped)
MAX_ENTRIES = 2000
#: default size limit of the entries as JSON (bytes)
MAX_BYTES = 1_000_000
#: range of the configurable limits
ENTRIES_RANGE = (100, 50_000)
BYTES_RANGE = (100_000, 20_000_000)
#: a write counter keeps one bucket per minute for the last hour
_BUCKET = 60.0
_HOUR_BUCKETS = 60

KINDS = (
    "write",  # entity, old -> new, trigger
    "write_blocked",  # dev guard: the target is not a *.yaac_test_* entity
    "write_failed",  # reported back by the I/O adapter, text = error
    "hand",  # manual mode of an output changed (old/new: value or None = off)
    "force",  # output forced (new) or released (new None)
    "tune",  # block changed online, text = what
    "plan",  # text: started, stopped, error, fallback, promoted
    "save",  # plan (plan = id) or block type (block = type id) saved, new = rev
    "block_error",  # a block's status turned to error, text = error
    "shelly",  # floor heating Shelly in fallback / unreachable or back to normal, text, entity
)

Entry = dict[str, Any]
Listener = Callable[[Entry], None]


class _Counter:
    """Total and per-minute counts of the last hour (bounded memory)."""

    __slots__ = ("buckets", "total")

    def __init__(self, total: int = 0, buckets: dict[int, int] | None = None) -> None:
        self.total = total
        self.buckets: dict[int, int] = dict(buckets or {})

    def add(self, ts: float) -> None:
        self.total += 1
        minute = int(ts // _BUCKET)
        self.buckets[minute] = self.buckets.get(minute, 0) + 1
        self._prune(minute)

    def _prune(self, minute: int) -> None:
        for old in [m for m in self.buckets if m <= minute - _HOUR_BUCKETS]:
            del self.buckets[old]

    def hour(self, now: float) -> int:
        minute = int(now // _BUCKET)
        return sum(n for m, n in self.buckets.items() if m > minute - _HOUR_BUCKETS)

    def as_dict(self) -> dict[str, Any]:
        return {"total": self.total, "buckets": {str(m): n for m, n in self.buckets.items()}}

    @classmethod
    def from_dict(cls, raw: Any) -> _Counter:
        if not isinstance(raw, dict):
            return cls()
        buckets = raw.get("buckets")
        if not isinstance(buckets, dict):
            buckets = {}
        try:
            return cls(int(raw.get("total", 0)), {int(m): int(n) for m, n in buckets.items()})
        except (TypeError, ValueError):
            return cls()


class EventLog:
    """``now()`` returns epoch seconds (the entries' ``ts``)."""

    def __init__(
        self, now: Callable[[], float], maxlen: int = MAX_ENTRIES, max_bytes: int = MAX_BYTES
    ) -> None:
        self._now = now
        self.maxlen = maxlen
        self.max_bytes = max_bytes
        self.entries: deque[Entry] = deque()
        self._sizes: deque[int] = deque()  # JSON size of each entry
        self.size = 0  # JSON size of all entries (bytes, without the list's separators)
        self.seq = 0
        self._plans: dict[str, _Counter] = {}
        self._entities: dict[str, _Counter] = {}
        self._listeners: list[Listener] = []

    # -- recording ----------------------------------------------------------
    def add(
        self,
        kind: str,
        *,
        plan: str = "",
        block: str = "",
        port: str = "",
        entity: str = "",
        old: Any = None,
        new: Any = None,
        trigger: str = "",
        text: str = "",
    ) -> Entry:
        self.seq += 1
        entry: Entry = {
            "seq": self.seq,
            "ts": round(self._now(), 3),
            "kind": kind,
            "plan": plan,
            "block": block,
            "port": port,
            "entity": entity,
            "old": old,
            "new": new,
            "trigger": trigger,
            "text": text,
        }
        self._append(entry)
        self._trim()
        if kind == "write":
            for key, counters in ((plan, self._plans), (entity, self._entities)):
                if key:
                    counters.setdefault(key, _Counter()).add(entry["ts"])
        for listener in list(self._listeners):
            listener(entry)
        return entry

    def _append(self, entry: Entry) -> None:
        n = _size(entry)
        self.entries.append(entry)
        self._sizes.append(n)
        self.size += n

    def _trim(self) -> None:
        while self.entries and (len(self.entries) > self.maxlen or self.size > self.max_bytes):
            self.entries.popleft()
            self.size -= self._sizes.popleft()

    def set_limits(self, maxlen: int, max_bytes: int) -> None:
        """Change the limits; shrinking drops the oldest entries at once."""
        self.maxlen = max(int(maxlen), 1)
        self.max_bytes = max(int(max_bytes), 1)
        self._trim()

    def add_listener(self, listener: Listener) -> Callable[[], None]:
        """``listener(entry)`` for every new entry; returns the unsubscribe function."""
        self._listeners.append(listener)

        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    # -- reading ------------------------------------------------------------
    def query(
        self,
        plan: str | None = None,
        kind: str | Iterable[str] | None = None,
        entity: str | None = None,
        after_seq: int = 0,
        limit: int = 200,
    ) -> list[Entry]:
        """Matching entries after ``after_seq``, oldest first, at most the newest ``limit``."""
        kinds = {kind} if isinstance(kind, str) else set(kind) if kind is not None else None
        out: list[Entry] = []
        for entry in reversed(self.entries):
            if entry["seq"] <= after_seq or len(out) >= max(limit, 0):
                break
            if plan and entry["plan"] != plan:
                continue
            if kinds and entry["kind"] not in kinds:
                continue
            if entity and entry["entity"] != entity:
                continue
            out.append(entry)
        out.reverse()
        return out

    def write_counts(self) -> dict[str, dict[str, dict[str, int]]]:
        """Writes per plan and per entity: ``{"plans": {id: {"total", "hour"}}, "entities": …}``."""
        now = self._now()
        return {
            "plans": {k: {"total": c.total, "hour": c.hour(now)} for k, c in self._plans.items()},
            "entities": {
                k: {"total": c.total, "hour": c.hour(now)} for k, c in self._entities.items()
            },
        }

    def counts_for_plan(self, plan_id: str) -> dict[str, int]:
        c = self._plans.get(plan_id)
        return {"total": c.total, "hour": c.hour(self._now())} if c else {"total": 0, "hour": 0}

    def clear(self) -> None:
        """Drop the entries and the counters (``seq`` keeps counting, so live tails go on)."""
        self.entries.clear()
        self._sizes.clear()
        self.size = 0
        self._plans.clear()
        self._entities.clear()

    # -- persistence ----------------------------------------------------------
    def export(self) -> dict[str, Any]:
        return {
            "seq": self.seq,
            "entries": list(self.entries),
            "counters": {
                "plans": {k: c.as_dict() for k, c in self._plans.items()},
                "entities": {k: c.as_dict() for k, c in self._entities.items()},
            },
        }

    def restore(self, data: dict[str, Any] | None) -> None:
        """Load an ``export``; entries beyond the limits are dropped (oldest first)."""
        if not isinstance(data, dict):
            return
        entries = [e for e in data.get("entries") or [] if isinstance(e, dict) and "seq" in e]
        self.entries.clear()
        self._sizes.clear()
        self.size = 0
        for e in entries:
            self._append(e)
        self._trim()
        last = max((int(e["seq"]) for e in entries), default=0)
        self.seq = max(int(data.get("seq") or 0), last)
        counters = data.get("counters")
        if not isinstance(counters, dict):
            counters = {}
        self._plans = {
            str(k): _Counter.from_dict(v) for k, v in (counters.get("plans") or {}).items()
        }
        self._entities = {
            str(k): _Counter.from_dict(v) for k, v in (counters.get("entities") or {}).items()
        }


def _size(entry: Entry) -> int:
    try:
        return len(json.dumps(entry, separators=(",", ":"), default=str).encode())
    except (TypeError, ValueError):  # pragma: no cover - entries hold plain values
        return 1024
