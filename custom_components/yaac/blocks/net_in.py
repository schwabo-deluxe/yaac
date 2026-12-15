"""Network receivers NET_MQTT_IN, NET_UDP_IN, NET_WEBHOOK. Must not import homeassistant.

A receiver is an input block with the receive queue of the message channels (``Receiver``):
every message is an event on OUT, ``mode``/``gap_s``/``max_queue`` decide what happens with
messages at once or while it is busy. The block does no I/O: the manager opens the listener
through the I/O adapter (``PlanIO.net_listen``), checks and decodes what arrives
(``engine/net_in.Intake``) and feeds it in as a ``Message``. Any other value fed in (hand value,
simulation, signal) is the message itself, the other outputs then hold their defaults.
"""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import net_in
from ..engine.types import PortType, Value, coerce
from .base import Outputs, register
from .receive import RECEIVE_META, RECEIVE_PARAMS, Receiver, check_receive

D = PortType.DATA

_COMMON_META: dict[str, dict[str, Any]] = {
    **RECEIVE_META,
    "decode": {"options": list(net_in.DECODES), "desc": "how the payload becomes OUT"},
    "max_bytes": {"unit": "B", "min": 1, "max": net_in.MAX_BYTES, "desc": "largest payload"},
    "rate_per_s": {"min": 1, "max": net_in.MAX_RATE, "desc": "most messages per second"},
}


class NetIn(Receiver):
    """Base of the network receivers: queue, last message and its details, dropped count."""

    kind: ClassVar[str] = ""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: outputs besides OUT of the current message
        self.details: dict[str, Value] = net_in.default_meta(self.kind, self.p)
        #: messages the filters dropped since the start (set by the manager)
        self.refused = 0
        #: dropped messages per reason (the manager's intake, diagnostics)
        self.drops: dict[str, int] = {}
        #: listener problem reported by the adapter (port in use, MQTT not set up, ...)
        self.fault: str | None = None

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return check_receive(params) + net_in.check_params(cls.kind, {**cls.params, **params})

    def message(self, value: Any) -> Any:
        if isinstance(value, net_in.Message):
            return coerce(D, value.value), {**net_in.default_meta(self.kind, self.p), **value.meta}
        msg = coerce(D, value)
        return None if msg is None else (msg, net_in.default_meta(self.kind, self.p))

    def take(self, msg: Any) -> None:
        if msg is None:  # mode latest: the value is gone
            self.value, self.details = None, net_in.default_meta(self.kind, self.p)
        else:
            self.value, self.details = msg

    def outputs_now(self) -> Outputs:
        return {"OUT": self.value, **self.details, "DROPPED": self.refused}

    def error(self) -> str | None:
        return self.fault or super().error()

    def wake_trigger(self) -> str | None:
        return f"net_in:{self.id}"


@register("NET_MQTT_IN", "net", "MQTT")
class NetMqttIn(NetIn):
    """Receives the messages of an MQTT topic through the Home Assistant MQTT integration."""

    kind = "mqtt"
    outputs = {"OUT": D, "TOPIC": PortType.TEXT, "RETAIN": PortType.BOOL, "DROPPED": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "topic": "",
        "qos": 0,
        "retained": True,
        "decode": "auto",
        "max_bytes": 4096,
        "rate_per_s": 20,
        **RECEIVE_PARAMS,
    }
    meta = {
        **_COMMON_META,
        "topic": {"desc": "MQTT topic, wildcards + and # allowed"},
        "qos": {"min": 0, "max": 2, "desc": "quality of service 0, 1 or 2"},
        "retained": {"desc": "deliver retained messages"},
    }


@register("NET_UDP_IN", "net", "UDP")
class NetUdpIn(NetIn):
    """Listens for UDP datagrams on a port of the Home Assistant host."""

    kind = "udp"
    outputs = {"OUT": D, "FROM": PortType.TEXT, "DROPPED": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "port": 0,
        "bind": "0.0.0.0",
        "allow": "",
        "decode": "auto",
        "max_bytes": 2048,
        "rate_per_s": 20,
        **RECEIVE_PARAMS,
    }
    meta = {
        **_COMMON_META,
        "port": {"min": net_in.MIN_PORT, "max": 65535, "desc": "UDP port"},
        "bind": {"desc": "local address, 0.0.0.0 = all"},
        "allow": {"desc": "allowed senders, empty = private networks"},
    }


@register("NET_SSE", "net", "SSE")
class NetSse(NetIn):
    """Server-Sent Events client: one HTTP(S) event stream, every event is a message."""

    kind = "sse"
    outputs = {"OUT": D, "EVENT": PortType.TEXT, "DROPPED": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "url": "",
        "headers": {},
        "event": "",
        "decode": "auto",
        "max_bytes": 8192,
        "rate_per_s": 20,
        **RECEIVE_PARAMS,
    }
    meta = {
        **_COMMON_META,
        "decode": {"options": list(net_in.SSE_DECODES), "desc": "how the data becomes OUT"},
        "url": {"desc": "http(s)://host/path of the event stream"},
        "headers": {"kind": "json", "desc": "HTTP headers as name: value"},
        "event": {"desc": "only events of this name, empty = all"},
    }


@register("NET_WEBHOOK", "net", "HOOK")
class NetWebhook(NetIn):
    """Receives HTTP requests to a Home Assistant webhook (``/api/webhook/<webhook_id>``)."""

    kind = "webhook"
    outputs = {"OUT": D, "QUERY": D, "METHOD": PortType.TEXT, "DROPPED": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "webhook_id": "",
        "local_only": True,
        "methods": "POST",
        "decode": "auto",
        "max_bytes": 4096,
        "rate_per_s": 20,
        **RECEIVE_PARAMS,
    }
    meta = {
        **_COMMON_META,
        "webhook_id": {"kind": "webhook", "desc": "secret part of the webhook URL"},
        "local_only": {"desc": "only from the local network"},
        "methods": {
            "suggest": ["POST", "PUT", "GET", "POST,PUT", "POST,GET", "POST,PUT,GET"],
            "desc": "allowed HTTP methods",
        },
    }


# debug recording (engine/trace.py)
NetIn.debug_data = {"*": "summary"}
