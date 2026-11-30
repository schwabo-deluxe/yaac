"""Synthetic signals (plan.sim.signals) in backtest and simulation, simulation from a history
point; the recorder history is stubbed (HassIO.samples)."""

from __future__ import annotations

import asyncio
import time
from datetime import timedelta
from typing import Any

from homeassistant.core import Event, HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, OUT, SW, _mgr, _set, _setup, ramp_plan
from test_sim import Ws

from custom_components.yaac import websocket
from custom_components.yaac.ha_io import HassIO
from custom_components.yaac.websocket import SIM_SESSIONS

STEP = {"kind": "step", "from": 1, "to": 9, "at": 30}


async def test_replay_with_signals_fetches_no_history(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    calls: list[str] = []

    async def fake_samples(self: Any, entity: str, *args: Any) -> list[tuple[float, Any]]:
        calls.append(entity)
        return [(args[-2], 5.0)]

    monkeypatch.setattr(HassIO, "samples", fake_samples)
    await _setup(hass)
    ws = Ws(await hass_ws_client(hass))
    plan = {**ramp_plan(), "sim": {"signals": {"i": STEP}}}
    res = await ws.call("yaac/replay", plan=plan, t0=1000, t1=1100)
    assert res["success"], res
    assert calls == []  # the signal replaces the history
    assert res["result"]["series"]["i.OUT"] == [[1000.0, 1.0], [1030.0, 9.0]]
    assert res["result"]["assumed"] == {"i": "signal:step"} and res["result"]["missing"] == []
    # saved with the plan: the stored plan keeps sim.signals, a replay by id uses them
    _mgr(hass).save(plan)
    got = await ws.call("yaac/plans/get", plan_id="ramp")
    assert got["result"]["plan"]["sim"] == plan["sim"]
    res = await ws.call("yaac/replay", plan_id="ramp", t0=1000, t1=1100)
    assert res["result"]["series"]["i.OUT"][-1] == [1030.0, 9.0] and calls == []
    # without the signal the history is fetched again
    res = await ws.call("yaac/replay", plan={**plan, "sim": {}}, t0=1000, t1=1100)
    assert res["result"]["series"]["i.OUT"] == [[1000.0, 5.0]] and calls == [IN]
    bad = {**plan, "sim": {"signals": {"i": {"kind": "sine", "period": 0}}}}
    res = await ws.call("yaac/replay", plan=bad, t0=1000, t1=1100)
    assert res["error"]["code"] == "invalid_plan"


async def test_sim_follows_signals_and_set_signal(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = Ws(await hass_ws_client(hass))
    plan = {**ramp_plan(), "id": "draft", "sim": {"signals": {"i": STEP}}}
    res = await ws.call("yaac/sim/subscribe", plan=plan, start="hand", t0=0, playing=False)
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    sid = first["session"]
    assert first["missing"] == [] and first["assumed"] == {"i": "signal:step"}
    assert first["values"]["i.OUT"] == 1.0
    res = await ws.call("yaac/sim/control", session=sid, action="step")
    assert res["result"]["now"] == 30
    diff = await ws.event(sub)
    assert diff["values"]["i.OUT"] == 9.0
    res = await ws.call(
        "yaac/sim/set",
        session=sid,
        action="set_signal",
        block_id="i",
        value={"kind": "constant", "value": 4},
    )
    assert res["success"], res
    diff = await ws.event(sub)
    assert diff["values"]["i.OUT"] == 4.0
    res = await ws.call(
        "yaac/sim/set", session=sid, action="set_signal", block_id="i", value={"kind": "x"}
    )
    assert res["error"]["code"] == "sim_failed"
    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"]


async def test_sim_from_a_history_point(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    calls: list[tuple[str, float, float]] = []

    async def fake_samples(
        self: Any, entity: str, attr: str, pt: Any, match: str, a: float, b: float
    ) -> list[tuple[float, Any]]:
        calls.append((entity, a, b))
        return [(a - 50, 5.0), (a + 120, 15.0), (a + 3600, 25.0)]

    monkeypatch.setattr(HassIO, "samples", fake_samples)
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    await _set(hass, IN, 99)  # the current state does not matter
    service_calls: list[Event] = []
    hass.bus.async_listen("call_service", service_calls.append)
    ws = Ws(await hass_ws_client(hass))
    now = dt_util.utcnow().timestamp()
    at = now - 7200

    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", start={"at": at}, playing=False)
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    sid = first["session"]
    assert len(calls) == 1 and calls[0][:2] == (IN, at)
    assert now <= calls[0][2] < now + 60  # history up to now
    assert abs(first["sim"]["t0"] - at) < 0.01 and abs(first["sim"]["now"] - at) < 0.01
    assert abs(first["sim"]["t1"] - at - 31 * 86400) < 0.01
    assert first["values"]["i.OUT"] == 5.0 and first["missing"] == []
    res = await ws.call("yaac/sim/control", session=sid, action="step")
    assert abs(res["result"]["now"] - at - 120) < 0.01
    diff = await ws.event(sub)
    assert diff["values"]["i.OUT"] == 15.0
    res = await ws.call("yaac/sim/control", session=sid, action="jump", seconds=3600)
    assert res["success"]
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    event = await ws.event(sub)
    while event.get("values", {}).get("i.OUT") != 25.0:
        event = await ws.event(sub)
    assert [c for c in service_calls if c.data["service_data"].get("entity_id") == OUT] == []
    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"]

    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", start={"at": now + 3600})
    assert res["error"]["code"] == "sim_failed"
    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", start="later")
    assert res["error"]["code"] == "invalid_format"
    res = await ws.call("yaac/sim/subscribe", plan_id="nope", start={"at": at})
    assert res["error"]["code"] == "not_found"
    assert hass.data[SIM_SESSIONS] == {}


async def test_inputs_without_history_at_the_start_are_missing(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    async def late_samples(self: Any, entity: str, *args: Any) -> list[tuple[float, Any]]:
        return [(args[-2] + 600, 5.0)]  # recorded only after the start

    monkeypatch.setattr(HassIO, "samples", late_samples)
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    ws = Ws(await hass_ws_client(hass))
    now = dt_util.utcnow().timestamp()
    res = await ws.call("yaac/replay", plan_id="ramp", t0=now - 3600, t1=now)
    assert res["success"], res
    assert res["result"]["missing"] == ["i"]
    assert res["result"]["series"]["i.OUT"][-1][1] == 5.0  # the later history still plays

    res = await ws.call(
        "yaac/sim/subscribe", plan_id="ramp", start={"at": now - 3600}, playing=False
    )
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    assert first["missing"] == ["i"]
    assert first["history_end"] is not None and first["history_end"] >= now
    await ws.call("unsubscribe_events", subscription=sub)
    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", start={"at": now - 32 * 86400})
    assert res["error"] == {
        "code": "sim_failed",
        "message": "the start can be at most 31 days back",
    }


async def test_history_queries_stop_at_the_deadline(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    async def slow_samples(self: Any, entity: str, *args: Any) -> list[tuple[float, Any]]:
        await asyncio.sleep(30)
        return [(args[-2], 5.0)]

    monkeypatch.setattr(HassIO, "samples", slow_samples)
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    ws = Ws(await hass_ws_client(hass))
    now = dt_util.utcnow().timestamp()
    started = time.monotonic()
    res = await ws.call("yaac/replay", plan_id="ramp", t0=now - 3600, t1=now, max_seconds=1)
    assert res["success"], res
    assert res["result"]["missing"] == ["i"]
    assert time.monotonic() - started < 10


def forecast_plan() -> dict[str, Any]:
    return {
        "id": "fc",
        "name": "Forecast",
        "blocks": [
            {
                "id": "f",
                "type": "FORECAST",
                "params": {"entity_id": "weather.home", "hours_back": 0, "hours_ahead": 3},
            },
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": OUT}},
        ],
        "wires": [{"from": ["f", "OUT"], "to": ["o", "IN"]}],
    }


async def test_sim_from_now_fetches_forecasts(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    answers: list[Any] = [([1.0, 2.0, 6.0], [0.0, 0.0, 0.0]), (None, None), "never"]
    requests: list[Any] = []

    def fake_fetch(self: Any, request: Any, done: Any) -> None:
        requests.append(request)
        answer = answers.pop(0)
        if answer != "never":
            done(*answer)

    monkeypatch.setattr(HassIO, "fetch_hourly", fake_fetch)
    monkeypatch.setattr(websocket, "FORECAST_WAIT", 0.05)
    await _setup(hass)
    _mgr(hass).save(forecast_plan())
    ws = Ws(await hass_ws_client(hass))

    async def first() -> dict[str, Any]:
        res = await ws.call("yaac/sim/subscribe", plan_id="fc", start="now", playing=False)
        assert res["success"], res
        sub = ws.id
        event = await ws.event(sub)
        await ws.call("unsubscribe_events", subscription=sub)
        return event

    got = await first()  # no running plan fetched it: fetched once for the simulation
    assert requests[0].entity_id == "weather.home" and requests[0].hours_ahead == 3
    assert got["missing"] == [] and got["assumed"] == {"f": "forecast_frozen"}
    assert got["values"]["f.OUT"] == 3.0 and got["values"]["f.VALID"] is True
    got = await first()  # the fetch fails: missing, the simulation still starts
    assert got["missing"] == ["f"] and got["assumed"] == {}
    got = await first()  # no answer in time
    assert got["missing"] == ["f"] and len(requests) == 3
    # given by hand: nothing is fetched
    res = await ws.call(
        "yaac/sim/subscribe",
        plan_id="fc",
        start="now",
        playing=False,
        inputs={"f": [4.0, 6.0]},
    )
    assert res["success"], res
    got = await ws.event(ws.id)
    assert got["missing"] == [] and got["values"]["f.OUT"] == 5.0 and len(requests) == 3


async def test_sim_starts_from_the_states_of_the_running_plan(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    latch = {
        "id": "latch",
        "name": "Latch",
        "blocks": [
            {"id": "s", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {"id": "l", "type": "SR"},
        ],
        "wires": [{"from": ["s", "OUT"], "to": ["l", "S1"]}],
    }
    _mgr(hass).save(latch)
    ws = Ws(await hass_ws_client(hass))

    async def first(**data: Any) -> dict[str, Any]:
        res = await ws.call("yaac/sim/subscribe", plan_id="latch", playing=False, **data)
        if not res["success"]:
            return res
        sub = ws.id
        event = await ws.event(sub)
        await ws.call("unsubscribe_events", subscription=sub)
        return event

    res = await first(states="live")
    assert res["error"] == {"code": "sim_failed", "message": "plan latch is not running"}
    res = await ws.call("yaac/plans/enable", plan_id="latch", enabled=True)
    assert res["result"]["status"] == "running"
    for service in ("turn_on", "turn_off"):  # the running plan latches
        await hass.services.async_call("input_boolean", service, {"entity_id": SW}, blocking=True)
        await hass.async_block_till_done()
    assert _mgr(hass).live_states("latch")["l"]["type"] == "SR"

    assert (await first())["values"]["l.Q1"] is False  # fresh states
    assert (await first(states="live"))["values"]["l.Q1"] is True
    res = await first(states="live", start="hand")
    assert res["error"]["message"] == "the states of the running plan need a start from now"


async def test_no_session_starts_when_the_socket_closes_while_the_inputs_load(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    gate = asyncio.Event()
    loading = asyncio.Event()

    async def gated_samples(self: Any, entity: str, *args: Any) -> list[tuple[float, Any]]:
        loading.set()
        await gate.wait()
        return [(args[-2] - 50, 5.0)]

    monkeypatch.setattr(HassIO, "samples", gated_samples)
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    client = await hass_ws_client(hass)
    at = dt_util.utcnow().timestamp() - 3600
    await client.send_json(
        {"id": 1, "type": "yaac/sim/subscribe", "plan_id": "ramp", "start": {"at": at}}
    )
    await asyncio.wait_for(loading.wait(), 5)
    await client.close()
    for _ in range(50):  # the server handles the close
        await asyncio.sleep(0.01)
    gate.set()
    for _ in range(50):
        await asyncio.sleep(0.01)
    await hass.async_block_till_done()
    assert hass.data.get(SIM_SESSIONS, {}) == {}


async def test_sim_times_must_be_finite(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    ws = Ws(await hass_ws_client(hass))
    for bad in ({"start": {"at": "nan"}}, {"start": "hand", "t0": "inf"}):
        res = await ws.call("yaac/sim/subscribe", plan_id="ramp", **bad)
        assert res["error"]["code"] == "invalid_format", bad
    res = await ws.call("yaac/replay", plan_id="ramp", t0="nan", t1=1000)
    assert res["error"]["code"] == "invalid_format"
    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", start="hand", playing=False)
    sid = (await ws.event(ws.id))["session"]
    res = await ws.call("yaac/sim/control", session=sid, action="jump", seconds="nan")
    assert res["error"]["code"] == "invalid_format"
    assert hass.data[SIM_SESSIONS][sid].live.target is None
