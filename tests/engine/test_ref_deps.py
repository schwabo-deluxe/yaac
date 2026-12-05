"""Plans that read a reference no running plan publishes: the SEL block only needs the selected
input, the dependency check (``engine/ref_deps.py``) and the warnings of the receiving plan."""

from __future__ import annotations

import copy
from typing import Any

import pytest

from custom_components.yaac.engine.ref_deps import PlanRefs, ref_problems

from .test_manager import DST, SRC, ref_plans, setup

WIN = "input_boolean.yaac_test_window"


def plan(pid: str, **kw: Any) -> PlanRefs:
    return PlanRefs(pid, kw.pop("name", pid.upper()), kw.pop("enabled", True),
                    kw.pop("status", "running"), **kw)  # fmt: skip


def names(problems: list[Any]) -> list[tuple[str, str]]:
    return [(p.name, p.reason) for p in problems]


# -- pure dependency check -------------------------------------------------
def test_running_publisher_is_fine() -> None:
    pub = plan("g", publishes=frozenset({"x"}))
    assert ref_problems([pub, plan("r", reads=frozenset({"x"}))]) == []


@pytest.mark.parametrize(
    ("kw", "reason"),
    [
        ({"enabled": False, "status": "stopped"}, "disabled"),
        ({"status": "stopped"}, "stopped"),
        ({"status": "error"}, "error"),
    ],
)
def test_publisher_not_running(kw: dict[str, Any], reason: str) -> None:
    pub = plan("g", name="Global", publishes=frozenset({"x"}), **kw)
    reader = plan("r", name="Room", reads=frozenset({"x"}))
    (problem,) = ref_problems([pub, reader])
    assert (problem.name, problem.reason) == ("x", reason)
    assert problem.readers == (("r", "Room"),) and problem.publishers == (("g", "Global"),)


def test_no_publisher_and_disabled_readers() -> None:
    reader = plan("r", reads=frozenset({"x"}))
    assert names(ref_problems([reader])) == [("x", "no_publisher")]
    # a disabled plan does not depend on anything
    assert ref_problems([plan("r", enabled=False, status="stopped", reads=frozenset({"x"}))]) == []


def test_several_readers_one_problem_and_second_publisher_helps() -> None:
    off = plan("a", enabled=False, status="stopped", publishes=frozenset({"x"}))
    readers = [plan("r1", reads=frozenset({"x"})), plan("r2", reads=frozenset({"x"}))]
    (problem,) = ref_problems([off, *readers])
    assert [r[0] for r in problem.readers] == ["r1", "r2"]
    assert ref_problems([off, plan("b", publishes=frozenset({"x"})), *readers]) == []


def test_channels_need_a_sender_only_when_one_exists() -> None:
    reader = plan("r", reads_channels=frozenset({"c"}))
    assert ref_problems([reader]) == []  # messages pushed by hand are fine
    sender = plan("s", status="error", publishes_channels=frozenset({"c"}))
    assert names(ref_problems([reader, sender])) == [("c", "error")]
    assert ref_problems([reader, plan("s", publishes_channels=frozenset({"c"}))]) == []


# -- manager ----------------------------------------------------------------
def test_manager_reports_and_clears_the_problem() -> None:
    mgr, io, clock, changes = setup()
    io.states[SRC] = "21.5"
    mgr.load(ref_plans())
    mgr.start()
    assert mgr.ref_problems() == []
    mgr.set_enabled("g", False)
    clock.advance(0)
    (problem,) = mgr.ref_problems()
    assert (problem.name, problem.reason) == ("sollwert", "disabled")
    assert problem.readers == (("r", "Raum"),) and problem.publishers == (("g", "Global"),)
    assert any("not running" in w for w in mgr.get("r").warnings)
    mgr.set_enabled("g", True)
    clock.advance(0)
    assert mgr.ref_problems() == []
    assert not any("not running" in w for w in mgr.get("r").warnings)


def test_no_problem_while_the_plans_start() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "21.5"
    seen: list[list[Any]] = []
    mgr.on_change = lambda _pid: seen.append(mgr.ref_problems())
    plans = ref_plans()
    mgr.load([plans[1], plans[0]])  # the reader starts before its publisher
    mgr.start()
    assert seen and all(s == [] for s in seen)
    assert mgr.ref_problems() == []


def test_publisher_error_is_a_problem() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "21.5"
    mgr.load([{**ref_plans()[0], "enabled": False}, ref_plans()[1]])
    mgr.start()
    (problem,) = mgr.ref_problems()
    assert problem.reason == "disabled"


# -- window setback while the correction reference has no publisher -------
def setback_plan() -> dict[str, Any]:
    """Setpoint = correction ref + 22, window open -> 15 degC (like the room plans)."""
    return {
        "id": "room", "name": "Room", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "w", "type": "IN_BOOL", "params": {"entity_id": WIN}},
            {"id": "wk", "type": "B2R"},
            {"id": "k", "type": "REF_IN_REAL", "params": {"name": "korr"}},
            {"id": "base", "type": "ADD", "params": {"IN2": 22}},
            {"id": "wsel", "type": "SEL", "params": {"IN1": 15}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
        ],
        "wires": [
            {"from": ["w", "OUT"], "to": ["wk", "IN"]},
            {"from": ["k", "OUT"], "to": ["base", "IN1"]},
            {"from": ["base", "OUT"], "to": ["wsel", "IN0"]},
            {"from": ["wk", "OUT"], "to": ["wsel", "K"]},
            {"from": ["wsel", "OUT"], "to": ["o", "IN"]},
        ],
    }  # fmt: skip


def test_window_setback_works_without_the_correction_reference() -> None:
    mgr, io, clock, _ = setup()
    io.states[WIN] = "off"
    mgr.load([setback_plan()])
    mgr.start()
    assert mgr.value("room", "wsel", "OUT") is None  # no correction: no setpoint
    assert io.writes == []
    io.set(WIN, "on")
    assert mgr.value("room", "wsel", "OUT") == 15.0
    assert io.writes == [(DST, "", 15.0)]
    assert [p.reason for p in mgr.ref_problems()] == ["no_publisher"]
    assert any("korr" in w for w in mgr.get("room").warnings)
    io.set(WIN, "off")
    assert mgr.value("room", "wsel", "OUT") is None


def test_reference_default_gives_a_setpoint_without_publisher() -> None:
    mgr, io, clock, _ = setup()
    io.states[WIN] = "off"
    data = copy.deepcopy(setback_plan())
    data["blocks"][2]["params"]["default"] = 0
    mgr.load([data])
    mgr.start()
    assert mgr.value("room", "wsel", "OUT") == 22.0
