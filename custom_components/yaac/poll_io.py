"""Poll links of NET_HTTP_POLL and NET_MODBUS_READ, and the shared Modbus connections.

Each poll runs as a task in HA's event loop and ends with exactly one ``PollResult``; nothing
blocks the loop. HTTP uses HA's shared aiohttp session. Modbus connections live in one
``ModbusPool`` per HA instance (``hass.data``), shared by every block that talks to the same
host and port (reads and writes); ``close_modbus`` on unload.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Coroutine
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .engine import modbus, net, net_poll

_LOGGER = logging.getLogger(__name__)

_POOL_KEY = f"{DOMAIN}_modbus_pool"


def modbus_pool(hass: HomeAssistant) -> modbus.ModbusPool:
    pool: modbus.ModbusPool | None = hass.data.get(_POOL_KEY)
    if pool is None:
        pool = hass.data[_POOL_KEY] = modbus.ModbusPool()
    return pool


def modbus_summary(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Open Modbus connections (diagnostics): host:port, state, counters."""
    pool = hass.data.get(_POOL_KEY)
    return pool.summary() if pool is not None else []


def close_modbus(hass: HomeAssistant) -> None:
    pool = hass.data.pop(_POOL_KEY, None)
    if pool is not None:
        pool.close()


def error_text(err: BaseException) -> str:
    if isinstance(err, TimeoutError):
        return "timeout"
    return (str(err) or type(err).__name__)[:300]


def make_poll_link(hass: HomeAssistant, kind: str, params: dict[str, Any]) -> net_poll.PollLink:
    return (HttpPollLink if kind == "http" else ModbusReadLink)(hass, params)


class _PollLink:
    """One poller block's link: the poll in flight, closed flag."""

    def __init__(self, hass: HomeAssistant, params: dict[str, Any]) -> None:
        self.hass = hass
        self.p = params
        self.closed = False
        self._tasks: set[asyncio.Task[Any]] = set()
        self.timeout = float(params.get("timeout_s") or 10.0)

    def _spawn(self, coro: Coroutine[Any, Any, None]) -> None:
        task = self.hass.async_create_background_task(coro, "yaac poll")
        if not task.done():
            self._tasks.add(task)
            task.add_done_callback(self._tasks.discard)

    def poll(self, done: net_poll.PollDone) -> None:
        async def run() -> None:
            try:
                result = await self._poll()
            except asyncio.CancelledError:
                raise
            except modbus.ModbusError as err:
                result = net_poll.PollResult(False, err.code, None, str(err))
            except Exception as err:  # noqa: BLE001 - a failed poll must not stop the plan
                _LOGGER.debug("yaac: poll of %s failed: %s", self.where(), err)
                result = net_poll.PollResult(False, 0, None, error_text(err))
            if not self.closed:
                done(result)

        self._spawn(run())

    async def _poll(self) -> net_poll.PollResult:
        raise NotImplementedError

    def where(self) -> str:
        return ""

    def close(self) -> None:
        self.closed = True
        for task in list(self._tasks):
            task.cancel()
        self._tasks.clear()


class HttpPollLink(_PollLink):
    def where(self) -> str:
        return net.safe_url(str(self.p.get("url") or ""))

    async def _poll(self) -> net_poll.PollResult:
        method = str(self.p.get("method") or "GET").upper()
        headers = net.headers(self.p)
        kwargs: dict[str, Any] = {}
        body = self.p.get("body")
        if method == "POST" and body not in (None, "", {}):
            data, ctype = net.body(body)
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
            chunks: list[bytes] = []
            size = 0
            async for chunk in resp.content.iter_chunked(65536):
                size += len(chunk)
                if size > net_poll.MAX_BODY:
                    return net_poll.PollResult(
                        False, resp.status, None, f"answer larger than {net_poll.MAX_BODY} bytes"
                    )
                chunks.append(chunk)
            if not 200 <= resp.status < 300:
                reason = getattr(resp, "reason", None) or ""
                return net_poll.PollResult(
                    False, resp.status, None, f"HTTP {resp.status} {reason}".strip()
                )
            return net_poll.PollResult(True, resp.status, b"".join(chunks))


class ModbusReadLink(_PollLink):
    def __init__(self, hass: HomeAssistant, params: dict[str, Any]) -> None:
        super().__init__(hass, params)
        self.timeout = float(params.get("timeout_s") or 3.0)
        self.pool = modbus_pool(hass)
        self.client = self.pool.acquire(
            str(params.get("host") or "").strip(), int(params.get("port") or modbus.DEFAULT_PORT)
        )

    def where(self) -> str:
        return modbus.where(self.p)

    async def _poll(self) -> net_poll.PollResult:
        table = str(self.p.get("table") or "holding")
        count = modbus.quantity(table, str(self.p.get("data_type") or "uint16"),
                                int(self.p.get("count") or 1))  # fmt: skip
        values = await self.client.read(
            int(self.p.get("unit") or 0),
            table,
            int(self.p.get("address") or 0),
            count,
            self.timeout,
        )
        return net_poll.PollResult(True, 0, list(values))

    def close(self) -> None:
        if not self.closed:
            super().close()
            self.pool.release(self.client)
