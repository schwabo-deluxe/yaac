"""Network links of the NET_* blocks (HTTP, UDP, MQTT, WebSocket, TCP, Modbus) in HA's loop.

Every send runs as a task and reports its result through ``done``; nothing blocks the loop.
WebSocket and TCP keep one connection per block (reconnect with backoff) and report what
arrives on it. ``close()`` (plan stopped) cancels all tasks; no callback follows after it.
"""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import Coroutine
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .engine import modbus, net
from .engine.types import Value
from .poll_io import modbus_pool

_LOGGER = logging.getLogger(__name__)

#: biggest TCP chunk read at once (newline off)
READ_CHUNK = 65536


def make_link(
    hass: HomeAssistant, kind: str, params: dict[str, Any], report: net.Done
) -> net.NetLink:
    links: dict[str, type[_Link]] = {
        "http": HttpLink,
        "udp": UdpLink,
        "mqtt": MqttLink,
        "ws": WsLink,
        "tcp": TcpLink,
        "modbus": ModbusWriteLink,
    }
    return links[kind](hass, params, report)


def _error(err: BaseException) -> str:
    if isinstance(err, TimeoutError):
        return "timeout"
    text = str(err) or type(err).__name__
    return text[:300]


class _Link:
    """One block's link: tasks in flight, closed flag."""

    def __init__(self, hass: HomeAssistant, params: dict[str, Any], report: net.Done) -> None:
        self.hass = hass
        self.p = params
        self.report = report
        self.closed = False
        self._tasks: set[asyncio.Task[Any]] = set()
        self.timeout = float(params.get("timeout_s") or 10.0)

    def _spawn(self, coro: Coroutine[Any, Any, None], background: bool = False) -> None:
        if background:
            task = self.hass.async_create_background_task(coro, "yaac network link")
        else:
            task = self.hass.async_create_task(coro, eager_start=True)
        if not task.done():
            self._tasks.add(task)
            task.add_done_callback(self._tasks.discard)

    def _finish(self, done: net.Done, result: net.Result) -> None:
        if not self.closed:
            done(result)

    def send(self, value: Value, done: net.Done) -> None:
        async def run() -> None:
            try:
                result = await self._send(value)
            except asyncio.CancelledError:
                raise
            except ValueError as err:  # the value cannot be sent like this
                result = net.failed(str(err))
            except Exception as err:  # noqa: BLE001 - a failed send must not stop the plan
                _LOGGER.debug("yaac: send to %s failed: %s", self.where(), err)
                result = net.failed(_error(err))
            self._finish(done, result)

        self._spawn(run())

    async def _send(self, value: Value) -> net.Result:
        raise NotImplementedError

    def where(self) -> str:
        return ""

    def close(self) -> None:
        self.closed = True
        for task in list(self._tasks):
            task.cancel()
        self._tasks.clear()


class HttpLink(_Link):
    def where(self) -> str:
        return net.safe_url(str(self.p.get("url") or ""))

    async def _send(self, value: Value) -> net.Result:
        method = str(self.p.get("method") or "POST").upper()
        headers = net.headers(self.p)
        kwargs: dict[str, Any] = {}
        if method == "GET":
            kwargs["params"] = net.query(value)
        else:
            data, ctype = net.body(value)
            if data is not None:
                kwargs["data"] = data
                if not any(k.lower() == "content-type" for k in headers):
                    headers["Content-Type"] = ctype
        session = async_get_clientsession(self.hass)
        async with session.request(
            method,
            str(self.p["url"]),
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=self.timeout),
            **kwargs,
        ) as resp:
            raw = await resp.read()
            ok = 200 <= resp.status < 300
            return {
                "ok": ok,
                "status": resp.status,
                "response": net.decode(raw) if raw else {},
                "error": None
                if ok
                else f"HTTP {resp.status} {getattr(resp, 'reason', None) or ''}".strip(),
            }


class ModbusWriteLink(_Link):
    """Writes through the shared connection to the device (``poll_io.modbus_pool``)."""

    def __init__(self, hass: HomeAssistant, params: dict[str, Any], report: net.Done) -> None:
        super().__init__(hass, params, report)
        self.timeout = float(params.get("timeout_s") or 3.0)
        self.pool = modbus_pool(hass)
        self.client = self.pool.acquire(
            str(params.get("host") or "").strip(), int(params.get("port") or modbus.DEFAULT_PORT)
        )

    def where(self) -> str:
        return modbus.where(self.p)

    async def _send(self, value: Value) -> net.Result:
        table = str(self.p.get("table") or "holding")
        regs = modbus.write_values(value, self.p)
        try:
            await self.client.write(
                int(self.p.get("unit") or 0),
                table,
                int(self.p.get("address") or 0),
                regs,
                multiple=bool(self.p.get("write_multiple")),
                timeout=self.timeout,
            )
        except modbus.ModbusError as err:
            return net.failed(str(err), err.code)
        return {"ok": True, "status": 0, "response": {}, "error": None}

    def close(self) -> None:
        if not self.closed:
            super().close()
            self.pool.release(self.client)


class _Udp(asyncio.DatagramProtocol):
    def __init__(self) -> None:
        self.reply: asyncio.Future[bytes] = asyncio.get_running_loop().create_future()

    def datagram_received(self, data: bytes, addr: Any) -> None:
        if not self.reply.done():
            self.reply.set_result(data)

    def error_received(self, exc: Exception) -> None:
        if not self.reply.done():
            self.reply.set_exception(exc)


class UdpLink(_Link):
    def where(self) -> str:
        return f"{self.p.get('host')}:{self.p.get('port')}"

    async def _send(self, value: Value) -> net.Result:
        parts = net.encode(
            value, str(self.p.get("encoding") or "text"), bool(self.p.get("split_list", True))
        )
        wait = float(self.p.get("wait_reply_s") or 0)
        loop = asyncio.get_running_loop()
        transport, proto = await loop.create_datagram_endpoint(
            _Udp, remote_addr=(str(self.p["host"]), int(self.p["port"]))
        )
        try:
            for part in parts:
                transport.sendto(part)
            # some loops queue datagrams; closing with a full queue would drop the rest
            for _ in range(1000):
                if not transport.get_write_buffer_size():
                    break
                await asyncio.sleep(0.001)
            if wait <= 0:
                return {"ok": True, "status": len(parts), "response": {}, "error": None}
            try:
                reply = await asyncio.wait_for(proto.reply, wait)
            except TimeoutError:
                return net.failed(f"no reply within {wait:g} s", len(parts))
            return {"ok": True, "status": len(parts), "response": net.decode(reply), "error": None}
        finally:
            transport.close()


class MqttLink(_Link):
    def where(self) -> str:
        return str(self.p.get("topic") or "")

    async def _send(self, value: Value) -> net.Result:
        if "mqtt" not in self.hass.config.components:
            return net.failed("the MQTT integration is not set up in Home Assistant")
        from homeassistant.components import mqtt  # only when it is set up

        if value is None:
            raise ValueError("no value")
        payload = (
            value
            if isinstance(value, str)
            else json.dumps(value, separators=(",", ":"), ensure_ascii=False)
        )
        await mqtt.async_publish(
            self.hass,
            str(self.p["topic"]),
            payload,
            int(self.p.get("qos") or 0),
            bool(self.p.get("retain")),
        )
        return {"ok": True, "status": 1, "response": {}, "error": None}


class _Persistent(_Link):
    """One connection per block: connects at once, reconnects with backoff, reads what comes.

    A value sent while the connection is down waits for it (only the newest; a failed
    connection attempt fails it)."""

    def __init__(self, hass: HomeAssistant, params: dict[str, Any], report: net.Done) -> None:
        super().__init__(hass, params, report)
        self.connected = False
        self._pending: tuple[Value, net.Done] | None = None
        #: last message received (the RESPONSE of a send)
        self.last: Value = {}
        self._spawn(self._loop(), background=True)

    async def _loop(self) -> None:
        delay = net.BACKOFF_MIN
        while not self.closed:
            try:
                await asyncio.wait_for(self._connect(), self.timeout)
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - retried with backoff
                text = f"connect to {self.where()} failed: {_error(err)}"
                _LOGGER.debug("yaac: %s", text)
                if self._pending is not None:
                    _, done = self._pending
                    self._pending = None
                    self._finish(done, net.failed(text))
                await asyncio.sleep(delay)
                delay = min(delay * 2, net.BACKOFF_MAX)
                continue
            delay = net.BACKOFF_MIN
            self.connected = True
            if self._pending is not None:
                value, done = self._pending
                self._pending = None
                self.send(value, done)
            try:
                await self._read()
                reason = "closed by the other side"
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - reconnect
                reason = _error(err)
            finally:
                self.connected = False
                await self._disconnect()
            if self.closed:
                return
            self.report(net.failed(f"connection lost: {reason}"))
            await asyncio.sleep(delay)
            delay = min(delay * 2, net.BACKOFF_MAX)

    def send(self, value: Value, done: net.Done) -> None:
        if not self.connected:
            self._pending = (value, done)  # a newer value replaces one still waiting
            return
        super().send(value, done)

    async def _send(self, value: Value) -> net.Result:
        enc = str(self.p.get("encoding") or "text")
        split = bool(self.p.get("split_list", True))
        parts = net.encode(value, enc, split)
        items = value if split and isinstance(value, list) else [value]
        await asyncio.wait_for(self._write(list(zip(items, parts, strict=True))), self.timeout)
        return {"ok": True, "status": len(parts), "response": self.last, "error": None}

    def _incoming(self, data: bytes | str) -> None:
        self.last = net.decode(data)
        if not self.closed:
            self.report({"response": self.last})

    async def _connect(self) -> None:
        raise NotImplementedError

    async def _read(self) -> None:
        raise NotImplementedError

    async def _write(self, parts: list[tuple[Value, bytes]]) -> None:
        raise NotImplementedError

    async def _disconnect(self) -> None:
        raise NotImplementedError

    def close(self) -> None:
        super().close()  # cancels the connection loop, which closes the connection
        self._pending = None


class TcpLink(_Persistent):
    _reader: asyncio.StreamReader | None = None
    _writer: asyncio.StreamWriter | None = None

    def where(self) -> str:
        return f"{self.p.get('host')}:{self.p.get('port')}"

    async def _connect(self) -> None:
        self._reader, self._writer = await asyncio.open_connection(
            str(self.p["host"]), int(self.p["port"])
        )

    async def _read(self) -> None:
        assert self._reader is not None
        newline = bool(self.p.get("newline", True))
        while True:
            data = await (self._reader.readline() if newline else self._reader.read(READ_CHUNK))
            if not data:
                return
            self._incoming(data.rstrip(b"\r\n") if newline else data)

    async def _write(self, parts: list[tuple[Value, bytes]]) -> None:
        writer = self._writer
        if writer is None:
            raise ConnectionError("not connected")
        end = b"\n" if self.p.get("newline", True) else b""
        for _, part in parts:
            writer.write(part + end)
        await writer.drain()

    async def _disconnect(self) -> None:
        writer, self._writer, self._reader = self._writer, None, None
        if writer is not None:
            writer.close()
            try:
                await writer.wait_closed()
            except Exception:  # noqa: BLE001 - already gone
                pass


class WsLink(_Persistent):
    _ws: aiohttp.ClientWebSocketResponse | None = None

    def where(self) -> str:
        return net.safe_url(str(self.p.get("url") or ""))

    async def _connect(self) -> None:
        session = async_get_clientsession(self.hass)
        self._ws = await session.ws_connect(
            str(self.p["url"]), headers=net.headers(self.p), heartbeat=30
        )

    async def _read(self) -> None:
        ws = self._ws
        assert ws is not None
        async for msg in ws:
            if msg.type is aiohttp.WSMsgType.TEXT:
                self._incoming(str(msg.data))
            elif msg.type is aiohttp.WSMsgType.BINARY:
                self._incoming(bytes(msg.data))
            elif msg.type is aiohttp.WSMsgType.ERROR:
                raise ConnectionError(str(ws.exception() or "websocket error"))

    async def _write(self, parts: list[tuple[Value, bytes]]) -> None:
        ws = self._ws
        if ws is None or ws.closed:
            raise ConnectionError("not connected")
        binary = str(self.p.get("encoding") or "text") != "text"
        for item, part in parts:
            if binary and isinstance(item, str):
                await ws.send_bytes(part)
            else:
                await ws.send_str(part.decode(errors="replace"))

    async def _disconnect(self) -> None:
        ws, self._ws = self._ws, None
        if ws is not None and not ws.closed:
            await ws.close()
