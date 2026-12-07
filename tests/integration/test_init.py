"""Integration tests against a real (test) Home Assistant core."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.yaac.const import CONF_DEV_ONLY, CONF_EXPOSE_DEVICE, DOMAIN
from custom_components.yaac.data import loaded_data
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.ha_io import service_for

IN = "input_number.yaac_test_in"
OUT = "input_number.yaac_test_out"
SW = "input_boolean.yaac_test_sw"


def _mgr(hass: HomeAssistant) -> Any:
    data = loaded_data(hass)
    assert data is not None
    return data.manager


async def _setup(
    hass: HomeAssistant,
    options: dict[str, Any] | None = None,
    entry: MockConfigEntry | None = None,
) -> MockConfigEntry:
    await async_setup_component(hass, "http", {})
    num = {"min": 0, "max": 100, "step": 0.1}
    await async_setup_component(
        hass,
        "input_number",
        {"input_number": {"yaac_test_in": num, "yaac_test_out": num, "real_out": num}},
    )
    await async_setup_component(hass, "input_boolean", {"input_boolean": {"yaac_test_sw": {}}})
    if entry is None:
        entry = MockConfigEntry(domain=DOMAIN, options=options or {})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def ramp_plan(out: str = OUT, rate: float = 0) -> dict[str, Any]:
    return {
        "id": "ramp",
        "name": "Ramp",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "r", "type": "RAMP", "params": {"UP": rate, "DOWN": rate}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": out}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["r", "IN"]},
            {"from": ["r", "OUT"], "to": ["o", "IN"]},
        ],
    }


async def _set(hass: HomeAssistant, entity: str, value: float) -> None:
    await hass.services.async_call(
        "input_number", "set_value", {"entity_id": entity, "value": value}, blocking=True
    )
    await hass.async_block_till_done()


async def test_plan_via_websocket_runs(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)

    await ws.send_json({"id": 1, "type": "yaac/blocks/catalog"})
    msg = await ws.receive_json()
    assert any(b["type"] == "PID" for b in msg["result"])

    await ws.send_json({"id": 2, "type": "yaac/plans/save", "plan": ramp_plan(rate=10)})
    msg = await ws.receive_json()
    assert msg["success"], msg
    assert (msg["result"]["enabled"], msg["result"]["rev"]) == (False, 1)

    await ws.send_json({"id": 3, "type": "yaac/plans/enable", "plan_id": "ramp", "enabled": True})
    msg = await ws.receive_json()
    assert msg["result"]["status"] == "running"

    await _set(hass, IN, 40)
    for _ in range(5):
        freezer.tick(timedelta(seconds=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()
    assert 0 < float(hass.states.get(OUT).state) <= 40.0  # rate 10/s: still moving or done
    freezer.tick(timedelta(seconds=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert float(hass.states.get(OUT).state) == 40.0

    await ws.send_json({"id": 4, "type": "yaac/plans/list"})
    msg = await ws.receive_json()
    assert msg["result"][0]["id"] == "ramp"

    # rev conflict
    await ws.send_json({"id": 5, "type": "yaac/plans/save", "plan": ramp_plan(), "rev": 0})
    msg = await ws.receive_json()
    assert msg["error"]["code"] == "conflict"

    # invalid plan
    bad = {"id": "bad", "blocks": [{"id": "a", "type": "NOPE"}]}
    await ws.send_json({"id": 6, "type": "yaac/plans/save", "plan": bad})
    msg = await ws.receive_json()
    assert msg["error"]["code"] == "invalid_plan"

    await ws.send_json(
        {"id": 7, "type": "yaac/plans/meta", "plan_id": "ramp", "name": "Rampe", "group": "Test"}
    )
    msg = await ws.receive_json()
    assert msg["success"], msg
    assert (msg["result"]["name"], msg["result"]["group"], msg["result"]["rev"]) == (
        "Rampe",
        "Test",
        2,
    )
    assert msg["result"]["status"] == "running"


async def test_live_and_force(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 5)
    ws = await hass_ws_client(hass)

    await ws.send_json({"id": 1, "type": "yaac/live/subscribe", "plan_id": "ramp"})
    assert (await ws.receive_json())["success"]
    first = await ws.receive_json()
    assert first["event"]["values"]["r.OUT"] == 5.0

    await ws.send_json(
        {
            "id": 2,
            "type": "yaac/force",
            "plan_id": "ramp",
            "block_id": "r",
            "port": "OUT",
            "value": 77,
        }
    )
    msg = await ws.receive_json()
    assert msg["result"] == {"r.OUT": 77.0}
    await hass.async_block_till_done()
    assert float(hass.states.get(OUT).state) == 77.0

    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=1))
    await hass.async_block_till_done()
    diff = await ws.receive_json()
    assert diff["event"]["values"] == {"r.OUT": 77.0}
    assert diff["event"]["forces"] == {"r.OUT": 77.0}

    await ws.send_json({"id": 3, "type": "yaac/force", "plan_id": "nope", "block_id": "r",
                        "port": "OUT", "value": None})  # fmt: skip
    msg = await ws.receive_json()
    assert msg["error"]["code"] == "not_found"


async def test_dev_guard_and_persistence(hass: HomeAssistant, hass_storage: dict) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan(out="input_number.real_out"))
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 30)
    assert float(hass.states.get("input_number.real_out").state) == 0.0  # blocked
    assert any("blocked" in w for w in mgr.get("ramp").warnings)

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage["yaac.plans"]["data"]["plans"][0]["enabled"] is True

    hass.config_entries.async_update_entry(entry, options={CONF_DEV_ONLY: False})
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert _mgr(hass).get("ramp").status == "running"
    assert float(hass.states.get("input_number.real_out").state) == 30.0


async def test_reload_service(hass: HomeAssistant, hass_storage: dict) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=5))  # flush delayed save
    await hass.async_block_till_done()
    assert hass_storage["yaac.plans"]["data"]["plans"][0]["id"] == "ramp"
    hass_storage["yaac.plans"] = {"version": 1, "key": "yaac.plans", "data": {"plans": []}}
    await hass.services.async_call(DOMAIN, "reload", {}, blocking=True)
    assert mgr.plans == {}


async def test_options_flow(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_DEV_ONLY: False}
    )
    await hass.async_block_till_done()
    assert entry.options == {
        CONF_DEV_ONLY: False,
        CONF_EXPOSE_DEVICE: "none",
        "diagnostics_plans": False,
        "event_log_entries": 2000,
        "event_log_mb": 1.0,
        "hand_max_h": 24.0,
        "allow_code": False,
        "allow_imports": False,
        "notify_plan_problems": False,
        "shelly_auto_update": False,
        "notify_services": [],
        "remote_status": False,
    }
    assert _mgr(hass).dev_only is False
    assert _mgr(hass).hand_max_h == 24.0


async def test_options_hand_max_h_applies_at_once(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    assert mgr.hand_max_h == 24.0
    hass.config_entries.async_update_entry(entry, options={**entry.options, "hand_max_h": 2.0})
    await hass.async_block_till_done()
    assert _mgr(hass) is mgr  # no reload of the plans
    assert mgr.hand_max_h == 2.0
    hass.config_entries.async_update_entry(entry, options={**entry.options, "hand_max_h": 0})
    await hass.async_block_till_done()
    assert mgr.hand_max_h == 0.0


async def test_bool_output_turns_switch(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save({
        "id": "sw",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "g", "type": "GT", "params": {"IN2": 50}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": SW}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["g", "IN1"]}, {"from": ["g", "OUT"], "to": ["o", "IN"]}],
    })  # fmt: skip
    mgr.set_enabled("sw", True)
    await _set(hass, IN, 60)
    assert hass.states.get(SW).state == "on"
    await _set(hass, IN, 10)
    assert hass.states.get(SW).state == "off"


def test_service_for_cover_move() -> None:
    cover = {"entity_id": "cover.x"}
    assert service_for("cover.x", "cover.move", PortType.REAL, 1) == ("cover", "open_cover", cover)
    assert service_for("cover.x", "cover.move", PortType.REAL, -1) == (
        "cover",
        "close_cover",
        cover,
    )
    assert service_for("cover.x", "cover.move", PortType.REAL, 0) == ("cover", "stop_cover", cover)


def test_service_for() -> None:
    assert service_for("light.x", "", PortType.BOOL, True) == (
        "light",
        "turn_on",
        {"entity_id": "light.x"},
    )
    assert service_for("number.x", "", PortType.REAL, 2) == (
        "number",
        "set_value",
        {"entity_id": "number.x", "value": 2.0},
    )
    assert service_for("light.x", "", PortType.REAL, 42.6) == (
        "light",
        "turn_on",
        {"entity_id": "light.x", "brightness_pct": 43},
    )
    assert service_for("light.x", "", PortType.REAL, 140) == (
        "light",
        "turn_on",
        {"entity_id": "light.x", "brightness_pct": 100},
    )
    assert service_for("light.x", "", PortType.REAL, 0.4) == (
        "light",
        "turn_off",
        {"entity_id": "light.x"},
    )
    assert service_for("climate.x", "", PortType.REAL, 21) == (
        "climate",
        "set_temperature",
        {"entity_id": "climate.x", "temperature": 21.0},
    )
    assert service_for("climate.x", "", PortType.BOOL, True) is None
    rgb = {"rgb_color": [1, 2, 3]}
    assert service_for("light.x", "light.turn_on", PortType.DATA, rgb) == (
        "light",
        "turn_on",
        {"rgb_color": [1, 2, 3], "entity_id": "light.x"},
    )
    assert service_for("", "notify.notify", PortType.DATA, {"message": "hi"}) == (
        "notify",
        "notify",
        {"message": "hi"},
    )
    assert service_for("light.x", "", PortType.DATA, rgb) is None
    assert service_for("light.x", "light.turn_on", PortType.DATA, [1]) is None
    assert (
        service_for("climate.x", "climate.set_temperature", PortType.REAL, 21)[1]
        == "set_temperature"
    )  # type: ignore[index]
    assert service_for("x.y", "bad", PortType.REAL, 1) is None


def test_write_clamped_to_entity_range() -> None:
    from custom_components.yaac.ha_io import value_limits

    lim = value_limits("climate.x", {"min_temp": 10, "max_temp": "24"})
    assert lim == (10.0, 24.0)
    assert service_for("climate.x", "", PortType.REAL, 7, lim)[2]["temperature"] == 10.0  # type: ignore[index]
    assert service_for("climate.x", "", PortType.REAL, 30, lim)[2]["temperature"] == 24.0  # type: ignore[index]
    assert service_for("climate.x", "", PortType.REAL, 21.5, lim)[2]["temperature"] == 21.5  # type: ignore[index]
    lim = value_limits("input_number.x", {"min": 0, "max": 100})
    assert service_for("input_number.x", "", PortType.REAL, -5, lim)[2]["value"] == 0.0  # type: ignore[index]
    assert value_limits("climate.x", {}) == (None, None)
    assert value_limits("sensor.x", {"min": 1}) == (None, None)
    assert service_for("number.x", "", PortType.REAL, 500)[2]["value"] == 500.0  # type: ignore[index]


async def test_climate_write_uses_entity_range(hass: HomeAssistant) -> None:
    calls: list[dict[str, Any]] = []

    async def record(call: Any) -> None:
        calls.append(dict(call.data))

    hass.services.async_register("climate", "set_temperature", record)
    hass.states.async_set("climate.t", "heat", {"min_temp": 10, "max_temp": 24, "temperature": 20})
    from custom_components.yaac.ha_io import HassIO

    HassIO(hass).write("climate.t", "", PortType.REAL, 7)
    await hass.async_block_till_done()
    assert calls == [{"entity_id": "climate.t", "temperature": 10.0}]


def test_service_for_covers() -> None:
    c = "cover.x"
    assert service_for(c, "", PortType.REAL, 42.6) == (
        "cover",
        "set_cover_position",
        {"entity_id": c, "position": 43},
    )
    assert service_for(c, "", PortType.REAL, 140)[2]["position"] == 100  # type: ignore[index]
    assert service_for(c, "", PortType.REAL, -3)[2]["position"] == 0  # type: ignore[index]
    assert service_for(c, "cover.set_cover_tilt_position", PortType.REAL, 30.2) == (
        "cover",
        "set_cover_tilt_position",
        {"entity_id": c, "tilt_position": 30},
    )
    assert service_for(c, "", PortType.BOOL, True) == ("cover", "open_cover", {"entity_id": c})
    assert service_for(c, "", PortType.BOOL, False) == ("cover", "close_cover", {"entity_id": c})
    data = {"position": 20}
    assert service_for(c, "cover.set_cover_position", PortType.DATA, data) == (
        "cover",
        "set_cover_position",
        {"position": 20, "entity_id": c},
    )


async def test_cover_position_tilt_and_open_close(hass: HomeAssistant) -> None:
    await _setup(hass)
    calls: list[tuple[str, dict[str, Any]]] = []

    async def record(call: Any) -> None:
        calls.append((call.service, dict(call.data)))

    for name in ("set_cover_position", "set_cover_tilt_position", "open_cover", "close_cover"):
        hass.services.async_register("cover", name, record)
    blind = "cover.yaac_test_blind"
    attrs = {"current_position": 20, "current_tilt_position": 50}
    hass.states.async_set(blind, "open", attrs)
    from custom_components.yaac.ha_io import HassIO

    io = HassIO(hass)
    assert io.read(blind, "", PortType.REAL) == 20.0
    assert io.read(blind, "current_tilt_position", PortType.REAL) == 50.0
    assert io.read(blind, "", PortType.BOOL) is True
    hass.states.async_set(blind, "closing", attrs)
    assert io.read(blind, "", PortType.BOOL) is True
    hass.states.async_set(blind, "unavailable", {})
    assert io.read(blind, "", PortType.REAL) is None
    assert io.read(blind, "", PortType.BOOL) is None
    hass.states.async_set(blind, "open", attrs)

    mgr = _mgr(hass)
    mgr.save({
        "id": "blind",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": blind}},
            {"id": "t", "type": "OUT_REAL", "params": {"entity_id": blind, "cover": "tilt"}},
            {"id": "s", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {"id": "b", "type": "OUT_BOOL", "params": {"entity_id": blind}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["o", "IN"]},
            {"from": ["i", "OUT"], "to": ["t", "IN"]},
            {"from": ["s", "OUT"], "to": ["b", "IN"]},
        ],
    })  # fmt: skip
    await _set(hass, IN, 50)
    mgr.set_enabled("blind", True)
    await hass.async_block_till_done()
    # a plan start never moves a cover: the gates take over 50 and closed (switch off)
    assert calls == []
    await _set(hass, IN, 30)
    assert sorted(calls, key=lambda c: c[0]) == [
        ("set_cover_position", {"entity_id": blind, "position": 30}),
        ("set_cover_tilt_position", {"entity_id": blind, "tilt_position": 30}),
    ]
    calls.clear()
    # the cover reports its way there: nothing is sent again
    for pos in (25, 28, 30):
        hass.states.async_set(blind, "opening", {**attrs, "current_position": pos})
        await hass.async_block_till_done()
    assert calls == []
    await _set(hass, IN, 75.4)
    assert sorted(calls, key=lambda c: c[0]) == [
        ("set_cover_position", {"entity_id": blind, "position": 75}),
        ("set_cover_tilt_position", {"entity_id": blind, "tilt_position": 75}),
    ]
    calls.clear()
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await hass.async_block_till_done()
    assert calls == [("open_cover", {"entity_id": blind})]


async def test_forecast_from_sensor_data_attribute(hass: HomeAssistant) -> None:
    from custom_components.yaac.engine.series import SeriesRequest
    from custom_components.yaac.ha_io import HassIO

    now = dt_util.utcnow().replace(minute=0, second=0, microsecond=0)
    data = [
        {"datetime": (now + timedelta(hours=h)).isoformat(), "value": float(h)}
        for h in range(-2, 30)
    ]
    hass.states.async_set("sensor.dwd_strahlung", "0", {"data": data})
    got: list[Any] = []
    req = SeriesRequest("sensor.dwd_strahlung", "temperature", "", 0, 24)
    HassIO(hass).fetch_hourly(req, lambda v, o, *_: got.append(v))
    await hass.async_block_till_done()
    assert got == [[float(h) for h in range(24)]]

    got.clear()
    HassIO(hass).fetch_hourly(
        SeriesRequest("sensor.missing", "", "", 0, 24), lambda v, o, *_: got.append(v)
    )
    await hass.async_block_till_done()
    assert got == [None]


async def test_forecast_from_solar_sensors(hass: HomeAssistant) -> None:
    from custom_components.yaac.engine.series import SeriesRequest
    from custom_components.yaac.ha_io import HassIO

    now = dt_util.utcnow().replace(minute=0, second=0, microsecond=0)

    def iso(h: float) -> str:
        return (now + timedelta(hours=h)).isoformat()

    # Solcast: today + tomorrow sensors, half-hourly kW estimates
    hass.states.async_set("sensor.solcast_today", "5", {
        "detailedForecast": [{"period_start": iso(h / 2), "pv_estimate": 1.0} for h in range(4)],
        "detailedHourly": [{"period_start": iso(h), "pv_estimate": float(h)} for h in range(2)],
    })  # fmt: skip
    hass.states.async_set("sensor.solcast_tomorrow", "7", {
        "detailedHourly": [{"period_start": iso(h), "pv_estimate": float(h)} for h in range(2, 5)],
    })  # fmt: skip
    # Open-Meteo Solar Forecast: dict ISO time -> Wh per period (15 min)
    hass.states.async_set("sensor.om_today", "8000", {
        "wh_period": {iso(q / 4): 100.0 * q for q in range(8)},
    })  # fmt: skip
    got: list[Any] = []
    io = HassIO(hass)
    io.fetch_hourly(
        SeriesRequest(
            "sensor.solcast_today", "", "", 0, 4, more_entities=("sensor.solcast_tomorrow",)
        ),
        lambda v, o, *_: got.append(v),
    )
    io.fetch_hourly(
        SeriesRequest("sensor.solcast_today", "", "", 0, 4, attribute="detailedForecast"),
        lambda v, o, *_: got.append(v),
    )
    io.fetch_hourly(SeriesRequest("sensor.om_today", "", "", 0, 3), lambda v, o, *_: got.append(v))
    await hass.async_block_till_done()
    # wh_period: Wh per period, summed per hour
    assert got == [[0.0, 1.0, 2.0, 3.0], [1.0, 1.0], [600.0, 2200.0]]


async def test_forecast_weather_solar_correction(hass: HomeAssistant) -> None:
    from homeassistant.core import SupportsResponse

    from custom_components.yaac.engine.series import SeriesRequest
    from custom_components.yaac.ha_io import HassIO

    now = dt_util.utcnow().replace(minute=0, second=0, microsecond=0)
    fc = [
        {"datetime": (now + timedelta(hours=h)).isoformat(), "temperature": 20.0,
         "sun_irradiance": 100.0 * h}
        for h in range(0, 4)
    ]  # fmt: skip

    async def get_forecasts(call: Any) -> dict[str, Any]:
        return {"weather.dwd": {"forecast": fc}}

    hass.states.async_set("weather.dwd", "sunny")
    hass.services.async_register(
        "weather", "get_forecasts", get_forecasts, supports_response=SupportsResponse.ONLY
    )
    got: list[Any] = []
    req = SeriesRequest("weather.dwd", "temperature", "", 0, 3, "sun_irradiance", 0.0125)
    HassIO(hass).fetch_hourly(req, lambda v, o, *_: got.append((v, o)))
    await hass.async_block_till_done()
    assert got == [([20.0, 20.0, 20.0], [0.0, 1.25, 2.5])]


async def test_exposed_outputs_as_sensors(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][1]["expose"] = {
        "OUT": {"name": "YAAC Rampe", "unit": "°C"},
        "BUSY": {"name": "YAAC Busy"},
    }
    mgr.save(plan)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.yaac_rampe").state == "unavailable"  # plan stopped
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 42)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2))
    await hass.async_block_till_done()
    st = hass.states.get("sensor.yaac_rampe")
    assert (float(st.state), st.attributes["unit_of_measurement"], st.attributes["block_id"]) == (
        42.0,
        "°C",
        "r",
    )
    assert hass.states.get("binary_sensor.yaac_busy").state == "off"

    plan = {**ramp_plan(), "rev": mgr.get("ramp").data["rev"]}
    mgr.save(plan, plan["rev"])  # exposures removed
    await hass.async_block_till_done()
    assert hass.states.get("sensor.yaac_rampe") is None
    assert hass.states.get("binary_sensor.yaac_busy") is None


async def test_hand_controls_as_switch_and_number(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    plan = ramp_plan()
    plan["blocks"][1]["hand"] = {"OUT": {"on": False, "value": 5, "ha": True}}
    plan["blocks"][1]["hand"]["BUSY"] = {"on": False, "value": None, "ha": True}
    mgr.save(plan)
    mgr.set_enabled("ramp", True)
    await _set(hass, IN, 42)
    await hass.async_block_till_done()
    assert hass.states.get("switch.ramp_r_out_manual").state == "off"
    assert float(hass.states.get("number.ramp_r_out_manual_value").state) == 5.0
    assert hass.states.get("switch.ramp_r_busy_manual_value").state == "off"

    await hass.services.async_call(
        "number", "set_value", {"entity_id": "number.ramp_r_out_manual_value", "value": 17}, True
    )
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.ramp_r_out_manual"}, True
    )
    await hass.async_block_till_done()
    assert hass.states.get("switch.ramp_r_out_manual").state == "on"
    assert float(hass.states.get(OUT).state) == 17.0
    entry = dict(mgr.hand_state("ramp", "r", "OUT") or {})
    assert isinstance(entry.pop("since"), float)  # when it was set (hand_max_h)
    assert entry == {"on": True, "value": 17.0, "ha": True}

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.ramp_r_out_manual"}, True
    )
    await hass.async_block_till_done()
    assert float(hass.states.get(OUT).state) == 42.0


async def test_ws_hand(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "yaac/hand", "plan_id": "ramp", "block_id": "r", "port": "OUT",
         "on": True, "value": 33}
    )  # fmt: skip
    res = await client.receive_json()
    assert res["success"], res
    assert isinstance(res["result"]["hand"].pop("since"), float)  # when it was set (hand_max_h)
    assert res["result"] == {"rev": 2, "hand": {"on": True, "value": 33.0, "ha": False}}
    await hass.async_block_till_done()
    assert float(hass.states.get(OUT).state) == 33.0


async def test_snippets_crud_and_persist(
    hass: HomeAssistant, hass_ws_client: Any, hass_storage: dict
) -> None:
    entry = await _setup(hass)
    ws = await hass_ws_client(hass)
    snip = {
        "id": "s1",
        "name": "Manueller Eingriff",
        "blocks": [{"id": "a", "type": "TON", "x": 0, "y": 0, "params": {}}],
    }
    await ws.send_json({"id": 1, "type": "yaac/snippets/save", "snippet": snip})
    assert (await ws.receive_json())["success"]
    await ws.send_json({"id": 2, "type": "yaac/snippets/list"})
    res = [s for s in (await ws.receive_json())["result"] if not s.get("builtin")]
    assert [s["name"] for s in res] == ["Manueller Eingriff"] and res[0]["wires"] == []
    await ws.send_json(
        {"id": 3, "type": "yaac/snippets/save", "snippet": {**snip, "id": "s2", "blocks": []}}
    )
    assert not (await ws.receive_json())["success"]
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage["yaac.plans"]["data"]["snippets"][0]["id"] == "s1"
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 4, "type": "yaac/snippets/delete", "snippet_id": "s1"})
    assert (await ws.receive_json())["success"]
    await ws.send_json({"id": 5, "type": "yaac/snippets/list"})
    res = (await ws.receive_json())["result"]
    assert res and all(s["builtin"] and s["id"].startswith("builtin_") for s in res)
    builtin = res[0]
    await ws.send_json({"id": 6, "type": "yaac/snippets/delete", "snippet_id": builtin["id"]})
    assert (await ws.receive_json())["error"]["code"] == "builtin_snippet"
    keep = {k: builtin[k] for k in ("id", "name", "blocks", "wires")}
    await ws.send_json({"id": 7, "type": "yaac/snippets/save", "snippet": keep})
    assert (await ws.receive_json())["error"]["code"] == "builtin_snippet"


PASS_TYPE = {
    "id": "pass",
    "name": "Pass",
    "inputs": ["a"],
    "outputs": ["b"],
    "blocks": [
        {"id": "a", "type": "AREA_IN_REAL", "params": {"name": "in"}},
        {"id": "b", "type": "AREA_OUT_REAL", "params": {"name": "out"}},
    ],
    "wires": [{"from": ["a", "OUT"], "to": ["b", "IN"]}],
}


async def test_block_types_crud_impact_and_persist(
    hass: HomeAssistant, hass_ws_client: Any, hass_storage: dict
) -> None:
    entry = await _setup(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/types/save", "block_type": PASS_TYPE})
    res = await ws.receive_json()
    assert res["success"], res
    t = res["result"]
    assert t["rev"] == 1 and t["warnings"] == []
    assert t["ports"] == {
        "inputs": [{"id": "a", "label": "in", "type": "REAL"}],
        "outputs": [{"id": "b", "label": "out", "type": "REAL"}],
    }
    plan = {
        "id": "uses",
        "name": "Uses",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "u", "type": "USER:pass"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": OUT}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["u", "a"]},
            {"from": ["u", "b"], "to": ["o", "IN"]},
        ],
    }
    await ws.send_json({"id": 2, "type": "yaac/plans/save", "plan": plan})
    assert (await ws.receive_json())["success"]
    await ws.send_json({"id": 3, "type": "yaac/types/list"})
    [t] = (await ws.receive_json())["result"]
    assert t["used_by"] == {"plans": ["uses"], "types": []}
    broken = {**PASS_TYPE, "outputs": []}
    broken["blocks"] = [PASS_TYPE["blocks"][0], {"id": "n", "type": "NOT"}]
    broken["wires"] = []
    await ws.send_json({"id": 4, "type": "yaac/types/impact", "block_type": broken})
    impact = (await ws.receive_json())["result"]
    assert list(impact["plans"]) == ["uses"] and impact["types"] == {}
    await ws.send_json({"id": 5, "type": "yaac/types/save", "block_type": broken, "rev": 1})
    err = (await ws.receive_json())["error"]
    assert err["code"] == "type_impact" and list(err["impact"]["plans"]) == ["uses"]
    await ws.send_json({"id": 6, "type": "yaac/types/save", "block_type": PASS_TYPE, "rev": 0})
    assert (await ws.receive_json())["error"]["code"] == "conflict"
    await ws.send_json({"id": 7, "type": "yaac/types/delete", "type_id": "pass"})
    err = (await ws.receive_json())["error"]
    assert err["code"] == "invalid_plan" and "used by plan uses" in err["errors"][0]
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage["yaac.plans"]["data"]["types"][0]["id"] == "pass"
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 8, "type": "yaac/plans/delete", "plan_id": "uses"})
    assert (await ws.receive_json())["success"]
    await ws.send_json({"id": 9, "type": "yaac/types/delete", "type_id": "pass"})
    assert (await ws.receive_json())["success"]
    await ws.send_json({"id": 10, "type": "yaac/types/list"})
    assert (await ws.receive_json())["result"] == []


async def test_replay_websocket(hass: HomeAssistant, hass_ws_client: Any, monkeypatch: Any) -> None:
    """History comes from HassIO.samples (recorder); stubbed here, real path checked on the test HA."""
    from custom_components.yaac.ha_io import HassIO

    calls: list[tuple] = []

    async def fake_samples(
        self: Any, entity: str, attr: str, pt: Any, match: str, a: float, b: float
    ):
        calls.append((entity, attr, a, b))
        return [(a, 5.0), (a + 10, 15.0)]

    monkeypatch.setattr(HassIO, "samples", fake_samples)
    await _setup(hass)
    ws = await hass_ws_client(hass)
    plan = ramp_plan()
    await ws.send_json({"id": 1, "type": "yaac/replay", "plan": plan, "t0": 1000, "t1": 1100})
    res = await ws.receive_json()
    assert res["success"], res
    assert calls == [(IN, "", 1000.0, 1100.0)]
    assert res["result"]["series"]["i.OUT"] == [[1000.0, 5.0], [1010.0, 15.0]]
    assert res["result"]["writes"]["o"] == [[1000.0, 5.0], [1010.0, 15.0]]
    assert res["result"]["missing"] == []
    assert res["result"]["write_counts"] == {"o": 2} and res["result"]["truncated"] is False
    msg = {"id": 2, "type": "yaac/replay", "plan": plan, "t0": 1000, "t1": 1100}
    await ws.send_json({**msg, "inputs": {"i": [[900, 42]]}})
    res = await ws.receive_json()
    assert res["result"]["series"]["i.OUT"] == [[1000.0, 42.0]]
    assert len(calls) == 1
    await ws.send_json({"id": 3, "type": "yaac/replay", "plan_id": "nope", "t0": 0, "t1": 10})
    assert (await ws.receive_json())["error"]["code"] == "not_found"
    await ws.send_json({"id": 4, "type": "yaac/replay", "plan": plan, "t0": 10, "t1": 10})
    assert (await ws.receive_json())["error"]["code"] == "replay_failed"
    await ws.send_json(
        {"id": 5, "type": "yaac/replay", "plan": plan, "t0": 1000, "t1": 1100, "keys": ["o.IN"]}
        | {"max_seconds": 5}
    )
    res = await ws.receive_json()
    assert set(res["result"]["series"]) == {"o.IN"}  # only the requested series
    await ws.send_json({**msg, "id": 6, "max_seconds": 0.5})  # below the 1 s minimum
    assert (await ws.receive_json())["error"]["code"] == "invalid_format"
    # block type instances are replayed as their blocks; their outputs keep their names
    from custom_components.yaac.engine.composite import TypeDef

    mgr = _mgr(hass)
    mgr.types["pass"] = TypeDef.from_dict(
        {
            "id": "pass",
            "name": "Pass",
            "inputs": ["a"],
            "outputs": ["b"],
            "blocks": [
                {"id": "a", "type": "AREA_IN_REAL", "params": {"name": "a"}},
                {"id": "b", "type": "AREA_OUT_REAL", "params": {"name": "b"}},
            ],
            "wires": [{"from": ["a", "OUT"], "to": ["b", "IN"]}],
        }
    )
    inst = {
        **plan,
        "blocks": [plan["blocks"][0], {"id": "u", "type": "USER:pass"}, plan["blocks"][-1]],
        "wires": [
            {"from": [plan["blocks"][0]["id"], "OUT"], "to": ["u", "a"]},
            {"from": ["u", "b"], "to": [plan["blocks"][-1]["id"], "IN"]},
        ],
    }
    await ws.send_json({"id": 7, "type": "yaac/replay", "plan": inst, "t0": 1000, "t1": 1100})
    res = await ws.receive_json()
    assert res["success"], res
    assert res["result"]["series"]["u.b"] == [[1000.0, 5.0], [1010.0, 15.0]]
    assert res["result"]["writes"]["o"] == [[1000.0, 5.0], [1010.0, 15.0]]
    mgr.save(plan)
    assert not hass.states.get(OUT) or hass.states.get(OUT).state == "0.0"


async def test_load_sensor_updates_on_the_event_loop(hass: HomeAssistant) -> None:
    from homeassistant.helpers import entity_registry as er

    entry = MockConfigEntry(domain=DOMAIN)
    # registry entry of an existing installation: enabled, old (German) entity id
    er.async_get(hass).async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_load", suggested_object_id="yaac_rechenlast"
    )
    await _setup(hass, entry=entry)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=61))
    await hass.async_block_till_done()
    state = hass.states.get("sensor.yaac_rechenlast")
    assert state is not None and state.state not in ("unknown", "unavailable")
    assert "ramp" in state.attributes["plans"]
    assert state.attributes["friendly_name"] == "YAAC Compute load"


async def test_load_sensor_is_disabled_for_new_installations(hass: HomeAssistant) -> None:
    from homeassistant.helpers import entity_registry as er

    entry = await _setup(hass)
    ent = er.async_get(hass).async_get("sensor.yaac_compute_load")
    assert ent is not None and ent.unique_id == f"{entry.entry_id}_load"
    assert ent.disabled_by is er.RegistryEntryDisabler.INTEGRATION
    assert hass.states.get("sensor.yaac_compute_load") is None


async def test_stored_plan_with_blind_cfg_is_migrated(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    """A plan stored before format 4 with the former BLIND_CFG block loads, runs and reports v4."""
    hass_storage["yaac.plans"] = {
        "version": 1,
        "key": "yaac.plans",
        "data": {
            "plans": [
                {
                    "id": "blind",
                    "version": 3,
                    "enabled": True,
                    "blocks": [
                        {"id": "cfg", "type": "BLIND_CFG", "params": {"preset": "one_way_80"}}
                    ],
                    "wires": [],
                }
            ]
        },
    }
    await _setup(hass)
    state = _mgr(hass).get("blind")
    assert state.status == "running", state.error
    assert state.data["version"] == 4
    assert state.data["blocks"][0]["type"] == "CFG"
    assert state.data["blocks"][0]["params"] == {"kind": "blind", "preset": "one_way_80"}
    out = state.runtime.get_output("cfg")
    assert out["tilt_max"] == 100.0 and out["slat_deg_open"] == 0.0


async def test_block_type_params_roundtrip(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    typ = {
        "id": "lrn",
        "name": "Learn",
        "inputs": ["a"],
        "outputs": ["b"],
        "blocks": [
            {"id": "a", "type": "AREA_IN_REAL", "params": {"name": "in"}},
            {
                "id": "s",
                "type": "SETPOINT_LEARN",
                "params": {"step": 1.0},
                "tparams": {"step": "Step"},
            },
            {"id": "b", "type": "AREA_OUT_REAL", "params": {"name": "out"}},
        ],
        "wires": [
            {"from": ["a", "OUT"], "to": ["s", "ACT"]},
            {"from": ["s", "OFS"], "to": ["b", "IN"]},
        ],
    }
    await ws.send_json({"id": 1, "type": "yaac/types/save", "block_type": typ})
    res = await ws.receive_json()
    assert res["success"], res
    assert res["result"]["params"] == [
        {"id": "@s.step", "block": "s", "param": "step", "label": "Step"}
    ]
    assert res["result"]["blocks"][1]["tparams"] == {"step": "Step"}
    block = {"id": "u", "type": "USER:lrn", "params": {"@s.step": 0.25}}
    plan = {"id": "tp", "name": "TP", "blocks": [block]}
    await ws.send_json({"id": 2, "type": "yaac/plans/save", "plan": plan})
    assert (await ws.receive_json())["success"]
    block["params"] = {"@s.step": 0}  # the inner block rejects it
    await ws.send_json({"id": 3, "type": "yaac/plans/save", "plan": plan, "rev": 1})
    err = (await ws.receive_json())["error"]
    assert err["code"] == "invalid_plan" and "step must be > 0" in " ".join(err["errors"])
    await ws.send_json({"id": 4, "type": "yaac/types/list"})
    [t] = (await ws.receive_json())["result"]
    assert t["blocks"][1]["tparams"] == {"step": "Step"}
    await ws.send_json({"id": 5, "type": "yaac/plans/get", "plan_id": "tp"})
    got = (await ws.receive_json())["result"]["plan"]
    assert got["blocks"][0]["params"] == {"@s.step": 0.25}
