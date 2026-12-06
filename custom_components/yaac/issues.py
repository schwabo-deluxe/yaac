"""Repair issues: plans that stopped with an error or run their last working version, plans
that read a reference no running plan publishes, and the questions of ASK blocks with the repair
channel (their fix flow is in ``repairs.py``)."""

from __future__ import annotations

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .data import YaacData
from .engine import ask
from .engine.ref_deps import RefProblem
from .ha_io import create_ask_issue

#: translation key of the "entity does not follow" issue
VERIFY_KEY = "verify_failed"
_SEVERITY = {"error": ir.IssueSeverity.ERROR, "fallback": ir.IssueSeverity.WARNING}


def issue_id(plan_id: str) -> str:
    return f"plan_{plan_id}"


def ref_issue_id(name: str) -> str:
    return f"ref_{name}"


def verify_issue_id(plan_id: str, block_id: str) -> str:
    return f"verify_{plan_id}_{block_id}"


def _names(pairs: tuple[tuple[str, str], ...]) -> str:
    return ", ".join(name for _id, name in pairs) or "-"


@callback
def async_sync_ref_issues(hass: HomeAssistant, data: YaacData) -> None:
    """One issue per reference that enabled plans read and no running plan publishes (its
    publisher is disabled, stopped or failed, or there is none); it goes when it runs again.
    Not while the plans start (a publisher may come later in the order)."""
    manager = data.manager
    if not manager.started or manager.starting:
        return
    problems: dict[str, RefProblem] = {p.name: p for p in manager.ref_problems()}
    for name, problem in problems.items():
        ir.async_create_issue(
            hass,
            DOMAIN,
            ref_issue_id(name),
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=f"ref_{problem.reason}",
            translation_placeholders={
                "name": name,
                "plans": _names(problem.readers),
                "publisher": _names(problem.publishers),
            },
        )
    for name in data.ref_issues - set(problems):
        ir.async_delete_issue(hass, DOMAIN, ref_issue_id(name))
    data.ref_issues = set(problems)


@callback
def async_sync_central_issues(hass: HomeAssistant, data: YaacData) -> None:
    """One issue per central block whose plan is enabled but does not run, and per link to a
    block that does not exist; they go when the plan runs / the target is back."""
    manager = data.manager
    if not manager.started or manager.starting:
        return
    problems = {central_issue_id(p.issue_key): p for p in manager.central_problems()}
    for key, p in problems.items():
        ir.async_create_issue(
            hass,
            DOMAIN,
            key,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=f"central_{p.reason}",
            translation_placeholders={
                "plan": p.plan_name,
                "block": p.block_id,
                **({"target": p.detail} if p.detail else {}),
            },
        )
    for key in data.central_issues - set(problems):
        ir.async_delete_issue(hass, DOMAIN, key)
    data.central_issues = set(problems)


def central_issue_id(key: str) -> str:
    return f"central_{key}"


@callback
def async_sync_verify_issues(hass: HomeAssistant, data: YaacData) -> None:
    """One issue per OUT block whose entity does not show what the block wrote (``verify_s``,
    after a second write); it goes when the entity follows again or the plan stops."""
    problems = {
        verify_issue_id(p["plan_id"], p["block"]): p for p in data.manager.verify_problems()
    }
    for key, problem in problems.items():
        ir.async_create_issue(
            hass,
            DOMAIN,
            key,
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=VERIFY_KEY,
            translation_placeholders={
                "plan": problem["plan"],
                "block": problem["block"],
                "entity": problem["entity"],
                "wanted": problem["wanted"],
                "shown": problem["shown"],
            },
        )
    for key in data.verify_issues - set(problems):
        ir.async_delete_issue(hass, DOMAIN, key)
    data.verify_issues = set(problems)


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
    async_sync_ref_issues(hass, data)
    async_sync_central_issues(hass, data)
    async_sync_verify_issues(hass, data)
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
    for name in data.ref_issues:
        ir.async_delete_issue(hass, DOMAIN, ref_issue_id(name))
    data.ref_issues = set()
    for key in data.central_issues:
        ir.async_delete_issue(hass, DOMAIN, key)
    data.central_issues = set()
    for key in data.verify_issues:
        ir.async_delete_issue(hass, DOMAIN, key)
    data.verify_issues = set()
