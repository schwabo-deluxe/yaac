"""REF_IN_BOOL ``default``: the value while the publisher is missing, stopped or invalid (failsafe
review M12), like REF_IN_REAL; without it the output stays invalid."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan
from .test_manager import setup

PUB = "input_boolean.yaac_test_home"


def _rig(default: Any) -> Rig:
    params = {"name": "home"} | ({} if default is None else {"default": default})
    p = plan([("ri", "REF_IN_BOOL", params), ("n", "NOT")], ["ri.OUT>n.IN"])
    assert validate(p) == []
    return Rig(p)


@pytest.mark.parametrize(
    ("default", "expected"),
    [(False, False), (True, True), ("false", False), ("true", True), (0, False), (1, True)],
)
def test_default_stands_in_without_a_source(default: Any, expected: bool) -> None:
    r = _rig(default)
    assert r.out("ri") is expected
    assert r.out("n") is (not expected)  # downstream stays valid


@pytest.mark.parametrize("default", [None, ""])
def test_no_default_stays_invalid(default: Any) -> None:
    r = _rig(default)
    assert r.out("ri") is None
    assert r.out("n") is None


def test_default_yields_to_a_valid_source_and_returns_when_it_goes() -> None:
    r = _rig(False)
    r.set(ri=True)
    assert r.out("ri") is True
    r.set(ri=None)  # publisher stopped or invalid
    assert r.out("ri") is False
    r.set(ri=False)
    assert r.out("ri") is False


def test_bad_default_is_a_plan_problem() -> None:
    p = plan([("ri", "REF_IN_BOOL", {"name": "x", "default": "maybe"})], [])
    assert any("default" in str(e) for e in validate(p))
    p = plan([("ri", "REF_IN_BOOL", {"name": "x", "default": 5})], [])
    assert any("default" in str(e) for e in validate(p))


def test_editor_sees_an_optional_bool() -> None:
    cls = get_block_class("REF_IN_BOOL")
    assert cls is not None
    assert cls.params["default"] is None
    assert cls.meta["default"]["kind"] == "bool"


def test_stopped_publisher_gives_the_default_in_the_manager() -> None:
    mgr, io, clock, _ = setup()
    io.states[PUB] = "on"
    pub = {
        "id": "pub", "name": "Pub", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": PUB}},
            {"id": "ro", "type": "REF_OUT_BOOL", "params": {"name": "home"}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}],
    }  # fmt: skip
    sub = {
        "id": "sub", "name": "Sub", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "plain", "type": "REF_IN_BOOL", "params": {"name": "home"}},
            {"id": "safe", "type": "REF_IN_BOOL", "params": {"name": "home", "default": False}},
        ],
        "wires": [],
    }  # fmt: skip
    mgr.load([pub, sub])
    mgr.start()
    assert mgr.value("sub", "plain", "OUT") is True
    assert mgr.value("sub", "safe", "OUT") is True
    mgr.set_enabled("pub", False)
    clock.advance(0)
    assert mgr.value("sub", "plain", "OUT") is None
    assert mgr.value("sub", "safe", "OUT") is False
