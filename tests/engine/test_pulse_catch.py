"""Pulse catching: a BOOL input of a cycle-mode plan shows a change that went back before the
next cycle for one cycle (PLC input latch); REAL inputs and event mode are unchanged."""

from __future__ import annotations

from custom_components.yaac.engine.sim import replay

from .helpers import Rig, plan


def _latch_rig(in_type: str = "IN_BOOL", mode: str = "cycle") -> Rig:
    extra = {"mode": "cycle", "cycle_ms": 1000} if mode == "cycle" else {}
    params = {"name": "ankunft"} if in_type.startswith("REF_") else {}
    p = plan([("i", in_type, params), ("s", "SR")], ["i.OUT>s.S1"], **extra)
    rig = Rig(p)
    rig.set(i=False)
    rig.clock.advance(1 if mode == "cycle" else 0)
    return rig


def test_pulse_between_cycles_is_seen_for_one_cycle() -> None:
    rig = _latch_rig()
    rig.clock.advance(0.3)
    rig.set(i=True)
    rig.clock.advance(0.2)
    rig.set(i=False)  # back before the cycle at 2.0
    assert rig.out("i") is False
    rig.clock.advance(0.5)  # cycle: the pulse
    assert rig.out("i") is True and rig.out("s", "Q1") is True
    rig.clock.advance(1)  # next cycle: the current value
    assert rig.out("i") is False
    rig.clock.advance(5)
    assert rig.out("i") is False


def test_ref_in_bool_pulse_between_cycles() -> None:
    rig = _latch_rig("REF_IN_BOOL")
    rig.rt.set_inputs("i", [True, False])  # one delivery with both messages
    rig.clock.advance(1)
    assert rig.out("i") is True and rig.out("s", "Q1") is True
    rig.clock.advance(1)
    assert rig.out("i") is False


def test_steady_change_unaffected() -> None:
    rig = _latch_rig()
    rig.set(i=True)
    rig.set(i=True)
    rig.clock.advance(1)
    assert rig.out("i") is True
    rig.clock.advance(3)
    assert rig.out("i") is True
    rig.set(i=False)
    rig.clock.advance(1)
    assert rig.out("i") is False


def test_short_drop_within_a_pulse_needs_no_extra_cycle() -> None:
    """true -> false -> true between two cycles: only the first change is held, the value
    ends where it is, so the cycle shows true once and stays true."""
    rig = _latch_rig()
    for v in (True, False, True):
        rig.set(i=v)
    rig.clock.advance(1)
    assert rig.out("i") is True
    rig.clock.advance(1)
    assert rig.out("i") is True


def test_change_after_shown_pulse_is_held_too() -> None:
    """A change during the cycle that shows a held pulse is held again: every value is seen,
    each delayed by at most one more cycle."""
    rig = _latch_rig()
    rig.set(i=True)
    rig.set(i=False)
    rig.clock.advance(1)  # shows true, false waits
    assert rig.out("i") is True
    rig.set(i=True)  # false was never shown: it comes first
    rig.clock.advance(1)
    assert rig.out("i") is False
    rig.clock.advance(1)
    assert rig.out("i") is True
    rig.clock.advance(1)
    assert rig.out("i") is True


def test_invalid_pulse_is_caught_too() -> None:
    rig = _latch_rig()
    rig.set(i=None)
    rig.set(i=False)
    rig.clock.advance(1)
    assert rig.out("i") is None
    rig.clock.advance(1)
    assert rig.out("i") is False


def test_real_input_takes_the_latest_value() -> None:
    p = plan([("i", "IN_REAL")], [], mode="cycle", cycle_ms=1000)
    rig = Rig(p)
    rig.set(i=1.0)
    rig.set(i=2.0)
    rig.set(i=0.0)
    rig.clock.advance(1)
    assert rig.out("i") == 0.0
    assert rig.rt.blocks["i"].latch is False  # type: ignore[attr-defined]


def test_replay_catches_the_pulse_like_live() -> None:
    """A replay of a cycle plan sees a recorded pulse between two cycles, as live does."""
    p = plan(
        [("i", "IN_BOOL"), ("s", "SR"), ("o", "OUT_BOOL")],
        ["i.OUT>s.S1", "s.Q1>o.IN"],
        mode="cycle",
        cycle_ms=1000,
    )
    res = replay(p, {"i": [(0, False), (10.2, True), (10.5, False)]}, 0, 20, keys=["i.OUT"])
    assert res.series["i.OUT"] == [(0, False), (11, True), (12, False)]
    assert res.writes["o"] == [(0, False), (11, True)]


def test_event_mode_unchanged() -> None:
    rig = _latch_rig(mode="event")
    assert rig.rt.blocks["i"].latch is False  # type: ignore[attr-defined]
    rig.set(i=True)
    assert rig.out("i") is True and rig.out("s", "Q1") is True
    rig.set(i=False)
    assert rig.out("i") is False
