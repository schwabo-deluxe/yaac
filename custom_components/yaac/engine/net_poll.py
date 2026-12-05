"""Pollers NET_HTTP_POLL and NET_MODBUS_READ: schedule, JSON path, results, params. HA-free.

A poller asks a device or an API for a value now, every ``interval_s`` and on a rising edge of
its TRIG input. The block does no I/O: the manager opens a ``PollLink`` through the I/O adapter
(``PlanIO.net_poll``), the ``Poller`` here decides when to poll (on the plan clock, one poll at
a time) and the raw answer (``PollResult``: HTTP body bytes, Modbus registers) is fed into the
block, which turns it into its outputs. A backtest or simulation has no adapter: there the
pollers are fed like any input (hand values, signals, scenarios), a value being OUT itself.
"""

from __future__ import annotations

import json
import math
import re
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Protocol
from urllib.parse import urlsplit

from . import modbus, net
from .clock import Clock, Timer
from .types import Value

#: protocol of each poller block type
KINDS = {"NET_HTTP_POLL": "http", "NET_MODBUS_READ": "modbus"}
#: when a poll is an event: only when the value changed, or every poll
EMITS = ("change", "every")
POLL_METHODS = ("GET", "POST")
#: shortest and default poll interval (seconds)
MIN_INTERVAL = {"http": 5.0, "modbus": 1.0}
DEFAULT_INTERVAL = {"http": 60.0, "modbus": 10.0}
#: largest HTTP answer read (the value taken from it must still fit into one DATA value)
MAX_BODY = 1024 * 1024
#: dev mode: what a poller may not do
DEV_BLOCKED = "blocked (dev mode: pollers only GET)"


@dataclass(frozen=True)
class PollResult:
    """Answer of one poll: ``data`` is the HTTP body (bytes) or the Modbus registers/bits;
    ``status`` the HTTP status or the Modbus exception code; ``error`` why it failed."""

    ok: bool
    status: int = 0
    data: Any = None
    error: str | None = None


PollDone = Callable[[PollResult], None]


class PollLink(Protocol):
    """The adapter's side of one poller block (one per block and plan run)."""

    def poll(self, done: PollDone) -> None:
        """Poll once without blocking; ``done(result)`` follows later (always once)."""

    def close(self) -> None:
        """Plan stopped, sheet off or params changed: cancel; no callbacks after this."""


class Poller:
    """When a poller block polls: at the start, every ``interval`` seconds and on ``kick``
    (TRIG). One poll at a time: an interval that comes while a poll runs is skipped, a kick
    while one runs polls again right after it."""

    def __init__(self, clock: Clock, interval: float, link: PollLink, done: PollDone) -> None:
        self.clock = clock
        self.interval = interval
        self.link = link
        self.done = done
        self.busy = False
        self.closed = False
        self._again = False
        self._timer: Timer | None = None
        self._soon: Timer | None = None
        #: statistics for diagnostics
        self.polls = 0
        self.failed = 0
        self.last_error: str | None = None

    def start(self) -> None:
        self._timer = self.clock.call_later(0, self._tick)

    def _tick(self) -> None:
        if self.closed:
            return
        self._timer = self.clock.call_later(self.interval, self._tick)
        self._poll()

    def kick(self) -> None:
        """Poll now (TRIG): later, not inside the computation that saw the edge."""
        if self.closed:
            return
        if self.busy:
            self._again = True
        elif self._soon is None:
            self._soon = self.clock.call_later(0, self._kicked)

    def _kicked(self) -> None:
        self._soon = None
        self._poll()

    def _poll(self) -> None:
        if self.closed or self.busy:
            return
        self.busy = True
        self.polls += 1
        self.link.poll(self._answer)

    def _answer(self, result: PollResult) -> None:
        if self.closed:
            return
        self.busy = False
        if result.ok:
            self.last_error = None
        else:
            self.failed += 1
            self.last_error = result.error or "failed"
        self.done(result)
        if self._again and not self.closed:
            self._again = False
            self._poll()

    def close(self) -> None:
        self.closed = True
        for timer in (self._timer, self._soon):
            if timer is not None:
                timer.cancel()
        self._timer = self._soon = None


# -- JSON path ------------------------------------------------------------------------------
_STEP = re.compile(r"""\.?([^.\[\]'"]+)|\[\s*(-?\d+)\s*\]|\[\s*(['"])(.*?)\3\s*\]""")


def parse_path(path: str) -> list[str | int]:
    """Steps of a path like ``data.items[0].power`` or ``["a.b"].c``: keys and list indices
    (``[-1]`` = last). Empty = the whole value. Raises ValueError for a malformed path."""
    text = str(path or "").strip()
    steps: list[str | int] = []
    pos = 0
    while pos < len(text):
        m = _STEP.match(text, pos)
        if m is None or m.end() == pos or (pos > 0 and m.group(1) and text[pos] != "."):
            raise ValueError(f"path: cannot read {text[pos:]!r}")
        if m.group(1) is not None:
            steps.append(m.group(1).strip())
        elif m.group(2) is not None:
            steps.append(int(m.group(2)))
        else:
            steps.append(m.group(4))
        pos = m.end()
    return steps


def extract(value: Any, steps: list[str | int]) -> Any:
    """The part of ``value`` at ``steps``; a numeric key also indexes a list. Raises KeyError
    with the path so far when a step is missing."""
    cur = value
    done: list[str] = []
    for step in steps:
        done.append(f"[{step}]" if isinstance(step, int) else str(step))
        if isinstance(cur, dict) and str(step) in cur:
            cur = cur[str(step)]
            continue
        if isinstance(cur, list):
            try:
                idx = int(step)
            except ValueError:
                idx = None
            if idx is not None and -len(cur) <= idx < len(cur):
                cur = cur[idx]
                continue
        raise KeyError(f"path: {'.'.join(done).replace('.[', '[')} not found")
    return cur


def decode_body(data: bytes) -> Value:
    """An HTTP answer as a value: JSON when it parses, else text."""
    text = data.decode(errors="replace")
    try:
        parsed: Value = json.loads(text)
    except ValueError:
        return text
    return parsed


def number(value: Any) -> float | None:
    """A value as number for VALUE: numbers, bools (1/0) and numeric text; else None."""
    if isinstance(value, bool):
        return 1.0 if value else 0.0
    if isinstance(value, int | float):
        x = float(value)
    elif isinstance(value, str):
        try:
            x = float(value.strip())
        except ValueError:
            return None
    else:
        return None
    return x if math.isfinite(x) else None


# -- params ---------------------------------------------------------------------------------
def interval(kind: str, params: dict[str, Any]) -> float:
    try:
        value = float(params.get("interval_s") or DEFAULT_INTERVAL[kind])
    except (TypeError, ValueError):
        value = DEFAULT_INTERVAL[kind]
    return max(value, MIN_INTERVAL[kind]) if math.isfinite(value) else DEFAULT_INTERVAL[kind]


def invalid_after_gap(kind: str, params: dict[str, Any]) -> str | None:
    """A plan warning when ``invalid_after_s`` is shorter than the poll interval plus its timeout
    (the outputs would turn invalid between two good polls), None = fine or not set."""
    try:
        limit = float(params.get("invalid_after_s") or 0.0)
        timeout = float(params.get("timeout_s") or 0.0)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(limit) or limit <= 0:
        return None
    need = interval(kind, params) + (timeout if math.isfinite(timeout) else 0.0)
    if limit >= need:
        return None
    return (
        f"invalid_after_s {limit:g} s is shorter than interval_s + timeout_s ({need:g} s): "
        "the outputs turn invalid between two good polls"
    )


def missing(kind: str, params: dict[str, Any]) -> str | None:
    """What a poller still needs before it can poll (a plan warning), None = complete."""
    if kind == "http":
        return None if str(params.get("url") or "").strip() else "no URL"
    return None if str(params.get("host") or "").strip() else "no host"


def dev_allowed(kind: str, params: dict[str, Any]) -> bool:
    """Dev mode: reading is fine, an HTTP POST is refused like a send."""
    return kind != "http" or str(params.get("method") or "GET").upper() == "GET"


def where(kind: str, params: dict[str, Any]) -> str:
    """What a poller asks, without credentials (diagnostics)."""
    if kind == "http":
        method = str(params.get("method") or "GET").upper()
        return f"{method} {net.safe_url(str(params.get('url') or ''))}"
    return modbus.where(params)


def check_params(kind: str, params: dict[str, Any]) -> list[str]:
    """Wrong settings (an empty URL/host is only a warning, see ``missing``)."""
    errors: list[str] = []
    if params.get("emit", "change") not in EMITS:
        errors.append(f"emit: one of {', '.join(EMITS)}")
    iv = params.get("interval_s")
    lo = MIN_INTERVAL[kind]
    if iv not in (None, "") and (
        isinstance(iv, bool) or not isinstance(iv, int | float) or not lo <= iv <= 86400
    ):
        errors.append(f"interval_s: {lo:g}..86400 seconds")
    ia = params.get("invalid_after_s")
    if ia not in (None, "") and (isinstance(ia, bool) or not isinstance(ia, int | float) or ia < 0):
        errors.append("invalid_after_s: seconds >= 0 (0 = hold the last values)")
    if kind == "modbus":
        return errors + modbus.check_params(params, write=False)
    url = str(params.get("url") or "")
    if url:
        try:
            parts = urlsplit(url)
            ok = parts.scheme in ("http", "https") and bool(parts.hostname)
            _ = parts.port
        except ValueError:
            ok = False
        if not ok:
            errors.append("url: must be http://host/… or https://host/…")
    if str(params.get("method") or "GET").upper() not in POLL_METHODS:
        errors.append(f"method: one of {', '.join(POLL_METHODS)}")
    if not isinstance(params.get("headers", {}), dict):
        errors.append("headers: must be a dict of name: value")
    try:
        parse_path(str(params.get("path") or ""))
    except ValueError as err:
        errors.append(str(err))
    to = params.get("timeout_s")
    if to not in (None, "") and (
        isinstance(to, bool) or not isinstance(to, int | float) or not 0.1 <= to <= 300
    ):
        errors.append("timeout_s: 0.1..300")
    return errors


def redact(params: dict[str, Any]) -> dict[str, Any]:
    """Params for diagnostics: secret header values and URL credentials hidden."""
    return net.redact(params)
