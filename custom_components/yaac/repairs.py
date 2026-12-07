"""Fix flows of the repair issues: the question of an ASK block, answered with its buttons."""

from __future__ import annotations

import json
from typing import Any

from homeassistant import data_entry_flow
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .data import loaded_data
from .engine import ask
from .shelly_provision import ISSUE_OUTDATED, async_provision_role, get_devices


class AskFlow(RepairsFlow):
    """A menu with the question's buttons; the choice goes to the waiting block."""

    def __init__(self, issue_id: str, data: dict[str, Any] | None) -> None:
        self.issue_id = issue_id
        self.data = dict(data or {})

    def _buttons(self) -> dict[str, str]:
        try:
            raw = json.loads(str(self.data.get("buttons") or "[]"))
        except ValueError:
            raw = []
        out = {
            str(b[0]): str(b[1])
            for b in raw
            if isinstance(b, list) and len(b) == 2 and b[0] in ask.BUTTONS
        }
        return out or {"yes": "Yes", "no": "No"}

    async def async_step_init(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self.async_show_menu(
            step_id="init",
            menu_options=self._buttons(),
            description_placeholders={
                "title": str(self.data.get("title") or ""),
                "message": str(self.data.get("message") or ""),
            },
        )

    async def async_step_yes(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self._answer("yes")

    async def async_step_no(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self._answer("no")

    async def async_step_alt(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self._answer("alt")

    async def async_step_alt2(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self._answer("alt2")

    async def async_step_alt3(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return self._answer("alt3")

    def _answer(self, key: str) -> data_entry_flow.FlowResult:
        nonce = str(self.data.get("nonce") or "")
        issue = ir.async_get(self.hass).async_get_issue(DOMAIN, self.issue_id)
        if issue is None or (issue.data or {}).get("nonce") != nonce:
            return self.async_abort(reason="question_changed")
        data = loaded_data(self.hass)
        if data is None or not data.io.answer_issue(self.issue_id, nonce, key):
            return self.async_abort(reason="not_waiting")
        return self.async_create_entry(data={})


class ShellyUpdateFlow(RepairsFlow):
    """Confirm, then update the floor heating script of a role with its stored settings."""

    def __init__(self, issue_id: str, data: dict[str, Any] | None) -> None:
        self.issue_id = issue_id
        self.role = str((data or {}).get("role") or "")

    async def async_step_init(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        return await self.async_step_confirm()

    async def async_step_confirm(
        self, user_input: dict[str, str] | None = None
    ) -> data_entry_flow.FlowResult:
        if user_input is None:
            return self.async_show_form(
                step_id="confirm", description_placeholders={"role": self.role}
            )
        devices = get_devices(self.hass)
        await devices.async_load()
        if self.role not in devices.devices:
            return self.async_abort(reason="unknown_role")
        try:
            await async_provision_role(self.hass, {"role": self.role})
        except HomeAssistantError as err:
            return self.async_abort(
                reason="update_failed", description_placeholders={"error": str(err)}
            )
        ir.async_delete_issue(self.hass, DOMAIN, self.issue_id)
        return self.async_create_entry(data={})


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, Any] | None
) -> RepairsFlow:
    """The fix flow of an issue: the questions of ASK blocks and an outdated Shelly script."""
    if issue_id.startswith(f"{ISSUE_OUTDATED}_"):
        return ShellyUpdateFlow(issue_id, data)
    return AskFlow(issue_id, data)
