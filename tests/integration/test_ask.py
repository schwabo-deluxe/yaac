"""Question block ASK in Home Assistant: notify actions, Companion app answers, repair issues."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import async_mock_service
from test_init import SW, _mgr, _setup

from custom_components.yaac.const import CONF_DEV_ONLY, DOMAIN
from custom_components.yaac.engine import ask

ISSUE = "ask_ask__q"


def ask_plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "ask",
        "name": "Ask",
        "enabled": True,
        "blocks": [
            {"id": "t", "type": "IN_BOOL", "params": {"entity_id": SW}},
            {
                "id": "q",
                "type": "ASK",
                "params": {
                    "service": "notify.mobile_app_phone",
                    "message": "Privacy off?",
                    **params,
                },
            },
        ],
        "wires": [{"from": ["t", "OUT"], "to": ["q", "TRIG"]}],
    }


def _out(hass: HomeAssistant, port: str) -> Any:
    rt = _mgr(hass).get("ask").runtime
    assert rt is not None
    return rt.get_output("q", port)


async def _ask(hass: HomeAssistant, **params: Any) -> list[ServiceCall]:
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    await _setup(hass, options={CONF_DEV_ONLY: False})
    _mgr(hass).save(ask_plan(**params))
    _mgr(hass).set_enabled("ask", True)
    await hass.async_block_till_done()
    await hass.services.async_call("input_boolean", "turn_on", {"entity_id": SW}, blocking=True)
    await hass.async_block_till_done()
    return calls


async def test_push_question_and_companion_answer(hass: HomeAssistant) -> None:
    calls = await _ask(hass, title="Morning")
    assert len(calls) == 1
    data = calls[0].data
    assert data["message"] == "Privacy off?" and data["title"] == "Morning"
    assert [a["title"] for a in data["data"]["actions"]] == ["Yes", "No"]
    assert _out(hass, "OPEN") is True
    hass.bus.async_fire(ask.EVENT, {"action": "YAAC:other:q:x:YES"})  # another block
    await hass.async_block_till_done()
    assert _out(hass, "OPEN") is True
    hass.bus.async_fire(ask.EVENT, {"action": data["data"]["actions"][0]["action"]})
    await hass.async_block_till_done()
    assert _out(hass, "ANSWER") == "yes" and _out(hass, "OPEN") is False
    assert calls[-1].data["message"] == ask.CLEAR
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


async def test_repair_question_answered_in_the_fix_flow(
    hass: HomeAssistant, hass_client: Any
) -> None:
    await async_setup_component(hass, "repairs", {})
    calls = await _ask(
        hass, channel="both", alt_label="Later", alt2_label="Much later", alt3_label="Never"
    )
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE)
    assert issue is not None and issue.is_fixable and issue.is_persistent
    assert issue.translation_key == "ask" and issue.severity == ir.IssueSeverity.WARNING
    client = await hass_client()
    resp = await client.post("/api/repairs/issues/fix", json={"handler": DOMAIN, "issue_id": ISSUE})
    assert resp.status == 200
    flow = await resp.json()
    assert flow["type"] == "menu"
    assert flow["menu_options"] == {
        "yes": "Yes",
        "no": "No",
        "alt": "Later",
        "alt2": "Much later",
        "alt3": "Never",
    }
    assert flow["description_placeholders"]["message"] == "Privacy off?"
    resp = await client.post(
        f"/api/repairs/issues/fix/{flow['flow_id']}", json={"next_step_id": "alt3"}
    )
    assert resp.status == 200 and (await resp.json())["type"] == "create_entry"
    await hass.async_block_till_done()
    assert _out(hass, "ANSWER") == "alt3"
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None
    assert calls[-1].data["message"] == ask.CLEAR  # the phone question goes too


async def test_issue_goes_with_the_plan_and_is_kept_while_open(hass: HomeAssistant) -> None:
    await _ask(hass, channel="repair", service="")
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is not None
    # a stale ASK issue (block gone while HA was down) is removed at the next sync
    ir.async_create_issue(
        hass,
        DOMAIN,
        "ask_gone__q",
        is_fixable=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key="ask",
        translation_placeholders={"title": "", "message": "x"},
    )
    _mgr(hass).set_enabled("ask", False)
    await hass.async_block_till_done()
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None
    assert ir.async_get(hass).async_get_issue(DOMAIN, "ask_gone__q") is None
