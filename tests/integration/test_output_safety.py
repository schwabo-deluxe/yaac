"""Safe outputs in a real (test) Home Assistant: a target that is unavailable gets its value when it
is back (HA skips unavailable entities without an error), the check after a write raises a repair
issue, a value on stop."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import SW, _mgr, _setup

from custom_components.yaac.const import CONF_DEV_ONLY, DOMAIN

HEATER = "switch.heater"
ISSUE = "verify_relay_o"


def _plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "relay",
        "name": "Relay",
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": HEATER, **params}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["o", "IN"]}],
    }


def _record(hass: HomeAssistant, follow: bool) -> list[tuple[str, str]]:
    """Fake switch actions: they record the call; ``follow`` makes the state follow."""
    calls: list[tuple[str, str]] = []

    def handler(name: str):  # type: ignore[no-untyped-def]
        async def run(call: ServiceCall) -> None:
            entity = call.data["entity_id"]
            calls.append((name, entity))
            if follow:
                hass.states.async_set(entity, "on" if name == "turn_on" else "off")

        return run

    for name in ("turn_on", "turn_off"):
        hass.services.async_register("switch", name, handler(name))
    return calls


async def _tick(hass: HomeAssistant, freezer: Any, seconds: int) -> None:
    for _ in range(seconds):
        freezer.tick(timedelta(seconds=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()


async def _flip(hass: HomeAssistant, state: str) -> None:
    await hass.services.async_call(
        "input_boolean", f"turn_{state}", {"entity_id": SW}, blocking=True
    )
    await hass.async_block_till_done()


async def test_write_to_an_unavailable_entity_waits_and_goes_out_when_it_is_back(
    hass: HomeAssistant, freezer: Any
) -> None:
    await _setup(hass, {CONF_DEV_ONLY: False})
    calls = _record(hass, follow=True)
    hass.states.async_set(HEATER, "unavailable")
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(fallback=False))
    mgr.set_enabled("relay", True)
    await hass.async_block_till_done()
    assert calls == []  # HA would skip the unavailable entity without an error
    pending = mgr.log.query(kind="write_failed")
    assert [e["text"] for e in pending] == ["target unavailable: pending"]
    await _tick(hass, freezer, 30)
    assert calls == []
    hass.states.async_set(HEATER, "off")  # back: the state change sends the value
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]
    assert hass.states.get(HEATER).state == "on"  # type: ignore[union-attr]


async def test_pending_write_is_sent_by_the_timer_too(hass: HomeAssistant, freezer: Any) -> None:
    await _setup(hass, {CONF_DEV_ONLY: False})
    calls = _record(hass, follow=False)
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(fallback=False))  # no state for the heater: it does not exist yet
    mgr.set_enabled("relay", True)
    await hass.async_block_till_done()
    assert calls == []
    hass.states.async_set(HEATER, "off")
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]


async def test_entity_that_does_not_follow_raises_a_repair_issue_and_it_goes_again(
    hass: HomeAssistant, freezer: Any
) -> None:
    await _setup(hass, {CONF_DEV_ONLY: False})
    calls = _record(hass, follow=False)  # the device ignores the command
    hass.states.async_set(HEATER, "off")
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(fallback=False, verify_s=10))
    mgr.set_enabled("relay", True)
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]
    registry = ir.async_get(hass)
    await _tick(hass, freezer, 11)
    assert calls == [("turn_on", HEATER)] * 2  # written once more
    assert registry.async_get_issue(DOMAIN, ISSUE) is None
    await _tick(hass, freezer, 11)
    issue = registry.async_get_issue(DOMAIN, ISSUE)
    assert issue is not None and issue.translation_key == "verify_failed"
    assert not issue.is_fixable
    placeholders = issue.translation_placeholders
    assert placeholders["entity"] == HEATER and placeholders["shown"] == "off"
    assert placeholders["plan"] == "Relay" and placeholders["block"] == "o"
    hass.states.async_set(HEATER, "on")  # the device follows now
    await _flip(hass, "off")
    await _tick(hass, freezer, 25)  # off is written (and ignored), then on again
    await _flip(hass, "on")
    await _tick(hass, freezer, 12)
    assert registry.async_get_issue(DOMAIN, ISSUE) is None
    mgr.set_enabled("relay", False)
    await hass.async_block_till_done()
    assert registry.async_get_issue(DOMAIN, ISSUE) is None


async def test_verify_issue_goes_when_the_plan_is_disabled(
    hass: HomeAssistant, freezer: Any
) -> None:
    await _setup(hass, {CONF_DEV_ONLY: False})
    _record(hass, follow=False)
    hass.states.async_set(HEATER, "off")
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(fallback=False, verify_s=5))
    mgr.set_enabled("relay", True)
    await _tick(hass, freezer, 12)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is not None
    mgr.set_enabled("relay", False)
    await hass.async_block_till_done()
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


async def test_on_stop_is_written_when_the_plan_is_disabled_and_not_on_a_save(
    hass: HomeAssistant,
) -> None:
    await _setup(hass, {CONF_DEV_ONLY: False})
    calls = _record(hass, follow=True)
    hass.states.async_set(HEATER, "off")
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(on_stop=False))
    mgr.set_enabled("relay", True)
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]
    rev = mgr.get("relay").data["rev"]
    mgr.save({**_plan(on_stop=False, fallback_after_s=60), "enabled": True}, rev)  # restart
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]
    mgr.set_enabled("relay", False)
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER), ("turn_off", HEATER)]
    assert hass.states.get(HEATER).state == "off"  # type: ignore[union-attr]


async def test_on_stop_is_written_on_unload(hass: HomeAssistant) -> None:
    entry = await _setup(hass, {CONF_DEV_ONLY: False})
    calls = _record(hass, follow=True)
    hass.states.async_set(HEATER, "off")
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_plan(on_stop=False))
    mgr.set_enabled("relay", True)
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER)]
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert calls == [("turn_on", HEATER), ("turn_off", HEATER)]


def _blind_plan(plan_id: str, cover: str, safe: bool) -> dict[str, Any]:
    wires = [
        {"from": ["w", "OUT"], "to": ["k", "IN"]},
        {"from": ["k", "OUT"], "to": ["o", "IN"]},
    ]
    if safe:
        wires.append({"from": ["w", "OUT"], "to": ["o", "SAFE"]})
    return {
        "id": plan_id,
        "name": plan_id,
        "blocks": [
            {"id": "w", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {"id": "k", "type": "B2R", "params": {}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": cover, "repeat_s": 60}},
        ],
        "wires": wires,
    }


async def test_safe_cover_output_moves_the_cover_at_the_plan_start(
    hass: HomeAssistant, freezer: Any
) -> None:
    """H7: a plan start never moves a cover, except with SAFE true (the wind guard); repeat_s
    drives it again when it was moved away."""
    await _setup(hass, {CONF_DEV_ONLY: False})
    positions: list[tuple[str, int]] = []

    async def set_position(call: ServiceCall) -> None:
        entity, position = call.data["entity_id"], call.data["position"]
        positions.append((entity, position))
        hass.states.async_set(entity, "open", {"current_position": position})

    hass.services.async_register("cover", "set_cover_position", set_position)
    for cover in ("cover.safe", "cover.plain"):
        hass.states.async_set(cover, "closed", {"current_position": 0})
    await _flip(hass, "on")
    mgr = _mgr(hass)
    mgr.save(_blind_plan("plain", "cover.plain", safe=False))
    mgr.set_enabled("plain", True)
    mgr.save(_blind_plan("safe", "cover.safe", safe=True))
    mgr.set_enabled("safe", True)
    await hass.async_block_till_done()
    assert positions == [("cover.safe", 1)]  # only the one with SAFE moves at its start
    hass.states.async_set("cover.safe", "open", {"current_position": 50})  # moved by hand
    await _tick(hass, freezer, 61)
    assert positions == [("cover.safe", 1), ("cover.safe", 1)]
    await _flip(hass, "off")  # the wind is over: back to the normal rules
    await _tick(hass, freezer, 300)
    assert [p for p in positions if p[0] == "cover.safe"][-1] == ("cover.safe", 0)
