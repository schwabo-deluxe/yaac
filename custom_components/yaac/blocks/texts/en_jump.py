# ruff: noqa: E501  (text data)
"""English block texts of the family ``jump`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "JUMP_OUT_REAL": {
        "title": "Jump mark out (number)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_REAL": {
        "title": "Jump mark in (number)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_BOOL": {
        "title": "Jump mark out (binary)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_BOOL": {
        "title": "Jump mark in (binary)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_TEXT": {
        "title": "Jump mark out (text)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_TEXT": {
        "title": "Jump mark in (text)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
    "JUMP_OUT_DATA": {
        "title": "Jump mark out (data)",
        "text": "Takes IN under a name inside this plan; every jump mark input of this plan with the same name delivers it, on any sheet. It behaves exactly like a wire, also in the loop check. The name is unique in the plan.",
        "ports": {"IN": "Value passed on", "name": "Name of the jump mark, unique in the plan"},
    },
    "JUMP_IN_DATA": {
        "title": "Jump mark in (data)",
        "text": "Delivers the value of the jump mark output with the same name in this plan, as if it were wired directly (same computation, text and data keep their value). A jump mark input without a source in the plan is an error. For values between plans use page references.",
        "ports": {"OUT": "Value of the jump mark", "name": "Name of the jump mark"},
    },
}
