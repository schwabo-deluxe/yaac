"""Multi-tap (TAPS), sequence (SEQ) and OUT_REAL ``cover: move``: a wall switch flipped three
times quickly plays a confirmation jog on a cover. FakeClock only, no HA."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.timer import Seq, Taps, parse_steps
from custom_components.yaac.engine.io import (
    COVER_MOVE,
    NO_ATTRIBUTE,
    cover_move_action,
    write_service,
    written_attribute,
)
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.engine.writeback import write_effect

from .helpers import Rig, plan
from .test_manager import setup

R = PortType.REAL
BLIND = "cover.yaac_test_blind"
SWITCH = "input_boolean.yaac_test_sw"


def taps(**params: Any) -> Rig:
    rig = Rig(plan([("i", "IN_BOOL"), ("t", "TAPS", params)], ["i.OUT>t.IN"]))
    return rig


def flips(rig: Rig, values: list[bool], gap: float, pulses: list[bool]) -> None:
    """Set ``values`` ``gap`` seconds apart; record Q right after each one."""
    for value in values:
        rig.clock.advance(gap)
        rig.set(i=value)
        pulses.append(bool(rig.out("t", "Q")))


def test_taps_three_changes_within_the_window() -> None:
    rig = taps()
    rig.set(i=True)  # the reference, not a change
    pulses: list[bool] = []
    flips(rig, [False, True], 0.8, pulses)
    assert rig.out("t", "CNT") == 2.0
    flips(rig, [False], 0.8, pulses)
    assert pulses == [False, False, True]
    assert rig.out("t", "CNT") == 3.0
    rig.clock.advance(0)
    assert rig.out("t", "Q") is False and rig.out("t", "CNT") == 0.0
    # the count starts again: two more changes are not enough
    flips(rig, [True, False], 0.5, pulses)
    assert pulses[-2:] == [False, False]


def test_taps_too_slow_does_not_fire_and_the_window_clears() -> None:
    rig = taps(PT=3)
    rig.set(i=False)
    pulses: list[bool] = []
    flips(rig, [True, False, True], 1.6, pulses)  # 3.2 s from the first to the third change
    assert pulses == [False, False, False]
    assert rig.out("t", "CNT") == 2.0  # the first change has left the window
    rig.clock.advance(3)
    assert rig.out("t", "CNT") == 0.0
    # a slow pattern followed by quick changes: only those in the window count
    flips(rig, [False, True], 0.5, pulses)
    assert pulses[-1] is False
    flips(rig, [False], 0.5, pulses)
    assert pulses[-1] is True


def test_taps_first_value_is_the_reference() -> None:
    rig = taps(N=1)
    rig.set(i=True)
    assert rig.out("t", "Q") is False
    rig.clock.advance(1)
    rig.set(i=False)
    assert rig.out("t", "Q") is True


def test_taps_rising_counts_presses() -> None:
    rig = taps(N=2, edges="rising")
    rig.set(i=False)
    pulses: list[bool] = []
    flips(rig, [True, False, True], 0.3, pulses)
    assert pulses == [False, False, True]


def test_taps_param_check() -> None:
    assert Taps.check_params({"edges": "both"}) == []
    assert Taps.check_params({"edges": "x"})


def test_parse_steps() -> None:
    assert parse_steps("-1:1, 1:0.5; 0:0.2,") == [(-1.0, 1.0), (1.0, 0.5), (0.0, 0.2)]
    assert parse_steps("") == []
    for bad in ("1", "a:1", "1:-1"):
        with pytest.raises(ValueError):
            parse_steps(bad)
    assert Seq.check_params({"steps": "1:x"})
    assert Seq.check_params({"steps": "1:1"}) == []


def seq(**params: Any) -> Rig:
    return Rig(
        plan(
            [("g", "IN_BOOL"), ("v", "IN_BOOL"), ("s", "SEQ", params), ("d", "OUT_BOOL")],
            ["g.OUT>s.TRIG", "v.OUT>s.INV", "s.DONE>d.IN"],
        )
    )


def dones(rig: Rig) -> list[Any]:
    return [v for b, v in rig.writes if b == "d" and v is not None]


def test_seq_plays_the_steps_then_done() -> None:
    rig = seq()  # default: the cover jog -1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5
    rig.set(g=False, v=False)
    assert rig.out("s", "OUT") == 0.0 and rig.out("s", "BUSY") is False
    rig.set(g=True)
    assert rig.out("s", "OUT") == -1.0 and rig.out("s", "BUSY") is True
    assert rig.rt.timers() == {"s": (1.0, pytest.approx(2.7))}  # next step, whole sequence
    changes = []
    for dt in (1, 0.5, 0.2, 0.5):
        rig.clock.advance(dt)
        changes.append(rig.out("s", "OUT"))
    assert changes == [1.0, 0.0, 1.0, 0.0]
    assert rig.out("s", "BUSY") is True and dones(rig) == [False]
    rig.clock.advance(0.5)
    assert rig.out("s", "BUSY") is False and rig.out("s", "OUT") == 0.0
    assert dones(rig) == [False, True, False]  # one pulse
    assert rig.rt.timers() == {}


def test_seq_inv_mirrors_and_retrigger_is_ignored() -> None:
    rig = seq(steps="1:1, -1:0.5")
    rig.set(g=False, v=True)
    rig.set(g=True)
    assert rig.out("s", "OUT") == -1.0
    rig.set(v=False, g=False)  # INV is taken at the start
    rig.clock.advance(0.4)
    rig.set(g=True)  # ignored while it plays
    rig.clock.advance(0.6)
    assert rig.out("s", "OUT") == 1.0
    rig.clock.advance(0.5)
    assert rig.out("s", "OUT") == 0.0 and dones(rig) == [False, True, False]


def test_seq_disabled_or_empty_pulses_done_at_once() -> None:
    rig = seq(EN=False)
    rig.set(g=False, v=False)
    rig.set(g=True)
    assert rig.out("s", "DONE") is True and rig.out("s", "OUT") == 0.0
    assert rig.out("s", "BUSY") is False
    rig.clock.advance(0)
    assert rig.out("s", "DONE") is False
    empty = seq(steps="", idle=5)
    empty.set(g=False, v=False)
    empty.set(g=True)
    assert empty.out("s", "DONE") is True and empty.out("s", "OUT") == 5.0


def test_seq_first_trig_is_the_reference() -> None:
    rig = seq()
    rig.set(v=False, g=True)
    assert rig.out("s", "BUSY") is False


def test_seq_invalid_inputs_keep_it_valid() -> None:
    rig = seq(steps="1:1")  # v (INV) never set: invalid counts as false
    rig.set(g=False)
    assert rig.out("s", "OUT") == 0.0 and rig.out("s", "DONE") is False
    rig.set(g=None)  # unavailable: no edge, still valid
    assert rig.out("s", "BUSY") is False
    rig.set(g=True)
    assert rig.out("s", "OUT") == 1.0
    rig.clock.advance(1)
    assert dones(rig) == [False, True, False]


def test_cover_move_service() -> None:
    assert write_service(BLIND, {"cover": "move"}, R) == COVER_MOVE
    assert written_attribute(BLIND, COVER_MOVE, R) == NO_ATTRIBUTE
    assert [cover_move_action(v) for v in (1, 0.5, 0, -0.1, None)] == [
        "open_cover", "open_cover", "stop_cover", "close_cover", "stop_cover",
    ]  # fmt: skip
    # a jog cannot be simulated as a position: no write-back
    assert write_effect(BLIND, COVER_MOVE, R, 1) is None


def jog_plan() -> dict[str, Any]:
    """Switch -> TAPS -> SEQ (INV from a flag) -> OUT_REAL cover move; DONE -> a test output."""
    return {
        "id": "j", "name": "Jog",
        "blocks": [
            {"id": "sw", "type": "IN_BOOL", "params": {"entity_id": SWITCH}},
            {"id": "inv", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_inv"}},
            {"id": "tap", "type": "TAPS", "params": {}},
            {"id": "seq", "type": "SEQ", "params": {}},
            {"id": "mv", "type": "OUT_REAL", "params": {"entity_id": BLIND, "cover": "move"}},
            {"id": "done", "type": "OUT_BOOL", "params": {"entity_id": "input_boolean.yaac_test_done"}},
        ],
        "wires": [
            {"from": ["sw", "OUT"], "to": ["tap", "IN"]},
            {"from": ["tap", "Q"], "to": ["seq", "TRIG"]},
            {"from": ["inv", "OUT"], "to": ["seq", "INV"]},
            {"from": ["seq", "OUT"], "to": ["mv", "IN"]},
            {"from": ["seq", "DONE"], "to": ["done", "IN"]},
        ],
    }  # fmt: skip


@pytest.mark.parametrize(("inv", "first"), [("off", -1.0), ("on", 1.0)])
def test_manager_plays_the_jog_on_the_cover(inv: str, first: float) -> None:
    mgr, io, clock, _ = setup()
    io.states.update({SWITCH: "on", BLIND: "100", "input_boolean.yaac_test_inv": inv})
    mgr.start()
    mgr.save(jog_plan())
    mgr.set_enabled("j", True)
    moves = lambda: [(t, v) for e, t, v in io.writes if e == BLIND]  # noqa: E731
    assert moves() == []  # a start never stops or moves the cover
    for value in ("off", "on", "off"):
        clock.advance(0.7)
        io.set(SWITCH, value)
    assert moves() == [(COVER_MOVE, first)]
    clock.advance(1)
    clock.advance(0.5)
    clock.advance(0.2)
    clock.advance(0.5)
    assert [v for _, v in moves()] == [first, -first, 0.0, -first, 0.0]
    done = [v for e, _, v in io.writes if e == "input_boolean.yaac_test_done"]
    assert done == [False]  # DONE comes 0.5 s after the stop
    clock.advance(0.5)
    done = [v for e, _, v in io.writes if e == "input_boolean.yaac_test_done"]
    assert done == [False, True, False]
    assert [v for _, v in moves()] == [first, -first, 0.0, -first, 0.0]  # idle 0: no new stop
