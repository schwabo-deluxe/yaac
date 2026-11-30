"""Running timers exposed for the online view (``Runtime.timers``)."""

from __future__ import annotations

from .helpers import Rig, plan


def test_ton_timer_runs_until_q() -> None:
    rig = Rig(plan([("i", "IN_BOOL"), ("t", "TON", {"PT": 10})], ["i.OUT>t.IN"]))
    assert rig.rt.timers() == {}
    rig.clock.advance(5)
    rig.set(i=True)
    assert rig.rt.timers() == {"t": (15.0, 10.0)}  # FakeClock: wall == now
    rig.clock.advance(4)
    assert rig.rt.timers() == {"t": (15.0, 10.0)}
    rig.clock.advance(6)
    assert rig.out("t", "Q") is True
    assert rig.rt.timers() == {}


def test_ton_reset_clears_timer() -> None:
    rig = Rig(plan([("i", "IN_BOOL"), ("t", "TON", {"PT": 10})], ["i.OUT>t.IN"]))
    rig.set(i=True)
    rig.set(i=False)
    assert rig.rt.timers() == {}


def test_tof_and_tp() -> None:
    rig = Rig(
        plan(
            [("i", "IN_BOOL"), ("f", "TOF", {"PT": 20}), ("p", "TP", {"PT": 3})],
            ["i.OUT>f.IN", "i.OUT>p.IN"],
        )
    )
    rig.set(i=False)
    rig.set(i=True)
    assert set(rig.rt.timers()) == {"p"}  # TOF holds while IN is on, the pulse runs
    rig.clock.advance(1)
    rig.set(i=False)
    assert rig.rt.timers() == {"f": (21.0, 20.0), "p": (3.0, 3.0)}
    rig.clock.advance(2)
    assert set(rig.rt.timers()) == {"f"}
    rig.rt.stop()
    assert rig.rt.timers() == {}


def test_ton_rest_below_clock_resolution_does_not_spin() -> None:
    """At epoch times a float step is ~2e-7 s: a wake-up for a smaller rest must still move on
    (a simulation taking over a running timer from the live plan hung on it)."""
    from custom_components.yaac.engine.clock import FakeClock
    from custom_components.yaac.engine.runtime import Runtime

    clock = FakeClock(1_796_057_606.917)
    rt = Runtime(
        plan([("i", "IN_BOOL"), ("t", "TON", {"PT": 10})], ["i.OUT>t.IN"]), clock, lambda *_: None
    )
    rt.restore({"t": {"running": True, "et": 10 - 1e-7, "pt": 10.0}})
    rt.start()
    rt.set_input("i", True)
    start = rt.executions
    clock.advance(1)
    assert rt.get_output("t", "Q") is True
    assert rt.executions - start < 10
