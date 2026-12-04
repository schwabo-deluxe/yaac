"""Fix flows of the repair issues: the question of an ASK block, answered with its buttons."""

from __future__ import annotations

import json
from typing import Any

from homeassistant import data_entry_flow
from homeassistant.components.repairs import RepairsFlow
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .data import loaded_data
from .engine import ask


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


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, Any] | None
) -> RepairsFlow:
    """The fix flow of an issue (only the questions of ASK blocks are fixable)."""
    return AskFlow(issue_id, data)
