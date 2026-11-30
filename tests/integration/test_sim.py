"""Interactive simulation over the websocket (yaac/sim/*): sandbox, sessions, no HA writes."""

from __future__ import annotations

import asyncio
import threading
from datetime import timedelta
from typing import Any

import pytest
from homeassistant.core import Event, HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, OUT, _mgr, _set, _setup, ramp_plan

from custom_components.yaac.engine.sim_live import JUMP_CHUNK, LiveSim
from custom_components.yaac.websocket import SIM_SESSIONS


class Ws:
    """Websocket client with strictly increasing ids; events are collected per subscription."""

    def __init__(self, ws: Any) -> None:
        self.ws = ws
        self.id = 0
        self.events: dict[int, list[dict[str, Any]]] = {}

    async def call(self, msg_type: str, **data: Any) -> dict[str, Any]:
        """Send and return the result message (events arriving meanwhile are kept)."""
        self.id += 1
        await self.ws.send_json({"id": self.id, "type": msg_type, **data})
        while True:
            msg = await self.ws.receive_json()
            if msg["type"] == "event":
                self.events.setdefault(msg["id"], []).append(msg["event"])
            elif msg["id"] == self.id:
                return dict(msg)

    async def event(self, sub: int) -> dict[str, Any]:
        """The next event of subscription ``sub``."""
        while not self.events.get(sub):
            msg = await self.ws.receive_json()
            if msg["type"] == "event":
                self.events.setdefault(msg["id"], []).append(msg["event"])
        event: dict[str, Any] = self.events[sub].pop(0)
        return event


async def test_sim_session_controls_and_never_writes(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan(rate=1))  # saved, not enabled
    await _set(hass, IN, 5)
    calls: list[Event] = []
    changes: list[Event] = []
    hass.bus.async_listen("call_service", calls.append)
    hass.bus.async_listen("state_changed", changes.append)
    ws = Ws(await hass_ws_client(hass))

    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", playing=False)
    assert res["success"]
    sub = ws.id
    first = await ws.event(sub)
    sid = first["session"]
    assert first["missing"] == []
    assert first["values"]["i.OUT"] == 5.0 and first["status"] == "running"
    assert first["sim"]["playing"] is False and first["sim"]["speed"] == 1
    assert first["sim"]["t1"] - first["sim"]["t0"] == 31 * 86400

    res = await ws.call("yaac/sim/set", session=sid, action="set_input", block_id="i", value=20)
    assert res["success"] and res["result"]["forces"] == {}
    diff = await ws.event(sub)
    assert diff["values"]["i.OUT"] == 20.0

    res = await ws.call("yaac/sim/control", session=sid, action="step")
    assert res["success"] and res["result"]["now"] > res["result"]["t0"]
    assert not res["result"]["playing"]

    res = await ws.call("yaac/sim/control", session=sid, action="speed", speed=600)
    assert res["result"]["speed"] == 600
    res = await ws.call("yaac/sim/control", session=sid, action="jump", seconds=60)
    assert abs(res["result"]["target"] - res["result"]["now"] - 60) < 0.01

    res = await ws.call(
        "yaac/sim/set", session=sid, action="force", block_id="r", port="OUT", value=77
    )
    assert res["result"]["forces"] == {"r.OUT": 77.0}
    res = await ws.call(
        "yaac/sim/set", session=sid, action="force", block_id="r", port="NOPE", value=1
    )
    assert res["error"]["code"] == "sim_failed"
    res = await ws.call(
        "yaac/sim/set", session=sid, action="set_params", block_id="r", params={"UP": 5}
    )
    assert res["success"]
    res = await ws.call("yaac/sim/control", session="nope", action="play")
    assert res["error"]["code"] == "not_found"

    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    assert hass.states.get(OUT).state == "0.0"
    assert [c for c in calls if c.data["service_data"].get("entity_id") == OUT] == []
    assert [c for c in changes if c.data["entity_id"] == OUT] == []

    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"]
    assert hass.data[SIM_SESSIONS] == {}
    res = await ws.call("yaac/sim/control", session=sid, action="play")
    assert res["error"]["code"] == "not_found"


async def test_sim_unsaved_plan_limit_and_idle(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = Ws(await hass_ws_client(hass))
    draft = {**ramp_plan(), "id": "draft"}

    res = await ws.call("yaac/sim/subscribe", plan=draft, start="hand", inputs={"i": 3})
    assert res["success"]
    a = ws.id
    first = await ws.event(a)
    assert first["values"]["i.OUT"] == 3.0 and first["missing"] == []
    res = await ws.call("yaac/sim/subscribe", plan=draft, start="hand", t0=0)
    assert res["success"]
    b = ws.id
    second = await ws.event(b)
    assert second["missing"] == ["i"] and second["sim"]["t0"] == 0
    res = await ws.call("yaac/sim/subscribe", plan=draft)
    assert res["error"]["code"] == "too_many_sessions"
    res = await ws.call("yaac/sim/subscribe", plan={"id": "bad", "blocks": [{"id": "x"}]})
    assert not res["success"]

    # another connection cannot steer the session
    other = Ws(await hass_ws_client(hass))
    res = await other.call("yaac/sim/control", session=first["session"], action="pause")
    assert res["error"]["code"] == "not_found"

    # a keepalive counts as use
    sims = hass.data[SIM_SESSIONS]
    sims[first["session"]].used -= 601
    res = await ws.call("yaac/sim/control", session=first["session"], action="keepalive")
    assert res["success"], res
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    assert first["session"] in sims

    # 10 min without a request: the session ends and tells the subscriber
    sims[first["session"]].used -= 601
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    event = await ws.event(a)
    while "ended" not in event:
        event = await ws.event(a)
    assert event == {"ended": "idle"}
    assert list(sims) == [second["session"]]
    res = await ws.call("unsubscribe_events", subscription=b)
    assert res["success"] and sims == {}


async def test_a_jump_runs_in_the_executor_and_requests_wait_for_its_chunk(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    started, release = threading.Event(), threading.Event()
    real = LiveSim.run_chunk

    def gated(self: LiveSim, budget: float = JUMP_CHUNK) -> None:
        started.set()
        release.wait(5)
        real(self, budget)

    monkeypatch.setattr(LiveSim, "run_chunk", gated)
    await _setup(hass)
    _mgr(hass).save(ramp_plan(rate=1))
    await _set(hass, IN, 5)
    ws = Ws(await hass_ws_client(hass))
    res = await ws.call("yaac/sim/subscribe", plan_id="ramp", playing=False)
    sub = ws.id
    first = await ws.event(sub)
    sid, t0 = first["session"], first["sim"]["t0"]
    entry = hass.data[SIM_SESSIONS][sid]

    res = await ws.call("yaac/sim/control", session=sid, action="jump", seconds=3600)
    assert res["success"] and res["result"]["target"] == pytest.approx(t0 + 3600, abs=0.01)
    assert await hass.async_add_executor_job(started.wait, 5)
    assert entry.running is not None  # the chunk runs in a worker thread
    # a request waits until the chunk is done, the session is not touched meanwhile
    ws.id += 1
    pause = ws.id
    await ws.ws.send_json(
        {"id": pause, "type": "yaac/sim/control", "session": sid, "action": "pause"}
    )
    for _ in range(20):
        await asyncio.sleep(0.01)
    assert entry.waiting == 1 and entry.running is not None
    release.set()
    while True:
        msg = await ws.ws.receive_json()
        if msg["type"] == "event":
            ws.events.setdefault(msg["id"], []).append(msg["event"])
        elif msg["id"] == pause:
            break
    assert msg["success"] and msg["result"]["target"] is None
    assert msg["result"]["now"] == pytest.approx(t0 + 3600, abs=0.01)
    assert entry.running is None and entry.waiting == 0
    assert any("sim" in e and "values" not in e for e in ws.events[sub])  # the clock per chunk

    # the session ends while a chunk runs: it is closed once the chunk is done
    started.clear()
    release.clear()
    res = await ws.call("yaac/sim/control", session=sid, action="jump", seconds=600)
    assert await hass.async_add_executor_job(started.wait, 5)
    task = entry.running
    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"] and hass.data[SIM_SESSIONS] == {}
    assert not entry.live.sim._closed  # not closed yet: the chunk still runs
    release.set()
    await task
    assert entry.running is None and entry.live.sim._closed
