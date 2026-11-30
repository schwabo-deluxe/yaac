"""Network blocks in Home Assistant: HTTP (mocked), UDP/TCP/WS against 127.0.0.1 servers,
MQTT (mocked), dev mode, diagnostics redaction."""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator
from typing import Any

import pytest
from aiohttp import WSMsgType, web
from homeassistant.core import HomeAssistant
from test_init import _mgr, _setup

from custom_components.yaac.const import CONF_DEV_ONLY, CONF_DIAG_PLANS
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.engine import net
from custom_components.yaac.net_io import make_link

# real sockets on 127.0.0.1: pytest-socket (HA test plugin) blocks them otherwise
pytestmark = pytest.mark.usefixtures("socket_enabled")

LIVE = {CONF_DEV_ONLY: False}


def const_plan(btype: str, params: dict[str, Any], value: Any) -> dict[str, Any]:
    return {
        "id": "net",
        "name": "Net",
        "blocks": [
            {"id": "k", "type": "CONST_DATA", "params": {"value": value}},
            {"id": "n", "type": btype, "params": params},
        ],
        "wires": [{"from": ["k", "OUT"], "to": ["n", "IN"]}],
    }


async def _settle(hass: HomeAssistant, until: Any, timeout: float = 5.0) -> None:
    """Let real sockets work until ``until()`` holds."""
    loop = asyncio.get_running_loop()
    end = loop.time() + timeout
    while not until():
        assert loop.time() < end, "timed out"
        await asyncio.sleep(0.01)
        await hass.async_block_till_done()


def _outputs(hass: HomeAssistant) -> tuple[Any, Any, Any]:
    rt = _mgr(hass).get("net").runtime
    assert rt is not None
    return tuple(rt.get_output("n", p) for p in ("OK", "STATUS", "RESPONSE"))  # type: ignore[return-value]


class _Recorder:
    def __init__(self) -> None:
        self.results: list[net.Result] = []

    def __call__(self, result: net.Result) -> None:
        self.results.append(result)


# -- HTTP --------------------------------------------------------------------------
async def test_http_post_json_and_answer(hass: HomeAssistant, aioclient_mock: Any) -> None:
    aioclient_mock.post("http://device.example/api", json={"done": True})
    await _setup(hass, LIVE)
    mgr = _mgr(hass)
    params = {"url": "http://device.example/api", "headers": {"Authorization": "Bearer t"}}
    mgr.save(const_plan("NET_HTTP", params, {"on": 1}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    assert aioclient_mock.call_count == 1
    method, url, data, headers = aioclient_mock.mock_calls[0]
    assert method == "POST" and str(url) == "http://device.example/api"
    assert json.loads(data) == {"on": 1}
    assert headers["Authorization"] == "Bearer t"
    assert headers["Content-Type"] == "application/json"
    assert _outputs(hass) == (True, 200, {"done": True})
    write = mgr.log.query(kind="write")[-1]
    assert write["entity"] == "POST http://device.example/api" and write["new"] == {"on": 1}


async def test_http_get_query_and_error_status(hass: HomeAssistant, aioclient_mock: Any) -> None:
    aioclient_mock.get("http://device.example/q", status=503, text="busy")
    await _setup(hass, LIVE)
    mgr = _mgr(hass)
    mgr.save(const_plan("NET_HTTP", {"url": "http://device.example/q", "method": "GET"}, {"a": 1}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    _, url, _, _ = aioclient_mock.mock_calls[0]
    assert url.query["a"] == "1"
    assert _outputs(hass) == (False, 503, "busy")
    rt = mgr.get("net").runtime
    assert rt.status["n"] == "error" and rt.errors["n"].startswith("HTTP 503")
    assert mgr.log.query(kind="write_failed")


async def test_http_timeout_is_a_block_error(hass: HomeAssistant, aioclient_mock: Any) -> None:
    aioclient_mock.post("http://device.example/slow", exc=TimeoutError())
    await _setup(hass, LIVE)
    mgr = _mgr(hass)
    mgr.save(const_plan("NET_HTTP", {"url": "http://device.example/slow"}, {"a": 1}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    assert _outputs(hass) == (False, 0, {"error": "timeout"})


# -- UDP ---------------------------------------------------------------------------
class _UdpServer(asyncio.DatagramProtocol):
    def __init__(self, echo: bool = False) -> None:
        self.got: list[bytes] = []
        self.echo = echo
        self.transport: asyncio.DatagramTransport | None = None

    def connection_made(self, transport: asyncio.BaseTransport) -> None:
        assert isinstance(transport, asyncio.DatagramTransport)
        self.transport = transport

    def datagram_received(self, data: bytes, addr: Any) -> None:
        self.got.append(data)
        if self.echo and self.transport is not None:
            self.transport.sendto(b'{"pong": true}', addr)


@pytest.fixture
async def udp_server() -> AsyncIterator[tuple[_UdpServer, int]]:
    loop = asyncio.get_running_loop()
    transport, proto = await loop.create_datagram_endpoint(_UdpServer, local_addr=("127.0.0.1", 0))
    yield proto, transport.get_extra_info("sockname")[1]
    transport.close()


async def test_udp_list_is_one_datagram_per_item(
    hass: HomeAssistant, udp_server: tuple[_UdpServer, int]
) -> None:
    server, port = udp_server
    await _setup(hass, LIVE)
    mgr = _mgr(hass)
    value = [{"msg": {"cmd": "turn", "data": {"value": 1}}}, {"msg": {"cmd": "x"}}]
    mgr.save(const_plan("NET_UDP", {"host": "127.0.0.1", "port": port}, value))
    mgr.set_enabled("net", True)
    await _settle(hass, lambda: len(server.got) == 2 and _outputs(hass)[0])
    assert [json.loads(d) for d in server.got] == value
    assert _outputs(hass) == (True, 2, {})


async def test_udp_link_waits_for_a_reply(hass: HomeAssistant) -> None:
    loop = asyncio.get_running_loop()
    transport, _ = await loop.create_datagram_endpoint(
        lambda: _UdpServer(echo=True), local_addr=("127.0.0.1", 0)
    )
    port = transport.get_extra_info("sockname")[1]
    rec = _Recorder()
    link = make_link(hass, "udp", {"host": "127.0.0.1", "port": port, "wait_reply_s": 2.0}, rec)
    done = _Recorder()
    link.send("0102", done)
    await _settle(hass, lambda: done.results)
    assert done.results == [{"ok": True, "status": 1, "response": {"pong": True}, "error": None}]
    bad = _Recorder()
    link.send("zz", bad)  # text encoding: fine; hex encoding below is not
    hexlink = make_link(hass, "udp", {"host": "127.0.0.1", "port": port, "encoding": "hex"}, rec)
    hexlink.send("zz", bad)
    await _settle(hass, lambda: len(bad.results) == 2)
    assert any(r["error"] and "not hex" in r["error"] for r in bad.results)
    link.close()
    hexlink.close()
    transport.close()


# -- TCP ---------------------------------------------------------------------------
async def test_tcp_keeps_a_connection_reads_lines_and_reconnects(hass: HomeAssistant) -> None:
    got: list[bytes] = []
    conns: list[asyncio.StreamWriter] = []
    ended: list[int] = []

    async def handle(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        conns.append(writer)
        writer.write(b'{"hello": 1}\n')
        await writer.drain()
        while line := await reader.readline():
            got.append(line)
            writer.write(b"ack " + line)
            await writer.drain()
        ended.append(len(conns))
        writer.close()

    server = await asyncio.start_server(handle, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    rec, done = _Recorder(), _Recorder()
    link = make_link(hass, "tcp", {"host": "127.0.0.1", "port": port, "timeout_s": 2}, rec)
    link.send(["a", {"b": 2}], done)  # waits for the connection
    await _settle(hass, lambda: len(got) == 2 and done.results)
    assert got == [b"a\n", b'{"b":2}\n']
    assert done.results[0]["ok"] is True and done.results[0]["status"] == 2
    await _settle(hass, lambda: any(r.get("response") == "ack a" for r in rec.results))
    assert rec.results[0] == {"response": {"hello": 1}}
    # the server drops the connection: reported, then a reconnect (after the backoff)
    conns[0].close()
    await _settle(hass, lambda: any(r.get("error") for r in rec.results))
    assert any("connection lost" in str(r.get("error")) for r in rec.results)
    await _settle(hass, lambda: len(conns) == 2, timeout=net.BACKOFF_MIN + 5)
    link.close()  # closes the connection
    await _settle(hass, lambda: len(ended) == 2)
    server.close()
    await server.wait_closed()


async def test_tcp_connection_refused_fails_the_waiting_send(hass: HomeAssistant) -> None:
    server = await asyncio.start_server(lambda r, w: None, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    server.close()
    await server.wait_closed()  # nothing listens there any more
    done = _Recorder()
    link = make_link(hass, "tcp", {"host": "127.0.0.1", "port": port, "timeout_s": 2}, _Recorder())
    link.send("x", done)
    await _settle(hass, lambda: done.results)
    assert done.results[0]["ok"] is False and "connect to" in done.results[0]["error"]
    link.close()


# -- WebSocket ---------------------------------------------------------------------
async def test_websocket_sends_and_receives(hass: HomeAssistant) -> None:
    got: list[Any] = []

    async def ws_handler(request: web.Request) -> web.WebSocketResponse:
        ws = web.WebSocketResponse()
        await ws.prepare(request)
        got.append(("auth", request.headers.get("Authorization")))
        async for msg in ws:
            if msg.type is WSMsgType.TEXT:
                got.append(msg.data)
                await ws.send_str(json.dumps({"echo": msg.data}))
            elif msg.type is WSMsgType.BINARY:
                got.append(bytes(msg.data))
        return ws

    app = web.Application()
    app.router.add_get("/ws", ws_handler)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = runner.addresses[0][1]
    rec, done = _Recorder(), _Recorder()
    params = {"url": f"ws://127.0.0.1:{port}/ws", "headers": {"Authorization": "Bearer w"}}
    link = make_link(hass, "ws", params, rec)
    link.send({"x": 1}, done)
    await _settle(hass, lambda: done.results and rec.results)
    assert got[:2] == [("auth", "Bearer w"), '{"x":1}']
    assert rec.results[-1] == {"response": {"echo": '{"x":1}'}}
    binlink = make_link(hass, "ws", {**params, "encoding": "hex"}, rec)
    done2 = _Recorder()
    binlink.send("00ff", done2)
    await _settle(hass, lambda: done2.results)
    await _settle(hass, lambda: bytes([0, 255]) in got)
    link.close()
    binlink.close()
    await hass.async_block_till_done()
    await runner.cleanup()


# -- MQTT --------------------------------------------------------------------------
@pytest.mark.parametrize("expected_lingering_timers", [True])  # the MQTT client's own timer
async def test_mqtt_publishes_through_the_integration(hass: HomeAssistant, mqtt_mock: Any) -> None:
    await _setup(hass)  # dev mode: yaac_test/ topics are fine
    mgr = _mgr(hass)
    params = {"topic": "yaac_test/lamp", "qos": 1, "retain": True}
    mgr.save(const_plan("NET_MQTT", params, {"on": True}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    mqtt_mock.async_publish.assert_called_once()
    assert mqtt_mock.async_publish.call_args.args == ("yaac_test/lamp", '{"on":true}', 1, True)
    assert _outputs(hass) == (True, 1, {})


async def test_mqtt_without_the_integration_is_a_clear_error(hass: HomeAssistant) -> None:
    await _setup(hass, LIVE)
    mgr = _mgr(hass)
    mgr.save(const_plan("NET_MQTT", {"topic": "home/x"}, {"on": 1}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    rt = mgr.get("net").runtime
    assert rt.status["n"] == "error" and "MQTT integration is not set up" in rt.errors["n"]


# -- safety ------------------------------------------------------------------------
async def test_dev_mode_blocks_network_blocks(
    hass: HomeAssistant, udp_server: tuple[_UdpServer, int]
) -> None:
    server, port = udp_server
    await _setup(hass)  # dev mode is the default
    mgr = _mgr(hass)
    mgr.save(const_plan("NET_UDP", {"host": "127.0.0.1", "port": port}, {"x": 1}))
    mgr.set_enabled("net", True)
    await hass.async_block_till_done()
    await asyncio.sleep(0.05)
    assert server.got == []
    assert any("dev mode" in w for w in mgr.get("net").warnings)
    assert mgr.log.query(kind="write_blocked")


async def test_diagnostics_redact_network_secrets(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {**LIVE, CONF_DIAG_PLANS: True})
    mgr = _mgr(hass)
    params = {
        "url": "https://user:secretpw@device.example/api?x=1",
        "headers": {"Authorization": "Bearer secret-token", "Accept": "application/json"},
    }
    mgr.save(const_plan("NET_HTTP", params, {}))
    diag = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(diag)
    assert "secret-token" not in text and "secretpw" not in text
    block = next(b for b in diag["plan_data"][0]["blocks"] if b["id"] == "n")
    assert block["params"]["headers"] == {
        "Authorization": net.REDACTED,
        "Accept": "application/json",
    }
    assert mgr.get("net").data["blocks"][1]["params"]["headers"]["Authorization"] == (
        "Bearer secret-token"
    )  # the stored plan keeps it
