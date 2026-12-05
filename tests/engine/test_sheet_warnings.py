"""Plan warning for a wire across sheets: the editor does not draw it, so it is invisible."""

from __future__ import annotations

from typing import Any

from .test_manager import SRC, setup

OTHER = "input_number.yaac_test_other"


def sheet_plan(out_sheet: str) -> dict[str, Any]:
    return {
        "id": "s", "name": "S", "enabled": True, "rev": 1,
        "sheets": [{"id": "1", "name": "One"}, {"id": "2", "name": "Two"}],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}, "sheet": "1"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": OTHER}, "sheet": out_sheet},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["o", "IN"]}],
    }  # fmt: skip


def crossing(plan: dict[str, Any]) -> list[str]:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    mgr.load([plan])
    mgr.start()
    return [w for w in mgr.get("s").warnings if "crosses sheets" in w]


def test_wire_across_sheets_is_a_warning() -> None:
    assert crossing(sheet_plan("2")) == [
        "o.IN: wire from i.OUT crosses sheets ('One' -> 'Two') and is not drawn; "
        "use a jump mark pair (JUMP_OUT / JUMP_IN)"
    ]


def test_wire_on_one_sheet_is_no_warning() -> None:
    assert crossing(sheet_plan("1")) == []


def test_jump_marks_are_no_warning() -> None:
    p = sheet_plan("2")
    p["blocks"] += [
        {"id": "jo", "type": "JUMP_OUT_REAL", "params": {"name": "m"}, "sheet": "1"},
        {"id": "ji", "type": "JUMP_IN_REAL", "params": {"name": "m"}, "sheet": "2"},
    ]
    p["wires"] = [
        {"from": ["i", "OUT"], "to": ["jo", "IN"]},
        {"from": ["ji", "OUT"], "to": ["o", "IN"]},
    ]
    assert crossing(p) == []
