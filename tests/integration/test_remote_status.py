"""Remote status: options flow (https only), signed send, failure on the sensor, disabled."""

from __future__ import annotations

import json
import time
from typing import Any
from unittest.mock import patch

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker
from test_init import IN, OUT, _mgr, _setup, ramp_plan

from custom_components.yaac import remote_status
from custom_components.yaac.const import (
    CONF_DEV_ONLY,
    CONF_REMOTE,
    CONF_REMOTE_CUSTOMER,
    CONF_REMOTE_INTERVAL,
    CONF_REMOTE_SECRET,
    CONF_REMOTE_TOKEN,
    CONF_REMOTE_URL,
    DOMAIN,
)
from custom_components.yaac.data import loaded_data
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.engine import status

URL = "https://collector.example/report"
SECRET = "0123456789abcdef-secret"
REMOTE = {
    CONF_REMOTE: True,
    CONF_REMOTE_URL: URL,
    CONF_REMOTE_CUSTOMER: "c42",
    CONF_REMOTE_TOKEN: "tok-1",
    CONF_REMOTE_SECRET: SECRET,
    CONF_REMOTE_INTERVAL: 15,
}


def _remote(hass: HomeAssistant) -> remote_status.RemoteStatus:
    data = loaded_data(hass)
    assert data is not None and data.remote is not None
    return data.remote


def _sensor(hass: HomeAssistant) -> Any:
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, _unique(hass))
    assert entity_id is not None
    return hass.states.get(entity_id)


def _unique(hass: HomeAssistant) -> str:
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    return f"{entry.entry_id}_remote_status"


async def test_options_flow_rejects_http_and_keeps_settings(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {CONF_DEV_ONLY: True, CONF_REMOTE: True})
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "remote"
    bad = {**{k: v for k, v in REMOTE.items() if k != CONF_REMOTE}}
    result = await flow.async_configure(
        result["flow_id"],
        {**bad, CONF_REMOTE_URL: "http://collector.example/report", CONF_REMOTE_SECRET: "short"},
    )
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "remote"
    assert result["errors"] == {CONF_REMOTE_URL: "url_https", CONF_REMOTE_SECRET: "secret_short"}
    result = await flow.async_configure(result["flow_id"], {**bad, CONF_REMOTE_CUSTOMER: "  "})
    assert result["errors"] == {CONF_REMOTE_CUSTOMER: "empty"}
    result = await flow.async_configure(result["flow_id"], bad)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options[CONF_REMOTE] is True
    assert entry.options[CONF_REMOTE_URL] == URL and entry.options[CONF_REMOTE_INTERVAL] == 15
    assert _remote(hass).config is not None and _remote(hass).scheduler is not None
    assert _sensor(hass).state == "pending"

    # turned off: the settings are kept for later, the reporter stops
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(
        result["flow_id"], {CONF_DEV_ONLY: True, CONF_REMOTE: False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options[CONF_REMOTE] is False and entry.options[CONF_REMOTE_TOKEN] == "tok-1"
    assert _remote(hass).scheduler is None
    assert _sensor(hass).state == "disabled"

    # diagnostics: token and secret redacted
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["options"][CONF_REMOTE_TOKEN] == "**REDACTED**"
    assert diag["options"][CONF_REMOTE_SECRET] == "**REDACTED**"
    assert diag["options"][CONF_REMOTE_URL] == URL
    assert diag["remote_status"]["state"] == "disabled"
    assert "tok-1" not in json.dumps(diag) and SECRET not in json.dumps(diag)


async def test_send_signed_report(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    aioclient_mock.post(URL, status=200)
    await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE})
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][0]["params"]["entity_id"] = "sensor.gone"  # missing entity
    mgr.save(plan)
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    hass.states.async_set("update.core", "on")
    hass.states.async_set("update.addon", "off")

    ok, keys = await _remote(hass).async_send("heartbeat")
    assert ok and keys == frozenset()
    assert aioclient_mock.call_count == 1
    _method, url, body, headers = aioclient_mock.mock_calls[0]
    assert str(url) == URL
    assert headers["Authorization"] == "Bearer tok-1"
    assert headers[status.HEADER_CUSTOMER] == "c42"
    assert abs(int(headers[status.HEADER_TIMESTAMP]) - time.time()) < 5
    assert status.verify(SECRET, body, headers, time.time()) is None
    assert status.verify("another-secret-123", body, headers, time.time()) == "signature"
    report = json.loads(body)
    assert report["schema"] == 1 and report["customer"] == "c42"
    assert report["reason"] == "heartbeat" and report["interval_s"] == 900
    assert report["versions"]["yaac"] and report["versions"]["ha"]
    assert report["updates"] == {"count": 1, "entities": ["update.core"]}
    assert report["plans"][0]["id"] == "ramp" and report["plans"][0]["status"] == "running"
    assert report["unavailable"] == {"count": 1, "entities": ["sensor.gone"]}
    assert report["backup"] == {"newest_age_s": None}  # no backup integration
    assert report["tailscale_connected"] is None
    assert report["events"]["plan_error"] == 0
    # no entity values: the output entity's state is not in the body
    hass.states.async_set(OUT, "12.345")
    await _remote(hass).async_send("heartbeat")
    assert "12.345" not in aioclient_mock.mock_calls[1][2].decode()
    assert IN not in aioclient_mock.mock_calls[1][2].decode()  # not used by the plan any more
    assert _sensor(hass).state == "ok"
    assert _sensor(hass).attributes["last_ok"] is not None


async def test_failure_shows_on_the_sensor(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=503)
    await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE})
    with patch.object(remote_status, "RETRY_DELAYS", (0.0, 0.0)):
        ok, _keys = await _remote(hass).async_send("heartbeat")
    assert not ok and aioclient_mock.call_count == 3  # 5xx is retried
    state = _sensor(hass)
    assert state.state == "error" and state.attributes["last_error"] == "HTTP 503"

    aioclient_mock.clear_requests()
    aioclient_mock.post(URL, status=401)
    ok, _keys = await _remote(hass).async_send("heartbeat")
    assert not ok and aioclient_mock.call_count == 1  # rejected: no retry
    assert _sensor(hass).attributes["last_error"] == "HTTP 401"

    aioclient_mock.clear_requests()
    aioclient_mock.post(URL, exc=aiohttp.ClientConnectionError("refused"))
    with patch.object(remote_status, "RETRY_DELAYS", ()):
        ok, _keys = await _remote(hass).async_send("heartbeat")
    assert not ok
    assert "ClientConnectionError" in _sensor(hass).attributes["last_error"]


async def test_scheduler_sends_heartbeat_and_new_error(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=200)
    with patch.object(status, "FIRST_DELAY", 0.0):
        await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE})
        remote = _remote(hass)
    for _ in range(5):
        await hass.async_block_till_done()
        if aioclient_mock.call_count:
            break
    assert aioclient_mock.call_count == 1
    assert json.loads(aioclient_mock.mock_calls[0][2])["reason"] == "heartbeat"
    # a plan in error: an extra report at once
    remote.data.issues.add("broken")
    assert remote.scheduler is not None
    remote.scheduler.poke()
    for _ in range(5):
        await hass.async_block_till_done()
        if aioclient_mock.call_count > 1:
            break
    assert aioclient_mock.call_count == 2
    report = json.loads(aioclient_mock.mock_calls[1][2])
    assert report["reason"] == "error" and report["issues"] == ["plan_broken"]


async def test_disabled_sends_nothing(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.post(URL, status=200)
    with patch.object(status, "FIRST_DELAY", 0.0):
        await _setup(hass, {CONF_DEV_ONLY: True, **REMOTE, CONF_REMOTE: False})
    await hass.async_block_till_done()
    await hass.async_block_till_done()
    assert aioclient_mock.call_count == 0
    assert _remote(hass).scheduler is None
    assert _sensor(hass).state == "disabled"
    # an incomplete setting (http URL in the stored options) does not send either
    assert remote_status.remote_config({**REMOTE, CONF_REMOTE_URL: "http://x/y"}) is None
    assert remote_status.remote_config(REMOTE) is not None
