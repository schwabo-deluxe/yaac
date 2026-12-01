"""Receiver blocks in Home Assistant: MQTT (mocked broker), UDP on a real 127.0.0.1 socket,
webhooks through HA's HTTP server; plan stop, port sharing, diagnostics."""

from __future__ import annotations

import asyncio
import socket
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_mqtt_message
from test_init import _mgr, _setup
from test_net import _settle

from custom_components.yaac.const import CONF_ALLOW_CODE, CONF_DIAG_PLANS
from custom_components.yaac.data import loaded_data
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.net_listen import UDP_KEY

# real sockets on 127.0.0.1: pytest-socket (HA test plugin) blocks them otherwise
pytestmark = pytest.mark.usefixtures("socket_enabled")

WID = "yaacTestHook_0123456789abcdef"
CODE = {CONF_ALLOW_CODE: True}


def recv_plan(btype: str, params: dict[str, Any], pid: str = "rx") -> dict[str, Any]:
    """Receiver -> PY block that logs every message."""
    code = 'state["log"] = state.get("log", []) + [m]\nd = {"n": len(state["log"])}'
    ports = {"in": [{"name": "m", "type": "DATA"}], "out": [{"name": "d", "type": "DATA"}]}
    return {
        "id": pid,
        "name": pid,
        "blocks": [
            {"id": "r", "type": btype, "params": params},
            {"id": "log", "type": "PY", "params": {"code": code, "ports": ports}},
        ],
        "wires": [{"from": ["r", "OUT"], "to": ["log", "m"]}],
    }


def _log(hass: HomeAssistant, pid: str = "rx") -> list[Any]:
    rt = _mgr(hass).get(pid).runtime
    if rt is None:
        return []
    return list(rt.blocks["log"].state.get("log", []))


def _out(hass: HomeAssistant, port: str, pid: str = "rx") -> Any:
    rt = _mgr(hass).get(pid).runtime
    assert rt is not None
    return rt.get_output("r", port)


async def _start(hass: HomeAssistant, data: dict[str, Any]) -> None:
    mgr = _mgr(hass)
    mgr.save(data)
    mgr.set_enabled(data["id"], True)
    await hass.async_block_till_done()


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


class _Sender(asyncio.DatagramProtocol):
    pass


async def _send_udp(port: int, *payloads: bytes) -> asyncio.DatagramTransport:
    loop = asyncio.get_running_loop()
    transport, _ = await loop.create_datagram_endpoint(_Sender, remote_addr=("127.0.0.1", port))
    for data in payloads:
        transport.sendto(data)
    return transport  # closed by the caller once received (Proactor drops queued datagrams)


# -- MQTT -------------------------------------------------------------------------------------
@pytest.mark.parametrize("expected_lingering_timers", [True])  # the MQTT client's own timer
async def test_mqtt_wildcard_and_retained(hass: HomeAssistant, mqtt_mock: Any) -> None:
    await _setup(hass, CODE)  # dev mode: a receiver listens anyway
    await _start(hass, recv_plan("NET_MQTT_IN", {"topic": "home/+/temp", "mode": "fifo"}))
    async_fire_mqtt_message(hass, "home/kitchen/temp", '{"t": 21}', retain=True)
    async_fire_mqtt_message(hass, "home/bath/temp", "warm")
    async_fire_mqtt_message(hass, "home/bath/hum", "50")  # other topic: not subscribed
    await hass.async_block_till_done()
    assert _log(hass) == [{"t": 21}, "warm"]
    assert _out(hass, "TOPIC") == "home/bath/temp" and _out(hass, "RETAIN") is False


@pytest.mark.parametrize("expected_lingering_timers", [True])
async def test_mqtt_retained_off_ignores_retained(hass: HomeAssistant, mqtt_mock: Any) -> None:
    await _setup(hass, CODE)
    await _start(hass, recv_plan("NET_MQTT_IN", {"topic": "a/#", "retained": False}))
    async_fire_mqtt_message(hass, "a/b", "old", retain=True)
    async_fire_mqtt_message(hass, "a/c", "new")
    await hass.async_block_till_done()
    assert _log(hass) == ["new"]


@pytest.mark.parametrize("expected_lingering_timers", [True])
async def test_mqtt_plan_stop_unsubscribes(hass: HomeAssistant, mqtt_mock: Any) -> None:
    await _setup(hass, CODE)
    await _start(hass, recv_plan("NET_MQTT_IN", {"topic": "x/y"}))
    async_fire_mqtt_message(hass, "x/y", "1")
    await hass.async_block_till_done()
    _mgr(hass).set_enabled("rx", False)
    async_fire_mqtt_message(hass, "x/y", "2")
    await hass.async_block_till_done()
    assert _mgr(hass).get("rx").runtime is None


async def test_mqtt_without_integration_is_a_block_error(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    await _start(hass, recv_plan("NET_MQTT_IN", {"topic": "x/y"}))
    rt = _mgr(hass).get("rx").runtime
    assert rt.status["r"] == "error" and rt.errors["r"] == "MQTT integration not set up"


# -- UDP --------------------------------------------------------------------------------------
async def test_udp_receives_on_a_real_socket(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    port = _free_port()
    params = {"port": port, "bind": "127.0.0.1", "mode": "fifo", "max_bytes": 16}
    await _start(hass, recv_plan("NET_UDP_IN", params))
    await _settle(hass, lambda: (UDP_KEY in hass.data and
                                 hass.data[UDP_KEY][("127.0.0.1", port)].transport is not None))  # fmt: skip
    tr = await _send_udp(port, b'{"a": 1}', b"x" * 40, b"hi")
    await _settle(hass, lambda: len(_log(hass)) == 2)
    tr.close()
    assert _log(hass) == [{"a": 1}, "hi"]
    assert _out(hass, "FROM").startswith("127.0.0.1:")
    await _settle(hass, lambda: _out(hass, "DROPPED") == 1, timeout=3)


async def test_udp_port_is_shared_and_released(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    port = _free_port()
    params = {"port": port, "bind": "127.0.0.1"}
    await _start(hass, recv_plan("NET_UDP_IN", params, "a"))
    await _start(hass, recv_plan("NET_UDP_IN", params, "b"))
    await _settle(hass, lambda: hass.data[UDP_KEY][("127.0.0.1", port)].transport is not None)
    assert len(hass.data[UDP_KEY][("127.0.0.1", port)].subs) == 2
    tr = await _send_udp(port, b"both")
    await _settle(hass, lambda: _log(hass, "a") == ["both"] and _log(hass, "b") == ["both"])
    tr.close()
    _mgr(hass).set_enabled("a", False)
    _mgr(hass).set_enabled("b", False)
    await hass.async_block_till_done()
    assert ("127.0.0.1", port) not in hass.data[UDP_KEY]
    await asyncio.sleep(0.1)  # the transport closes in the next loop rounds
    # the port is free again
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.bind(("127.0.0.1", port))


async def test_udp_port_in_use_is_a_block_error(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as busy:
        busy.bind(("127.0.0.1", 0))
        port = busy.getsockname()[1]
        await _start(hass, recv_plan("NET_UDP_IN", {"port": port, "bind": "127.0.0.1"}))
        await _settle(hass, lambda: _mgr(hass).get("rx").runtime.status["r"] == "error")
        err = _mgr(hass).get("rx").runtime.errors["r"]
        assert err.startswith(f"UDP 127.0.0.1:{port}:")


async def test_udp_allow_list_drops_other_senders(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    port = _free_port()
    params = {"port": port, "bind": "127.0.0.1", "allow": "192.168.0.0/16"}
    await _start(hass, recv_plan("NET_UDP_IN", params))
    await _settle(hass, lambda: hass.data[UDP_KEY][("127.0.0.1", port)].transport is not None)
    tr = await _send_udp(port, b"nope")
    await _settle(hass, lambda: _out(hass, "DROPPED") == 1, timeout=3)
    tr.close()
    assert _log(hass) == []


# -- webhook ----------------------------------------------------------------------------------
async def test_webhook_post_get_and_errors(hass: HomeAssistant, hass_client_no_auth: Any) -> None:
    await _setup(hass, CODE)
    params = {"webhook_id": WID, "methods": "POST,GET", "max_bytes": 64, "mode": "fifo"}
    await _start(hass, recv_plan("NET_WEBHOOK", params))
    client = await hass_client_no_auth()
    url = f"/api/webhook/{WID}"
    resp = await client.post(url, json={"on": True})
    assert resp.status == 200 and await resp.json() == {"ok": True}
    assert _out(hass, "METHOD") == "POST"
    resp = await client.get(url, params={"scene": "movie"})
    assert resp.status == 200
    assert _log(hass) == [{"on": True}, {"scene": "movie"}]
    assert _out(hass, "QUERY") == {"scene": "movie"} and _out(hass, "METHOD") == "GET"
    resp = await client.put(url, data="x")  # method not allowed: HA answers
    assert resp.status == 405
    resp = await client.post(url, data="y" * 500)
    assert resp.status == 413 and "y" not in await resp.text()
    assert len(_log(hass)) == 2


async def test_webhook_json_only_and_rate(hass: HomeAssistant, hass_client_no_auth: Any) -> None:
    await _setup(hass, CODE)
    params = {"webhook_id": WID, "decode": "json", "rate_per_s": 2}
    await _start(hass, recv_plan("NET_WEBHOOK", params))
    client = await hass_client_no_auth()
    url = f"/api/webhook/{WID}"
    assert (await client.post(url, data="not json")).status == 400
    assert (await client.post(url, data="[1]")).status == 200
    assert (await client.post(url, data="[2]")).status == 429
    assert _log(hass) == [[1]]


async def test_webhook_local_only(hass: HomeAssistant, hass_client_no_auth: Any) -> None:
    await _setup(hass, CODE)
    await _start(hass, recv_plan("NET_WEBHOOK", {"webhook_id": WID}))
    client = await hass_client_no_auth()
    with patch("homeassistant.components.webhook.network_util.is_local", return_value=False):
        resp = await client.post(f"/api/webhook/{WID}", json={"x": 1})
    assert resp.status == 200  # HA answers, but the message is not delivered
    assert _log(hass) == []


async def test_webhook_unregistered_on_stop(hass: HomeAssistant, hass_client_no_auth: Any) -> None:
    from homeassistant.components import webhook

    await _setup(hass, CODE)
    await _start(hass, recv_plan("NET_WEBHOOK", {"webhook_id": WID}))
    assert WID in hass.data[webhook.DOMAIN]
    _mgr(hass).set_enabled("rx", False)
    assert WID not in hass.data[webhook.DOMAIN]


async def test_webhook_id_made_on_save(hass: HomeAssistant) -> None:
    await _setup(hass, CODE)
    state = _mgr(hass).save(recv_plan("NET_WEBHOOK", {}))
    wid = state.data["blocks"][0]["params"]["webhook_id"]
    assert len(wid) == 32


# -- diagnostics ------------------------------------------------------------------------------
async def test_diagnostics_list_listeners_without_webhook_id(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {**CODE, CONF_DIAG_PLANS: True})
    port = _free_port()
    await _start(hass, recv_plan("NET_WEBHOOK", {"webhook_id": WID}))
    await _start(hass, recv_plan("NET_UDP_IN", {"port": port, "bind": "127.0.0.1"}, "u"))
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert WID not in str(diag)
    wheres = sorted(x["where"] for x in diag["listeners"])
    assert wheres == [f"udp://127.0.0.1:{port}", "webhook"]


async def test_diagnostics_redact_webhook_ids_in_plan_history(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {**CODE, CONF_DIAG_PLANS: True})
    mgr = _mgr(hass)
    old, new = "a" * 32, "b" * 32
    mgr.save(recv_plan("NET_WEBHOOK", {"webhook_id": old}))
    mgr.save(recv_plan("NET_WEBHOOK", {"webhook_id": new}), 1)
    assert old in str(loaded_data(hass).history.history.snapshot())
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["history_data"]["plans"]["rx"]
    assert old not in str(diag) and new not in str(diag)
