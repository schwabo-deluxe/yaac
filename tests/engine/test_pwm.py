"""PWM: time-proportional output (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.runtime import STATE_KEY, Runtime

from .helpers import Rig, plan

CYCLE = 1200.0


def rig(**params: Any) -> Rig:
    p = {"CYCLE": CYCLE, "MIN_ON": 120, "MIN_OFF": 120, **params}
    r = Rig(plan([("i", "IN_REAL"), ("e", "IN_BOOL"), ("p", "PWM", p)], ["i.OUT>p.IN"]))
    return r


def trace(r: Rig, seconds: float, step: float = 10.0) -> list[bool]:
    """Q sampled every ``step`` seconds (after each advance)."""
    out = []
    for _ in range(round(seconds / step)):
        r.clock.advance(step)
        out.append(bool(r.out("p", "Q")))
    return out


def test_zero_percent_stays_off() -> None:
    r = rig()
    r.set(i=0.0)
    assert r.out("p", "Q") is False
    assert not any(trace(r, 3 * CYCLE))
    assert r.out("p", "DUTY") == 0.0


def test_hundred_percent_stays_on() -> None:
    r = rig()
    r.set(i=100.0)
    assert r.out("p", "Q") is True
    assert all(trace(r, 3 * CYCLE, step=1.0))
    assert r.out("p", "DUTY") == 100.0


def test_fifty_percent() -> None:
    r = rig()
    r.set(i=50.0)
    assert r.out("p", "Q") is True
    assert r.out("p", "DUTY") == 50.0
    r.clock.advance(599)
    assert r.out("p", "Q") is True
    r.clock.advance(1)
    assert r.out("p", "Q") is False
    r.clock.advance(599)
    assert r.out("p", "Q") is False
    r.clock.advance(1)
    assert r.out("p", "Q") is True  # next cycle
    assert r.out("p", "ET") == 0.0
    q = trace(r, 2 * CYCLE)
    assert sum(q) == len(q) // 2


def test_short_pulse_dropped_short_pause_filled() -> None:
    r = rig()
    r.set(i=5.0)  # 60 s < MIN_ON 120 s
    assert r.out("p", "Q") is False
    assert r.out("p", "DUTY") == 0.0
    assert not any(trace(r, CYCLE))
    r.set(i=95.0)  # takes effect at the next cycle; pause 60 s < MIN_OFF → full cycle
    r.clock.advance(CYCLE)
    assert r.out("p", "Q") is True
    assert r.out("p", "DUTY") == 100.0
    assert all(trace(r, CYCLE, step=1.0))
    r.set(i=10.0)  # 120 s = MIN_ON: allowed (from the next cycle)
    r.clock.advance(CYCLE - r.out("p", "ET"))  # type: ignore[operator]
    assert r.out("p", "DUTY") == 10.0
    assert r.out("p", "Q") is True
    r.clock.advance(120)
    assert r.out("p", "Q") is False


def test_in_change_during_on_phase() -> None:
    r = rig()
    r.set(i=50.0)
    r.clock.advance(100)
    r.set(i=80.0)  # extends: off at 960 s
    assert r.out("p", "DUTY") == 80.0
    r.clock.advance(859)
    assert r.out("p", "Q") is True
    r.clock.advance(1)
    assert r.out("p", "Q") is False


def test_in_drop_during_on_phase_keeps_min_on() -> None:
    r = rig()
    r.set(i=50.0)
    r.clock.advance(60)
    r.set(i=0.0)  # pulse already running: lasts MIN_ON
    assert r.out("p", "Q") is True
    r.clock.advance(59)
    assert r.out("p", "Q") is True
    r.clock.advance(1)
    assert r.out("p", "Q") is False
    assert r.out("p", "DUTY") == 10.0
    r.clock.advance(CYCLE)
    assert r.out("p", "Q") is False


def test_in_drop_after_min_on_switches_off_at_once() -> None:
    r = rig()
    r.set(i=50.0)
    r.clock.advance(300)
    r.set(i=20.0)  # 240 s already passed → off now
    assert r.out("p", "Q") is False
    assert r.out("p", "DUTY") == 25.0


def test_extension_leaving_short_pause_fills_cycle() -> None:
    r = rig()
    r.set(i=50.0)
    r.clock.advance(100)
    r.set(i=95.0)  # pause would be 60 s < MIN_OFF → on to the cycle end
    assert r.out("p", "DUTY") == 100.0
    assert all(trace(r, CYCLE - 100, step=1.0))


def test_in_change_during_off_phase_waits() -> None:
    r = rig()
    r.set(i=25.0)  # on 300 s
    r.clock.advance(400)
    assert r.out("p", "Q") is False
    r.set(i=100.0)
    assert r.out("p", "Q") is False
    r.clock.advance(799)
    assert r.out("p", "Q") is False
    r.clock.advance(1)
    assert r.out("p", "Q") is True
    assert r.out("p", "DUTY") == 100.0


def test_enable() -> None:
    r = Rig(
        plan(
            [("i", "IN_REAL"), ("e", "IN_BOOL"), ("p", "PWM", {"CYCLE": CYCLE})],
            ["i.OUT>p.IN", "e.OUT>p.EN"],
        )
    )
    r.set(e=True, i=50.0)
    assert r.out("p", "Q") is True
    r.clock.advance(700)
    assert r.out("p", "Q") is False
    r.set(e=False)
    assert r.out("p", "Q") is False
    r.set(i=100.0)
    assert not any(trace(r, CYCLE))
    r.set(e=True)  # new cycle at once
    assert r.out("p", "Q") is True
    assert r.out("p", "ET") == 0.0


def test_defaults() -> None:
    r = Rig(plan([("i", "IN_REAL"), ("p", "PWM")], ["i.OUT>p.IN"]))
    r.set(i=30.0)  # 20 min cycle: 6 min on
    r.clock.advance(359)
    assert r.out("p", "Q") is True
    r.clock.advance(1)
    assert r.out("p", "Q") is False
    r.clock.advance(840)
    assert r.out("p", "Q") is True


def test_time_jump_starts_new_cycle() -> None:
    """A restart after a long downtime (dt spans several cycles) starts a new cycle now."""
    clock = FakeClock(0.0)
    p = plan([("p", "PWM", {"CYCLE": CYCLE, "IN": 25.0})], [])
    rt = Runtime(p, clock, lambda *_: None)
    rt.restore({"p": {STATE_KEY: {"running": True, "et": 500.0, "on": 600.0}, "dt": 5000.0}})
    rt.start()
    assert rt.get_output("p", "ET") == 0.0
    assert rt.get_output("p", "Q") is True
    assert rt.get_output("p", "DUTY") == 25.0
    clock.advance(300)
    assert rt.get_output("p", "Q") is False


def test_restart_within_cycle_continues() -> None:
    clock = FakeClock(0.0)
    p = plan([("p", "PWM", {"CYCLE": CYCLE, "IN": 50.0})], [])
    rt = Runtime(p, clock, lambda *_: None)
    rt.restore({"p": {STATE_KEY: {"running": True, "et": 500.0, "on": 600.0}, "dt": 50.0}})
    rt.start()
    assert rt.get_output("p", "ET") == 550.0
    assert rt.get_output("p", "Q") is True
    clock.advance(50)
    assert rt.get_output("p", "Q") is False
    clock.advance(600)
    assert rt.get_output("p", "Q") is True


def test_long_advance_keeps_duty() -> None:
    """A long simulated jump (wake-ups fire in order) keeps the duty exactly."""
    r = rig()
    r.set(i=40.0)
    q = trace(r, 50 * CYCLE, step=60.0)
    assert sum(q) / len(q) == 0.4
    assert r.rt.executions < 50 * 3 + 20
