"""Manager side of the block selects: select_controls, select_state, select_option."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.runtime import EngineError
from tests.engine.select_block import OPTIONS, TYPE, registered
from tests.engine.test_manager import setup


def _plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "House",
        "enabled": True,
        "blocks": [{"id": "m", "type": TYPE, "params": params}],
        "wires": [],
    }


def test_controls_state_and_write_back() -> None:
    with registered():
        mgr, _io, _clock, changes = setup()
        mgr.load([_plan(title="House mode")])
        mgr.start()
        (ctl,) = mgr.select_controls()
        assert ctl == {
            "key": "p.m.select_mode",
            "plan_id": "p",
            "block_id": "m",
            "port": "mode",
            "type": "SELECT",
            "name": "House mode",
            "options": list(OPTIONS),
            "icon": "mdi:home",
        }
        assert mgr.select_state("p", "m", "mode") == "Home"
        assert mgr.value("p", "m", "WHY") == "Home"

        mgr.select_option("p", "m", "mode", "Night")  # write-back, block recomputes
        assert mgr.select_state("p", "m", "mode") == "Night"
        assert mgr.value("p", "m", "OUT") == 2.0
        assert mgr.value("p", "m", "WHY") == "Night"
        assert changes


def test_errors_and_expose_off() -> None:
    with registered():
        mgr, _io, _clock, _ = setup()
        mgr.load([_plan(expose=False)])
        mgr.start()
        assert mgr.select_controls() == []
        mgr.load([_plan()])
        mgr.start()
        with pytest.raises(EngineError, match="not an option"):
            mgr.select_option("p", "m", "mode", "Holiday")
        with pytest.raises(EngineError, match="no select"):
            mgr.select_option("p", "m", "other", "Home")
        with pytest.raises(EngineError, match="not running"):
            mgr.select_option("nope", "m", "mode", "Home")
        assert mgr.select_state("p", "m", "mode") == "Home"


def test_stopped_plan_keeps_the_entity_but_has_no_state() -> None:
    with registered():
        mgr, _io, _clock, _ = setup()
        mgr.load([{**_plan(), "enabled": False}])
        mgr.start()
        assert [c["key"] for c in mgr.select_controls()] == ["p.m.select_mode"]
        assert mgr.select_state("p", "m", "mode") is None
        with pytest.raises(EngineError, match="not running"):
            mgr.select_option("p", "m", "mode", "Away")
