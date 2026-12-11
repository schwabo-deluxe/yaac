"""Remote status report (maintenance): build, diff, schedule and sign. No homeassistant imports.

The HA layer (``remote_status.py``) collects plain inputs, ``build_report`` turns them into
the report dict (schema ``SCHEMA``, lists sorted, texts cut), ``encode`` gives the body that
is signed and sent. The report holds
health data only: no entity states or values, no presence data.

``ReportScheduler`` decides when to send: a heartbeat every interval and an extra report at
once when a new error shows up (at most one extra report per ``MIN_GAP`` seconds).

Signature: HMAC-SHA256 with the per-customer secret over ``"<timestamp>.<customer>." + body``
(timestamp = epoch seconds as in ``X-YAAC-Timestamp``), hex in ``X-YAAC-Signature`` as
``sha256=<hex>``; ``verify`` checks it with a maximum clock skew (the collector uses it too).
"""

from __future__ import annotations

import hashlib
import hmac
import json
from collections.abc import Callable, Iterable, Mapping
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

from .clock import Clock, Timer

#: report format version (the collector rejects unknown major versions)
SCHEMA = 1
#: at most this many entity ids per list (the count is always complete)
MAX_IDS = 50
#: longer error texts are cut
MAX_TEXT = 300
#: plan states counted in the summary
PLAN_STATES = ("running", "fallback", "error", "stopped")
#: event log kinds counted since the last report (``plan_error``: a plan stopped with an error
#: or fell back to its last working version)
EVENT_COUNTS = ("write", "write_failed", "write_blocked", "block_error", "plan_error")
#: at most one extra report (new error) per this many seconds
MIN_GAP = 300.0
#: first report after the start (plans settle first)
FIRST_DELAY = 60.0
#: default clock skew accepted by ``verify`` (seconds)
MAX_SKEW = 300.0

HEADER_CUSTOMER = "X-YAAC-Customer"
HEADER_TIMESTAMP = "X-YAAC-Timestamp"
HEADER_SIGNATURE = "X-YAAC-Signature"
SIGNATURE_PREFIX = "sha256="


@dataclass(frozen=True)
class PlanInfo:
    """What the report says about one plan (no block parameters, no values)."""

    id: str
    name: str
    enabled: bool
    status: str
    rev: int = 0
    error: str | None = None
    #: block id -> error text of the blocks in error now
    block_errors: Mapping[str, str] = field(default_factory=dict)
    #: template / base plan id and rev the plan was created from (``plan["origin"]``), if known
    origin: Mapping[str, Any] | None = None


def _text(value: str | None) -> str | None:
    if value is None:
        return None
    value = str(value)
    return value if len(value) <= MAX_TEXT else value[: MAX_TEXT - 1] + "…"


def _ids(values: Iterable[str]) -> dict[str, Any]:
    ids = sorted(set(values))
    return {"count": len(ids), "entities": ids[:MAX_IDS]}


def _iso(ts: float) -> str:
    return datetime.fromtimestamp(ts, UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def plan_entities(blocks: Iterable[tuple[str, Mapping[str, Any]]]) -> set[str]:
    """Entity ids a plan reads or writes: ``entity_id`` params of its (expanded) blocks."""
    out: set[str] = set()
    for _type, params in blocks:
        entity = params.get("entity_id")
        if isinstance(entity, str) and "." in entity:
            out.add(entity.strip())
    return out


def count_events(
    entries: Iterable[Mapping[str, Any]], after_seq: int
) -> tuple[dict[str, Any], int]:
    """Event log counts after ``after_seq`` and the newest seq seen.

    ``complete`` is false when entries after ``after_seq`` were already dropped from the log
    (counts are then a lower bound)."""
    counts = dict.fromkeys(EVENT_COUNTS, 0)
    last = after_seq
    first: int | None = None
    for entry in entries:
        seq = int(entry.get("seq", 0))
        if seq <= after_seq:
            continue
        first = seq if first is None else min(first, seq)
        last = max(last, seq)
        kind = entry.get("kind")
        if kind == "plan" and entry.get("text") in ("error", "fallback"):
            counts["plan_error"] += 1
        elif kind in counts:
            counts[str(kind)] += 1
    complete = after_seq <= 0 or first is None or first == after_seq + 1
    return {**counts, "complete": complete}, last


def build_report(
    *,
    customer: str,
    now: float,
    reason: str,
    interval_s: float,
    yaac_version: str,
    ha_version: str,
    updates: Iterable[str],
    plans: Iterable[PlanInfo],
    issues: Iterable[str],
    unavailable: Iterable[str],
    events: Mapping[str, Any],
    backup_age_s: float | None,
    uptime_s: float,
    tailscale_connected: bool | None = None,
    update_details: Iterable[Mapping[str, Any]] | None = None,
) -> dict[str, Any]:
    """The report dict; ``now`` is epoch seconds, ``reason`` ``heartbeat`` or ``error``.

    ``update_details`` (option "update check", ``update.update_details``): the pending
    updates with installed and latest version in ``updates.pending``; None leaves it out."""
    updates_part = _ids(updates)
    if update_details is not None:
        updates_part["pending"] = [dict(d) for d in update_details][:MAX_IDS]
    plan_list = sorted(plans, key=lambda p: p.id)
    summary = dict.fromkeys(PLAN_STATES, 0)
    for p in plan_list:
        summary[p.status if p.status in summary else "stopped"] += 1
    return {
        "schema": SCHEMA,
        "customer": customer,
        "sent_at": _iso(now),
        "reason": reason,
        "interval_s": int(interval_s),
        "versions": {"yaac": yaac_version, "ha": ha_version},
        "updates": updates_part,
        "plans_summary": summary,
        "plans": [
            {
                "id": p.id,
                "name": p.name,
                "enabled": p.enabled,
                "status": p.status,
                "rev": p.rev,
                "error": _text(p.error),
                "block_errors": [
                    {"block": bid, "error": _text(text)}
                    for bid, text in sorted(p.block_errors.items())
                ],
                **(
                    {
                        "origin": {
                            "template": _text(str(p.origin.get("template") or "")),
                            "rev": int(p.origin.get("rev") or 0),
                        }
                    }
                    if p.origin and p.origin.get("template")
                    else {}
                ),
            }
            for p in plan_list
        ],
        "issues": sorted(set(issues)),
        "unavailable": _ids(unavailable),
        "events": {k: events.get(k, 0) for k in (*EVENT_COUNTS, "complete")},
        "backup": {"newest_age_s": None if backup_age_s is None else int(backup_age_s)},
        "uptime_s": int(uptime_s),
        "tailscale_connected": tailscale_connected,
    }


def error_keys(report: Mapping[str, Any]) -> frozenset[str]:
    """The errors of a report: plans in error or fallback, blocks in error, repair issues."""
    keys: set[str] = set()
    for p in report.get("plans") or []:
        if p.get("status") in ("error", "fallback"):
            keys.add(f"plan:{p['id']}:{p['status']}")
        for b in p.get("block_errors") or []:
            keys.add(f"block:{p['id']}:{b['block']}")
    keys.update(f"issue:{i}" for i in report.get("issues") or [])
    return frozenset(keys)


def new_errors(current: Iterable[str], known: Iterable[str]) -> frozenset[str]:
    """Errors in ``current`` that the last sent report did not have."""
    return frozenset(current) - frozenset(known)


def encode(report: Mapping[str, Any]) -> bytes:
    """The body: compact JSON with sorted keys (stable for signing and comparing)."""
    return json.dumps(report, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


# -- signature ----------------------------------------------------------------
def _digest(secret: str, timestamp: str, customer: str, body: bytes) -> str:
    msg = f"{timestamp}.{customer}.".encode() + body
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


def sign(secret: str, customer: str, body: bytes, now: float) -> dict[str, str]:
    """Signature headers (customer, timestamp, signature) for ``body`` sent at ``now``."""
    timestamp = str(int(now))
    return {
        HEADER_CUSTOMER: customer,
        HEADER_TIMESTAMP: timestamp,
        HEADER_SIGNATURE: SIGNATURE_PREFIX + _digest(secret, timestamp, customer, body),
    }


def headers(token: str, secret: str, customer: str, body: bytes, now: float) -> dict[str, str]:
    """All request headers: bearer token, content type and the signature headers."""
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        **sign(secret, customer, body, now),
    }


def verify(
    secret: str,
    body: bytes,
    hdrs: Mapping[str, str],
    now: float,
    max_skew: float = MAX_SKEW,
) -> str | None:
    """None when the signature headers fit ``body``; else the reason (``missing``,
    ``timestamp``, ``skew``, ``signature``)."""
    lower = {k.lower(): v for k, v in hdrs.items()}
    customer = lower.get(HEADER_CUSTOMER.lower())
    timestamp = lower.get(HEADER_TIMESTAMP.lower())
    signature = lower.get(HEADER_SIGNATURE.lower())
    if not customer or not timestamp or not signature:
        return "missing"
    try:
        ts = int(timestamp)
    except ValueError:
        return "timestamp"
    if abs(now - ts) > max_skew:
        return "skew"
    expected = SIGNATURE_PREFIX + _digest(secret, timestamp, customer, body)
    if not hmac.compare_digest(expected, signature):
        return "signature"
    return None


# -- schedule -----------------------------------------------------------------
class ReportScheduler:
    """When to send: heartbeat every ``interval`` s, a new error at once (rate-limited).

    ``keys()`` gives the current error keys (``error_keys`` of what a report would hold),
    ``send(reason)`` starts a send (``heartbeat`` or ``error``); the sender reports back with
    ``done(keys, ok)``, the keys of the report it sent. No new send starts while one runs.
    ``poke()`` re-checks at once (a plan or block changed its state).
    """

    def __init__(
        self,
        clock: Clock,
        interval: float,
        keys: Callable[[], Iterable[str]],
        send: Callable[[str], None],
        min_gap: float = MIN_GAP,
    ) -> None:
        self.clock = clock
        self.interval = max(float(interval), 1.0)
        self.min_gap = min_gap
        self._keys = keys
        self._send = send
        #: error keys of the last report that reached the collector
        self.known: frozenset[str] = frozenset()
        self.last_sent: float | None = None
        self.last_extra: float | None = None
        self.busy = False
        self._timer: Timer | None = None
        self._running = False
        self._not_before = 0.0

    def start(self, first_delay: float | None = None) -> None:
        """First report after ``first_delay`` s (default ``FIRST_DELAY``), also on a poke."""
        delay = FIRST_DELAY if first_delay is None else first_delay
        self._running = True
        self._not_before = self.clock.now() + delay
        self._arm(delay)

    def stop(self) -> None:
        self._running = False
        self._cancel()

    def poke(self) -> None:
        if self._running:
            self.check()

    def next_action(self, now: float, keys: Iterable[str]) -> tuple[str | None, float]:
        """(``heartbeat`` | ``error`` | None, seconds until the next check)."""
        if self.last_sent is None or now - self.last_sent >= self.interval:
            return "heartbeat", 0.0
        wait = self.last_sent + self.interval - now
        if new_errors(keys, self.known):
            if self.last_extra is None or now - self.last_extra >= self.min_gap:
                return "error", 0.0
            wait = min(wait, self.last_extra + self.min_gap - now)
        return None, wait

    def check(self) -> None:
        if not self._running or self.busy:
            return
        now = self.clock.now()
        if now < self._not_before:
            self._arm(self._not_before - now)
            return
        reason, wait = self.next_action(now, self._keys())
        if reason is None:
            self._arm(wait)
            return
        self._cancel()
        self.busy = True
        if reason == "error":
            self.last_extra = now
        self.last_sent = now  # the attempt counts: a failed send waits for the next interval
        self._send(reason)

    def done(self, keys: Iterable[str], ok: bool) -> None:
        self.busy = False
        if ok:
            self.known = frozenset(keys)
        if self._running:
            self.check()

    def _arm(self, delay: float) -> None:
        self._cancel()
        self._timer = self.clock.call_later(max(delay, 0.0), self._fire)

    def _fire(self) -> None:
        self._timer = None
        self.check()

    def _cancel(self) -> None:
        if self._timer is not None:
            self._timer.cancel()
            self._timer = None
