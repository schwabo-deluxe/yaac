"""Repair issues: plans that stopped with an error or run their last working version, and the
questions of ASK blocks with the repair channel (their fix flow is in ``repairs.py``)."""

from __future__ import annotations

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .data import YaacData
from .engine import ask
from .ha_io import create_ask_issue

_SEVERITY = {"error": ir.IssueSeverity.ERROR, "fallback": ir.IssueSeverity.WARNING}


def issue_id(plan_id: str) -> str:
    return f"plan_{plan_id}"


@callback
def async_sync_issues(hass: HomeAssistant, data: YaacData) -> None:
    """One issue per plan in ``error`` or ``fallback``; the others have none."""
    wanted: set[str] = set()
    for state in data.manager.plans.values():
        severity = _SEVERITY.get(state.status)
        if severity is None:
            continue
        wanted.add(state.id)
        ir.async_create_issue(
            hass,
            DOMAIN,
            issue_id(state.id),
            is_fixable=False,
            severity=severity,
            translation_key=f"plan_{state.status}",
            translation_placeholders={
                "plan": str(state.data.get("name") or state.id),
                "error": state.error or "?",
                "rev": str(state.data.get("rev", "?")),
                "fallback_rev": str(state.fallback_rev if state.fallback_rev is not None else "?"),
            },
        )
    for plan_id in data.issues - wanted:
        ir.async_delete_issue(hass, DOMAIN, issue_id(plan_id))
    data.issues = wanted
    async_sync_questions(hass, data)


@callback
def async_sync_questions(hass: HomeAssistant, data: YaacData) -> None:
    """The open questions of the running plans keep (or after a restart get back) their repair
    issue; every other ASK issue goes (answered while stopped, plan disabled or deleted, block
    removed). Not while the plans are stopped (start-up, shutdown): the issues outlive a
    restart."""
    if not data.manager.started:
        return
    wanted = data.manager.open_questions()
    registry = ir.async_get(hass)
    for key, issue in wanted.items():
        found = registry.async_get_issue(DOMAIN, key)
        if found is None or (found.data or {}).get("nonce") != issue["nonce"]:
            create_ask_issue(hass, key, issue)
    for domain, key in list(registry.issues):
        if domain == DOMAIN and key.startswith(ask.ISSUE_PREFIX) and key not in wanted:
            ir.async_delete_issue(hass, DOMAIN, key)


@callback
def async_clear_issues(hass: HomeAssistant, data: YaacData) -> None:
    for plan_id in data.issues:
        ir.async_delete_issue(hass, DOMAIN, issue_id(plan_id))
    data.issues = set()
