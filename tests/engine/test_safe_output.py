"""Safety value on outputs (failsafe review H7) and the demo catch-up (H8): OUT_REAL / OUT_BOOL /
COVER with SAFE (written also at the plan start, repeat_s), a demo that holds a cover gives the
plan's value back and ends when the wind guard wants the cover up. FakeClock only, no HA."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.io import REPEAT_MIN, OutputGate
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.types import PortType, Value

from .test_cover_block import BLIND, CoverIO

R = PortType.REAL
H = "input_number.yaac_test_h"
WIND = "input_boolean.yaac_test_wind"


# -- the gate ------------------------------------------------------------------------------
def gate(**kw: Any) -> tuple[OutputGate, list[Value], FakeClock]:
    clock, out = FakeClock(), []
    g = OutputGate(clock, out.append, R, **kw)
    return g, out, clock


def test_safe_value_is_written_at_the_start_instead_of_adopted() -> None:
    g, out, _clock = gate(current=0.0)
    g.adopt = True
    g.update(100.0, safe=True)
    assert out == [100.0] and g.last == 100.0


def test_without_safe_the_start_value_is_adopted() -> None:
    g, out, _clock = gate(current=0.0)
    g.adopt = True
    g.update(100.0)
    assert out == [] and g.last == 100.0


def test_safe_at_the_start_with_the_entity_already_there_writes_nothing() -> None:
    g, out, _clock = gate(current=100.0)
    g.adopt = True
    g.update(100.0, safe=True)
    assert out == []


def test_rising_edge_writes_an_unchanged_value_again() -> None:
    g, out, _clock = gate(current=100.0)
    g.update(100.0)  # (a valid value before: the cover was moved by hand since)
    g.update(100.0, safe=True)
    assert out == [100.0]
    g.update(100.0, safe=True)  # still SAFE, nothing new
    assert out == [100.0]
    g.update(100.0, safe=False)
    g.update(100.0, safe=True)
    assert out == [100.0, 100.0]


def test_safe_ignores_deadband_and_min_interval() -> None:
    g, out, clock = gate(deadband=10.0, min_interval=60.0)
    g.update(50.0)
    assert out == [50.0]
    clock.advance(1)
    g.update(55.0)  # below the dead band: not written
    assert out == [50.0]
    g.update(55.0, safe=True)  # a safety value is
    assert out == [50.0, 55.0]
    clock.advance(1)
    g.update(80.0, safe=True)  # and not put off by min_interval
    assert out == [50.0, 55.0, 80.0]


def test_repeat_while_safe_stops_when_safe_ends() -> None:
    g, out, clock = gate(repeat_s=60.0)
    g.update(100.0, safe=True)
    assert out == [100.0]
    clock.advance(59)
    assert out == [100.0]
    clock.advance(1)
    assert out == [100.0, 100.0]
    clock.advance(120)
    assert out == [100.0] * 4
    g.update(100.0, safe=False)
    clock.advance(600)
    assert out == [100.0] * 4  # SAFE over: nothing more, nothing written at the end


def test_repeat_is_off_by_default_and_has_a_floor() -> None:
    g, out, clock = gate()
    g.update(100.0, safe=True)
    clock.advance(3600)
    assert out == [100.0]
    g, out, clock = gate(repeat_s=1.0)  # below the floor
    g.update(100.0, safe=True)
    clock.advance(REPEAT_MIN - 1)
    assert out == [100.0]
    clock.advance(1)
    assert out == [100.0, 100.0]


def test_repeat_skips_when_the_read_back_shows_the_value_or_it_is_moving() -> None:
    shown = ["ok"]
    clock, out = FakeClock(), []
    g = OutputGate(
        clock, out.append, R, repeat_s=60.0, verify=lambda v: (shown[0], ""), current=0.0
    )
    g.update(100.0, safe=True)
    clock.advance(60)
    assert out == [100.0]  # at the value: not sent again
    shown[0] = "wait"
    clock.advance(60)
    assert out == [100.0]  # on its way
    shown[0] = "mismatch"  # moved by hand
    clock.advance(60)
    assert out == [100.0, 100.0]


def test_an_invalid_value_while_safe_stops_the_repeat_and_a_new_one_restarts_it() -> None:
    g, out, clock = gate(repeat_s=60.0)
    g.update(100.0, safe=True)
    g.update(None, safe=True)
    clock.advance(600)
    assert out == [100.0]
    g.update(100.0, safe=True)  # not a rising edge, but the repeat runs again
    clock.advance(60)
    assert out == [100.0, 100.0]


def test_demo_held_value_is_written_on_release_after_min_interval() -> None:
    g, out, clock = gate(min_interval=30.0, current=100.0)
    g.update(20.0)
    assert out == [20.0]
    g.held = 20.0  # (the writer found a demo and kept the value)
    g.release(100.0)  # the cover was set back to 100
    assert out == [20.0]  # min_interval counts from the restore
    clock.advance(30)
    assert out == [20.0, 20.0]
    g.release(20.0)  # nothing held: only compares
    g.update(20.0)
    assert out == [20.0, 20.0]


# -- OUT_REAL on a cover -----------------------------------------------------------------------
def plan(wind: bool = True, **out: Any) -> dict[str, Any]:
    wires = [{"from": ["h", "OUT"], "to": ["o", "IN"]}]
    if wind:
        wires.append({"from": ["w", "OUT"], "to": ["o", "SAFE"]})
    return {
        "id": "p",
        "name": "Blind",
        "enabled": True,
        "rev": 1,
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": H}},
            {"id": "w", "type": "IN_BOOL", "params": {"entity_id": WIND}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": BLIND, **out}},
        ],
        "wires": wires,
    }


def cover(position: float, tilt: float = 50.0) -> tuple[str, dict[str, float]]:
    return ("open", {"current_position": position, "current_tilt_position": tilt})


def rig(
    data: dict[str, Any], *, wind: str = "off", want: str = "100", at: float = 0.0
) -> tuple[Manager, CoverIO, FakeClock]:
    clock, io = FakeClock(1_000_000.0), CoverIO()
    io.states.update({H: want, WIND: wind, BLIND: cover(at)})
    mgr = Manager(clock, io)
    mgr.load([data])
    mgr.start()
    clock.advance(0.5)
    return mgr, io, clock


def moves(io: CoverIO) -> list[Value]:
    return [v for e, _s, v in io.writes if e == BLIND]


def test_start_with_safe_true_moves_the_cover() -> None:
    mgr, io, _clock = rig(plan(), wind="on")
    assert moves(io) == [100.0]
    start = [e for e in mgr.log.query(kind="write") if e["entity"] == BLIND]
    assert start and start[0]["trigger"] == "start"


def test_start_without_safe_never_moves_the_cover() -> None:
    mgr, io, clock = rig(plan(), wind="off")
    assert moves(io) == []
    clock.advance(3600)
    assert moves(io) == []
    io.set(H, "40")  # later values are written
    assert moves(io) == [40.0]
    mgr.stop()


def test_start_with_an_unwired_safe_never_moves_the_cover() -> None:
    _mgr, io, _clock = rig(plan(wind=False), wind="on")
    assert moves(io) == []


def test_wind_starting_later_writes_even_the_unchanged_value() -> None:
    _mgr, io, clock = rig(plan(), at=100.0)  # the cover is up, the plan wants it up
    assert moves(io) == []
    io.set(BLIND, cover(0.0))  # somebody moved it down by hand
    clock.advance(10)
    assert moves(io) == []  # (normal rules: the plan wrote nothing, it wants 100)
    io.set(WIND, "on")  # the wind guard: up
    assert moves(io) == [100.0]


def test_repeat_s_sends_again_every_period_while_safe_without_a_read_back() -> None:
    _mgr, io, clock = rig(plan(repeat_s=300), wind="on")
    assert moves(io) == [100.0]
    clock.advance(300)
    assert moves(io) == [100.0, 100.0]
    clock.advance(300)
    assert moves(io) == [100.0] * 3
    io.set(WIND, "off")  # the storm is over
    clock.advance(3600)
    assert moves(io) == [100.0] * 3


def test_repeat_with_a_read_back_checks_the_entity_first() -> None:
    clock, io = FakeClock(1_000_000.0), CoverIO()

    def verify(entity: str, service: str, port_type: PortType, value: Value) -> tuple[str, str]:
        pos = io.states[entity][1]["current_position"]
        return ("ok" if pos == value else "mismatch"), str(pos)

    io.verify = verify  # type: ignore[attr-defined]
    io.states.update({H: "100", WIND: "on", BLIND: cover(0.0)})
    mgr = Manager(clock, io)
    mgr.load([plan(repeat_s=300)])
    mgr.start()
    clock.advance(0.5)
    assert moves(io) == [100.0]
    clock.advance(1200)
    assert moves(io) == [100.0]  # it is at 100: nothing to repeat
    io.set(BLIND, cover(0.0))
    clock.advance(300)
    assert moves(io) == [100.0, 100.0]


def test_cover_block_safe_goes_to_position_and_slats() -> None:
    clock, io = FakeClock(1_000_000.0), CoverIO()
    io.states.update({H: "100", "input_number.yaac_test_t": "30", WIND: "on", BLIND: cover(0.0)})
    data = {
        "id": "p",
        "name": "Blind",
        "enabled": True,
        "rev": 1,
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": H}},
            {"id": "t", "type": "IN_REAL", "params": {"entity_id": "input_number.yaac_test_t"}},
            {"id": "w", "type": "IN_BOOL", "params": {"entity_id": WIND}},
            {"id": "c", "type": "COVER", "params": {"entity_id": BLIND, "repeat_s": 120}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["c", "POS"]},
            {"from": ["t", "OUT"], "to": ["c", "TILT"]},
            {"from": ["w", "OUT"], "to": ["c", "SAFE"]},
        ],
    }
    mgr = Manager(clock, io)
    mgr.load([data])
    mgr.start()
    clock.advance(0.5)
    assert [(s, v) for _e, s, v in io.writes] == [
        ("", 100.0),
        ("cover.set_cover_tilt_position", 30.0),
    ]
    rt = mgr.get("p").runtime
    assert rt is not None
    assert rt.blocks["c/set_pos"].p["repeat_s"] == 120


def test_out_bool_on_a_cover_takes_safe_too() -> None:
    clock, io = FakeClock(1_000_000.0), CoverIO()
    io.states.update({H: "on", WIND: "on", BLIND: ("closed", {})})
    data = {
        "id": "p",
        "name": "Blind",
        "enabled": True,
        "rev": 1,
        "blocks": [
            {"id": "h", "type": "IN_BOOL", "params": {"entity_id": H}},
            {"id": "w", "type": "IN_BOOL", "params": {"entity_id": WIND}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": BLIND}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["o", "IN"]},
            {"from": ["w", "OUT"], "to": ["o", "SAFE"]},
        ],
    }
    mgr = Manager(clock, io)
    mgr.load([data])
    mgr.start()
    clock.advance(0.5)
    assert moves(io) == [True]


# -- the demo (H8) ---------------------------------------------------------------------------
def demo_rig(wind: str = "off", **out: Any) -> tuple[Manager, CoverIO, FakeClock]:
    mgr, io, clock = rig(plan(**out), wind=wind, want="100", at=100.0)
    io.writes.clear()
    return mgr, io, clock


def test_plan_command_during_the_demo_is_applied_after_it() -> None:
    mgr, io, _clock = demo_rig()
    ended: list[str] = []
    s = mgr.demo_start("p", ["o"], ended.append)
    s.write(BLIND, "position", 40)
    io.set(H, "10")  # the plan wants the blind down meanwhile: blocked
    io.writes.clear()
    s.stop()
    assert [v for _e, _s, v in io.writes] == [100.0, 10.0]  # the restore, then the plan
    assert io.states[BLIND][1]["current_position"] == 10.0
    assert mgr.get("p").gates["o"].last == 10.0


def test_nothing_is_applied_when_the_plan_did_not_change_meanwhile() -> None:
    mgr, io, _clock = demo_rig()
    s = mgr.demo_start("p", ["o"])
    s.write(BLIND, "position", 40)
    io.writes.clear()
    s.stop()
    assert [v for _e, _s, v in io.writes] == [100.0]  # only the restore


def test_the_catch_up_respects_min_interval_of_the_output() -> None:
    mgr, io, clock = demo_rig(min_interval_s=30)
    s = mgr.demo_start("p", ["o"])
    io.set(H, "10")
    io.writes.clear()
    s.stop()
    assert [v for _e, _s, v in io.writes] == [100.0]  # restore; the plan value follows
    clock.advance(29)
    assert [v for _e, _s, v in io.writes] == [100.0]
    clock.advance(1)
    assert [v for _e, _s, v in io.writes] == [100.0, 10.0]


def test_wind_guard_ends_the_demo_and_the_cover_goes_up() -> None:
    mgr, io, clock = demo_rig()
    ended: list[str] = []
    s = mgr.demo_start("p", ["o"], ended.append)
    s.write(BLIND, "position", 30)  # the demo moves the blind down
    io.set(H, "100")
    io.set(WIND, "on")  # real weather: gusts
    assert mgr.demo.holds(BLIND)  # (the end comes in a moment, not inside the write)
    clock.advance(0.1)
    assert ended == ["wind"] and not mgr.demo.holds(BLIND)
    assert moves(io)[-1] == 100.0 and io.states[BLIND][1]["current_position"] == 100.0
    blocked = [e for e in mgr.log.query(kind="write_blocked") if e["text"] == "demo"]
    assert blocked  # the first attempt was refused, then the demo ended
    assert any("demo ended: wind" in e["text"] for e in mgr.log.query(kind="plan"))


def test_wind_guard_active_while_the_demo_starts_ends_it_with_the_first_write() -> None:
    mgr, io, clock = demo_rig(wind="on", repeat_s=60)
    io.set(BLIND, cover(10.0))  # moved down; SAFE true, the plan already wrote 100 once
    ended: list[str] = []
    mgr.demo_start("p", ["o"], ended.append)
    clock.advance(60)  # the repeat finds the cover held by the demo
    clock.advance(0.1)
    assert ended == ["wind"]
    assert moves(io)[-1] == 100.0


def test_demo_stop_with_nothing_held_leaves_other_gates_alone() -> None:
    mgr, io, _clock = demo_rig()
    gate_before = mgr.get("p").gates["o"].last
    s = mgr.demo_start("p", ["o"])
    s.stop()
    assert mgr.get("p").gates["o"].last == gate_before == 100.0


@pytest.mark.parametrize("repeat", [0, 5])
def test_repeat_param_is_an_ordinary_param(repeat: float) -> None:
    mgr, _io, _clock = rig(plan(repeat_s=repeat), wind="on")
    rt = mgr.get("p").runtime
    assert rt is not None and rt.blocks["o"].p["repeat_s"] == repeat


def test_cover_gate_adopts_its_first_valid_value_after_an_invalid_start() -> None:
    g, out, _clock = gate(current=0.0)
    g.adopt = True
    g.update(None)  # start computation: input still invalid
    g.adopt_until_valid = True  # (what Manager._started_gates does)
    assert g.adopt
    g.update(40.0)  # the forecast arrives
    assert out == [] and g.last == 40.0 and not g.adopt
    g.update(60.0)
    assert out == [60.0]


def test_cover_gate_invalid_start_still_writes_safe_at_once() -> None:
    g, out, _clock = gate(current=0.0)
    g.adopt = True
    g.update(None)
    g.adopt_until_valid = True
    g.update(100.0, safe=True)
    assert out == [100.0] and not g.adopt


# -- deadband never swallows 0 or the range limits ---------------------------------------------
def test_zero_is_written_below_the_deadband() -> None:
    g, out, _clock = gate(deadband=1.0)
    g.update(0.81)
    assert out == [0.81]
    g.update(0.0)  # |0 - 0.81| < 1, but 0 must reach the actuator
    assert out == [0.81, 0.0]
    g.update(0.0)  # unchanged: not again
    assert out == [0.81, 0.0]


def test_range_limits_are_written_below_the_deadband() -> None:
    g, out, _clock = gate(deadband=5.0, bounds=lambda: (10.0, 30.0))
    g.update(28.0)
    g.update(30.0)  # the maximum, 2 away
    g.update(29.0)  # inside the dead band: skipped
    g.update(14.0)  # 16 away: written
    g.update(12.0)  # inside the dead band: skipped
    g.update(10.0)  # the minimum, 4 away
    assert out == [28.0, 30.0, 14.0, 10.0]


def test_a_non_limit_value_below_the_deadband_is_still_skipped() -> None:
    g, out, _clock = gate(deadband=1.0, bounds=lambda: (None, 30.0))
    g.update(20.0)
    g.update(20.4)
    assert out == [20.0]


def test_min_interval_still_delays_a_zero() -> None:
    g, out, clock = gate(deadband=1.0, min_interval=60.0)
    g.update(0.5)
    clock.advance(1)
    g.update(0.0)
    assert out == [0.5]
    clock.advance(60)
    assert out == [0.5, 0.0]
