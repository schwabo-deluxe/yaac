"""Plan revision history: earlier versions of every plan, within count, age and size limits.

Each change of a plan that bumps its ``rev`` (save, import, live tune, manual mode, rename,
restore) archives the version it replaces; deleting a plan archives its last version, so a
deleted plan can be restored. ``heads`` remembers who made the current version of each plan
and when, so an archived revision says when it was created and when it was replaced.

Archived entries are never changed after they are created (only dropped), so a shallow
``snapshot()`` can be serialized outside the event loop. Pure Python: the Home Assistant
store lives in ``custom_components/yaac/history.py``.
"""

from __future__ import annotations

import copy
import json
from collections.abc import Collection
from dataclasses import dataclass
from typing import Any

from ..const import (
    HISTORY_COALESCE_SECONDS,
    HISTORY_KEEP_MIN,
    HISTORY_MAX_AGE_DAYS,
    HISTORY_MAX_BYTES,
    HISTORY_MAX_PER_PLAN,
)

DAY = 86400.0
#: what made a version: kinds of ``record``
KINDS = ("save", "tune", "hand", "meta", "sheet", "restore", "delete")
#: fields that do not make a different version (``rev`` counts every change, ``enabled``
#: is switched without a new revision)
_IGNORED = ("rev", "enabled")


@dataclass(frozen=True)
class Limits:
    per_plan: int = HISTORY_MAX_PER_PLAN
    max_bytes: int = HISTORY_MAX_BYTES
    max_age: float = HISTORY_MAX_AGE_DAYS * DAY
    keep_min: int = HISTORY_KEEP_MIN
    coalesce: float = HISTORY_COALESCE_SECONDS


def plan_size(plan: dict[str, Any]) -> int:
    """Size of a plan as compact JSON (bytes)."""
    return len(json.dumps(plan, separators=(",", ":"), ensure_ascii=False).encode())


def plan_summary(plan: dict[str, Any]) -> dict[str, int]:
    return {
        "blocks": len(plan.get("blocks") or []),
        "wires": len(plan.get("wires") or []),
        "sheets": max(1, len(plan.get("sheets") or [])),
    }


def _same(a: dict[str, Any], b: dict[str, Any]) -> bool:
    """Same plan content apart from ``rev`` and ``enabled``."""
    keys = (set(a) | set(b)) - set(_IGNORED)
    return all(a.get(k) == b.get(k) for k in keys)


class PlanHistory:
    def __init__(self, limits: Limits | None = None) -> None:
        self.limits = limits or Limits()
        #: plan id -> archived revisions, oldest first
        self.plans: dict[str, list[dict[str, Any]]] = {}
        #: plan id -> who made the current version and when (rev, ts, user, user_id, kind ...)
        self.heads: dict[str, dict[str, Any]] = {}

    # -- persistence -------------------------------------------------------------
    def restore(self, stored: dict[str, Any] | None) -> None:
        """Load a stored ``snapshot()``; unreadable parts are skipped."""
        self.plans.clear()
        self.heads.clear()
        if not isinstance(stored, dict):
            return
        for pid, entries in (stored.get("plans") or {}).items():
            if not isinstance(entries, list):
                continue
            good = [
                e
                for e in entries
                if isinstance(e, dict) and isinstance(e.get("plan"), dict) and "rev" in e
            ]
            good.sort(key=lambda e: (float(e.get("archived") or 0), int(e["rev"])))
            if good:
                self.plans[str(pid)] = good
        for pid, head in (stored.get("heads") or {}).items():
            if isinstance(head, dict):
                self.heads[str(pid)] = head

    def snapshot(self) -> dict[str, Any]:
        """Store data: new containers, the (never changed) entries themselves."""
        return {
            "plans": {pid: list(entries) for pid, entries in self.plans.items()},
            "heads": {pid: dict(h) for pid, h in self.heads.items()},
        }

    # -- recording ---------------------------------------------------------------
    def record(
        self,
        old: dict[str, Any] | None,
        new: dict[str, Any] | None,
        *,
        kind: str,
        now: float,
        live: Collection[str],
        user: str | None = None,
        user_id: str | None = None,
        note: str | None = None,
        restored_from: int | None = None,
    ) -> bool:
        """A plan changed from ``old`` to ``new`` (None: created / deleted).

        Archives ``old`` unless nothing but ``rev``/``enabled`` changed or the change continues
        a series that keeps only the version before it: manual mode changes (any time, e.g.
        from Home Assistant) and live tunes of the same user within ``limits.coalesce``.
        ``live``: ids of the existing plans (deleted plans are pruned first).
        Returns whether a revision was archived.
        """
        ref = new if new is not None else old
        if ref is None:
            return False
        pid = str(ref.get("id", ""))
        head = self.heads.get(pid)
        archived = False
        if old is not None and not (
            new is not None and self._skip(old, new, head, kind, user_id, now)
        ):
            self._archive(pid, old, head, kind, now, user, user_id)
            archived = True
        if new is not None:
            h: dict[str, Any] = {
                "rev": int(new.get("rev", 0)),
                "ts": now,
                "user": user,
                "user_id": user_id,
                "kind": kind,
            }
            if note:
                h["note"] = note
            if restored_from is not None:
                h["restored_from"] = restored_from
            self.heads[pid] = h
        else:
            self.heads.pop(pid, None)
        self.prune(now, live)
        return archived

    def _skip(
        self,
        old: dict[str, Any],
        new: dict[str, Any],
        head: dict[str, Any] | None,
        kind: str,
        user_id: str | None,
        now: float,
    ) -> bool:
        if _same(old, new):
            return True
        if head is None or head.get("rev") != int(old.get("rev", 0)) or head.get("kind") != kind:
            return False
        if kind == "hand":
            return True
        return (
            kind == "tune"
            and head.get("user_id") == user_id
            and now - float(head.get("ts") or 0) < self.limits.coalesce
        )

    def _archive(
        self,
        pid: str,
        old: dict[str, Any],
        head: dict[str, Any] | None,
        kind: str,
        now: float,
        user: str | None,
        user_id: str | None,
    ) -> None:
        rev = int(old.get("rev", 0))
        made = head if head is not None and head.get("rev") == rev else {}
        plan = copy.deepcopy(old)
        entry: dict[str, Any] = {
            "rev": rev,
            "ts": made.get("ts"),
            "user": made.get("user"),
            "user_id": made.get("user_id"),
            "kind": made.get("kind"),
            "archived": now,
            "by": user,
            "by_id": user_id,
            "change": kind,
            "summary": plan_summary(plan),
            "size": plan_size(plan),
            "plan": plan,
        }
        for key in ("note", "restored_from"):
            if key in made:
                entry[key] = made[key]
        entries = self.plans.setdefault(pid, [])
        # a plan id used again after a delete can bring back a rev number: replace it
        entries[:] = [e for e in entries if e["rev"] != rev]
        entries.append(entry)

    # -- limits ------------------------------------------------------------------
    def prune(self, now: float, live: Collection[str]) -> None:
        """Count per plan, then age (keeping the newest ``keep_min``), then total size:
        oldest revisions of deleted plans first, then the oldest of all."""
        lim = self.limits
        cut = now - lim.max_age
        for pid in list(self.plans):
            entries = self.plans[pid]
            if len(entries) > lim.per_plan:
                del entries[: len(entries) - lim.per_plan]
            keep_from = len(entries) - lim.keep_min
            entries[:] = [
                e
                for i, e in enumerate(entries)
                if i >= keep_from or float(e.get("archived") or 0) >= cut
            ]
            if not entries:
                del self.plans[pid]
        total = self.total_bytes()
        while total > lim.max_bytes and self.plans:
            deleted = [pid for pid in self.plans if pid not in live]
            pool = deleted or list(self.plans)
            pid = min(pool, key=lambda p: float(self.plans[p][0].get("archived") or 0))
            total -= int(self.plans[pid].pop(0).get("size") or 0)
            if not self.plans[pid]:
                del self.plans[pid]

    def total_bytes(self) -> int:
        return sum(int(e.get("size") or 0) for es in self.plans.values() for e in es)

    # -- queries -----------------------------------------------------------------
    def revisions(self, plan_id: str) -> list[dict[str, Any]]:
        """Archived revisions of a plan, newest first, without the plan data."""
        return [_meta(e) for e in reversed(self.plans.get(plan_id, []))]

    def revision(self, plan_id: str, rev: int) -> dict[str, Any] | None:
        """One archived revision with its plan data (a copy)."""
        for e in self.plans.get(plan_id, []):
            if e["rev"] == rev:
                return {**_meta(e), "plan": copy.deepcopy(e["plan"])}
        return None

    def head(self, plan_id: str) -> dict[str, Any] | None:
        h = self.heads.get(plan_id)
        return dict(h) if h is not None else None

    def last_rev(self, plan_id: str) -> int:
        """Highest rev the plan id had (0: never seen): a new plan with this id goes on from it."""
        revs = [int(e["rev"]) for e in self.plans.get(plan_id, [])]
        head = self.heads.get(plan_id)
        if head is not None:
            revs.append(int(head.get("rev") or 0))
        return max(revs, default=0)

    def deleted(self, live: Collection[str]) -> list[dict[str, Any]]:
        """Plans with revisions that no longer exist, newest deletion first."""
        out = []
        for pid, entries in self.plans.items():
            if pid in live:
                continue
            last = entries[-1]
            plan = last["plan"]
            out.append(
                {
                    **_meta(last),
                    "id": pid,
                    "name": str(plan.get("name") or pid),
                    "group": str(plan.get("group") or ""),
                    "revisions": len(entries),
                }
            )
        out.sort(key=lambda d: float(d.get("archived") or 0), reverse=True)
        return out

    def stats(self, live: Collection[str]) -> dict[str, Any]:
        """Counts and sizes (no plan data), e.g. for diagnostics."""
        return {
            "revisions": sum(len(es) for es in self.plans.values()),
            "bytes": self.total_bytes(),
            "deleted_plans": sum(1 for pid in self.plans if pid not in live),
            "plans": {
                pid: {
                    "revisions": len(es),
                    "bytes": sum(int(e.get("size") or 0) for e in es),
                    "deleted": pid not in live,
                }
                for pid, es in sorted(self.plans.items())
            },
        }


def _meta(entry: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in entry.items() if k != "plan"}
