"""Network blocks NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP. Must not import homeassistant.

A network block sends its DATA input IN (on change, or on a rising edge of TRIG) and shows the
answer on OK, STATUS and RESPONSE. The block does no I/O itself: the manager sends through the
I/O adapter (``PlanIO.net_link``) and feeds the result back with ``Runtime.deliver``; a backtest
or simulation only records the sends (see ``engine/net.py``).
"""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import modbus, net
from ..engine.types import PortType, coerce
from .base import Block, Inputs, Outputs, register

D = PortType.DATA

_COMMON: dict[str, Any] = {"mode": "change", "min_interval_s": 0.0}
_COMMON_META: dict[str, dict[str, Any]] = {
    "mode": {"options": list(net.SEND_MODES), "desc": "change = send every change of IN"},
    "min_interval_s": {"unit": "s", "min": 0, "desc": "minimum time between two sends"},
    "timeout_s": {"unit": "s", "min": 0.1, "max": 300, "desc": "give up after"},
    "headers": {"kind": "json", "desc": "HTTP headers as name: value"},
    "encoding": {"options": list(net.ENCODINGS), "desc": "how text items become bytes"},
    "split_list": {"desc": "a list is one message per item"},
    "host": {"desc": "host name or IP address"},
    "port": {"min": 0, "max": 65535, "desc": "port"},
}


class NetBlock(Block):
    """Base of the network blocks: send IN, outputs from the last result."""

    handles_invalid = True
    is_output = True
    soft_error = True
    #: the last sent data survives restarts: a plan start sends only data that differs
    retain = True
    kind: ClassVar[str] = ""
    inputs = {"IN": D, "TRIG": PortType.BOOL}
    outputs = {"OK": PortType.BOOL, "STATUS": PortType.INT, "RESPONSE": D}
    params: ClassVar[dict[str, Any]] = dict(_COMMON)

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.result: net.Result = dict(net.INITIAL)
        self._trig: bool | None = None  # TRIG of the last execution (None: none yet)
        #: this execution saw a rising edge of TRIG: send IN again even if unchanged
        self.kick = False
        #: ``{"to": target, "data": value}`` of the last send (set by the manager, retained)
        self.sent: dict[str, Any] | None = None

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return net.check_params(cls.kind, {**cls.params, **params})

    def accept(self, result: Any) -> None:
        """A result from the adapter (a send, or an incoming message: only ``response``)."""
        if not isinstance(result, dict):
            return
        for key in ("ok", "status", "error"):
            if key in result:
                self.result[key] = result[key]
        if "response" in result:
            try:
                self.result["response"] = coerce(D, result["response"])
            except (TypeError, ValueError) as err:
                self.result["response"] = {"error": f"response: {err}"}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        trig = bool(inp.get("TRIG"))
        # rising edge of TRIG sends again (not at the plan start: no send on every restart)
        self.kick = trig and self._trig is False
        self._trig = trig
        r = self.result
        return {
            "OK": bool(r.get("ok")),
            "STATUS": int(r.get("status") or 0),
            "RESPONSE": r.get("response"),
        }

    def error(self) -> str | None:
        err = self.result.get("error")
        return str(err) if err else None

    def target(self) -> str:
        return net.target(self.kind, self.p)

    def get_state(self) -> Any:
        return self.sent

    def set_state(self, state: Any) -> None:
        if isinstance(state, dict) and isinstance(state.get("to"), str) and "data" in state:
            try:
                self.sent = {"to": state["to"], "data": coerce(D, state["data"])}
            except (TypeError, ValueError):
                self.sent = None


def _meta(*names: str, **extra: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {**{n: _COMMON_META[n] for n in names}, **extra}


@register("NET_HTTP", "net", "HTTP")
class NetHttp(NetBlock):
    """HTTP request with IN as JSON body (GET: as query string); RESPONSE is the answer."""

    kind = "http"
    params: ClassVar[dict[str, Any]] = {
        "url": "",
        "method": "POST",
        "headers": {},
        "timeout_s": 10.0,
        **_COMMON,
    }
    meta = _meta(
        "mode",
        "min_interval_s",
        "timeout_s",
        "headers",
        url={"desc": "http(s)://host/path"},
        method={"options": list(net.HTTP_METHODS)},
    )


@register("NET_UDP", "net", "UDP")
class NetUdp(NetBlock):
    """UDP datagrams to host:port (a list = one datagram per item)."""

    kind = "udp"
    params: ClassVar[dict[str, Any]] = {
        "host": "",
        "port": 0,
        "encoding": "text",
        "split_list": True,
        "wait_reply_s": 0.0,
        **_COMMON,
    }
    meta = _meta(
        "mode",
        "min_interval_s",
        "encoding",
        "split_list",
        "host",
        "port",
        wait_reply_s={"unit": "s", "min": 0, "max": 10, "desc": "wait for a reply, 0 = none"},
    )


@register("NET_MQTT", "net", "MQTT")
class NetMqtt(NetBlock):
    """MQTT message through the Home Assistant MQTT integration."""

    kind = "mqtt"
    params: ClassVar[dict[str, Any]] = {"topic": "", "qos": 0, "retain": False, **_COMMON}
    meta = _meta(
        "mode",
        "min_interval_s",
        topic={"desc": "MQTT topic"},
        qos={"min": 0, "max": 2, "desc": "quality of service 0, 1 or 2"},
        retain={"desc": "the broker keeps the message"},
    )


@register("NET_WS", "net", "WS")
class NetWs(NetBlock):
    """WebSocket client: one connection per block, reconnects; RESPONSE = last message."""

    kind = "ws"
    params: ClassVar[dict[str, Any]] = {
        "url": "",
        "headers": {},
        "encoding": "text",
        "split_list": True,
        "timeout_s": 10.0,
        **_COMMON,
    }
    meta = _meta(
        "mode",
        "min_interval_s",
        "timeout_s",
        "headers",
        "encoding",
        "split_list",
        url={"desc": "ws(s)://host/path"},
    )


@register("NET_TCP", "net", "TCP")
class NetTcp(NetBlock):
    """TCP client: one connection per block, reconnects; RESPONSE = last line received."""

    kind = "tcp"
    params: ClassVar[dict[str, Any]] = {
        "host": "",
        "port": 0,
        "encoding": "text",
        "split_list": True,
        "newline": True,
        "timeout_s": 10.0,
        **_COMMON,
    }
    meta = _meta(
        "mode",
        "min_interval_s",
        "timeout_s",
        "encoding",
        "split_list",
        "host",
        "port",
        newline={"desc": "messages end with a line break, replies are lines"},
    )


@register("NET_MODBUS_WRITE", "net", "MB-W")
class NetModbusWrite(NetBlock):
    """Writes IN (number or bool) to a coil or holding register of a Modbus TCP device."""

    kind = "modbus"
    inputs = {"IN": PortType.REAL, "TRIG": PortType.BOOL}
    outputs = {"OK": PortType.BOOL, "STATUS": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "host": "",
        "port": modbus.DEFAULT_PORT,
        "unit": 1,
        "table": "holding",
        "address": 0,
        "data_type": "uint16",
        "word_order": "big",
        "scale": 1.0,
        "write_multiple": False,
        "timeout_s": 3.0,
        **_COMMON,
    }
    meta = _meta(
        "mode",
        "min_interval_s",
        "host",
        port={"min": 1, "max": 65535, "desc": "TCP port"},
        unit={"min": 0, "max": 255, "desc": "unit id (slave id)"},
        table={"options": list(modbus.WRITE_TABLES)},
        address={"min": 0, "max": 65535, "desc": "register or coil, counted from 0"},
        data_type={"options": list(modbus.DATA_TYPES)},
        word_order={"options": list(modbus.WORD_ORDERS)},
        scale={"desc": "IN is divided by it before writing"},
        write_multiple={"desc": "always function 15/16"},
        timeout_s={"unit": "s", "min": 0.1, "max": 60, "desc": "give up after"},
    )

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        out = super().execute(inp, dt)
        return {"OK": out["OK"], "STATUS": out["STATUS"]}


# debug recording (engine/trace.py)
NetBlock.debug_data = {"*": "summary"}
