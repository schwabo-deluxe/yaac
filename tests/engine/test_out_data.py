"""OUT_DATA: calls a Home Assistant action with a DATA value as its data."""

from __future__ import annotations

import copy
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
    mgr, io, _ = setup(plan(service=""), dev_only_test_entities=False)
    io.states[SRC] = "5"
    mgr.start()
    assert "o: no action" in mgr.get("p").warnings
    assert io.writes == []
    assert "no action" in mgr.log.query(kind="write_failed")[-1]["text"]


READ = {"color_temp_kelvin": 4000, "brightness_pct": 90}
COSY = {"rgb_color": [255, 120, 0], "brightness_pct": 35}


def scene_plan() -> dict[str, Any]:
    return {
        "id": "s",
        "name": "Scenes",
        "enabled": True,
        "blocks": [
            {"id": "k", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "c", "type": "CONST_DATA", "params": {"value": COSY}},
            {
                "id": "sel",
                "type": "SEL_DATA",
                "params": {"n_inputs": 5, "IN0": {"brightness_pct": 0}, "IN1": READ},
            },
            {
                "id": "o",
                "type": "OUT_DATA",
                "params": {"entity_id": LIGHT, "service": "light.turn_on"},
            },
        ],
        "wires": [
            {"from": ["k", "OUT"], "to": ["sel", "K"]},
            {"from": ["c", "OUT"], "to": ["sel", "IN2"]},
            {"from": ["sel", "OUT"], "to": ["o", "IN"]},
        ],
    }


def test_scenes_from_data_constants_and_selector() -> None:
    from custom_components.yaac.engine.graph import Plan, validate

    assert validate(Plan.from_dict(scene_plan())) == []
    clock, io = FakeClock(), FakeIO()
    mgr = Manager(clock, io)
    mgr.load([scene_plan()])
    io.states[SRC] = "1"
    mgr.start()
    assert io.writes == [(LIGHT, "light.turn_on", READ)]
    io.set(SRC, "2")  # wired CONST_DATA
    io.set(SRC, "1.8")  # rounds to the same scene: no new call
    io.set(SRC, "7")  # clamped to the last input: type default {} (unwired, no constant)
    io.set(SRC, "0")
    assert [w[2] for w in io.writes] == [READ, COSY, {}, {"brightness_pct": 0}]
    assert mgr.get("s").warnings == []


def test_data_constants_are_checked() -> None:
    from custom_components.yaac.engine.graph import Plan, validate

    bad = scene_plan()
    bad["blocks"][1]["params"]["value"] = {"x": float("nan")}
    bad["blocks"][2]["params"]["IN1"] = {"y": float("inf")}
    errors = validate(Plan.from_dict(bad))
    assert any("'c'" in e and "value" in e for e in errors), errors
    assert any("'sel'" in e and "IN1" in e for e in errors), errors


def test_light_scenes_example() -> None:
    import json
    from pathlib import Path

    raw = json.loads(
        (Path(__file__).parents[2] / "examples" / "light_scenes.json").read_text(encoding="utf-8")
    )
    data = {**raw["plan"], "enabled": True}
    num, lamp = "input_number.yaac_test_scene", "light.yaac_test_lamp"
    clock, io = FakeClock(), FakeIO()
    mgr = Manager(clock, io, policy=CodePolicy(code=True))
    mgr.load([data])
    io.states[num] = "2"
    mgr.start()
    assert mgr.get("example_light_scenes").warnings == []
    assert io.writes == [
        (lamp, "light.turn_on", {"rgb_color": [255, 120, 0], "brightness_pct": 20})
    ]
    io.set(num, "1")  # min_interval_s 1: a fast slider sends only its last scene
    assert len(io.writes) == 1
    clock.advance(1)
    assert io.writes[-1][2] == {"color_temp_kelvin": 4000, "brightness_pct": 30}
    io.set(num, "4")  # colour wheel: 120 s per round, a step of 10 degrees every 3.33 s
    clock.advance(1)
    first = io.writes[-1][2]
    assert first["brightness_pct"] == 20 and "cycle_s" not in first and first["hs_color"][1] == 100
    clock.advance(120 / 36 + 0.01)
    second = io.writes[-1][2]
    assert (second["hs_color"][0] - first["hs_color"][0]) % 360 == 10
    clock.advance(120)  # once around: every hue in steps of 10 degrees
    assert {w[2]["hs_color"][0] for w in io.writes if "hs_color" in w[2]} == set(range(0, 360, 10))
    io.set(num, "0")
    clock.advance(1)
    assert io.writes[-1][2] == {"brightness_pct": 0}
    n = len(io.writes)
    clock.advance(60)  # the pending wake-up sends nothing new: same scene data
    assert len(io.writes) == n


def test_dev_mode_blocks_other_action_domains_and_entity_lists() -> None:
    from custom_components.yaac.engine.io import is_test_entity

    assert is_test_entity("light.yaac_test_a")
    assert not is_test_entity("light.yaac_test_a,light.kitchen")
    assert not is_test_entity("light.yaac_test_a, light.kitchen")
    assert not is_test_entity(" light.yaac_test_a")
    mgr, io, _ = setup(plan(service="script.turn_on"))
    io.states[SRC] = "5"
    mgr.start()
    assert io.writes == []  # light.yaac_test_led with a script: blocked in dev mode
    assert "o: action of another domain blocked (dev mode)" in mgr.get("p").warnings
    assert mgr.log.query(kind="write_blocked")


def test_gate_tells_true_from_one_in_data() -> None:
    clock = FakeClock()
    out: list[Value] = []
    g = OutputGate(clock, out.append, PortType.DATA)
    g.update({"x": True})
    g.update({"x": 1})
    g.update({"x": 1.0})
    g.update({"x": 1.0})
    assert out == [{"x": True}, {"x": 1}, {"x": 1.0}]


def test_last_sent_data_survives_a_restart() -> None:
    clock, io = FakeClock(), FakeIO()
    saved: list[int] = []
    mgr = Manager(clock, io, policy=CodePolicy(code=True), on_retain=lambda: saved.append(1))
    mgr.load([plan()])
    io.states[SRC] = "40"
    mgr.start()
    assert len(io.writes) == 1 and saved
    retained = copy.deepcopy(mgr.retained)
    assert retained["p"]["o"]["data"] == {"rgb_color": [255, 0, 0], "brightness_pct": 40}
    mgr.stop()
    # restart (HA restart): same data -> no new call; other data -> a call
    mgr2, io2 = Manager(clock, io, policy=CodePolicy(code=True)), io
    mgr2.retained = copy.deepcopy(retained)
    mgr2.load([plan()])
    mgr2.start()
    assert len(io2.writes) == 1
    io2.set(SRC, "50")
    assert len(io2.writes) == 2
    # another action or target: the retained data does not count
    mgr3 = Manager(clock, io, policy=CodePolicy(code=True))
    mgr3.retained = copy.deepcopy(retained)
    mgr3.load([plan(service="light.toggle")])
    mgr3.start()
    assert io.writes[-1][1] == "light.toggle"
    # retain switched off for the block: sends on every start
    mgr4 = Manager(clock, io, policy=CodePolicy(code=True))
    mgr4.retained = copy.deepcopy(retained)
    data = plan()
    data["blocks"][2]["retain"] = False
    io.set(SRC, "40")
    n = len(io.writes)
    mgr4.load([data])
    mgr4.start()
    assert len(io.writes) == n + 1


def test_long_data_is_shortened_in_the_event_log() -> None:
    from custom_components.yaac.engine.manager import LOG_DATA_CHARS

    data = plan()
    data["blocks"][1]["params"]["code"] = 'd = {"x": "a" * round(x)}\n'
    mgr, io, _ = setup(data)
    io.states[SRC] = "400"
    mgr.start()
    assert io.writes[0][2] == {"x": "a" * 400}  # sent in full
    new = mgr.log.query(kind="write")[-1]["new"]
    assert isinstance(new, str) and len(new) == LOG_DATA_CHARS and new.endswith("…")


def test_const_data_must_be_a_dict_or_list() -> None:
    from custom_components.yaac.blocks import get_block_class

    cls = get_block_class("CONST_DATA")
    assert cls is not None
    assert cls.check_params({"value": [1]}) == [] and cls.check_params({"value": {}}) == []
    for bad in (None, "x", 3):
        assert cls.check_params({"value": bad}) == ["value: must be a dict or a list"]
