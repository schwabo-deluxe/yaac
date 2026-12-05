"""Health features of the HA layer: push notification when a plan goes to error or fallback
(option, default off) and the repair issue "plan store empty, backup available".

The heartbeat sensor is in ``sensor.py``; the blueprint
``blueprints/automation/yaac/yaac_watchdog.yaml`` in the repository watches it.
"""

from __future__ import annotations

import json
import logging
from collections.abc import Mapping
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from .const import CONF_NOTIFY, CONF_NOTIFY_SERVICES, DOMAIN
from .engine import backup

if TYPE_CHECKING:
    from .data import YaacData

_LOGGER = logging.getLogger(__name__)

STORE_ISSUE_ID = "store_empty_backup"
_PROBLEM = ("error", "fallback")

#: notification texts (English primary, German secondary; chosen by the HA language)
MESSAGES: dict[str, dict[str, str]] = {
    "en": {
        "title": "YAAC: plan {plan} {state}",
        "error": "The plan {plan} stopped with an error: {error}",
        "fallback": "The plan {plan} runs its last working version: {error}",
        "error_state": "stopped",
        "fallback_state": "runs the last working version",
    },
    "de": {
        "title": "YAAC: Plan {plan} {state}",
        "error": "Der Plan {plan} wurde mit einem Fehler gestoppt: {error}",
        "fallback": "Der Plan {plan} läuft mit seiner letzten funktionierenden Version: {error}",
        "error_state": "gestoppt",
        "fallback_state": "läuft mit der letzten Version",
    },
}


def notify_services(options: Mapping[str, Any]) -> list[str]:
    """Notify service names of the option (``notify.`` prefix optional)."""
    raw = options.get(CONF_NOTIFY_SERVICES) or []
    if isinstance(raw, str):
        raw = [raw]
    return [s.strip().removeprefix("notify.") for s in map(str, raw) if s.strip()]


def message(language: str, plan: str, status: str, error: str) -> tuple[str, str]:
    """(title, message) of the notification in the HA language (German or English)."""
    texts = MESSAGES["de" if language.lower().startswith("de") else "en"]
    return (
        texts["title"].format(plan=plan, state=texts[f"{status}_state"]),
        texts[status].format(plan=plan, error=error or "?"),
    )


@callback
def async_notify_plan_problems(
    hass: HomeAssistant, data: YaacData, options: Mapping[str, Any]
) -> None:
    """One notification when a plan changes into error or fallback (not repeated while it
    stays there). Off by default (option); no service chosen: nothing is sent."""
    last = data.notified
    current = {pid: s.status for pid, s in data.manager.plans.items()}
    for pid in list(last):
        if pid not in current:
            del last[pid]
    for pid, status in current.items():
        before = last.get(pid)
        last[pid] = status
        if status not in _PROBLEM or before == status:
            continue
        if not options.get(CONF_NOTIFY, False):
            continue
        state = data.manager.plans[pid]
        title, text = message(
            hass.config.language, str(state.data.get("name") or pid), status, state.error or ""
        )
        for service in notify_services(options):
            if not hass.services.has_service("notify", service):
                _LOGGER.warning("notify.%s does not exist, plan problem not sent", service)
                continue
            hass.async_create_task(
                hass.services.async_call(
                    "notify", service, {"title": title, "message": text}, blocking=False
                ),
                f"yaac notify {service}",
            )


def _newest_with_plans(folder: Path) -> str | None:
    """Name of the newest backup bundle that holds plans (None: none)."""
    if not folder.is_dir():
        return None
    names = sorted(
        (p.name for p in folder.iterdir() if backup.is_bundle_name(p.name)),
        key=backup.bundle_key,
        reverse=True,
    )
    for name in names:
        try:
            raw = json.loads((folder / name).read_text(encoding="utf-8"))
            if int((raw.get("counts") or {}).get("plans", 0)) > 0:
                return name
        except (OSError, ValueError, TypeError, AttributeError):
            continue
    return None


async def async_check_store(hass: HomeAssistant, data: YaacData) -> None:
    """Plan store empty but a backup with plans exists: a repair issue points to
    ``yaac.restore_plans`` (never restores by itself). Gone as soon as plans exist."""
    from .plan_backup import backup_dir

    if data.manager.plans or data.manager.types:
        async_clear_store_issue(hass)
        return
    name = await hass.async_add_executor_job(_newest_with_plans, backup_dir(hass))
    if name is None:
        async_clear_store_issue(hass)
        return
    ir.async_create_issue(
        hass,
        DOMAIN,
        STORE_ISSUE_ID,
        is_fixable=False,
        severity=ir.IssueSeverity.ERROR,
        translation_key=STORE_ISSUE_ID,
        translation_placeholders={"file": name},
    )


@callback
def async_clear_store_issue(hass: HomeAssistant) -> None:
    ir.async_delete_issue(hass, DOMAIN, STORE_ISSUE_ID)
