"""Event log in HA: persistence (throttled save, flush), write context and logbook texts."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.const import EVENT_HOMEASSISTANT_FINAL_WRITE, EVENT_HOMEASSISTANT_STOP
from homeassistant.core import Event, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, OUT, _mgr, _set, _setup, ramp_plan

from custom_components.yaac import logbook
from custom_components.yaac.engine.eventlog import MAX_ENTRIES
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.events import SAVE_DELAY
from custom_components.yaac.ha_io import EVENT_WRITE, HassIO

KEY = "yaac.plans.events"


async def _running(hass: HomeAssistant) -> Any:
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    return mgr


def _stored(entries: list[dict[str, Any]], seq: int | None = None) -> dict[str, Any]:
    data = {"entries": entries, "counters": {"plans": {"ramp": {"total": 7, "buckets": {}}}}}
    if seq is not None:
        data["seq"] = seq
    return {"version": 1, "key": KEY, "data": data}


async def test_log_restored_after_restart_and_capped(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    old = [{"seq": i, "ts": 0, "kind": "write", "plan": "ramp"} for i in range(1, 2501)]
    hass_storage[KEY] = _stored(old)
    await _setup(hass)
    log = _mgr(hass).log
    assert len(log.entries) == MAX_ENTRIES and log.entries[0]["seq"] == 501
    assert log.counts_for_plan("ramp")["total"] == 7
    await _running(hass)
    assert log.entries[-1]["seq"] > 2500  # numbering goes on


async def test_save_is_throttled(hass: HomeAssistant, hass_storage: dict, freezer: Any) -> None:
    entry = await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 5)
    assert KEY not in hass_storage  # no save per event
    freezer.tick(timedelta(seconds=SAVE_DELAY / 2))
    async_fire_time_changed(hass)
    await _set(hass, IN, 6)  # does not push the save back
    await hass.async_block_till_done()
    assert KEY not in hass_storage
    freezer.tick(timedelta(seconds=SAVE_DELAY / 2 + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    saved = hass_storage[KEY]["data"]
    assert [e["new"] for e in saved["entries"] if e["kind"] == "write"] == [
        5.0,
        6.0,
    ]  # OUT already 0 at start
    assert saved["counters"]["plans"]["ramp"]["total"] == 2
    # nothing new: no further save; unload writes pending entries at once
    del hass_storage[KEY]
    freezer.tick(timedelta(seconds=SAVE_DELAY + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert KEY not in hass_storage
    await _set(hass, IN, 7)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage[KEY]["data"]["entries"][-1]["new"] == 7.0


async def test_flush_on_stop(hass: HomeAssistant, hass_storage: dict) -> None:
    await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 9)
    assert KEY not in hass_storage
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STOP)
    await hass.async_block_till_done()
    hass.bus.async_fire(EVENT_HOMEASSISTANT_FINAL_WRITE)
    await hass.async_block_till_done()
    assert hass_storage[KEY]["data"]["entries"][-1]["new"] == 9.0


async def test_unload_without_new_entries_does_not_write(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    hass_storage[KEY] = _stored([{"seq": 1, "ts": 0, "kind": "plan"}], seq=1)
    entry = await _setup(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage[KEY]["data"]["seq"] == 1  # untouched


async def test_write_context_links_state_change_to_yaac_event(hass: HomeAssistant) -> None:
    await _setup(hass)
    events: list[Event] = []
    hass.bus.async_listen(EVENT_WRITE, events.append)
    await _set(hass, IN, 12)
    await _running(hass)
    assert len(events) == 1
    assert events[0].data == {
        "plan_id": "ramp", "plan": "Ramp", "block": "o", "trigger": "start",
        "target": OUT, "value": 12.0,
    }  # fmt: skip
    state = hass.states.get(OUT)
    assert float(state.state) == 12.0
    assert state.context.id == events[0].context.id  # logbook: "triggered by" the YAAC event


async def test_failed_write_reported_back(hass: HomeAssistant) -> None:
    async def boom(_call: Any) -> None:
        raise HomeAssistantError("device offline")

    hass.services.async_register("climate", "set_temperature", boom)
    hass.states.async_set("climate.t", "heat", {"min_temp": 5, "max_temp": 30})
    errors: list[str] = []
    io = HassIO(hass)
    io.write("climate.t", "", PortType.REAL, 20, errors.append)
    await hass.async_block_till_done()
    io.write("sensor.nope", "", PortType.REAL, 1, errors.append)
    io.write("sensor.nope", "", PortType.REAL, 1)  # without callback: only logged
    assert errors == [
        "climate.set_temperature: device offline",
        "no service to write 1 to sensor.nope",
    ]


async def test_failed_write_in_event_log(hass: HomeAssistant) -> None:
    await _setup(hass, options={"dev_only_test_entities": False})
    mgr = _mgr(hass)

    async def boom(_call: Any) -> None:
        raise HomeAssistantError("device offline")

    hass.services.async_register("climate", "set_temperature", boom)
    hass.states.async_set("climate.t", "heat", {"min_temp": 5, "max_temp": 30})
    mgr.save(ramp_plan(out="climate.t"))
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    failed = mgr.log.query(kind="write_failed")
    assert [(e["entity"], e["text"]) for e in failed] == [
        ("climate.t", "climate.set_temperature: device offline")
    ]


def _describe(hass: HomeAssistant) -> Any:
    found: dict[tuple[str, str], Any] = {}
    logbook.async_describe_events(hass, lambda d, e, fn: found.__setitem__((d, e), fn))
    return found[("yaac", EVENT_WRITE)]


async def test_logbook_message_en_de(hass: HomeAssistant) -> None:
    describe = _describe(hass)
    data = {"plan_id": "ramp", "plan": "Ramp", "trigger": f"entity:{IN}", "target": OUT, "value": 4}
    event = Event(EVENT_WRITE, data)
    assert describe(event) == {
        "name": "YAAC",
        "message": f'plan "Ramp" wrote 4 to {OUT} ({IN} changed)',
    }
    hass.config.language = "de"
    assert (
        describe(Event(EVENT_WRITE, {**data, "value": True, "trigger": "timer:r"}))["message"]
        == f"Plan „Ramp“ schrieb an nach {OUT} (Timer r)"
    )
    hass.config.language = "fr"  # falls back to English
    assert describe(Event(EVENT_WRITE, {"value": False, "trigger": "odd"}))["message"] == (
        'plan "?" wrote off to ? (odd)'
    )


async def test_logbook_shows_data_as_compact_json(hass: HomeAssistant) -> None:
    describe = _describe(hass)
    base = {"plan": "Scenes", "target": "light.lamp", "trigger": "start"}
    scene = {"rgb_color": [255, 120, 0], "brightness_pct": 20, "effect": "Kerze ä"}
    assert describe(Event(EVENT_WRITE, {**base, "value": scene}))["message"] == (
        'plan "Scenes" wrote {"rgb_color": [255, 120, 0], "brightness_pct": 20, '
        '"effect": "Kerze ä"} to light.lamp (plan start)'
    )
    long = describe(Event(EVENT_WRITE, {**base, "value": {"x": "a" * 200}}))["message"]
    shown = long.removeprefix('plan "Scenes" wrote ').removesuffix(" to light.lamp (plan start)")
    assert len(shown) == 120 and shown.startswith('{"x": "aaa') and shown.endswith("…")
    assert "wrote [1, 2] to" in describe(Event(EVENT_WRITE, {**base, "value": [1, 2]}))["message"]


async def test_data_write_without_entity_names_the_action(hass: HomeAssistant) -> None:
    calls: list[dict[str, Any]] = []

    async def notify(call: Any) -> None:
        calls.append(dict(call.data))

    hass.services.async_register("notify", "phone", notify)
    events: list[Event] = []
    hass.bus.async_listen(EVENT_WRITE, events.append)
    HassIO(hass).write("", "notify.phone", PortType.DATA, {"message": "hi"}, origin={"plan": "P"})
    await hass.async_block_till_done()
    assert calls == [{"message": "hi"}]
    assert events[0].data == {"plan": "P", "target": "notify.phone", "value": {"message": "hi"}}
    assert events[0].context.id is not None
    assert _describe(hass)(events[0])["message"].startswith(
        'plan "P" wrote {"message": "hi"} to notify.phone'
    )


def test_logbook_texts_complete() -> None:
    import string

    en, de = logbook.TEXTS["en"], logbook.TEXTS["de"]
    assert en.keys() == de.keys()
    for key in en:
        fields = {f for _, f, _, _ in string.Formatter().parse(en[key]) if f}
        assert fields == {f for _, f, _, _ in string.Formatter().parse(de[key]) if f}, key


async def test_subscribe_reports_and_age(hass: HomeAssistant) -> None:
    """``reports=True`` also calls back when the same value is written again (last_reported);
    ``age`` is the time since the last report."""
    hass.states.async_set("sensor.gust", "12")
    io = HassIO(hass)
    plain: list[int] = []
    with_reports: list[int] = []
    unsub = io.subscribe("sensor.gust", lambda: plain.append(1))
    unsub_r = io.subscribe("sensor.gust", lambda: with_reports.append(1), reports=True)
    hass.states.async_set("sensor.gust", "12")  # unchanged: a report
    await hass.async_block_till_done()
    assert (plain, with_reports) == ([], [1])
    hass.states.async_set("sensor.gust", "14")
    await hass.async_block_till_done()
    assert (plain, with_reports) == ([1], [1, 1])
    age = io.age("sensor.gust")
    assert age is not None and 0 <= age < 5
    assert io.age("sensor.none") is None
    unsub()
    unsub_r()
    hass.states.async_set("sensor.gust", "14")
    await hass.async_block_till_done()
    assert with_reports == [1, 1]
