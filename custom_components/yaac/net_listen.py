"""Listeners of the receivers NET_MQTT_IN, NET_UDP_IN, NET_WEBHOOK, NET_SSE in HA's event loop.

A listener only receives: every raw message goes to the manager's ``deliver`` as
``net_in.Incoming``, which checks, decodes and counts it (``engine/net_in.Intake``). Problems of
the listener (MQTT not set up, port in use, webhook id taken) go to ``status``. ``close()``
(plan stopped, sheet switched off) stops it; no callback follows after it.

UDP: blocks listening on the same address and port share one socket, every datagram goes to all
of them (each with its own allow list and limits). The socket closes when the last block lets
go of it; a restart of a plan re-uses it, so the port is not briefly free.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import aiohttp
from aiohttp import web
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .engine import net, net_in
from .engine.sse import SseParser

_LOGGER = logging.getLogger(__name__)

#: hass.data key of the shared UDP sockets: (bind, port) -> _UdpSocket
UDP_KEY = f"{DOMAIN}_udp_sockets"
#: HTTP status of a webhook request per reason it was dropped
WEBHOOK_STATUS = {"size": 413, "rate": 429, "decode": 400, "stopped": 503}


def make_listener(
    hass: HomeAssistant,
    kind: str,
    params: dict[str, Any],
    deliver: net_in.Deliver,
    status: net_in.Status,
) -> net_in.NetListener:
    if kind == "mqtt":
        return MqttListener(hass, params, deliver, status)
    if kind == "udp":
        return UdpListener(hass, params, deliver, status)
    if kind == "sse":
        return SseListener(hass, params, deliver, status)
    return WebhookListener(hass, params, deliver, status)


class _Listener:
    def __init__(
        self,
        hass: HomeAssistant,
        params: dict[str, Any],
        deliver: net_in.Deliver,
        status: net_in.Status,
    ) -> None:
        self.hass = hass
        self.p = params
        self._deliver = deliver
        self._status = status
        self.closed = False

    def deliver(self, inc: net_in.Incoming) -> str | None:
        return "stopped" if self.closed else self._deliver(inc)

    def status(self, text: str | None) -> None:
        if not self.closed:
            self._status(text)

    def close(self) -> None:
        self.closed = True


# -- MQTT -----------------------------------------------------------------------------------
class MqttListener(_Listener):
    """Subscription to ``topic`` through HA's MQTT integration (raw bytes, no decoding)."""

    def __init__(self, *args: Any) -> None:
        super().__init__(*args)
        self._unsub: Any = None
        if "mqtt" not in self.hass.config.components:
            self.status("MQTT integration not set up")
            return
        self.hass.async_create_task(self._subscribe(), eager_start=True)

    async def _subscribe(self) -> None:
        from homeassistant.components import mqtt  # only when it is set up

        try:
            unsub = await mqtt.async_subscribe(
                self.hass,
                str(self.p.get("topic") or ""),
                self._message,
                int(self.p.get("qos") or 0),
                encoding=None,
            )
        except Exception as err:  # noqa: BLE001 - a failed subscription is a block error
            self.status(f"MQTT subscribe failed: {err}"[:300])
            return
        if self.closed:
            unsub()
        else:
            self._unsub = unsub

    @callback
    def _message(self, msg: Any) -> None:
        if self.closed or (msg.retain and not self.p.get("retained", True)):
            return
        payload = msg.payload
        data = payload if isinstance(payload, bytes) else str(payload).encode()
        self.deliver(net_in.Incoming(data, {"TOPIC": str(msg.topic), "RETAIN": bool(msg.retain)}))

    def close(self) -> None:
        super().close()
        if self._unsub is not None:
            self._unsub()
            self._unsub = None


# -- UDP ------------------------------------------------------------------------------------
class _UdpSocket(asyncio.DatagramProtocol):
    """One UDP socket, shared by all blocks listening on the same address and port."""

    def __init__(self, key: tuple[str, int]) -> None:
        self.key = key
        self.subs: list[UdpListener] = []
        self.transport: asyncio.DatagramTransport | None = None
        self.error: str | None = None

    def connection_made(self, transport: asyncio.BaseTransport) -> None:
        self.transport = transport  # type: ignore[assignment]

    def datagram_received(self, data: bytes, addr: tuple[str | Any, int]) -> None:
        host, port = str(addr[0]), int(addr[1])
        for sub in list(self.subs):
            sub.received(data, host, port)

    def error_received(self, exc: Exception) -> None:
        _LOGGER.debug("yaac: UDP %s:%s: %s", *self.key, exc)


class UdpListener(_Listener):
    def __init__(self, *args: Any) -> None:
        super().__init__(*args)
        self.key = (str(self.p.get("bind") or "0.0.0.0"), int(self.p.get("port") or 0))
        sockets: dict[tuple[str, int], _UdpSocket] = self.hass.data.setdefault(UDP_KEY, {})
        sock = sockets.get(self.key)
        if sock is None:
            sock = sockets[self.key] = _UdpSocket(self.key)
            self.hass.async_create_task(self._open(sock), eager_start=True)
        sock.subs.append(self)
        self.sock = sock
        if sock.error:
            self.status(sock.error)

    async def _open(self, sock: _UdpSocket) -> None:
        loop = asyncio.get_running_loop()
        try:
            await loop.create_datagram_endpoint(lambda: sock, local_addr=sock.key)
        except OSError as err:
            sock.error = f"UDP {sock.key[0]}:{sock.key[1]}: {err.strerror or err}"
            self._forget(sock)
            for sub in list(sock.subs):
                sub.status(sock.error)
            return
        if not sock.subs:  # every block let go while the socket opened
            self._release(sock)

    def _forget(self, sock: _UdpSocket) -> None:
        sockets = self.hass.data.get(UDP_KEY, {})
        if sockets.get(sock.key) is sock:
            del sockets[sock.key]

    def _release(self, sock: _UdpSocket) -> None:
        if sock.subs:
            return
        self._forget(sock)
        if sock.transport is not None:
            sock.transport.close()
            sock.transport = None

    def received(self, data: bytes, host: str, port: int) -> None:
        self.deliver(net_in.Incoming(data, {"FROM": net_in.address(host, port)}, source=host))

    def close(self) -> None:
        if self.closed:
            return
        super().close()
        sock = self.sock
        if self in sock.subs:
            sock.subs.remove(self)
        if not sock.subs:
            # later, so a plan restart (stop, then start) keeps the socket
            self.hass.loop.call_soon(self._release, sock)


def close_udp(hass: HomeAssistant) -> None:
    """Close every shared UDP socket (integration unloaded)."""
    for sock in hass.data.pop(UDP_KEY, {}).values():
        sock.subs.clear()
        if sock.transport is not None:
            sock.transport.close()
            sock.transport = None


# -- webhook --------------------------------------------------------------------------------
class WebhookListener(_Listener):
    """HA webhook ``/api/webhook/<webhook_id>``: answers 200 ``{"ok": true}`` for a taken
    message, 413/429/400 for one too large, over the rate or not decodable. HA itself refuses
    other methods (405) and, with ``local_only``, ignores requests from outside the network."""

    def __init__(self, *args: Any) -> None:
        super().__init__(*args)
        from homeassistant.components import webhook

        self.webhook_id = str(self.p.get("webhook_id") or "")
        self.max_bytes = min(max(int(self.p.get("max_bytes") or 4096), 1), net_in.MAX_BYTES)
        self.registered = False
        try:
            webhook.async_register(
                self.hass,
                DOMAIN,
                "YAAC",
                self.webhook_id,
                self._handle,
                local_only=bool(self.p.get("local_only", True)),
                allowed_methods=net_in.methods(self.p),
            )
        except ValueError:
            self.status("webhook id already in use in Home Assistant")
            return
        self.registered = True

    async def _handle(
        self, hass: HomeAssistant, webhook_id: str, request: web.Request
    ) -> web.Response:
        meta: dict[str, Any] = {
            "QUERY": dict(request.query.items()),
            "METHOD": request.method,
        }
        size = request.content_length
        if size is not None and size > self.max_bytes:
            inc = net_in.Incoming(b"", meta, size=size)
        else:
            data = await request.content.read(self.max_bytes + 1)
            inc = net_in.Incoming(data, meta)
        reason = self.deliver(inc)
        if reason is None:
            return web.json_response({"ok": True})
        text = "stopped" if reason == "stopped" else net_in.REASON_TEXT.get(reason, reason)
        return web.json_response(
            {"ok": False, "error": text}, status=WEBHOOK_STATUS.get(reason, 400)
        )

    def close(self) -> None:
        super().close()
        if self.registered:
            from homeassistant.components import webhook

            webhook.async_unregister(self.hass, self.webhook_id)
            self.registered = False


# -- Server-Sent Events ---------------------------------------------------------------------
class SseListener(_Listener):
    """HTTP(S) event stream (``text/event-stream``): every event (of the name ``event``, empty =
    all) is a message, EVENT its name. A lost or refused stream reconnects with backoff (1 s,
    doubling up to 60 s; the server's ``retry:`` is the first pause) and sends the id of the
    last event as ``Last-Event-ID``. HTTP 204 means the server wants no more connections."""

    def __init__(self, *args: Any) -> None:
        super().__init__(*args)
        self.parser = SseParser()
        self.backoff = net.Backoff()
        self.only = str(self.p.get("event") or "").strip()
        self.connected = False
        self._task = self.hass.async_create_background_task(self._run(), "yaac event stream")

    async def _run(self) -> None:
        session = async_get_clientsession(self.hass)
        url = str(self.p.get("url") or "")
        timeout = aiohttp.ClientTimeout(total=None, sock_connect=10, sock_read=None)
        while not self.closed:
            headers = net.headers(self.p)
            if not any(k.lower() == "accept" for k in headers):
                headers["Accept"] = "text/event-stream"
            headers["Cache-Control"] = "no-cache"
            if self.parser.last_id:
                headers["Last-Event-ID"] = self.parser.last_id
            self.parser.reset()
            error: str | None = None
            try:
                async with session.get(url, headers=headers, timeout=timeout) as resp:
                    if resp.status == 204:
                        self.status("the server ended the stream (HTTP 204)")
                        return
                    if resp.status != 200:
                        raise ConnectionError(f"HTTP {resp.status} {resp.reason or ''}".strip())
                    if "text/event-stream" not in resp.headers.get("Content-Type", ""):
                        raise ConnectionError("the answer is not an event stream")
                    self.connected = True
                    self.status(None)
                    async for chunk in resp.content.iter_any():
                        for ev in self.parser.feed(chunk):
                            if not self.only or ev.event == self.only:
                                data = ev.data.encode()
                                self.deliver(net_in.Incoming(data, {"EVENT": ev.event}))
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - a lost stream reconnects
                error = "timeout" if isinstance(err, TimeoutError) else str(err) or repr(err)
            if self.closed:
                return
            if self.connected:  # the stream ran: start again with the shortest pause
                self.backoff.reset(self.parser.retry_s)
            self.connected = False
            delay = self.backoff.fail()
            if error is not None:
                self.status(f"{error}; next try in {delay:.0f} s"[:300])
            await asyncio.sleep(delay)

    def close(self) -> None:
        if self.closed:
            return
        super().close()
        self._task.cancel()
