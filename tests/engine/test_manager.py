from __future__ import annotations

import copy
from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.blocks import catalog
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import ValidationError, migrate
from custom_components.yaac.engine.io import OutputGate, is_test_entity, light_percent, parse_state
from custom_components.yaac.engine.manager import (
    ConflictError,
    EmptyPlanError,
    Manager,
    UnknownPlanError,
)
from custom_components.yaac.engine.runtime import EngineError
from custom_components.yaac.engine.types import PortType, Value

R, B = PortType.REAL, PortType.BOOL


class FakeIO:
    def __init__(self) -> None:
        self.states: dict[str, Any] = {}
        self.subs: dict[str, list[Callable[[], None]]] = {}
        self.writes: list[tuple[str, str, Value]] = []
        self.origins: list[dict[str, Any] | None] = []
        #: entity -> error text reported back instead of writing
        self.refuse: dict[str, str] = {}

    def read(self, entity_id: str, attribute: str, port_type: PortType, match: str = "") -> Value:
        raw = self.states.get(f"{entity_id}#{attribute}" if attribute else entity_id)
        return parse_state(raw, port_type, match)

    def subscribe(self, entity_id: str, callback: Callable[[], None]) -> Callable[[], None]:
        self.subs.setdefault(entity_id, []).append(callback)
        return lambda: self.subs[entity_id].remove(callback)

    def write(
        self,
        entity_id: str,
        service: str,
        port_type: PortType,
        value: Value,
        on_error: Callable[[str], None] | None = None,
        origin: dict[str, Any] | None = None,
    ) -> None:
        if entity_id in self.refuse:
            assert on_error is not None
            on_error(self.refuse[entity_id])
            return
        self.writes.append((entity_id, service, value))
        self.origins.append(origin)
        self.set(entity_id, value)

    def set(self, entity_id: str, raw: Any) -> None:
        self.states[entity_id] = raw
        for cb in list(self.subs.get(entity_id, [])):
            cb()


SRC = "input_number.yaac_test_in"
DST = "input_number.yaac_test_out"


def ramp_plan(**extra: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "Ramp",
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "r", "type": "RAMP", "params": {"UP": 2, "DOWN": 2}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["r", "IN"]},
            {"from": ["r", "OUT"], "to": ["o", "IN"]},
        ],
        **extra,
    }


def setup(**kw: Any) -> tuple[Manager, FakeIO, FakeClock, list[str]]:
    clock, io, changes = FakeClock(), FakeIO(), []
    mgr = Manager(clock, io, on_change=changes.append, **kw)
    return mgr, io, clock, changes


# -- io helpers -----------------------------------------------------------
@pytest.mark.parametrize(
    ("raw", "ptype", "expected"),
    [("on", B, True), ("off", B, False), ("closed", B, False), ("1", B, True), ("2.5", B, True),
     ("12.5", R, 12.5), (" 3 ", R, 3.0), ("unavailable", R, None), ("unknown", B, None),
     (None, R, None), (True, R, 1.0), (7, R, 7.0), ("nan", R, None), ("abc", R, None)],
)  # fmt: skip
def test_parse_state(raw: Any, ptype: PortType, expected: Value) -> None:
    assert parse_state(raw, ptype) == expected


def test_light_percent() -> None:
    assert light_percent("off", {}) == 0
    assert light_percent("on", {"brightness": 255}) == 100
    assert light_percent("on", {"brightness": 128}) == pytest.approx(50.2)
    assert light_percent("on", {}) == 100  # on/off light without brightness
    assert light_percent("unavailable", {"brightness": 10}) is None


def test_is_test_entity() -> None:
    assert is_test_entity("input_boolean.yaac_test_x")
    assert not is_test_entity("switch.heater")
    assert not is_test_entity("yaac_test_x")


def gate(clock: FakeClock, **kw: Any) -> tuple[OutputGate, list[Value]]:
    out: list[Value] = []
    return OutputGate(clock, out.append, kw.pop("ptype", R), **kw), out


def test_gate_change_only_and_deadband() -> None:
    clock = FakeClock()
    g, out = gate(clock, deadband=0.5, current=10.0)
    g.update(10.0)
    g.update(10.3)
    assert out == []
    g.update(10.6)
    g.update(10.6)
    assert out == [10.6]


def test_gate_min_interval() -> None:
    clock = FakeClock()
    g, out = gate(clock, min_interval=5)
    g.update(1.0)
    g.update(2.0)
    g.update(3.0)
    assert out == [1.0]
    clock.advance(5)
    assert out == [1.0, 3.0]
    clock.advance(1)
    g.update(4.0)
    g.update(3.0)  # back to written value before the deferred write: nothing pending
    clock.advance(10)
    assert out == [1.0, 3.0]


def test_gate_invalid_hold_and_fallback() -> None:
    clock = FakeClock()
    g, out = gate(clock, ptype=B, fallback=False)
    g.update(None)  # invalid before the first valid value: never write (HA restart)
    assert out == []
    g.update(True)
    g.update(None)
    assert out == [True, False]
    h, out2 = gate(clock)
    h.update(5.0)
    h.update(None)  # no fallback: hold
    assert out2 == [5.0]
    h.close()


def test_gate_invalid_keeps_a_deferred_write() -> None:
    """A None in between (e.g. a PY block setting data = None on every run) holds: the write
    min_interval put off still goes out."""
    clock = FakeClock()
    g, out = gate(clock, ptype=PortType.DATA, min_interval=5)
    g.update({"temperature": 20})
    g.update({"temperature": 21})  # deferred
    g.update(None)
    clock.advance(5)
    assert out == [{"temperature": 20}, {"temperature": 21}]
    h, out2 = gate(clock, min_interval=5)
    h.update(1.0)
    h.update(2.0)
    h.update(None)
    h.update(None)
    clock.advance(5)
    assert out2 == [1.0, 2.0]
    # with a fallback the None counts as that value: it replaces the deferred one
    f, out3 = gate(clock, ptype=B, min_interval=5, fallback=False)
    f.update(True)
    clock.advance(1)
    f.update(None)
    clock.advance(5)
    assert out3 == [True, False]


# -- manager --------------------------------------------------------------
def test_new_plan_starts_disabled_and_runs_when_enabled() -> None:
    mgr, io, clock, changes = setup()
    io.states[SRC] = "10"
    mgr.start()
    state = mgr.save(ramp_plan(enabled=True))
    assert (state.plan and state.plan.enabled, state.status, state.data["rev"]) == (
        False,
        "stopped",
        1,
    )
    mgr.set_enabled("p", True)
    assert mgr.get("p").status == "running"
    assert io.writes == [(DST, "", 10.0)]
    io.set(SRC, "20")
    clock.advance(5)
    assert io.writes[-1] == (DST, "", 20.0)
    assert len(io.writes) == 6  # 10, 12, 14, 16, 18, 20
    assert "p" in changes


def test_set_meta_renames_and_moves_without_restart() -> None:
    mgr, io, clock, changes = setup()
    io.states[SRC] = "10"
    mgr.start()
    mgr.save(ramp_plan())
    mgr.set_enabled("p", True)
    rt = mgr.get("p").runtime
    changes.clear()
    state = mgr.set_meta("p", name=" Neu ", group="Räume")
    assert state.runtime is rt and state.status == "running"
    assert (state.data["name"], state.data["group"], state.data["rev"]) == ("Neu", "Räume", 2)
    assert state.summary()["group"] == "Räume" and "p" in changes
    state = mgr.set_meta("p", group="")
    assert "group" not in state.data and state.data["name"] == "Neu"
    with pytest.raises(ValidationError):
        mgr.set_meta("p", name="  ")
    with pytest.raises(ConflictError):
        mgr.save({**ramp_plan(), "name": "old"}, rev=2)  # an editor holding rev 2 must reload
    assert mgr.save(ramp_plan(), rev=3).data["rev"] == 4


def test_no_write_while_input_unavailable_at_start() -> None:
    mgr, io, clock, _ = setup()
    mgr.load([{**ramp_plan(), "enabled": True}])
    io.states[SRC] = "unavailable"
    io.states[DST] = "5"
    mgr.start()
    assert io.writes == []
    io.set(SRC, "5")  # equals the current output state: still nothing to write
    assert io.writes == []


def test_dev_guard_blocks_real_entities() -> None:
    mgr, io, _, _ = setup()
    data = ramp_plan()
    data["blocks"][2]["params"]["entity_id"] = "light.kitchen"
    mgr.load([{**data, "enabled": True}])
    io.states[SRC] = "1"
    mgr.start()
    assert io.writes == []
    assert any("blocked" in w for w in mgr.get("p").warnings)
    mgr2, io2, _, _ = setup(dev_only_test_entities=False)
    mgr2.load([{**data, "enabled": True}])
    io2.states[SRC] = "1"
    mgr2.start()
    assert io2.writes == [("light.kitchen", "", 1.0)]


def test_warnings_loop_and_missing_entity() -> None:
    mgr, io, _, _ = setup()
    data = ramp_plan()
    data["blocks"][2]["params"]["entity_id"] = SRC
    data["blocks"].append({"id": "x", "type": "IN_BOOL"})
    mgr.load([{**data, "enabled": True}])
    mgr.start()
    warnings = mgr.get("p").warnings
    # input reaches the output only through RAMP: no direct loop
    assert not any("input and output" in w for w in warnings)
    assert any("x: no entity" in w for w in warnings)
    data["wires"] = [{"from": ["i", "OUT"], "to": ["o", "IN"]}]
    mgr2, _, _, _ = setup()
    mgr2.load([{**data, "enabled": True}])
    mgr2.start()
    assert any("input and output" in w for w in mgr2.get("p").warnings)


def test_rev_conflict_and_reload_without_restart() -> None:
    mgr, io, _, _ = setup()
    io.states[SRC] = "1"
    mgr.start()
    mgr.save(ramp_plan())
    with pytest.raises(ConflictError):
        mgr.save(ramp_plan(), rev=0)
    with pytest.raises(ConflictError):
        mgr.save(ramp_plan())
    mgr.set_enabled("p", True)
    changed = ramp_plan(enabled=True)
    changed["blocks"][1]["params"]["UP"] = 0
    state = mgr.save(changed, rev=1)
    assert (state.data["rev"], state.status) == (2, "running")
    assert len(io.subs[SRC]) == 1  # old subscription removed


def test_empty_save_over_plan_with_blocks_refused() -> None:
    mgr, _, _, _ = setup()
    mgr.save({"id": "e", "name": "E", "blocks": []})  # a new empty plan is fine
    mgr.save(ramp_plan())
    empty = {"id": "p", "name": "Ramp", "blocks": [], "wires": []}
    with pytest.raises(EmptyPlanError):
        mgr.save(empty, rev=1)
    assert mgr.get("p").data["rev"] == 1 and mgr.get("p").data["blocks"]
    state = mgr.save(empty, rev=1, allow_empty=True)
    assert (state.data["rev"], state.data["blocks"]) == (2, [])
    mgr.save({**empty, "name": "E2"}, rev=2)  # stored plan is empty now: allowed


def test_save_invalid_plan_rejected() -> None:
    mgr, _, _, _ = setup()
    with pytest.raises(ValidationError):
        mgr.save({"id": "bad", "blocks": [{"id": "a", "type": "NOPE"}]})
    assert "bad" not in mgr.plans


def test_broken_stored_plan_kept() -> None:
    mgr, _, _, _ = setup()
    mgr.load([{"id": "old", "version": 99}, {"id": "bad", "blocks": [{"id": "a", "type": "NOPE"}],
                                              "enabled": True}])  # fmt: skip
    mgr.start()
    assert mgr.get("old").status == "error"
    assert mgr.get("bad").status == "error"
    assert mgr.dump()[0] == {"id": "old", "version": 99}
    with pytest.raises(ValidationError):
        mgr.set_enabled("old", True)


def loop_plan() -> dict[str, Any]:
    """NOT with delayed self-feedback: oscillates forever once IN_BOOL turns true."""
    return {
        "id": "loop",
        "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_a"}},
            {"id": "x", "type": "XOR"},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["x", "IN1"]},
                  {"from": ["x", "OUT"], "to": ["x", "IN2"], "delay": True}],
    }  # fmt: skip


def test_engine_error_stops_plan() -> None:
    mgr, io, _, changes = setup()
    io.states["input_boolean.yaac_test_a"] = "off"
    mgr.load([loop_plan()])
    mgr.start()
    assert mgr.get("loop").status == "running"
    io.set("input_boolean.yaac_test_a", "on")
    state = mgr.get("loop")
    assert (state.status, state.runtime) == ("error", None)
    assert "converge" in (state.error or "")
    assert io.subs["input_boolean.yaac_test_a"] == []
    assert changes[-1] == "loop"


def test_engine_error_at_start() -> None:
    mgr, io, _, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "on"
    mgr.load([loop_plan()])
    mgr.start()
    assert mgr.get("loop").status == "error"


def test_force_snapshot_delete() -> None:
    mgr, io, _, _ = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True}])
    mgr.start()
    mgr.force("p", "r", "OUT", 50)
    assert io.writes[-1] == (DST, "", 50.0)
    snap = mgr.snapshot("p")
    assert snap["values"]["r.OUT"] == 50.0
    assert snap["forces"] == {"r.OUT": 50.0}
    assert snap["blocks"]["r"] == "ok"
    assert snap["timers"] == {}
    mgr.force("p", "r", "OUT", None)
    assert io.writes[-1] == (DST, "", 3.0)
    with pytest.raises(EngineError):
        mgr.force("p", "r", "NOPE", 1)
    mgr.set_enabled("p", False)
    with pytest.raises(EngineError):
        mgr.force("p", "r", "OUT", 1)
    assert mgr.snapshot("p")["values"] == {}
    mgr.delete("p")
    with pytest.raises(UnknownPlanError):
        mgr.get("p")


def test_force_non_converging_fails_plan() -> None:
    mgr, io, _, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "off"
    mgr.load([loop_plan()])
    mgr.start()
    with pytest.raises(EngineError):
        mgr.force("loop", "i", "OUT", True)
    assert mgr.get("loop").status == "error"


def test_reload_and_stop() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "1"
    mgr.load([{**ramp_plan(), "enabled": True}])
    mgr.start()
    io.set(SRC, "9")
    assert clock.pending > 0
    mgr.reload(mgr.dump())
    assert mgr.get("p").status == "running"
    mgr.stop()
    assert clock.pending == 0
    assert mgr.get("p").status == "stopped"


def test_attribute_input() -> None:
    mgr, io, _, _ = setup()
    data = ramp_plan()
    data["blocks"][0]["params"]["attribute"] = "temperature"
    io.states[f"{SRC}#temperature"] = 21.5
    mgr.load([{**data, "enabled": True}])
    mgr.start()
    assert io.writes == [(DST, "", 21.5)]


def test_migrate_and_catalog_meta() -> None:
    assert migrate({"id": "a"})["version"] == 4
    entry = next(c for c in catalog() if c["type"] == "TON")
    assert (entry["category"], entry["symbol"], entry["color"]) == ("timer", "TON", "#e91e63")
    assert entry["meta"]["PT"]["unit"] == "s"
    assert entry["doc"].startswith("On-delay")
    out = next(c for c in catalog() if c["type"] == "OUT_REAL")
    assert {"deadband", "min_interval_s", "fallback", "service"} <= set(out["params"])


def test_exposures_and_values() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "10"
    plan = ramp_plan()
    plan["blocks"][1]["expose"] = {"OUT": {"name": "Rampe", "unit": "°C"}, "BUSY": {}}
    mgr.start()
    mgr.save(plan)
    exp = {e["key"]: e for e in mgr.exposures()}
    assert set(exp) == {"p.r.OUT", "p.r.BUSY"}
    assert (exp["p.r.OUT"]["name"], exp["p.r.OUT"]["unit"], exp["p.r.OUT"]["type"]) == (
        "Rampe",
        "°C",
        "REAL",
    )
    assert (exp["p.r.BUSY"]["name"], exp["p.r.BUSY"]["type"]) == ("Ramp r BUSY", "BOOL")
    assert mgr.value("p", "r", "OUT") is None  # stopped
    mgr.set_enabled("p", True)
    assert mgr.value("p", "r", "OUT") == 10.0
    assert mgr.get("p").data["blocks"][1]["expose"]["OUT"] == {"name": "Rampe", "unit": "°C"}


def test_exposure_attrs_of_block_types() -> None:
    mgr, *_ = setup()
    plan = ramp_plan()
    plan["blocks"].append(
        {
            "id": "sl",
            "type": "SHADE_LEARN",
            "params": {"n_corr": 3},
            "expose": {"REMAIN": {"name": "Shade"}},
        }
    )
    mgr.start()
    mgr.save(plan)
    item = {e["key"]: e for e in mgr.exposures()}["p.sl.REMAIN"]
    assert item["attrs"] == {
        "info": {"port": "INFO"},
        "field": {"port": "FIELD"},
        "counter": {"port": "COUNT"},
        "n_corr": 3,
    }


def test_exposure_attrs_of_setpoint_learn() -> None:
    mgr, *_ = setup()
    plan = ramp_plan()
    plan["blocks"].append(
        {"id": "sp", "type": "SETPOINT_LEARN", "expose": {"REMAIN": {"name": "Heat"}}}
    )
    mgr.start()
    mgr.save(plan)
    item = {e["key"]: e for e in mgr.exposures()}["p.sp.REMAIN"]
    assert item["attrs"] == {"info": {"port": "INFO"}, "counter": {"port": "COUNT"}, "n_corr": 5}


def test_expose_unknown_port_rejected() -> None:
    mgr, *_ = setup()
    plan = ramp_plan()
    plan["blocks"][1]["expose"] = {"NOPE": {}}
    with pytest.raises(ValidationError, match="cannot expose"):
        mgr.save(plan)


def test_parse_state_match() -> None:
    assert parse_state("heat", B, "HEAT") is True
    assert parse_state("auto", B, "heat") is False
    assert parse_state(None, B, "heat") is None
    assert parse_state("3", R, "heat") == 3.0  # match only applies to BOOL


def test_hand_mode_persists_and_survives_restart() -> None:
    mgr, io, _, changes = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True, "rev": 4}])
    mgr.start()
    state = mgr.set_hand("p", "r", "OUT", on=True, value=20)
    assert io.writes[-1] == (DST, "", 20.0)
    assert state.data["rev"] == 5 and state.data["enabled"] is True
    assert state.data["blocks"][1]["hand"] == {
        "OUT": {"on": True, "value": 20.0, "ha": False, "since": 0.0}
    }
    assert mgr.snapshot("p")["hands"] == {"r.OUT": 20.0}
    mgr.force("p", "r", "OUT", 7)  # live force wins over hand
    assert io.writes[-1] == (DST, "", 7.0)
    mgr.force("p", "r", "OUT", None)
    assert io.writes[-1] == (DST, "", 20.0)
    # stored plan restarts in hand mode
    mgr.reload(mgr.dump())
    assert mgr.value("p", "r", "OUT") == 20.0
    mgr.set_hand("p", "r", "OUT", on=False)
    assert io.writes[-1] == (DST, "", 3.0)
    assert "hand" not in mgr.get("p").data["blocks"][1]
    assert changes


def test_hand_takes_current_value_and_ha_controls() -> None:
    mgr, io, _, _ = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True}])
    mgr.start()
    mgr.set_hand("p", "r", "OUT", ha=True)
    assert mgr.hand_state("p", "r", "OUT") == {"on": False, "value": None, "ha": True}
    assert [c["key"] for c in mgr.hand_controls()] == ["p.r.OUT"]
    mgr.set_hand("p", "r", "OUT", on=True)
    assert mgr.hand_state("p", "r", "OUT") == {"on": True, "value": 3.0, "ha": True, "since": 0.0}
    with pytest.raises(ValidationError):
        mgr.set_hand("p", "o", "IN", on=True)


def test_hand_validation() -> None:
    plan = ramp_plan()
    plan["blocks"][1]["hand"] = {"NOPE": {"on": True, "value": 1}}
    mgr, _, _, _ = setup()
    with pytest.raises(ValidationError):
        mgr.save(plan)


def test_tune_live_without_restart() -> None:
    mgr, io, _, changes = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True, "rev": 2}])
    mgr.start()
    rt = mgr.get("p").runtime
    rt.blocks["r"].marker = 1  # type: ignore[attr-defined]
    state, live = mgr.tune("p", "r", {"params": {"UP": 5, "DOWN": 1}, "comment": "x"}, 2)
    assert live and state.runtime is rt and rt.blocks["r"].marker == 1  # type: ignore[attr-defined]
    assert rt.blocks["r"].p["UP"] == 5
    assert state.data["rev"] == 3 and state.data["blocks"][1]["comment"] == "x"
    assert mgr.dump()[0]["blocks"][1]["params"] == {"UP": 5, "DOWN": 1}
    assert changes
    # IO blocks and stale revs: normal save path
    state, live = mgr.tune("p", "o", {"params": {"entity_id": DST, "deadband": 1}}, 3)
    assert not live and state.runtime is not rt and state.data["rev"] == 4
    with pytest.raises(ConflictError):
        mgr.tune("p", "r", {"params": {}}, 3)
    with pytest.raises(ValidationError):
        mgr.tune("p", "r", {"params": {"UP": "abc"}}, 4)


def test_tune_hand_live_keeps_timers() -> None:
    """Hand set in the properties dialog must not restart the plan (TOF keeps running)."""
    mgr, io, _, _ = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True, "rev": 1}])
    mgr.start()
    rt = mgr.get("p").runtime
    hand = {"OUT": {"on": True, "value": 9.0, "ha": False}}
    state, live = mgr.tune("p", "i", {"hand": hand}, 1)  # IN block: still live
    assert live and state.runtime is rt and rt.get_output("i") == 9.0
    stored = {"OUT": {**hand["OUT"], "since": 0.0}}  # the time it was set is added
    assert state.data["blocks"][0]["hand"] == stored and state.data["rev"] == 2
    state, live = mgr.tune("p", "i", {"hand": None}, 2)
    assert live and state.runtime is rt and rt.get_output("i") == 3.0
    state, live = mgr.tune("p", "r", {"hand": {"OUT": {"on": True, "value": None}}}, 3)
    assert live and state.runtime is rt and rt.get_output("r") == 3.0


def test_save_with_only_layout_changes_does_not_restart() -> None:
    """Blocks moved in online mode: the save keeps the running plan (ramp state goes on)."""
    calls: list[str] = []
    mgr, io, _, changes = setup(on_version=lambda o, n, k: calls.append(k))
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": True, "rev": 2}])
    mgr.start()
    state = mgr.get("p")
    rt = state.runtime
    data = copy.deepcopy(state.data)
    data["blocks"][1]["x"], data["blocks"][1]["y"] = 120.0, 60.0
    data["wires"][0]["x"] = 90.0
    changes.clear()
    new = mgr.save(data, 2)
    assert new is state and state.runtime is rt and state.status == "running"
    assert state.data["rev"] == 3 and state.data["blocks"][1]["x"] == 120.0
    assert state.data["wires"][0]["x"] == 90.0 and mgr.dump()[0]["blocks"][1]["y"] == 60.0
    assert calls == ["save"] and changes == ["p"]
    assert [e["text"] for e in mgr.log.query(plan="p", kind="save")][-1] == "layout"
    assert not [e for e in mgr.log.query(plan="p", kind="plan") if e["text"] == "started"][1:]
    with pytest.raises(ConflictError):
        mgr.save(data, 2)
    # the same plan again (nothing moved) and a real change restart as before
    mgr.save(copy.deepcopy(state.data), 3)
    assert mgr.get("p").runtime is not rt
    rt = mgr.get("p").runtime
    data = copy.deepcopy(mgr.get("p").data)
    data["blocks"][1]["x"] = 200.0
    data["blocks"][1]["params"]["UP"] = 5
    mgr.save(data, 4)
    assert mgr.get("p").runtime is not rt


def test_layout_save_of_a_stopped_plan_stays_a_normal_save() -> None:
    mgr, io, _, _ = setup()
    io.states[SRC] = "3"
    mgr.load([{**ramp_plan(), "enabled": False, "rev": 1}])
    mgr.start()
    data = copy.deepcopy(mgr.get("p").data)
    data["blocks"][0]["x"] = 40.0
    state = mgr.save(data, 1)
    assert state.runtime is None and state.data["rev"] == 2 and state.data["blocks"][0]["x"] == 40.0


def ref_plans() -> list[dict[str, Any]]:
    src = {
        "id": "g",
        "name": "Global",
        "group": "Globale Regelungen",
        "enabled": True,
        "rev": 1,
        "sheets": [{"id": "s1", "name": "Sollwert"}],
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "ro", "type": "REF_OUT_REAL", "params": {"name": "sollwert"}, "sheet": "s1"},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}],
    }
    dst = {
        "id": "r", "name": "Raum", "group": "Raumregelung", "enabled": True, "rev": 1,
        "sheets": [{"id": "a", "name": "Temperatur"}, {"id": "b", "name": "Jalousie"}],
        "blocks": [
            {"id": "ri", "type": "REF_IN_REAL", "params": {"name": "sollwert"}, "sheet": "b"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}, "sheet": "b"},
        ],
        "wires": [{"from": ["ri", "OUT"], "to": ["o", "IN"]}],
    }  # fmt: skip
    return [src, dst]


def test_page_references_between_plans() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "21.5"
    mgr.load(ref_plans())
    mgr.start()
    assert io.writes[-1] == (DST, "", 21.5)
    io.set(SRC, "22")
    assert io.writes[-1] == (DST, "", 22.0)
    refs = {(r["dir"], r["plan_id"]): r for r in mgr.refs()}
    assert refs[("out", "g")]["sheet_name"] == "Sollwert"
    assert refs[("in", "r")]["sheet_name"] == "Jalousie" and refs[("in", "r")]["value"] == 22.0
    # saving the source (restart) keeps the target valid, disabling invalidates it
    data = mgr.get("g").data
    mgr.save(data, data["rev"])
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") == 22.0
    mgr.set_enabled("g", False)
    clock.advance(0)
    assert mgr.value("r", "ri", "OUT") is None
    # group and sheets round-trip
    assert mgr.get("r").data["group"] == "Raumregelung"
    assert mgr.get("r").data["blocks"][0]["sheet"] == "b"


ARRIVE = "input_boolean.yaac_test_arrive"
LATCHED = "input_boolean.yaac_test_latched"


def pulse_plans(mode: str) -> list[dict[str, Any]]:
    """Event-mode sender IN_BOOL -> REF_OUT_BOOL, receiver REF_IN_BOOL -> SR -> OUT_BOOL."""
    src = {
        "id": "g", "name": "Global", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": ARRIVE}},
            {"id": "ro", "type": "REF_OUT_BOOL", "params": {"name": "ankunft"}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}],
    }  # fmt: skip
    cycle = {"mode": "cycle", "cycle_ms": 1000} if mode == "cycle" else {}
    dst = {
        "id": "r", "name": "Raum", "enabled": True, "rev": 1, **cycle,
        "blocks": [
            {"id": "ri", "type": "REF_IN_BOOL", "params": {"name": "ankunft"}},
            {"id": "sr", "type": "SR"},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": LATCHED}},
        ],
        "wires": [
            {"from": ["ri", "OUT"], "to": ["sr", "S1"]},
            {"from": ["sr", "Q1"], "to": ["o", "IN"]},
        ],
    }  # fmt: skip
    return [src, dst]


def test_bool_reference_pulse_reaches_cycle_plan() -> None:
    """A pulse sent between two cycles of the receiving plan is seen at its next cycle."""
    mgr, io, clock, _ = setup()
    io.states[ARRIVE] = "off"
    mgr.load(pulse_plans("cycle"))
    mgr.start()
    clock.advance(1.2)
    assert mgr.value("r", "sr", "Q1") is False
    io.set(ARRIVE, "on")
    io.set(ARRIVE, "off")  # back at once, long before the cycle at 2.0
    assert mgr.value("r", "ri", "OUT") is False
    clock.advance(0.8)
    assert mgr.value("r", "ri", "OUT") is True
    assert mgr.value("r", "sr", "Q1") is True and io.states[LATCHED] is True
    clock.advance(1)
    assert mgr.value("r", "ri", "OUT") is False


def test_bool_reference_messages_of_one_round_each_delivered() -> None:
    """Two messages of a BOOL reference in one delivery round: an event-mode receiver
    computes each change (the pulse is not reduced to its last value)."""
    mgr, io, clock, _ = setup()
    io.states[ARRIVE] = "off"
    mgr.load(pulse_plans("event"))
    mgr.start()
    assert mgr.value("r", "sr", "Q1") is False
    mgr._publish("ankunft", True, hold=True)
    mgr._publish("ankunft", True, hold=True)
    mgr._publish("ankunft", False, hold=True)
    mgr._deliver_refs()
    assert mgr.value("r", "ri", "OUT") is False
    assert mgr.value("r", "sr", "Q1") is True and io.states[LATCHED] is True


def test_page_reference_names_unique_and_required() -> None:
    mgr, _, _, _ = setup()
    src, dst = ref_plans()
    mgr.load([src])
    dup = {
        **dst,
        "id": "x",
        "blocks": [{"id": "z", "type": "REF_OUT_REAL", "params": {"name": "sollwert"}}],
        "wires": [],
    }
    with pytest.raises(ValidationError, match="already defined"):
        mgr.save(dup)
    empty = {**dup, "blocks": [{"id": "z", "type": "REF_IN_BOOL", "params": {"name": ""}}]}
    with pytest.raises(ValidationError, match="name missing"):
        mgr.save(empty)


def sender(pid: str, entity: str, name: str = "push") -> dict[str, Any]:
    return {
        "id": pid, "name": pid, "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": entity}},
            {"id": "k", "type": "B2R"},
            {"id": "m", "type": "SEL_DATA", "params": {
                "n_inputs": 3, "IN0": {"m": f"{pid} off"}, "IN1": {"m": f"{pid} on"}}},
            {"id": "ro", "type": "REF_OUT_DATA", "params": {"name": name}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["k", "IN"]},
            {"from": ["k", "OUT"], "to": ["m", "K"]},
            {"from": ["m", "OUT"], "to": ["ro", "IN"]},
        ],
    }  # fmt: skip


def receiver(rtype: str = "REF_IN_DATA") -> dict[str, Any]:
    return {
        "id": "n", "name": "Notify", "enabled": True, "rev": 1,
        "blocks": [{"id": "ri", "type": rtype, "params": {"name": "push"}}],
        "wires": [],
    }  # fmt: skip


def test_message_channel_with_several_senders() -> None:
    mgr, io, clock, _ = setup()
    a, b = "input_boolean.yaac_test_a", "input_boolean.yaac_test_b"
    io.states.update({a: "off", b: "off"})
    mgr.load([sender("s1", a), sender("s2", b), receiver()])
    mgr.start()
    assert mgr.value("n", "ri", "OUT") is None  # the values at the start are no messages
    assert mgr.get("s1").warnings == [] and mgr.get("n").warnings == []
    lone = {
        **receiver(),
        "id": "lone",
        "blocks": [{"id": "x", "type": "REF_IN_TEXT", "params": {"name": "idle"}}],
    }
    assert mgr.save(lone).warnings == []  # a channel without senders is no problem
    io.set(a, "on")
    assert mgr.value("n", "ri", "OUT") == {"m": "s1 on"}
    io.set(b, "on")
    assert mgr.value("n", "ri", "OUT") == {"m": "s2 on"}
    io.set(a, "off")
    assert mgr.value("n", "ri", "OUT") == {"m": "s1 off"}
    # a stopping sender sends no "gone" message, a restarted receiver does not get the last again
    mgr.set_enabled("s1", False)
    clock.advance(0)
    assert mgr.value("n", "ri", "OUT") == {"m": "s1 off"}
    data = mgr.get("n").data
    mgr.save(data, data["rev"])
    clock.advance(0)
    assert mgr.value("n", "ri", "OUT") is None
    io.set(b, "off")
    assert mgr.value("n", "ri", "OUT") == {"m": "s2 off"}
    links = [r for r in mgr.refs() if r["name"] == "push"]
    assert sorted((r["dir"], r["type"]) for r in links) == [
        ("in", "DATA"), ("out", "DATA"), ("out", "DATA")]  # fmt: skip


def test_message_channel_names_keep_one_type() -> None:
    mgr, _, _, _ = setup()
    mgr.load([sender("s1", "input_boolean.yaac_test_a")])
    two = sender("s2", "input_boolean.yaac_test_b")
    two["blocks"].append({"id": "ro2", "type": "REF_OUT_DATA", "params": {"name": "push"}})
    two["wires"].append({"from": ["m", "OUT"], "to": ["ro2", "IN"]})
    mgr.save(two)  # several senders of one channel, also in one plan
    text = {
        **receiver(),
        "id": "t",
        "blocks": [{"id": "x", "type": "REF_OUT_TEXT", "params": {"name": "push"}}],
    }
    with pytest.raises(ValidationError, match="already defined"):
        mgr.save(text)
    real = {
        **receiver(),
        "id": "u",
        "blocks": [{"id": "x", "type": "REF_OUT_REAL", "params": {"name": "push"}}],
    }
    with pytest.raises(ValidationError, match="already defined"):
        mgr.save(real)


def move_plan(**extra: Any) -> dict[str, Any]:
    return {
        "id": "m",
        "name": "Move",
        "enabled": True,
        "blocks": [
            {"id": "x", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "e", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_en"}},
            {"id": "mem", "type": "MOVE"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [
            {"from": ["x", "OUT"], "to": ["mem", "IN"]},
            {"from": ["e", "OUT"], "to": ["mem", "EN"]},
            {"from": ["mem", "OUT"], "to": ["o", "IN"]},
        ],
        **extra,
    }


def test_retained_state_survives_restart() -> None:
    saved: list[int] = []
    clock, io = FakeClock(), FakeIO()
    io.states.update({SRC: "21", "input_boolean.yaac_test_en": "off"})
    mgr = Manager(clock, io, on_retain=lambda: saved.append(1))
    mgr.load([move_plan()])
    mgr.start()
    assert mgr.retained == {}
    io.set("input_boolean.yaac_test_en", "on")  # setback starts: remember 21
    assert mgr.retained == {"m": {"mem": 21.0}} and saved
    io.set(SRC, "10")
    assert mgr.value("m", "mem", "OUT") == 21.0
    mgr.stop()

    # HA restart while EN is on and the thermostat reports the setback value
    io2 = FakeIO()
    io2.states.update({SRC: "10", "input_boolean.yaac_test_en": "on"})
    mgr2 = Manager(FakeClock(), io2)
    mgr2.load(mgr.dump())
    mgr2.retained = {"m": {"mem": 21.0, "gone": 5.0}}
    mgr2.start()
    assert mgr2.value("m", "mem", "OUT") == 21.0
    assert mgr2.retained == {"m": {"mem": 21.0}}  # state of a removed block dropped
    mgr2.delete("m")
    assert mgr2.retained == {}


def latch_plan(**extra: Any) -> dict[str, Any]:
    a, r = "input_boolean.yaac_test_a", "input_boolean.yaac_test_r"
    return {
        "id": "l",
        "name": "Latch",
        "enabled": True,
        "blocks": [
            {"id": "a", "type": "IN_BOOL", "params": {"entity_id": a}},
            {"id": "r", "type": "IN_BOOL", "params": {"entity_id": r}},
            {"id": "rs", "type": "RS", **extra.get("rs", {})},
            {"id": "tof", "type": "TOF", "params": {"PT": 600}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": "input_boolean.yaac_test_o"}},
        ],
        "wires": [
            {"from": ["a", "OUT"], "to": ["rs", "S"]},
            {"from": ["r", "OUT"], "to": ["rs", "R1"]},
            {"from": ["a", "OUT"], "to": ["tof", "IN"]},
            {"from": ["tof", "Q"], "to": ["o", "IN"]},
        ],
    }


def test_all_stateful_blocks_retained_by_default() -> None:
    clock, io = FakeClock(), FakeIO()
    io.states.update({"input_boolean.yaac_test_a": "off", "input_boolean.yaac_test_r": "off"})
    mgr = Manager(clock, io)
    mgr.load([latch_plan()])
    mgr.start()
    io.set("input_boolean.yaac_test_a", "on")
    io.set("input_boolean.yaac_test_a", "off")  # latch set, off delay running
    clock.advance(200)
    assert mgr.value("l", "rs", "Q1") is True and mgr.value("l", "tof", "Q") is True
    mgr.stop()

    # restart: the latch stays set and the off delay goes on with its remaining 400 s
    clock2, io2 = FakeClock(), FakeIO()
    io2.states.update({"input_boolean.yaac_test_a": "off", "input_boolean.yaac_test_r": "off"})
    mgr2 = Manager(clock2, io2)
    mgr2.load(mgr.dump())
    mgr2.retained = mgr.retained
    mgr2.start()
    assert mgr2.value("l", "rs", "Q1") is True
    assert mgr2.value("l", "tof", "Q") is True
    clock2.advance(390)
    assert mgr2.value("l", "tof", "Q") is True
    clock2.advance(20)
    assert mgr2.value("l", "tof", "Q") is False


def test_retain_can_be_switched_off_per_block() -> None:
    clock, io = FakeClock(), FakeIO()
    io.states.update({"input_boolean.yaac_test_a": "on", "input_boolean.yaac_test_r": "off"})
    mgr = Manager(clock, io)
    mgr.load([latch_plan(rs={"retain": False})])
    assert mgr.dump()[0]["blocks"][2]["retain"] is False
    assert "retain" not in mgr.dump()[0]["blocks"][3]
    mgr.start()
    assert "rs" not in mgr.retained["l"] and "tof" in mgr.retained["l"]
    # online: switched on, the state is stored at once; off again drops it
    rev = int(mgr.get("l").data.get("rev", 0))
    state, live = mgr.tune("l", "rs", {"retain": True}, rev)
    assert live and mgr.retained["l"]["rs"] == {"q": True}
    state, live = mgr.tune("l", "rs", {"retain": False}, state.data["rev"])
    assert live and "rs" not in mgr.retained["l"]


# -- last working version -----------------------------------------------------
def test_failing_edit_runs_last_working_version() -> None:
    from custom_components.yaac.engine.manager import GOOD_AFTER

    mgr, io, clock, _ = setup()
    io.states[SRC] = "3"
    io.states["input_boolean.yaac_test_a"] = "on"
    mgr.load([{**ramp_plan(), "enabled": True, "rev": 4}])
    mgr.start()
    clock.advance(GOOD_AFTER + 1)
    assert mgr.last_good["p"]["rev"] == 4
    # the edit does not run (feedback loop never settles): rev 4 keeps running
    loop = [
        {"id": "a", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_a"}},
        {"id": "x", "type": "XOR"},
    ]
    wires = [
        {"from": ["a", "OUT"], "to": ["x", "IN1"]},
        {"from": ["x", "OUT"], "to": ["x", "IN2"], "delay": True},
    ]
    base = ramp_plan()
    state = mgr.save({**base, "enabled": True, "blocks": base["blocks"] + loop, "wires": base["wires"] + wires}, rev=4)  # fmt: skip
    assert (state.status, state.fallback_rev) == ("fallback", 4)
    assert "converge" in (state.error or "")
    assert state.summary()["fallback_rev"] == 4
    assert state.data["rev"] == 5  # the edit is stored
    io.set(SRC, "8")
    clock.advance(10)
    assert io.writes[-1][0] == DST  # the old version still drives the output
    # a fixed edit runs again and becomes the next working version later
    state = mgr.save({**ramp_plan(), "enabled": True}, rev=5)
    assert (state.status, state.fallback_rev, state.error) == ("running", None, None)
    clock.advance(GOOD_AFTER + 1)
    assert mgr.last_good["p"]["rev"] == 6


def test_failure_without_working_version_stops() -> None:
    mgr, io, clock, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "on"
    mgr.load([loop_plan()])
    mgr.start()
    assert (mgr.get("loop").status, mgr.get("loop").fallback_rev) == ("error", None)


def test_runtime_error_falls_back_and_fallback_error_stops() -> None:
    from custom_components.yaac.engine.manager import GOOD_AFTER

    mgr, io, clock, _ = setup()
    io.states["input_boolean.yaac_test_a"] = "off"
    good = {**loop_plan(), "rev": 2}
    mgr.load([good])
    mgr.last_good["loop"] = {**loop_plan(), "rev": 1}  # the same loop, also broken when a = on
    mgr.start()
    assert mgr.get("loop").status == "running"
    io.set("input_boolean.yaac_test_a", "on")  # rev 2 fails, rev 1 cannot start either
    state = mgr.get("loop")
    assert (state.status, state.runtime, state.fallback_rev) == ("error", None, None)
    assert "converge" in (state.error or "")
    clock.advance(GOOD_AFTER + 1)
    assert mgr.last_good["loop"]["rev"] == 1


def test_stacked_blocks_warn_only_from_three_on_one_sheet() -> None:
    from custom_components.yaac.engine.graph import BlockSpec
    from custom_components.yaac.engine.manager import stack_warnings

    def b(i: str, x: float = 0, y: float = 0, sheet: str = "", type: str = "ADD") -> BlockSpec:
        return BlockSpec(id=i, type=type, x=x, y=y, sheet=sheet)

    assert stack_warnings([b("a"), b("b")]) == []
    assert len(stack_warnings([b("a"), b("b"), b("c")])) == 1
    assert stack_warnings([b("a"), b("b"), b("c", sheet="s2")]) == []
    assert stack_warnings([b("a"), b("b"), b("n", type="NOTE")]) == []
    assert stack_warnings([b("a"), b("b"), b("c", x=20)]) == []


def test_plan_save_reports_stacked_blocks() -> None:
    mgr, io, _, _ = setup()
    data = ramp_plan()
    for blk in data["blocks"]:
        blk["x"] = blk["y"] = 0
    mgr.start()
    state = mgr.save(data)
    assert any("share the position" in w for w in state.summary()["warnings"])
