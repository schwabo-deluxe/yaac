"""Blinds demo over the websocket (yaac/demo/*): covers held, rate limit, restore on stop and
when the page connection closes. The cover actions are mocked."""

from __future__ import annotations

from typing import Any

from homeassistant.core import Event, HomeAssistant
from pytest_homeassistant_custom_component.common import async_mock_service
from test_init import _mgr, _setup
from test_sim import Ws

from custom_components.yaac.ha_io import EVENT_WRITE

COVER = "cover.yaac_test_blind"
H = "input_number.yaac_test_in"


def blind_plan() -> dict[str, Any]:
    return {
        "id": "blind",
        "name": "Blind",
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": H}},
            {"id": "pos", "type": "OUT_REAL", "params": {"entity_id": COVER}},
            {"id": "tilt", "type": "OUT_REAL", "params": {"entity_id": COVER, "cover": "tilt"}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["pos", "IN"]},
            {"from": ["h", "OUT"], "to": ["tilt", "IN"]},
        ],
    }


def cover_state(hass: HomeAssistant, position: int, tilt: int) -> None:
    hass.states.async_set(
        COVER, "open", {"current_position": position, "current_tilt_position": tilt}
    )


async def test_demo_start_write_stop_restores(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    _mgr(hass).save(blind_plan())
    cover_state(hass, 80, 40)
    pos = async_mock_service(hass, "cover", "set_cover_position")
    tilt = async_mock_service(hass, "cover", "set_cover_tilt_position")
    origins: list[Event] = []
    hass.bus.async_listen(EVENT_WRITE, origins.append)
    ws = Ws(await hass_ws_client(hass))

    res = await ws.call("yaac/demo/start", plan_id="blind", blocks=["pos", "tilt"])
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    assert first["saved"] == {COVER: {"position": 80.0, "tilt": 40.0}}
    assert first["timeout"] == 1800 and first["min_interval"] == 5
    demo = first["demo"]

    res = await ws.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="tilt", value=25)
    assert res["result"]["status"] == "written"
    await hass.async_block_till_done()
    assert [c.data for c in tilt] == [{"entity_id": COVER, "tilt_position": 25}]
    assert origins[-1].data["trigger"] == "demo" and origins[-1].data["plan"] == "Blind (demo)"
    res = await ws.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="tilt", value=60)
    assert res["result"]["status"] == "deferred"
    res = await ws.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="position", value=10)
    assert res["result"]["status"] == "written"
    await hass.async_block_till_done()
    assert len(tilt) == 1 and [c.data["position"] for c in pos] == [10]

    bad = await ws.call("yaac/demo/write", demo=demo, entity_id="cover.other", kind="tilt", value=1)
    assert bad["error"]["code"] == "demo_failed"
    again = await ws.call("yaac/demo/start", plan_id="blind", blocks=["tilt"])
    assert again["error"]["code"] == "demo_failed"  # the cover is already driven

    res = await ws.call("yaac/demo/stop", demo=demo)
    assert res["success"] and res["result"]["saved"] == {COVER: {"position": 80.0, "tilt": 40.0}}
    await hass.async_block_till_done()
    assert (await ws.event(sub)) == {"ended": "stopped"}
    assert pos[-1].data["position"] == 80 and tilt[-1].data["tilt_position"] == 40
    assert not _mgr(hass).demo.holds(COVER)
    log = _mgr(hass).log.query(kind=["write"], plan="blind")
    assert [e["trigger"] for e in log] == ["demo"] * 4 and log[-1]["text"] == "restore"
    stale = await ws.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="tilt", value=1)
    assert stale["error"]["code"] == "not_found"


async def test_sim_takes_value_series_for_input_blocks(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    """The blinds demo plays the weather of a day as series: an input follows them over the
    simulated time, a FORECAST block takes numbers, other blocks are refused."""
    await _setup(hass)
    plan = blind_plan()
    plan["blocks"].append({"id": "fc", "type": "FORECAST", "params": {}})
    _mgr(hass).save(plan)
    ws = Ws(await hass_ws_client(hass))
    t0 = 1_800_000_000.0
    series = {"h": [[t0, 10], [t0 + 60, 20]], "fc": [[t0, 30.5]]}
    res = await ws.call(
        "yaac/sim/subscribe",
        plan_id="blind",
        start="hand",
        t0=t0,
        series=series,
        playing=False,
        write_back=False,
    )
    assert res["success"], res
    sub = ws.id
    first = await ws.event(sub)
    assert first["values"]["h.OUT"] == 10.0 and first["values"]["fc.OUT"] == 30.5
    res = await ws.call("yaac/sim/control", session=first["session"], action="jump", seconds=61)
    assert res["success"]
    diff: dict[str, Any] = {}
    for _ in range(10):  # the clock events of the jump come first
        diff = await ws.event(sub)
        if "values" in diff:
            break
    assert diff["values"]["h.OUT"] == 20.0

    bad = await ws.call(
        "yaac/sim/subscribe", plan_id="blind", start="hand", series={"pos": [[t0, 1]]}
    )
    assert bad["error"]["code"] == "sim_failed" and "not an input" in bad["error"]["message"]


async def test_demo_ends_and_restores_when_the_page_closes(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    _mgr(hass).save(blind_plan())
    cover_state(hass, 100, 50)
    pos = async_mock_service(hass, "cover", "set_cover_position")
    tilt = async_mock_service(hass, "cover", "set_cover_tilt_position")
    client = await hass_ws_client(hass)
    ws = Ws(client)
    assert (await ws.call("yaac/demo/start", plan_id="blind", blocks=["pos", "tilt"]))["success"]
    demo = (await ws.event(ws.id))["demo"]
    await ws.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="tilt", value=5)
    # another connection cannot use the session
    other = Ws(await hass_ws_client(hass))
    res = await other.call("yaac/demo/write", demo=demo, entity_id=COVER, kind="tilt", value=1)
    assert res["error"]["code"] == "not_found"
    res = await other.call("yaac/demo/stop", demo=demo)
    assert res["error"]["code"] == "not_found"
    assert _mgr(hass).demo.holds(COVER)

    await client.close()
    await hass.async_block_till_done()
    assert not _mgr(hass).demo.holds(COVER)
    assert pos[-1].data["position"] == 100 and tilt[-1].data["tilt_position"] == 50
