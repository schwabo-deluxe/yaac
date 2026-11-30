"""Simulation scenarios (plan.sim.scenarios) over the websocket: record, save, run again."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from test_init import _setup, ramp_plan
from test_sim import Ws


async def test_session_hand_changes_become_a_scenario_that_runs_again(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    ws = Ws(await hass_ws_client(hass))
    draft = {**ramp_plan(rate=1), "id": "draft"}
    res = await ws.call(
        "yaac/sim/subscribe", plan=draft, start="hand", t0=1000, inputs={"i": 0}, playing=False
    )
    assert res["success"], res
    sub = ws.id
    sid = (await ws.event(sub))["session"]
    res = await ws.call("yaac/sim/control", session=sid, action="step")
    assert res["success"]
    dt = res["result"]["now"] - 1000
    assert dt > 0
    res = await ws.call("yaac/sim/set", session=sid, action="set_input", block_id="i", value=8)
    assert res["success"]
    res = await ws.call("yaac/sim/scenario", session=sid)
    assert res["success"], res
    overrides = res["result"]["overrides"]
    assert res["result"]["full"] is False
    assert overrides == [{"dt": dt, "kind": "input", "key": "i", "value": 8}]

    # saved with the plan, a backtest and a new session apply it on time
    plan = {**draft, "sim": {"scenarios": [{"name": "jump to 8", "overrides": overrides}]}}
    res = await ws.call(
        "yaac/replay", plan=plan, t0=1000, t1=9000, inputs={"i": [[1000, 0]]}, scenario="jump to 8"
    )
    assert res["success"], res
    assert res["result"]["series"]["i.OUT"] == [[1000.0, 0.0], [1000.0 + dt, 8.0]]
    res = await ws.call(
        "yaac/replay", plan=plan, t0=1000, t1=1100, inputs={"i": [[1000, 0]]}, scenario="nope"
    )
    assert res["error"]["code"] == "replay_failed"
    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"]

    res = await ws.call(
        "yaac/sim/subscribe",
        plan=plan,
        start="hand",
        t0=1000,
        inputs={"i": 0},
        playing=False,
        scenario="jump to 8",
    )
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    res = await ws.call("yaac/sim/scenario", session=first["session"])
    assert res["result"]["overrides"] == overrides  # still to come: kept
    res = await ws.call("yaac/sim/subscribe", plan=plan, start="hand", scenario="nope")
    assert res["error"]["code"] == "sim_failed"
    res = await ws.call("unsubscribe_events", subscription=sub)
    assert res["success"]
