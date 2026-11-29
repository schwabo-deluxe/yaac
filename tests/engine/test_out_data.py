"""OUT_DATA: calls a Home Assistant action with a DATA value as its data."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.io import OutputGate, data_call_error
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.types import CodePolicy, PortType, Value

from .test_manager import SRC, FakeIO

LIGHT = "light.yaac_test_led"
CODE = """d = {"rgb_color": [255, 0, 0], "brightness_pct": round(x)}
if x < 0:
    d = {"entity_id": "light.kitchen"}
"""


def plan(entity: str = LIGHT, service: str = "light.turn_on", **params: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "Action",
        "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {
                "id": "c",
                "type": "PY",
                "params": {
                    "code": CODE,
                    "ports": {
                        "in": [{"name": "x", "type": "REAL"}],
                        "out": [{"name": "d", "type": "DATA"}],
                    },
                },
            },
            {
                "id": "o",
                "type": "OUT_DATA",
                "params": {"entity_id": entity, "service": service, **params},
            },
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["c", "x"]},
            {"from": ["c", "d"], "to": ["o", "IN"]},
        ],
    }


def setup(data: dict[str, Any], **kw: Any) -> tuple[Manager, FakeIO, FakeClock]:
    clock, io = FakeClock(), FakeIO()
    mgr = Manager(clock, io, policy=CodePolicy(code=True), **kw)
    mgr.load([data])
    return mgr, io, clock


def test_data_call_error() -> None:
    assert data_call_error("light.turn_on", {"brightness_pct": 5}) is None
    assert data_call_error("notify.notify", {}) is None
    assert "no action" in str(data_call_error("", {}))
    assert "no action" in str(data_call_error("light", {}))
    assert "must be a dict" in str(data_call_error("light.turn_on", [1, 2]))
    err = str(data_call_error("light.turn_on", {"entity_id": "x", "area_id": "y", "a": 1}))
    assert "area_id, entity_id" in err


def test_gate_writes_dicts_on_change_only() -> None:
    clock = FakeClock()
    out: list[Value] = []
    g = OutputGate(clock, out.append, PortType.DATA, min_interval=5)
    g.update({"a": 1})
    g.update({"a": 1})
    assert out == [{"a": 1}]
    g.update({"a": 2})
    g.update({"a": 3})
    assert out == [{"a": 1}]  # deferred by min_interval, latest wins
    clock.advance(5)
    assert out == [{"a": 1}, {"a": 3}]
    g.update(None)  # invalid: hold
    assert len(out) == 2


def test_calls_the_action_with_the_data_on_change() -> None:
    mgr, io, _ = setup(plan())
    io.states[SRC] = "40"
    io.states[LIGHT] = "on"  # not read: a DATA output has no comparable state
    mgr.start()
    assert io.writes == [(LIGHT, "light.turn_on", {"rgb_color": [255, 0, 0], "brightness_pct": 40})]
    io.set(SRC, "40.2")  # same dict: no new call
    assert len(io.writes) == 1
    io.set(SRC, "60")
    assert io.writes[-1][2] == {"rgb_color": [255, 0, 0], "brightness_pct": 60}
    entry = mgr.log.query(kind="write")[-1]
    assert entry["entity"] == LIGHT and entry["new"]["brightness_pct"] == 60
    assert mgr.get("p").warnings == []


def test_target_keys_in_the_data_are_refused() -> None:
    mgr, io, _ = setup(plan())
    io.states[SRC] = "-1"
    mgr.start()
    assert io.writes == []
    failed = mgr.log.query(kind="write_failed")
    assert failed and "entity_id" in failed[-1]["text"]


def test_dev_mode_and_actions_without_entity() -> None:
    mgr, io, _ = setup(plan(entity="", service="notify.notify"))
    io.states[SRC] = "5"
    mgr.start()
    assert io.writes == []  # dev mode: an action without a test entity is blocked
    assert "o: action without entity blocked (dev mode)" in mgr.get("p").warnings
    assert mgr.log.query(kind="write_blocked")[-1]["entity"] == "notify.notify"
    mgr2, io2, _ = setup(plan(entity="", service="notify.notify"), dev_only_test_entities=False)
    io2.states[SRC] = "5"
    mgr2.start()
    assert io2.writes == [("", "notify.notify", {"rgb_color": [255, 0, 0], "brightness_pct": 5})]
    mgr3, io3, _ = setup(plan(entity="light.kitchen"))
    io3.states[SRC] = "5"
    mgr3.start()
    assert io3.writes == [] and any("blocked" in w for w in mgr3.get("p").warnings)


def test_missing_action_is_a_warning_and_a_failed_write() -> None:
    mgr, io, _ = setup(plan(service=""))
    io.states[SRC] = "5"
    mgr.start()
    assert "o: no action" in mgr.get("p").warnings
    assert io.writes == []
    assert "no action" in mgr.log.query(kind="write_failed")[-1]["text"]
