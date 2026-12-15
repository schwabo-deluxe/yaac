"""Pollers NET_HTTP_POLL and NET_MODBUS_READ. Must not import homeassistant.

A poller is an input block that asks a device or an API for a value: at the plan start, every
``interval_s`` and on a rising edge of TRIG. The block does no I/O: the manager polls through
the I/O adapter (``PlanIO.net_poll``) on the schedule of ``engine/net_poll.Poller`` and feeds
the raw answer in as a ``PollResult``; the block turns it into its outputs. A failed poll only
sets OK false, STATUS and the block error, the values hold - until ``invalid_after_s`` (> 0) passes
without a successful poll: then the values are invalid (OK false) until the next good poll. Any
other value fed in (hand value, simulation, signal) is OUT itself.
"""

from __future__ import annotations

import math
from collections.abc import Callable
from typing import Any, ClassVar

from ..engine import modbus, net_poll
from ..engine.types import PortType, Value, coerce
from .base import Inputs, Outputs, register
from .inout import _In

B, R, D = PortType.BOOL, PortType.REAL, PortType.DATA

_META: dict[str, dict[str, Any]] = {
    "emit": {"options": list(net_poll.EMITS), "desc": "when a poll is an event"},
    "timeout_s": {"unit": "s", "min": 0.1, "max": 300, "desc": "give up after"},
    "invalid_after_s": {
        "unit": "s",
        "min": 0,
        "desc": "outputs invalid when there was no successful poll for this long, 0 = hold the "
        "last values",
    },
}


class NetPoll(_In):
    """Base of the pollers: last good values, OK/STATUS of the last poll, TRIG edge."""

    events = True
    soft_error = True
    kind: ClassVar[str] = ""
    inputs = {"TRIG": B}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: outputs besides OK/STATUS of the last good poll (invalid before the first)
        self.outs: dict[str, Value] = {
            p: None for p in type(self).outputs if p not in ("OK", "STATUS")
        }
        self.ok = False
        self.status = 0
        #: why the last poll failed (block error), None = it worked
        self.failure: str | None = None
        #: set by the manager: why the block cannot poll (no URL, dev mode, ...)
        self.fault: str | None = None
        #: set by the manager: poll now (TRIG); None in a simulation
        self.poll_now: Callable[[], None] | None = None
        self._trig: bool | None = None
        self._new = False
        #: clock time of the last good poll (None: not yet, counts from the first execution)
        self._good: float | None = None
        #: ``invalid_after_s`` passed without a good poll: the outputs are invalid
        self.expired = False

    def _now(self) -> float:
        return float(self.clock.now()) if self.clock is not None else 0.0

    def _limit(self) -> float:
        """``invalid_after_s`` (0 = off; also off in a simulation, which polls nothing)."""
        try:
            v = float(self.p.get("invalid_after_s") or 0.0)
        except (TypeError, ValueError):
            return 0.0
        return v if v > 0 and math.isfinite(v) and not self.policy.sandbox else 0.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return net_poll.check_params(cls.kind, {**cls.params, **params})

    def every(self) -> bool:
        return self.p.get("emit") == "every"

    # -- subclasses ----------------------------------------------------------------------
    def convert(self, data: Any) -> dict[str, Value]:
        """Outputs (besides OK/STATUS) of a poll answer; raises ValueError/KeyError/TypeError."""
        raise NotImplementedError

    def fed(self, value: Any) -> dict[str, Value]:
        """Outputs of a value fed by hand, simulation or signal (it is OUT)."""
        raise NotImplementedError

    # -- values ----------------------------------------------------------------------------
    def accept(self, value: Any) -> None:
        if isinstance(value, net_poll.PollResult):
            self.status = int(value.status)
            if not value.ok:
                self.ok, self.failure = False, value.error or "poll failed"
                return
            try:
                outs = self.convert(value.data)
            except (KeyError, TypeError, ValueError) as err:
                text = err.args[0] if isinstance(err, KeyError) and err.args else str(err)
                self.ok, self.failure = False, str(text)[:300]
                return
            self.ok = True
        else:
            try:
                outs = self.fed(value)
            except (TypeError, ValueError, OverflowError):
                outs = {p: None for p in self.outs}
            self.ok, self.status = outs.get("OUT") is not None, 0
        self.failure = None
        self._good = self._now()
        if self.every() or outs != self.outs:
            self._new = True
        self.outs = outs
        self.value = outs.get("OUT")

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        trig = bool(inp.get("TRIG"))
        # a rising edge polls now (not at the plan start: the start polls anyway)
        if trig and self._trig is False and self.poll_now is not None:
            self.poll_now()
        self._trig = trig
        self.fired, self._new = self._new, False
        limit = self._limit()
        self.expired = False
        if limit > 0:
            now = self._now()
            if self._good is None:
                self._good = now  # the plan start counts: the first poll has this long
            left = self._good + limit - now
            if left <= 0:
                self.expired = True
                return {**{p: None for p in self.outs}, "OK": False, "STATUS": self.status}
            self.schedule(left)
        return {**self.outs, "OK": self.ok, "STATUS": self.status}

    def error(self) -> str | None:
        if self.fault or self.failure:
            return self.fault or self.failure
        if self.expired:
            return f"no successful poll for {self._limit():g} s: the values are invalid"
        return None


@register("NET_HTTP_POLL", "net", "POLL")
class NetHttpPoll(NetPoll):
    """Polls an HTTP(S) API; OUT is the answer or the part at ``path``, VALUE as number."""

    kind = "http"
    outputs = {"OUT": D, "VALUE": R, "OK": B, "STATUS": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "url": "",
        "method": "GET",
        "headers": {},
        "body": {},
        "path": "",
        "interval_s": net_poll.DEFAULT_INTERVAL["http"],
        "timeout_s": 10.0,
        "emit": "change",
        "invalid_after_s": 0.0,
    }
    meta = {
        **_META,
        "url": {"desc": "http(s)://host/path"},
        "method": {"options": list(net_poll.POLL_METHODS)},
        "headers": {"kind": "json", "desc": "HTTP headers as name: value"},
        "body": {"kind": "json", "desc": "POST body, empty = none"},
        "path": {"desc": "part of the answer, e.g. data.items[0].power"},
        "interval_s": {"unit": "s", "min": net_poll.MIN_INTERVAL["http"], "max": 86400},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        try:
            self.steps: list[str | int] = net_poll.parse_path(str(self.p.get("path") or ""))
        except ValueError:
            self.steps = []

    def convert(self, data: Any) -> dict[str, Value]:
        body = net_poll.decode_body(data if isinstance(data, bytes) else str(data).encode())
        part = net_poll.extract(body, self.steps) if self.steps else body
        try:
            out = coerce(D, part)
        except ValueError as err:
            raise ValueError(f"{err}: pick a smaller part with path") from err
        return {"OUT": out, "VALUE": net_poll.number(part)}

    def fed(self, value: Any) -> dict[str, Value]:
        out = coerce(D, value)
        return {"OUT": out, "VALUE": net_poll.number(out)}


def _tidy(x: float | bool) -> float | bool | None:
    """A read value without float noise (``0.1 * 215`` is 21.5); NaN is invalid."""
    if isinstance(x, bool):
        return x
    return float(f"{x:.12g}") if math.isfinite(x) else None


@register("NET_MODBUS_READ", "net", "MB-R")
class NetModbusRead(NetPoll):
    """Reads registers or bits of a Modbus TCP device; OUT is the first value, scaled."""

    kind = "modbus"
    outputs = {"OUT": R, "DATA": D, "OK": B, "STATUS": PortType.INT}
    params: ClassVar[dict[str, Any]] = {
        "host": "",
        "port": modbus.DEFAULT_PORT,
        "unit": 1,
        "table": "holding",
        "address": 0,
        "count": 1,
        "data_type": "uint16",
        "word_order": "big",
        "scale": 1.0,
        "offset": 0.0,
        "interval_s": net_poll.DEFAULT_INTERVAL["modbus"],
        "timeout_s": 3.0,
        "emit": "change",
        "invalid_after_s": 0.0,
    }
    meta = {
        **_META,
        "host": {"desc": "host name or IP address"},
        "port": {"min": 1, "max": 65535, "desc": "TCP port"},
        "unit": {"min": 0, "max": 255, "desc": "unit id (slave id)"},
        "table": {"options": list(modbus.TABLES)},
        "address": {"min": 0, "max": 65535, "desc": "first register, counted from 0"},
        "count": {"min": 1, "max": modbus.MAX_COUNT, "desc": "number of values"},
        "data_type": {"options": list(modbus.DATA_TYPES)},
        "word_order": {"options": list(modbus.WORD_ORDERS)},
        "scale": {"desc": "factor"},
        "offset": {"desc": "added after scaling"},
        "interval_s": {"unit": "s", "min": net_poll.MIN_INTERVAL["modbus"], "max": 86400},
        "timeout_s": {"unit": "s", "min": 0.1, "max": 60, "desc": "give up after"},
    }

    def _param(self, key: str, default: float) -> float:
        try:
            v = float(self.p.get(key, default))
        except (TypeError, ValueError):
            return default
        return v if math.isfinite(v) else default

    def convert(self, data: Any) -> dict[str, Value]:
        table = str(self.p.get("table") or "holding")
        dtype = str(self.p.get("data_type") or "uint16")
        values = modbus.decode(list(data), table, dtype, str(self.p.get("word_order") or "big"))
        if not values:
            raise ValueError("no values in the answer")
        if dtype == "float32":  # 7 significant digits are all a float32 has
            values = [v if isinstance(v, bool) else float(f"{v:.7g}") for v in values]
        values = modbus.scaled(values, self._param("scale", 1.0), self._param("offset", 0.0))
        tidy = [_tidy(v) for v in values]
        first = tidy[0]
        return {"OUT": None if first is None else float(first), "DATA": tidy}

    def fed(self, value: Any) -> dict[str, Value]:
        if isinstance(value, list):
            data = coerce(D, value)
            first = value[0] if value else None
            return {"OUT": coerce(R, first) if not isinstance(first, dict | list) else None,
                    "DATA": data}  # fmt: skip
        out = coerce(R, value)
        return {"OUT": out, "DATA": None if out is None else [out]}


# debug recording (engine/trace.py)
NetPoll.debug_data = {"*": "summary"}
