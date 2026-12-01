"""Pollers and the event stream in Home Assistant: NET_HTTP_POLL (mocked HTTP), NET_MODBUS_READ /
NET_MODBUS_WRITE against a Modbus TCP server on 127.0.0.1, NET_SSE against a local aiohttp
server; plan stop, diagnostics redaction."""

from __future__ import annotations

import asyncio
import json
import struct
from typing import Any

import pytest
from aiohttp import web
from homeassistant.core import HomeAssistant
from test_init import _mgr, _setup
from test_net import _settle

from custom_components.yaac.const import CONF_DEV_ONLY, CONF_DIAG_PLANS
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.engine import modbus
from custom_components.yaac.poll_io import modbus_pool

# real sockets on 127.0.0.1: pytest-socket (HA test plugin) blocks them otherwise
pytestmark = pytest.mark.usefixtures("socket_enabled")

LIVE = {CONF_DEV_ONLY: False}
SW = "input_boolean.yaac_test_sw"


def poll_plan(btype: str, params: dict[str, Any], pid: str = "pp") -> dict[str, Any]:
    """Poller with TRIG from the test switch."""
    return {
        "id": pid,
        "name": pid,
        "blocks": [
            {"id": "pl", "type": btype, "params": params},
            {"id": "t", "type": "IN_BOOL", "params": {"entity_id": SW}},
        ],
        "wires": [{"from": ["t", "OUT"], "to": ["pl", "TRIG"]}],
    }


def _out(hass: HomeAssistant, port: str, pid: str = "pp", bid: str = "pl") -> Any:
    rt = _mgr(hass).get(pid).runtime
    assert rt is not None
    return rt.get_output(bid, port)


async def _start(hass: HomeAssistant, data: dict[str, Any]) -> None:
    mgr = _mgr(hass)
    mgr.save(data)
    mgr.set_enabled(data["id"], True)
    await hass.async_block_till_done()


async def _stop(hass: HomeAssistant, pid: str = "pp") -> None:
    _mgr(hass).set_enabled(pid, False)
    await hass.async_block_till_done()


# -- HTTP poll ------------------------------------------------------------------------------
async def test_http_poll_reads_a_json_path(hass: HomeAssistant, aioclient_mock: Any) -> None:
    aioclient_mock.get("http://device.example/status", json={"meter": {"power": 1500}})
    await _setup(hass, LIVE)
    params = {
        "url": "http://device.example/status",
        "path": "meter.power",
        "headers": {"Authorization": "Bearer t"},
    }
    await _start(hass, poll_plan("NET_HTTP_POLL", params))
    await _settle(hass, lambda: _out(hass, "OK") is True)
    assert _out(hass, "OUT") == 1500 and _out(hass, "VALUE") == 1500.0
    assert _out(hass, "STATUS") == 200
    method, url, _, headers = aioclient_mock.mock_calls[0]
    assert method == "GET" and str(url) == "http://device.example/status"
    assert headers["Authorization"] == "Bearer t"
    # TRIG polls now
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await _settle(hass, lambda: aioclient_mock.call_count == 2)
    await _stop(hass)


async def test_http_poll_post_and_failure_keeps_values(
    hass: HomeAssistant, aioclient_mock: Any
) -> None:
    aioclient_mock.post("http://device.example/rpc", json={"result": {"temp": 21.5}})
    await _setup(hass, LIVE)
    params = {"url": "http://device.example/rpc", "method": "POST", "body": {"id": 1},
              "path": "result.temp"}  # fmt: skip
    await _start(hass, poll_plan("NET_HTTP_POLL", params))
    await _settle(hass, lambda: _out(hass, "OK") is True)
    _, _, data, headers = aioclient_mock.mock_calls[0]
    assert json.loads(data) == {"id": 1} and headers["Content-Type"] == "application/json"
    assert _out(hass, "VALUE") == 21.5
    aioclient_mock.clear_requests()
    aioclient_mock.post("http://device.example/rpc", status=500, text="oops")
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await _settle(hass, lambda: _out(hass, "OK") is False)
    assert _out(hass, "STATUS") == 500 and _out(hass, "VALUE") == 21.5
    rt = _mgr(hass).get("pp").runtime
    assert rt.status["pl"] == "error" and rt.errors["pl"].startswith("HTTP 500")
    await _stop(hass)


async def test_http_post_poll_is_blocked_in_dev_mode(
    hass: HomeAssistant, aioclient_mock: Any
) -> None:
    aioclient_mock.post("http://device.example/rpc", json={})
    await _setup(hass)  # dev mode is the default
    await _start(hass, poll_plan("NET_HTTP_POLL", {"url": "http://device.example/rpc",
                                                   "method": "POST"}))  # fmt: skip
    await asyncio.sleep(0.05)
    await hass.async_block_till_done()
    assert aioclient_mock.call_count == 0
    assert any("dev mode" in w for w in _mgr(hass).get("pp").warnings)


# -- Modbus ---------------------------------------------------------------------------------
class Device:
    """Modbus TCP server: holding/input registers 0..99 = their address, 16 coils;
    unit 9 answers exception 2 (illegal data address)."""

    def __init__(self) -> None:
        self.regs = list(range(100))
        self.coils = [False] * 16
        self.requests: list[tuple[int, bytes]] = []
        self.drop_next = False

    async def handle(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        try:
            while True:
                tid, length, unit = modbus.parse_header(await reader.readexactly(7))
                pdu = await reader.readexactly(length - 1)
                self.requests.append((unit, pdu))
                if self.drop_next:
                    self.drop_next = False
                    writer.close()
                    return
                writer.write(modbus.frame(tid, unit, self.answer(unit, pdu)))
                await writer.drain()
        except (asyncio.IncompleteReadError, ConnectionError):
            writer.close()

    def answer(self, unit: int, pdu: bytes) -> bytes:
        fc = pdu[0]
        if unit == 9:
            return bytes([fc | 0x80, 2])
        addr, n = struct.unpack(">HH", pdu[1:5])
        if fc in (3, 4):
            return struct.pack(f">BB{n}H", fc, 2 * n, *self.regs[addr : addr + n])
        if fc in (1, 2):
            bits = bytearray((n + 7) // 8)
            for i, v in enumerate(self.coils[addr : addr + n]):
                bits[i // 8] |= int(v) << (i % 8)
            return bytes([fc, len(bits)]) + bytes(bits)
        if fc == 6:
            self.regs[addr] = n
            return pdu
        if fc == 5:
            self.coils[addr] = n == 0xFF00
            return pdu
        if fc == 16:
            self.regs[addr : addr + n] = struct.unpack(f">{n}H", pdu[6 : 6 + 2 * n])
            return pdu[:5]
        return bytes([fc | 0x80, 1])


async def _device() -> tuple[Device, asyncio.Server, int]:
    dev = Device()
    server = await asyncio.start_server(dev.handle, "127.0.0.1", 0)
    return dev, server, int(server.sockets[0].getsockname()[1])


async def _close(server: asyncio.Server) -> None:
    server.close()
    await server.wait_closed()


async def test_modbus_read_holding_input_and_coils(hass: HomeAssistant) -> None:
    dev, server, port = await _device()
    dev.regs[10:12] = [0x0001, 0x86A0]  # int32 100000
    dev.coils[3] = True
    await _setup(hass)  # reading is allowed in dev mode
    base = {"host": "127.0.0.1", "port": port}
    await _start(hass, poll_plan("NET_MODBUS_READ", {**base, "address": 10, "data_type": "int32",
                                                     "scale": 0.01}))  # fmt: skip
    await _start(hass, poll_plan("NET_MODBUS_READ", {**base, "table": "input", "address": 20,
                                                     "count": 3}, "pi"))  # fmt: skip
    await _start(hass, poll_plan("NET_MODBUS_READ", {**base, "table": "coil", "address": 2,
                                                     "count": 2}, "pc"))  # fmt: skip
    await _settle(hass, lambda: all(_out(hass, "OK", p) is True for p in ("pp", "pi", "pc")))
    assert _out(hass, "OUT") == 1000.0 and _out(hass, "STATUS") == 0
    assert _out(hass, "DATA", "pi") == [20, 21, 22]
    assert _out(hass, "DATA", "pc") == [False, True] and _out(hass, "OUT", "pc") == 0.0
    assert {pdu[0] for _, pdu in dev.requests} == {1, 3, 4}
    (conn,) = modbus_pool(hass).summary()  # one connection for all three blocks
    assert conn["users"] == 3 and conn["connected"]
    for pid in ("pp", "pi", "pc"):
        await _stop(hass, pid)
    await asyncio.sleep(0)
    assert modbus_pool(hass).clients == {}
    await _close(server)


async def test_modbus_exception_and_reconnect(hass: HomeAssistant) -> None:
    dev, server, port = await _device()
    await _setup(hass)
    await _start(hass, poll_plan("NET_MODBUS_READ", {"host": "127.0.0.1", "port": port,
                                                     "unit": 9}))  # fmt: skip
    await _settle(hass, lambda: _out(hass, "STATUS") == 2)
    assert _out(hass, "OK") is False
    rt = _mgr(hass).get("pp").runtime
    assert "illegal data address" in rt.errors["pl"]
    await _stop(hass)
    await asyncio.sleep(0)
    await _start(hass, poll_plan("NET_MODBUS_READ", {"host": "127.0.0.1", "port": port,
                                                     "address": 5}, "pr"))  # fmt: skip
    await _settle(hass, lambda: _out(hass, "OUT", "pr") == 5.0)
    dev.drop_next = True
    dev.regs[5] = 6
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await _settle(hass, lambda: _out(hass, "OK", "pr") is False)  # the device hung up
    await hass.services.async_call("input_boolean", "turn_off", {"entity_id": SW}, blocking=True)
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await _settle(hass, lambda: _out(hass, "OUT", "pr") == 6.0, timeout=10)  # connected again
    assert _out(hass, "OK", "pr") is True
    await _stop(hass, "pr")
    await _close(server)


async def test_modbus_write_holding_register(hass: HomeAssistant) -> None:
    dev, server, port = await _device()
    await _setup(hass, LIVE)
    await hass.services.async_call(
        "input_number", "set_value", {"entity_id": "input_number.yaac_test_in", "value": 21.5},
        blocking=True,
    )  # fmt: skip
    data = {
        "id": "pw",
        "name": "pw",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": "input_number.yaac_test_in"}},
            {"id": "w", "type": "NET_MODBUS_WRITE",
             "params": {"host": "127.0.0.1", "port": port, "address": 4, "scale": 0.1}},
            {"id": "c", "type": "NET_MODBUS_WRITE",
             "params": {"host": "127.0.0.1", "port": port, "table": "coil", "address": 7}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["w", "IN"]},
                  {"from": ["i", "OUT"], "to": ["c", "IN"]}],
    }  # fmt: skip
    await _start(hass, data)
    await _settle(hass, lambda: dev.regs[4] == 215 and dev.coils[7])
    await _settle(hass, lambda: _out(hass, "OK", "pw", "w") is True)
    assert (1, struct.pack(">BHH", 6, 4, 215)) in dev.requests
    write = _mgr(hass).log.query(kind="write")[-1]
    assert write["entity"].startswith(f"modbus://127.0.0.1:{port}/1/")
    await _stop(hass, "pw")
    await _close(server)


# -- SSE ------------------------------------------------------------------------------------
async def test_sse_receives_events_and_reconnects_with_last_id(hass: HomeAssistant) -> None:
    seen: list[str | None] = []

    async def stream(request: web.Request) -> web.StreamResponse:
        seen.append(request.headers.get("Last-Event-ID"))
        resp = web.StreamResponse(headers={"Content-Type": "text/event-stream"})
        await resp.prepare(request)
        if len(seen) == 1:
            await resp.write(b"retry: 50\n: hello\n\n")
            await resp.write(b'event: power\nid: 1\ndata: {"w": 1500}\n\n')
            await resp.write(b"event: other\ndata: skip\n\n")
            return resp  # the server ends the stream: the client reconnects
        await resp.write(b'event: power\nid: 2\ndata: {"w": 1600}\n\n')
        await asyncio.sleep(30)
        return resp

    app = web.Application()
    app.router.add_get("/events", stream)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = runner.addresses[0][1]
    await _setup(hass)  # receiving is allowed in dev mode
    data = {
        "id": "rx",
        "name": "rx",
        "blocks": [{"id": "r", "type": "NET_SSE",
                    "params": {"url": f"http://127.0.0.1:{port}/events", "event": "power"}}],
        "wires": [],
    }  # fmt: skip
    await _start(hass, data)
    await _settle(hass, lambda: _out(hass, "OUT", "rx", "r") == {"w": 1600})
    assert seen[:2] == [None, "1"]
    assert _out(hass, "EVENT", "rx", "r") == "power"
    (entry,) = _mgr(hass).listeners()
    assert entry["where"] == f"http://127.0.0.1:{port}/events"
    await _stop(hass, "rx")
    await runner.shutdown()
    await runner.cleanup()


async def test_sse_refused_stream_is_a_block_error(hass: HomeAssistant) -> None:
    async def nope(request: web.Request) -> web.Response:
        return web.Response(status=401, text="no")

    app = web.Application()
    app.router.add_get("/events", nope)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = runner.addresses[0][1]
    await _setup(hass)
    data = {
        "id": "rx",
        "name": "rx",
        "blocks": [{"id": "r", "type": "NET_SSE",
                    "params": {"url": f"http://127.0.0.1:{port}/events"}}],
        "wires": [],
    }  # fmt: skip
    await _start(hass, data)

    def failed() -> bool:
        rt = _mgr(hass).get("rx").runtime
        return rt is not None and "HTTP 401" in str(rt.errors.get("r"))

    await _settle(hass, failed)
    await _stop(hass, "rx")
    await runner.cleanup()


# -- diagnostics ----------------------------------------------------------------------------
async def test_diagnostics_list_pollers_without_secrets(
    hass: HomeAssistant, aioclient_mock: Any
) -> None:
    aioclient_mock.get("https://api.example.com/v1/data", json={"a": 1})
    entry = await _setup(hass, {**LIVE, CONF_DIAG_PLANS: True})
    params = {
        "url": "https://user:secretpw@api.example.com/v1/data?apikey=SECRETKEY",
        "headers": {"Authorization": "Bearer secret-token"},
    }
    await _start(hass, poll_plan("NET_HTTP_POLL", params))
    diag = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(diag)
    for secret in ("secret-token", "secretpw", "SECRETKEY"):
        assert secret not in text
    (poller,) = diag["pollers"]
    assert poller["where"] == "GET https://api.example.com/v1/data"
    assert poller["type"] == "http" and "modbus" in diag
    await _stop(hass)
