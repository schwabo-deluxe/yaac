"""HA layer: config flow, actions, unload, error mapping, HassIO and websocket error paths."""

from __future__ import annotations

import logging
from datetime import timedelta
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, SupportsResponse
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, OUT, _mgr, _set, _setup, ramp_plan

from custom_components.yaac.const import DOMAIN
from custom_components.yaac.engine.graph import ValidationError
from custom_components.yaac.engine.manager import UnknownPlanError
from custom_components.yaac.engine.series import SeriesRequest
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.ha_io import HassIO

# -- config flow, actions, unload ------------------------------------------------


async def test_config_flow_creates_the_entry_once(hass: HomeAssistant) -> None:
    await async_setup_component(hass, "http", {})
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "user"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY and result["title"] == "YAAC"
    assert result["result"].state is ConfigEntryState.LOADED

    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert again["type"] is FlowResultType.ABORT
    assert again["reason"] == "single_instance_allowed"


async def test_reload_without_a_loaded_entry(hass: HomeAssistant) -> None:
    await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, DOMAIN, {})
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "reload", {}, blocking=True)
    assert (err.value.translation_domain, err.value.translation_key) == (DOMAIN, "not_loaded")


async def test_reload_action_survives_an_unload(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    assert hass.services.has_service(DOMAIN, "reload")
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass.services.has_service(DOMAIN, "reload")
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "reload", {}, blocking=True)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await hass.services.async_call(DOMAIN, "reload", {}, blocking=True)


async def test_failed_platform_unload_keeps_everything_running(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    with patch.object(hass.config_entries, "async_unload_platforms", return_value=False):
        assert not await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.FAILED_UNLOAD
    assert entry.runtime_data.manager is mgr
    assert mgr.get("ramp").status == "running"
    assert "yaac" in hass.data.get("frontend_panels", {})
    entry.mock_state(hass, ConfigEntryState.LOADED)  # clean up: unload for real
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_setup_before_ha_started_waits_for_the_start(hass: HomeAssistant) -> None:
    from homeassistant.core import CoreState

    hass.set_state(CoreState.starting)
    entry = await _setup(hass)
    mgr = _mgr(hass)
    assert not mgr.started
    hass.bus.async_fire("homeassistant_started")
    await hass.async_block_till_done()
    assert mgr.started
    hass.set_state(CoreState.running)
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_unload_before_ha_started_drops_the_start_listener(hass: HomeAssistant) -> None:
    from homeassistant.core import CoreState

    hass.set_state(CoreState.starting)
    entry = await _setup(hass)
    mgr = _mgr(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass.bus.async_fire("homeassistant_started")
    await hass.async_block_till_done()
    assert not mgr.started
    hass.set_state(CoreState.running)


async def test_frontend_hash_without_a_build(hass: HomeAssistant, tmp_path: Any) -> None:
    import custom_components.yaac as yaac

    with patch.object(yaac, "_FRONTEND", tmp_path / "missing.js"):
        assert yaac._frontend_hash() == "0"
    assert len(yaac._frontend_hash()) == 8


async def test_panel_bundle_is_revalidated_chunks_are_cached(
    hass: HomeAssistant, hass_client_no_auth: Any, tmp_path: Any
) -> None:
    """A frontend-only deploy keeps ``yaac-panel.js?v=<hash>``: the entry module must be
    revalidated on every page load, so the new build shows without an HA restart."""
    from custom_components.yaac import static

    (tmp_path / "yaac-panel.js").write_bytes(b"export const v = 1;\n")
    (tmp_path / "yaac-x-AbC123.js").write_bytes(b"export const c = 1;\n")
    with patch("custom_components.yaac._FRONTEND", tmp_path / "yaac-panel.js"):
        await _setup(hass)
    client = await hass_client_no_auth()
    res = await client.get("/yaac_static/yaac-panel.js?v=abc")
    text = await res.text()
    assert res.status == 200 and text == "export const v = 1;\n", text
    assert res.headers["Cache-Control"] == static.ENTRY_CACHE == "no-cache"
    assert res.headers["Content-Type"].startswith("text/javascript")
    # a new build behind the same URL arrives (a revalidation of the old one would not match)
    etag = res.headers["ETag"]
    (tmp_path / "yaac-panel.js").write_bytes(b"export const v = 22;\n")
    res = await client.get("/yaac_static/yaac-panel.js?v=abc", headers={"If-None-Match": etag})
    assert res.status == 200 and "22" in await res.text()
    res = await client.get(
        "/yaac_static/yaac-panel.js", headers={"If-None-Match": res.headers["ETag"]}
    )
    assert res.status == 304
    res = await client.get("/yaac_static/yaac-x-AbC123.js")
    assert res.status == 200 and "immutable" in res.headers["Cache-Control"]
    for bad in ("missing.js", "..%2Fyaac-panel.js", "..%2F__init__.py", ".hidden.js", "x.py"):
        # 400: HA's request filter refuses a traversal before the view sees it
        assert (await client.get(f"/yaac_static/{bad}")).status in (400, 404), bad


async def test_stop_event_stops_the_plans(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    hass.bus.async_fire("homeassistant_stop")
    await hass.async_block_till_done()
    assert not mgr.started


# -- hand entities -----------------------------------------------------------------


async def _hand_plan(hass: HomeAssistant) -> Any:
    await _setup(hass)
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][1]["hand"] = {
        "OUT": {"on": False, "value": 5, "ha": True},
        "BUSY": {"on": False, "value": None, "ha": True},
    }
    mgr.save(plan)
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    return mgr


async def test_hand_value_switch(hass: HomeAssistant) -> None:
    mgr = await _hand_plan(hass)
    ent = "switch.ramp_r_busy_manual_value"
    await hass.services.async_call("switch", "turn_on", {"entity_id": ent}, blocking=True)
    assert hass.states.get(ent).state == "on"
    assert mgr.hand_state("ramp", "r", "BUSY")["value"] is True
    await hass.services.async_call("switch", "turn_off", {"entity_id": ent}, blocking=True)
    assert hass.states.get(ent).state == "off"


@pytest.mark.parametrize(
    ("error", "key"),
    [
        (UnknownPlanError("ramp"), "unknown_plan"),
        (ValidationError(["r.OUT is not an output"]), "hand_failed"),
    ],
)
async def test_hand_errors_are_translated(hass: HomeAssistant, error: Exception, key: str) -> None:
    mgr = await _hand_plan(hass)
    with (
        patch.object(mgr, "set_hand", side_effect=error),
        pytest.raises(HomeAssistantError) as err,
    ):
        await hass.services.async_call(
            "switch", "turn_on", {"entity_id": "switch.ramp_r_out_manual"}, blocking=True
        )
    assert (err.value.translation_domain, err.value.translation_key) == (DOMAIN, key)
    assert err.value.translation_placeholders["plan"] == "ramp"
    assert err.value.translation_placeholders["port"] == "OUT"
    with (
        patch.object(mgr, "set_hand", side_effect=error),
        pytest.raises(HomeAssistantError),
    ):
        await hass.services.async_call(
            "number",
            "set_value",
            {"entity_id": "number.ramp_r_out_manual_value", "value": 3},
            blocking=True,
        )


# -- exposed entities --------------------------------------------------------------


async def test_exposure_rename_and_unregistered_removal(hass: HomeAssistant) -> None:
    from homeassistant.helpers import entity_registry as er

    await _setup(hass)
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][1]["expose"] = {"OUT": {"name": "YAAC Rampe", "unit": "°C"}}
    mgr.save(plan)
    await hass.async_block_till_done()
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 4)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=4))  # unchanged value
    await hass.async_block_till_done()
    plan["blocks"][1]["expose"] = {"OUT": {"name": "YAAC Rampe", "unit": "K"}}
    mgr.save(plan, mgr.get("ramp").data["rev"])
    await hass.async_block_till_done()
    assert hass.states.get("sensor.yaac_rampe").attributes["unit_of_measurement"] == "K"

    er.async_get(hass).async_remove("sensor.yaac_rampe")  # registry entry gone already
    await hass.async_block_till_done()
    plan["blocks"][1]["expose"] = {}
    mgr.save(plan, mgr.get("ramp").data["rev"])
    await hass.async_block_till_done()
    assert hass.states.get("sensor.yaac_rampe") is None


def test_exposed_mixin_needs_apply() -> None:
    from custom_components.yaac.exposed import ExposedMixin

    info = {"key": "k", "name": "n", "plan_id": "p", "block_id": "b", "port": "OUT"}
    with pytest.raises(NotImplementedError):
        ExposedMixin(info, None).apply(1)  # type: ignore[arg-type]


# -- HassIO ------------------------------------------------------------------------


async def test_read_variants(hass: HomeAssistant) -> None:
    io = HassIO(hass)
    hass.states.async_set("sensor.t", "21.5", {"temperature": "18"})
    hass.states.async_set("sensor.u", "unavailable")
    hass.states.async_set("light.l", "on", {"brightness": 255})
    assert io.read("sensor.none", "", PortType.REAL) is None
    assert io.read("sensor.t", "temperature", PortType.REAL) == 18.0
    assert io.read("sensor.u", "", PortType.REAL) is None
    assert io.read("light.l", "", PortType.REAL) == 100.0
    assert io.read("sensor.t", "", PortType.REAL) == 21.5


async def test_write_without_service_and_failing_call(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    io = HassIO(hass)
    caplog.set_level(logging.WARNING)
    io.write("sensor.x", "", PortType.REAL, 3)
    assert "no service to write 3 to sensor.x" in caplog.text

    async def broken(call: Any) -> None:
        raise HomeAssistantError("device offline")

    hass.services.async_register("input_number", "set_value", broken)
    io.write("input_number.x", "", PortType.REAL, 3)
    await hass.async_block_till_done()
    assert "input_number.set_value" in caplog.text and "device offline" in caplog.text


async def test_forecast_failures(hass: HomeAssistant, caplog: pytest.LogCaptureFixture) -> None:
    io = HassIO(hass)
    hass.states.async_set("weather.w", "sunny")
    got: list[Any] = []

    async def broken(call: Any) -> dict[str, Any]:
        raise HomeAssistantError("no forecast")

    async def empty(call: Any) -> dict[str, Any]:
        return {}

    hass.services.async_register(
        "weather", "get_forecasts", broken, supports_response=SupportsResponse.ONLY
    )
    io.fetch_hourly(
        SeriesRequest("weather.w", "temperature", "", 0, 3), lambda v, o, *_: got.append(v)
    )
    await hass.async_block_till_done()
    assert got == [None] and "forecast weather.w failed: no forecast" in caplog.text

    hass.services.async_register(
        "weather", "get_forecasts", empty, supports_response=SupportsResponse.ONLY
    )
    io.fetch_hourly(
        SeriesRequest("weather.w", "temperature", "", 0, 3), lambda v, o, *_: got.append(v)
    )
    await hass.async_block_till_done()
    assert got == [None, None]


async def test_current_value_of_a_forecast_source(hass: HomeAssistant) -> None:
    io = HassIO(hass)
    hass.states.async_set("weather.w", "sunny", {"temperature": 12.5, "wind_bearing": "NW"})
    hass.states.async_set("sensor.h", "7")
    got: list[Any] = []

    def done(v: Any, o: Any, *_: Any) -> None:
        got.append((v, o))

    io.fetch_hourly(SeriesRequest("weather.w", "temperature", "", 0, 0), done)
    io.fetch_hourly(SeriesRequest("weather.w", "wind_bearing", "", 0, 0), done)
    io.fetch_hourly(SeriesRequest("weather.w", "temperature", "sensor.h", 0, 0), done)
    io.fetch_hourly(SeriesRequest("weather.none", "temperature", "", 0, 0), done)
    io.fetch_hourly(SeriesRequest("weather.w", "condition", "", 0, 0), done)
    await hass.async_block_till_done()
    assert got == [
        ([12.5], [0.0]),
        ([315.0], [0.0]),
        ([7.0], [0.0]),
        (None, None),
        (None, None),
    ]


async def test_history_and_samples_from_the_recorder(hass: HomeAssistant) -> None:
    """Recorder API stubbed: its fixture does not start on Python 3.14 (Windows)."""
    from homeassistant.components import recorder
    from homeassistant.components.recorder import history
    from homeassistant.core import State

    now = dt_util.utcnow()

    def at(minutes: float) -> Any:
        return now + timedelta(minutes=minutes)

    rows = {
        "sensor.h": [
            State("sensor.h", "1", {"x": 10}, last_updated=at(-130)),
            State("sensor.h", "unavailable", {"x": 11}, last_updated=at(-60)),
            State("sensor.h", "3", {"x": 11}, last_updated=at(-40)),
            State("sensor.h", "3", {"x": 12}, last_updated=at(-20)),
            {"state": "minimal row"},
        ],
        "light.l": [State("light.l", "on", {"brightness": 128}, last_updated=at(-5))],
    }

    def significant(hass: Any, start: Any, end: Any, ids: list[str], **kw: Any) -> Any:
        return {e: rows.get(e, []) for e in ids}

    def changes(hass: Any, start: Any, end: Any, entity: str) -> Any:
        return {entity: [st for st in rows.get(entity, []) if isinstance(st, State)]}

    class FakeRecorder:
        async_add_executor_job = staticmethod(hass.async_add_executor_job)

    io = HassIO(hass)
    t0, t1 = at(-180).timestamp(), now.timestamp()
    with (
        patch.object(recorder, "get_instance", return_value=FakeRecorder()),
        patch.object(history, "get_significant_states", significant),
        patch.object(history, "state_changes_during_period", changes),
    ):
        got = await io.samples("sensor.h", "", PortType.REAL, "", t0, t1)
        assert [v for _, v in got] == [1.0, None, 3.0]  # the repeated 3 is dropped
        got = await io.samples("sensor.h", "x", PortType.REAL, "", t0, t1)
        assert [v for _, v in got] == [10.0, 11.0, 12.0]
        got = await io.samples("light.l", "", PortType.REAL, "", t0, t1)
        assert got == [(at(-5).timestamp(), 50.2)]

        res: list[Any] = []
        io.fetch_hourly(
            SeriesRequest("sensor.h", "", "", 2, 0), lambda v, o, *_: res.append((v, o))
        )
        await hass.async_block_till_done()
        assert res == [([1.0, 3.0], [0.0, 0.0])]

        io.fetch_hourly(SeriesRequest("sensor.none", "", "", 2, 0), lambda v, o, *_: res.append(v))
        await hass.async_block_till_done()
        assert res[-1] is None


# -- websocket error branches ------------------------------------------------------


async def test_websocket_when_not_loaded(hass: HomeAssistant, hass_ws_client: Any) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/live/subscribe", "plan_id": "ramp"})
    assert (await ws.receive_json())["success"]
    await ws.receive_json()  # first snapshot
    assert await hass.config_entries.async_unload(entry.entry_id)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    assert (await ws.receive_json())["event"] == {"deleted": True}

    await ws.send_json({"id": 2, "type": "yaac/plans/list"})
    assert (await ws.receive_json())["error"]["code"] == "not_loaded"
    await ws.send_json({"id": 3, "type": "yaac/replay", "plan_id": "ramp", "t0": 0, "t1": 10})
    assert (await ws.receive_json())["error"]["code"] == "not_loaded"


async def test_websocket_commands_and_errors(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    state = mgr.save(ramp_plan())
    ws = await hass_ws_client(hass)

    async def call(**msg: Any) -> dict[str, Any]:
        call.n += 1  # type: ignore[attr-defined]
        await ws.send_json({"id": call.n, **msg})  # type: ignore[attr-defined]
        return await ws.receive_json()

    call.n = 0  # type: ignore[attr-defined]
    res = await call(type="yaac/plans/get", plan_id="ramp")
    assert res["result"]["plan"]["id"] == "ramp"
    res = await call(type="yaac/plans/get", plan_id="nope")
    assert res["error"]["code"] == "not_found"
    res = await call(type="yaac/refs")
    assert res["success"] and res["result"] == []
    res = await call(type="yaac/load")
    assert res["success"] and "total" in res["result"]
    # forcing a stopped plan: engine error
    res = await call(type="yaac/force", plan_id="ramp", block_id="r", port="OUT", value=1)
    assert res["error"]["code"] == "engine_error"
    res = await call(
        type="yaac/tune", plan_id="ramp", block_id="r", rev=state.data["rev"], params={"UP": 3}
    )
    assert res["success"] and res["result"]["rev"] == state.data["rev"] + 1
    res = await call(type="yaac/tune", plan_id="ramp", block_id="r", rev=0, params={"UP": 4})
    assert res["error"]["code"] == "conflict"
    res = await call(type="yaac/snippets/save", snippet={"id": "s", "name": "S", "blocks": []})
    assert res["error"]["code"] == "invalid_snippet"

    # live: a released force shows up as removed
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 5)
    res = await call(type="yaac/force", plan_id="ramp", block_id="r", port="OUT", value=9)
    assert res["result"] == {"r.OUT": 9.0}
    res = await call(type="yaac/live/subscribe", plan_id="ramp")
    assert res["success"]
    assert (await ws.receive_json())["event"]["forces"] == {"r.OUT": 9.0}
    mgr.force("ramp", "r", "OUT", None)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    diff = (await ws.receive_json())["event"]
    assert diff["removed"]["forces"] == ["r.OUT"]
    assert float(hass.states.get(OUT).state) < 9.0  # ramps (UP 3/s) from 0 towards 5


async def test_replay_errors_refs_and_forecasts(
    hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any
) -> None:
    async def fake_samples(
        self: Any, entity: str, attr: str, pt: Any, match: str, a: float, b: float
    ) -> list[tuple[float, Any]]:
        return [(a, 5.0), (a + 10, 15.0)]

    monkeypatch.setattr(HassIO, "samples", fake_samples)
    await _setup(hass)
    mgr = _mgr(hass)
    ws = await hass_ws_client(hass)

    async def replay(n: int, **msg: Any) -> dict[str, Any]:
        await ws.send_json({"id": n, "type": "yaac/replay", "t0": 1000, "t1": 1100, **msg})
        return await ws.receive_json()

    res = await replay(1)
    assert res["error"]["code"] == "invalid_format"
    res = await replay(2, plan={"id": "bad", "blocks": [{"id": "a", "type": "NOPE"}]})
    assert res["error"]["code"] == "invalid_plan"

    # source plan publishes "t"; the replayed plan reads it, a missing ref and an empty input
    mgr.save({
        "id": "src",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "p", "type": "REF_OUT_REAL", "params": {"name": "t"}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["p", "IN"]}],
    })  # fmt: skip
    plan = {
        "id": "user",
        "blocks": [
            {"id": "a", "type": "REF_IN_REAL", "params": {"name": "t"}},
            {"id": "b", "type": "REF_IN_REAL", "params": {"name": "nothing"}},
            {"id": "c", "type": "IN_REAL", "params": {"entity_id": ""}},
            {"id": "f", "type": "FORECAST", "params": {"entity_id": "weather.w",
                                                       "hours_back": 1, "hours_ahead": 1}},
        ],
        "wires": [],
    }  # fmt: skip
    mgr.save(plan)  # the replayed plan itself is skipped as a reference source
    res = await replay(3, plan=plan)
    assert res["success"], res
    result = res["result"]
    assert result["assumed"] == {"a": "ref:src", "f": "perfect_forecast"}
    assert sorted(result["missing"]) == ["b", "c"]
    assert result["series"]["a.OUT"][0] == [1000.0, 5.0]

    # a source plan that cannot be expanded or replayed counts as missing
    with patch.object(mgr, "expand", side_effect=[mgr.expand(_plan(plan)), ValidationError(["x"])]):
        res = await replay(4, plan=plan)
    assert "a" in res["result"]["missing"]
    from custom_components.yaac.engine.runtime import EngineError

    real = __import__("custom_components.yaac.websocket", fromlist=["replay"]).replay
    calls = {"n": 0}

    def flaky(*args: Any) -> Any:
        calls["n"] += 1
        if calls["n"] == 1:
            raise EngineError("boom")
        return real(*args)

    monkeypatch.setattr("custom_components.yaac.websocket.replay", flaky)
    res = await replay(5, plan=plan)
    assert res["success"] and "a" in res["result"]["missing"]
    res = await replay(6, plan={"id": "x", "blocks": [{"id": "u", "type": "USER:nope"}]})
    assert res["error"]["code"] == "invalid_plan"


def _plan(data: dict[str, Any]) -> Any:
    from custom_components.yaac.engine.graph import Plan, migrate

    return Plan.from_dict(migrate(dict(data)))
