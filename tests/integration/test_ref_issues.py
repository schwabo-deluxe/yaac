"""Repair issue for a plan that reads a reference no running plan publishes."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from test_init import IN, OUT, _mgr, _setup

from custom_components.yaac.const import DOMAIN

ISSUE = "ref_korr"


def _publisher() -> dict[str, Any]:
    return {
        "id": "glob", "name": "Correction", "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": IN}},
            {"id": "ro", "type": "REF_OUT_REAL", "params": {"name": "korr"}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}],
    }  # fmt: skip


def _reader(pid: str, name: str) -> dict[str, Any]:
    return {
        "id": pid, "name": name, "enabled": True,
        "blocks": [
            {"id": "ri", "type": "REF_IN_REAL", "params": {"name": "korr"}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": OUT}},
        ],
        "wires": [{"from": ["ri", "OUT"], "to": ["o", "IN"]}],
    }  # fmt: skip


def _issue(hass: HomeAssistant) -> ir.IssueEntry | None:
    return ir.async_get(hass).async_get_issue(DOMAIN, ISSUE)


async def test_issue_while_the_publisher_does_not_run(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_publisher())
    mgr.set_enabled("glob", True)
    mgr.save(_reader("r1", "Living room"))
    mgr.set_enabled("r1", True)
    mgr.save(_reader("r2", "Kitchen"))
    mgr.set_enabled("r2", True)
    await hass.async_block_till_done()
    assert _issue(hass) is None
    mgr.set_enabled("glob", False)
    await hass.async_block_till_done()
    issue = _issue(hass)
    assert issue is not None
    assert (issue.severity, issue.translation_key) == (ir.IssueSeverity.WARNING, "ref_disabled")
    assert not issue.is_fixable
    placeholders = issue.translation_placeholders
    assert placeholders["name"] == "korr" and placeholders["publisher"] == "Correction"
    assert set(placeholders["plans"].split(", ")) == {"Living room", "Kitchen"}
    mgr.set_enabled("r1", False)  # one reader less: the issue names the other
    await hass.async_block_till_done()
    issue = _issue(hass)
    assert issue is not None and issue.translation_placeholders["plans"] == "Kitchen"
    mgr.set_enabled("glob", True)  # the publisher runs again
    await hass.async_block_till_done()
    assert _issue(hass) is None


async def test_issue_without_publisher_and_it_goes_with_the_reader(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_reader("r1", "Living room"))
    mgr.set_enabled("r1", True)
    await hass.async_block_till_done()
    issue = _issue(hass)
    assert issue is not None and issue.translation_key == "ref_no_publisher"
    mgr.delete("r1")
    await hass.async_block_till_done()
    assert _issue(hass) is None


async def test_no_issue_while_starting_and_it_goes_on_unload(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(_reader("r1", "Living room"))
    mgr.set_enabled("r1", True)
    await hass.async_block_till_done()
    assert _issue(hass) is not None
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert _issue(hass) is None
