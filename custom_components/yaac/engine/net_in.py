"""Network receivers NET_MQTT_IN, NET_UDP_IN, NET_WEBHOOK: filters, decoding, params. HA-free.

The I/O adapter (``PlanIO.net_listen``) only opens the MQTT subscription, the UDP socket or the
webhook and hands every raw message to the manager as ``Incoming``. The manager's ``Intake`` of
the block checks it (sender allowed, size, rate), decodes it and feeds the block a ``Message``,
which goes through the block's receive queue (``blocks/receive.py``) like a channel message.
So every filter runs on the plan clock and is tested without Home Assistant. A backtest or
simulation has no adapter: there the receivers are fed like any input (hand values, signals,
scenarios), a value being the message itself.
"""

from __future__ import annotations

import ipaddress
import json
import re
import secrets
from collections import deque
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any, Protocol
from urllib.parse import urlsplit

from . import net
from .clock import Clock
from .types import MAX_VALUE_BYTES, PortType, Value, coerce

#: protocol of each receiver block type
KINDS = {
    "NET_MQTT_IN": "mqtt",
    "NET_UDP_IN": "udp",
    "NET_WEBHOOK": "webhook",
    "NET_SSE": "sse",
}
#: how a payload becomes the message: auto = JSON when it parses, else text
DECODES = ("auto", "text", "json", "hex")
#: an event stream is text: no hex
SSE_DECODES = ("auto", "text", "json")
WEBHOOK_METHODS = ("POST", "PUT", "GET")
#: default allow list of NET_UDP_IN: private networks and the host itself
PRIVATE_NETS = (
    "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, ::1/128, fe80::/10, fc00::/7"
)
#: largest payload a receiver takes (a message must fit into one DATA value)
MAX_BYTES = MAX_VALUE_BYTES
MAX_RATE = 1000
#: lowest UDP port a receiver may listen on (below: system ports)
MIN_PORT = 1024
#: a webhook id: hard to guess (anyone who knows it can send while it is reachable)
WEBHOOK_ID = re.compile(r"^[A-Za-z0-9_-]{16,128}$")
#: a refused message updates the block's DROPPED output at most this often (seconds), so a
#: flood of refused messages does not make the plan compute all the time
REFRESH_S = 1.0

#: why a message was dropped: sender not in the allow list, too large, over the rate limit,
#: not decodable (json/hex)
REASONS = ("source", "size", "rate", "decode")
REASON_TEXT = {
    "source": "sender not allowed",
    "size": "too large",
    "rate": "rate limit",
    "decode": "cannot be decoded",
}


@dataclass
class Incoming:
    """A raw message from the adapter: the payload, the outputs besides OUT (``TOPIC``,
    ``RETAIN``, ``FROM``, ``METHOD``, ``QUERY``), the sender address (UDP allow list) and the
    announced size when the payload was not read (a webhook body that is too large)."""

    data: bytes
    meta: dict[str, Value] = field(default_factory=dict)
    source: str = ""
    size: int | None = None


@dataclass(frozen=True)
class Message:
    """A checked, decoded message for the block: ``value`` is OUT, ``meta`` the other outputs."""

    value: Value
    meta: dict[str, Value]


#: what the manager hands the adapter: takes an ``Incoming``, returns why it was dropped
#: (``None``: accepted; ``stopped``: the block no longer runs)
Deliver = Callable[[Incoming], str | None]
#: the adapter reports a listener problem (port in use, MQTT not set up, ...), ``None`` = fine
Status = Callable[[str | None], None]


class NetListener(Protocol):
    """The adapter's side of one receiver block (one per block and plan run)."""

    def close(self) -> None:
        """Plan stopped or sheet switched off: stop listening; no callbacks after this."""


def new_webhook_id() -> str:
    """A random, hard-to-guess webhook id (32 hex digits)."""
    return secrets.token_hex(16)


def parse_allow(text: Any) -> list[ipaddress.IPv4Network | ipaddress.IPv6Network]:
    """Networks of an allow list (comma-separated IPs or CIDRs; empty = private networks).
    Raises ValueError for a bad entry."""
    raw = str(text or "").strip() or PRIVATE_NETS
    nets: list[ipaddress.IPv4Network | ipaddress.IPv6Network] = []
    for part in raw.replace(";", ",").split(","):
        item = part.strip()
        if not item:
            continue
        try:
            nets.append(ipaddress.ip_network(item, strict=False))
        except ValueError as err:
            raise ValueError(f"allow: {item!r} is no IP address or network") from err
    return nets


def allowed(source: str, nets: list[ipaddress.IPv4Network | ipaddress.IPv6Network]) -> bool:
    """Whether the sender IP ``source`` lies in one of ``nets`` (IPv4 mapped into IPv6 counts
    as IPv4)."""
    try:
        ip = ipaddress.ip_address(source.split("%", 1)[0])
    except ValueError:
        return False
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped
    return any(ip.version == n.version and ip in n for n in nets)


def decode(data: bytes, mode: str) -> Value:
    """The message of a payload: ``text`` UTF-8 text, ``json`` parsed JSON, ``hex`` the bytes as
    hex digits, ``auto`` JSON when it parses, else text. ValueError when it cannot be decoded."""
    if mode == "hex":
        return data.hex()
    if mode == "text":
        return data.decode(errors="replace")
    if mode == "json":
        try:
            parsed: Value = json.loads(data.decode())
        except (UnicodeDecodeError, ValueError) as err:
            raise ValueError("not JSON") from err
        return parsed
    return net.decode(data)


def default_meta(kind: str, params: dict[str, Any]) -> dict[str, Value]:
    """Outputs besides OUT for a message without them (hand value, simulation, signal)."""
    if kind == "mqtt":
        return {"TOPIC": str(params.get("topic") or ""), "RETAIN": False}
    if kind == "udp":
        return {"FROM": ""}
    if kind == "sse":
        return {"EVENT": "message"}
    return {"QUERY": {}, "METHOD": methods(params)[0] if methods(params) else "POST"}


def methods(params: dict[str, Any]) -> list[str]:
    """HTTP methods a webhook takes (``methods``: comma-separated)."""
    raw = params.get("methods") or "POST"
    items = raw if isinstance(raw, list) else str(raw).split(",")
    out: list[str] = []
    for item in items:
        m = str(item).strip().upper()
        if m and m not in out:
            out.append(m)
    return out


def address(host: str, port: int) -> str:
    """``ip:port`` of a sender (``[ip]:port`` for IPv6)."""
    return f"[{host}]:{port}" if ":" in host else f"{host}:{port}"


class RateLimit:
    """At most ``per_s`` messages within any second (sliding window on the plan clock)."""

    def __init__(self, clock: Clock, per_s: int) -> None:
        self.clock = clock
        self.per_s = max(int(per_s), 1)
        self._times: deque[float] = deque()

    def take(self) -> bool:
        now = self.clock.now()
        while self._times and self._times[0] <= now - 1.0:
            self._times.popleft()
        if len(self._times) >= self.per_s:
            return False
        self._times.append(now)
        return True


def _int(params: dict[str, Any], key: str, default: int) -> int:
    try:
        return int(params.get(key) or default)
    except (TypeError, ValueError, OverflowError):
        return default


class Intake:
    """Checks and decodes the raw messages of one receiver block; counts what it drops."""

    def __init__(self, kind: str, params: dict[str, Any], clock: Clock) -> None:
        self.kind = kind
        self.mode = str(params.get("decode") or "auto")
        self.max_bytes = min(max(_int(params, "max_bytes", 2048), 1), MAX_BYTES)
        self.rate = RateLimit(clock, min(max(_int(params, "rate_per_s", 20), 1), MAX_RATE))
        self.nets = parse_allow(params.get("allow")) if kind == "udp" else None
        #: dropped messages per reason (``REASONS``)
        self.counts: dict[str, int] = {}
        #: messages accepted
        self.accepted = 0

    @property
    def dropped(self) -> int:
        return sum(self.counts.values())

    def check(self, inc: Incoming) -> tuple[Message | None, str | None]:
        """``(message, None)`` for an accepted message, ``(None, reason)`` for a dropped one."""
        msg, reason = self._check(inc)
        if reason is not None:
            self.counts[reason] = self.counts.get(reason, 0) + 1
        else:
            self.accepted += 1
        return msg, reason

    def _check(self, inc: Incoming) -> tuple[Message | None, str | None]:
        if self.nets is not None and not allowed(inc.source, self.nets):
            return None, "source"
        size = inc.size if inc.size is not None else len(inc.data)
        if size > self.max_bytes:
            return None, "size"
        if not self.rate.take():
            return None, "rate"
        meta = dict(inc.meta)
        if self.kind == "webhook" and not inc.data:
            value: Value = coerce(PortType.DATA, meta.get("QUERY") or {})  # GET: the query
        else:
            try:
                value = coerce(PortType.DATA, decode(inc.data, self.mode))
            except (TypeError, ValueError) as err:
                return None, "size" if "larger" in str(err) else "decode"
        return Message(value, meta), None

    def summary(self) -> str:
        """Dropped messages per reason as text (diagnostics), empty when none."""
        return ", ".join(f"{n} {REASON_TEXT[r]}" for r, n in sorted(self.counts.items()))


def missing(kind: str, params: dict[str, Any]) -> str | None:
    """What a receiver still needs before it can listen (a plan warning), None = complete."""
    if kind == "mqtt":
        return None if str(params.get("topic") or "").strip() else "no topic"
    if kind == "udp":
        return None if params.get("port") else "no port"
    if kind == "sse":
        return None if str(params.get("url") or "").strip() else "no URL"
    return None if str(params.get("webhook_id") or "").strip() else "no webhook id"


def where(kind: str, params: dict[str, Any]) -> str:
    """What a receiver listens on, for diagnostics (no webhook id: it is a secret)."""
    if kind == "mqtt":
        return f"mqtt:{params.get('topic') or ''}"
    if kind == "udp":
        return f"udp://{params.get('bind') or '0.0.0.0'}:{params.get('port') or 0}"
    if kind == "sse":
        return net.safe_url(str(params.get("url") or ""))
    return "webhook"


def redact(params: dict[str, Any]) -> dict[str, Any]:
    """Params of a receiver for diagnostics: the webhook id, secret header values and URL
    credentials hidden."""
    out = net.redact(params)
    if out.get("webhook_id"):
        out["webhook_id"] = net.REDACTED
    return out


def _topic_error(topic: str) -> str | None:
    if "\x00" in topic or len(topic.encode()) > 65535:
        return "topic: not a valid MQTT topic"
    levels = topic.split("/")
    for i, level in enumerate(levels):
        if "#" in level and (level != "#" or i != len(levels) - 1):
            return "topic: # only as the whole last level"
        if "+" in level and level != "+":
            return "topic: + only as a whole level"
    return None


def _number(params: dict[str, Any], key: str, lo: float, hi: float, whole: bool) -> str | None:
    if key not in params or params[key] in (None, ""):
        return None
    v = params[key]
    if isinstance(v, bool) or not isinstance(v, int | float) or not lo <= v <= hi:
        return f"{key}: {lo:g}..{hi:g}"
    if whole and int(v) != v:
        return f"{key}: a whole number"
    return None


def check_params(kind: str, params: dict[str, Any]) -> list[str]:
    """Wrong settings (an empty topic/port is only a warning, see ``missing``)."""
    errors: list[str] = []
    decodes = SSE_DECODES if kind == "sse" else DECODES
    if params.get("decode", "auto") not in decodes:
        errors.append(f"decode: one of {', '.join(decodes)}")
    for key, lo, hi in (("max_bytes", 1, MAX_BYTES), ("rate_per_s", 1, MAX_RATE)):
        if (err := _number(params, key, lo, hi, True)) is not None:
            errors.append(err)
    if kind == "mqtt":
        topic = str(params.get("topic") or "")
        if topic and (err := _topic_error(topic)) is not None:
            errors.append(err)
        if params.get("qos", 0) not in (0, 1, 2):
            errors.append("qos: 0, 1 or 2")
    elif kind == "udp":
        port = params.get("port")
        if (
            port not in (None, 0, "")
            and (err := _number(params, "port", MIN_PORT, 65535, True)) is not None
        ):
            errors.append(err)
        bind = str(params.get("bind") or "0.0.0.0")
        try:
            ipaddress.ip_address(bind)
        except ValueError:
            errors.append("bind: an IP address of the host, e.g. 0.0.0.0 (all)")
        try:
            parse_allow(params.get("allow"))
        except ValueError as err:
            errors.append(str(err))
    elif kind == "sse":
        errors.extend(_sse_errors(params))
    else:
        wid = str(params.get("webhook_id") or "").strip()
        if wid and not WEBHOOK_ID.match(wid):
            errors.append("webhook_id: 16–128 letters, digits, _ or - (hard to guess)")
        ms = methods(params)
        if not ms or any(m not in WEBHOOK_METHODS for m in ms):
            errors.append(f"methods: one or more of {', '.join(WEBHOOK_METHODS)}")
    return errors


def _sse_errors(params: dict[str, Any]) -> list[str]:
    errors: list[str] = []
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
    if not isinstance(params.get("headers", {}), dict):
        errors.append("headers: must be a dict of name: value")
    if any(c in str(params.get("event") or "") for c in "\r\n"):
        errors.append("event: one line")
    return errors
