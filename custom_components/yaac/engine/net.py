"""Network blocks (NET_*): payload encoding, results, send gate, safety helpers. HA-free.

The blocks themselves never do I/O: the manager hands every send to a ``NetLink`` of the I/O
adapter (``PlanIO.net_link``), which runs it in the event loop and reports the result back
asynchronously (``done``/``report``); the result then becomes the block's outputs. A backtest or
simulation has no adapter: there the sends are only recorded and the block gets ``SIM_RESULT``.
"""

from __future__ import annotations

import base64
import binascii
import json
import re
from collections.abc import Callable
from typing import Any, Protocol
from urllib.parse import urlsplit, urlunsplit

from .clock import Clock
from .io import OutputGate
from .types import MAX_VALUE_BYTES, PortType, Value

#: protocol of each block type
KINDS = {
    "NET_HTTP": "http",
    "NET_UDP": "udp",
    "NET_MQTT": "mqtt",
    "NET_WS": "ws",
    "NET_TCP": "tcp",
    "NET_MODBUS_WRITE": "modbus",
}
#: protocols that keep one connection per block (reconnect with backoff)
PERSISTENT = frozenset({"ws", "tcp"})
HTTP_METHODS = ("GET", "POST", "PUT", "PATCH", "DELETE")
#: how a text item becomes bytes (UDP, TCP, WS); dicts/lists/numbers are always compact JSON
ENCODINGS = ("text", "base64", "hex")
#: when a block sends: on every change of IN, or only on a rising edge of TRIG
SEND_MODES = ("change", "trigger")
#: dev mode: MQTT topics a dev plan may publish to (everything else in the network is refused)
TEST_TOPIC = "yaac_test/"
#: header names whose values are hidden in diagnostics
SECRET_HEADER = re.compile(r"auth|token|key|secret|password|cookie|session", re.IGNORECASE)
SECRET_QUERY = re.compile(r"auth|token|key|secret|pass|sig|appid|code|session", re.IGNORECASE)
REDACTED = "**REDACTED**"
#: most datagrams/messages one value may produce (a list payload)
MAX_PARTS = 64
#: reconnect delays of persistent links (seconds): doubles from MIN to MAX
BACKOFF_MIN = 1.0
BACKOFF_MAX = 60.0

#: result of a send or an incoming message: ``ok`` (BOOL), ``status`` (INT), ``response``
#: (DATA), ``error`` (text or None); an incoming message may carry only ``response``
Result = dict[str, Any]
Done = Callable[[Result], None]

#: outputs before the first send
INITIAL: Result = {"ok": False, "status": 0, "response": {}, "error": None}
#: what a block gets in a backtest/simulation: nothing was sent, clearly marked
SIM_RESULT: Result = {"ok": False, "status": 0, "response": {"simulated": True}, "error": None}


class NetLink(Protocol):
    """The adapter's side of one network block (one per block and plan run)."""

    def send(self, value: Value, done: Done) -> None:
        """Send ``value`` without blocking; ``done(result)`` follows later (always once)."""

    def close(self) -> None:
        """Plan stopped: drop the connection and stop reconnecting; no callbacks after this."""


def failed(error: str, status: int = 0) -> Result:
    return {"ok": False, "status": status, "response": {"error": error}, "error": error}


def encode(value: Value, encoding: str = "text", split: bool = True) -> list[bytes]:
    """The datagrams/messages of ``value``: a list is one part per item when ``split``.

    Text items are UTF-8 (``base64``/``hex``: decoded to bytes), anything else compact JSON.
    Raises ValueError for a value that cannot be sent."""
    if value is None:
        raise ValueError("no value")
    items = value if split and isinstance(value, list) else [value]
    if not items:
        raise ValueError("empty list: nothing to send")
    if len(items) > MAX_PARTS:
        raise ValueError(f"more than {MAX_PARTS} messages in one value")
    out: list[bytes] = []
    for item in items:
        if isinstance(item, str):
            if encoding == "base64":
                try:
                    out.append(base64.b64decode(item, validate=True))
                except (binascii.Error, ValueError) as err:
                    raise ValueError(f"not base64: {item[:40]!r}") from err
            elif encoding == "hex":
                try:
                    out.append(bytes.fromhex(item))
                except ValueError as err:
                    raise ValueError(f"not hex: {item[:40]!r}") from err
            else:
                out.append(item.encode())
        else:
            out.append(json.dumps(item, separators=(",", ":"), ensure_ascii=False).encode())
    return out


def decode(data: bytes | str) -> Value:
    """A received payload as a block value: JSON when it parses, else text (cut to the size
    limit of a value; bytes that are no UTF-8 are replaced)."""
    text = data.decode(errors="replace") if isinstance(data, bytes) else data
    if len(text.encode()) > MAX_VALUE_BYTES - 64:
        return text.encode()[: MAX_VALUE_BYTES - 64].decode(errors="ignore") + "…"
    try:
        parsed: Value = json.loads(text)
    except ValueError:
        return text
    return parsed


def body(value: Value) -> tuple[bytes | None, str]:
    """HTTP body and content type: text as is, anything else JSON, an empty dict none."""
    if value is None or value == {}:
        return None, ""
    if isinstance(value, str):
        return value.encode(), "text/plain; charset=utf-8"
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False).encode(), (
        "application/json"
    )


def query(value: Value) -> dict[str, str]:
    """GET: a dict becomes the query string (values as text, JSON for lists/dicts)."""
    if not isinstance(value, dict):
        return {}
    return {
        str(k): v if isinstance(v, str) else json.dumps(v, separators=(",", ":"))
        for k, v in value.items()
        if v is not None
    }


def headers(params: dict[str, Any]) -> dict[str, str]:
    raw = params.get("headers")
    if not isinstance(raw, dict):
        return {}
    return {str(k): str(v) for k, v in raw.items() if v is not None}


def safe_url(url: str) -> str:
    """``url`` without user, password and query (for logs and the event log)."""
    try:
        parts = urlsplit(url)
        host = parts.hostname or ""
        if parts.port:
            host = f"{host}:{parts.port}"
        return urlunsplit((parts.scheme, host, parts.path, "", ""))
    except ValueError:
        return "<bad url>"


def target(kind: str, params: dict[str, Any]) -> str:
    """Where a block sends to, without credentials (event log, retained ``sent``)."""
    if kind == "http":
        method = str(params.get("method") or "POST").upper()
        return f"{method} {safe_url(str(params.get('url') or ''))}"
    if kind == "ws":
        return safe_url(str(params.get("url") or ""))
    if kind == "mqtt":
        return f"mqtt:{params.get('topic') or ''}"
    if kind == "modbus":
        from .modbus import where

        return where(params)
    return f"{kind}://{params.get('host') or ''}:{params.get('port') or 0}"


def redact(params: dict[str, Any]) -> dict[str, Any]:
    """Params of a NET_* block for diagnostics: secret header values, URL credentials and
    secret-looking query values (``?apikey=``, ``?token=``, ``?appid=``) hidden."""
    out = dict(params)
    hdrs = out.get("headers")
    if isinstance(hdrs, dict):
        out["headers"] = {
            k: REDACTED if SECRET_HEADER.search(str(k)) else v for k, v in hdrs.items()
        }
    url = out.get("url")
    if isinstance(url, str) and ("@" in url or "?" in url):
        try:
            parts = urlsplit(url)
            netloc = parts.netloc
            if parts.username or parts.password:
                netloc = f"{REDACTED}@{parts.hostname or ''}"
                if parts.port:
                    netloc += f":{parts.port}"
            query = "&".join(
                f"{k}={REDACTED}" if sep and SECRET_QUERY.search(k) else f"{k}{sep}{v}"
                for k, sep, v in (q.partition("=") for q in parts.query.split("&") if q)
            )
            out["url"] = urlunsplit((parts.scheme, netloc, parts.path, query, parts.fragment))
        except ValueError:
            out["url"] = REDACTED
    return out


def missing(kind: str, params: dict[str, Any]) -> str | None:
    """What a block still needs before it can send (a plan warning), None = complete."""
    if kind in ("http", "ws"):
        return None if params.get("url") else "no URL"
    if kind == "mqtt":
        return None if str(params.get("topic") or "").strip() else "no topic"
    if not params.get("host"):
        return "no host"
    return None if params.get("port") else "no port"


def dev_allowed(kind: str, params: dict[str, Any]) -> bool:
    """Dev mode (only test entities): the network is off, except MQTT to ``yaac_test/…``."""
    return kind == "mqtt" and str(params.get("topic") or "").startswith(TEST_TOPIC)


def check_params(kind: str, params: dict[str, Any]) -> list[str]:
    """Wrong settings (empty URL/host/topic are only warnings, see ``missing``)."""
    errors: list[str] = []
    url = str(params.get("url") or "")
    if kind in ("http", "ws") and url:
        schemes = ("http", "https") if kind == "http" else ("ws", "wss")
        try:
            parts = urlsplit(url)
            ok = parts.scheme in schemes and bool(parts.hostname)
            _ = parts.port
        except ValueError:
            ok = False
        if not ok:
            errors.append(f"url: must be {' or '.join(s + '://host/…' for s in schemes)}")
    if kind == "http" and str(params.get("method") or "").upper() not in HTTP_METHODS:
        errors.append(f"method: one of {', '.join(HTTP_METHODS)}")
    if kind in ("http", "ws") and not isinstance(params.get("headers", {}), dict):
        errors.append("headers: must be a dict of name: value")
    if kind in ("udp", "tcp"):
        port = params.get("port")
        if not isinstance(port, int | float) or isinstance(port, bool) or not 0 <= port <= 65535:
            errors.append("port: 1..65535")
        elif int(port) != port:
            errors.append("port: a whole number")
    if kind in ("udp", "tcp", "ws") and params.get("encoding", "text") not in ENCODINGS:
        errors.append(f"encoding: one of {', '.join(ENCODINGS)}")
    if kind == "mqtt":
        topic = str(params.get("topic") or "")
        if "+" in topic or "#" in topic:
            errors.append("topic: no wildcards (+, #) when publishing")
        if params.get("qos", 0) not in (0, 1, 2):
            errors.append("qos: 0, 1 or 2")
    if kind == "modbus":
        from .modbus import check_params as modbus_check

        errors.extend(modbus_check(params, write=True))
    if params.get("mode", "change") not in SEND_MODES:
        errors.append(f"mode: one of {', '.join(SEND_MODES)}")
    for key in ("timeout_s", "wait_reply_s", "min_interval_s"):
        v = params.get(key, 0)
        if key in params and (not isinstance(v, int | float) or isinstance(v, bool) or v < 0):
            errors.append(f"{key}: a number ≥ 0")
    return errors


class NetGate:
    """When a network block sends: on change of IN (``mode`` change) and on every rising edge
    of TRIG (``kick``, also when IN did not change); ``min_interval`` defers like an output."""

    def __init__(
        self, clock: Clock, send: Callable[[Value], None], mode: str, min_interval: float
    ) -> None:
        self.trigger_only = mode == "trigger"
        self.gate = OutputGate(clock, send, PortType.DATA, min_interval=min_interval)

    def update(self, value: Value, kick: bool) -> None:
        if self.trigger_only and not kick:
            return
        self.gate.update(value, force=kick)

    def close(self) -> None:
        self.gate.close()


class Backoff:
    """Pause before the next connection attempt: ``lo`` after the first failure, doubling up
    to ``hi``; ``reset`` after a connection worked (``lo``: a new start pause, e.g. the
    ``retry:`` of an event stream)."""

    def __init__(self, lo: float = BACKOFF_MIN, hi: float = BACKOFF_MAX) -> None:
        self.lo, self.hi = lo, hi
        self.delay = lo

    def fail(self) -> float:
        """The pause now; the next one is twice as long (at most ``hi``, or ``lo`` if larger)."""
        delay = self.delay
        self.delay = min(self.delay * 2, max(self.hi, self.lo))
        return delay

    def reset(self, lo: float | None = None) -> None:
        if lo is not None:
            self.lo = lo
        self.delay = self.lo
