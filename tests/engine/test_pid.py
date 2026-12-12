"""PID closed-loop tests against a PT1 plant (PT1 block as simulation)."""

from __future__ import annotations

from typing import Any

import pytest

from .helpers import Rig, calc, plan

OVERSHOOT_LIMIT = 0.02  # 2 % of the step height


def loop(pid: dict[str, Any], plant: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [("sp", "IN_REAL"), ("man", "IN_BOOL"), ("mv", "IN_REAL"),
         ("c", "PID", pid), ("s", "PT1", plant or {"K": 1, "T": 10})],
        ["sp.OUT>c.SP", "man.OUT>c.MAN", "mv.OUT>c.MAN_VAL",
         "c.OUT>s.IN", "s.OUT>c.PV~"],
    )  # fmt: skip
    rig = Rig(p)
    rig.set(man=False, mv=0, sp=0)
    return rig


def run(rig: Rig, seconds: int) -> list[float]:
    trace = []
    for _ in range(seconds):
        rig.clock.advance(1)
        trace.append(float(rig.out("s") or 0))
    return trace


def test_pid_step_response_no_overshoot() -> None:
    rig = loop({"KP": 2, "TI": 10})
    rig.set(sp=50)
    trace = run(rig, 120)
    assert max(trace) <= 50 * (1 + OVERSHOOT_LIMIT)
    assert trace[-1] == pytest.approx(50, abs=0.5)
    assert trace[40] > 45  # reasonably fast


def test_pid_with_derivative_settles() -> None:
    rig = loop({"KP": 3, "TI": 15, "TD": 1}, {"K": 1, "T": 10})
    rig.set(sp=30)
    trace = run(rig, 200)
    assert max(trace) <= 30 * (1 + OVERSHOOT_LIMIT * 5)
    assert trace[-1] == pytest.approx(30, abs=0.3)


def test_pid_anti_windup() -> None:
    rig = loop({"KP": 2, "TI": 10, "OUT_MAX": 40})
    rig.set(sp=80)  # unreachable: output saturates at 40
    run(rig, 300)
    assert rig.out("c") == 40.0
    assert rig.rt.blocks["c"].i <= 40.0  # type: ignore[attr-defined]
    rig.set(sp=20)
    run(rig, 1)
    assert rig.out("c") < 40.0  # leaves saturation at once, no wind-down delay
    trace = run(rig, 150)
    assert trace[-1] == pytest.approx(20, abs=0.3)


def test_pid_manual_bumpless() -> None:
    rig = loop({"KP": 2, "TI": 10})
    rig.set(sp=50)
    run(rig, 60)
    rig.set(mv=70, man=True)
    assert rig.out("c") == 70.0
    run(rig, 30)
    before = rig.out("c")
    rig.set(man=False)
    assert rig.out("c") == pytest.approx(before, abs=1e-6)


def test_pid_reverse_action() -> None:
    p = plan([("pv", "IN_REAL"), ("c", "PID", {"SP": 20, "KP": 10, "reverse": True})],
             ["pv.OUT>c.PV"])  # fmt: skip
    rig = Rig(p)
    rig.set(pv=25)  # too warm -> cooling output rises
    assert rig.out("c") == 50.0
    rig.set(pv=15)
    assert rig.out("c") == 0.0


def test_pid_invalid_limits_and_idle_wakeups() -> None:
    assert calc("PID", {"OUT_MIN": 10, "OUT_MAX": 0}) is None
    rig = Rig(plan([("c", "PID", {"cycle_s": 2})], []))
    assert rig.clock.pending == 1  # samples while enabled
    rig.clock.advance(10)
    assert rig.clock.pending == 1


def test_pv_gap_is_not_integrated() -> None:
    # snippet values: KP 30, TI 7200, error 0.5 K; PV invalid for 6 h
    p = plan(
        [("sp", "IN_REAL"), ("pv", "IN_REAL"), ("c", "PID", {"KP": 30, "TI": 7200, "cycle_s": 60})],
        ["sp.OUT>c.SP", "pv.OUT>c.PV"],
    )  # fmt: skip
    rig = Rig(p)
    rig.set(sp=21.0, pv=20.5)
    rig.clock.advance(600)
    before = float(rig.out("c") or 0)
    rig.set(pv=None)
    rig.clock.advance(6 * 3600)
    rig.set(pv=20.5)
    after = float(rig.out("c") or 0)
    step = 30 * 0.5 * 120 / 7200  # at most 2 cycles of integration
    assert after - before <= step + 1e-6
    assert after > before - 1e-6


# -- anti-windup: TRACK, I rate limit, dead band ------------------------------------------


def test_track_back_calculation_pulls_i_towards_delivered() -> None:
    p = plan(
        [("sp", "IN_REAL"), ("pv", "IN_REAL"), ("tr", "IN_REAL"),
         ("c", "PID", {"KP": 10, "TI": 3600, "OUT_MAX": 100})],
        ["sp.OUT>c.SP", "pv.OUT>c.PV", "tr.OUT>c.TRACK"],
    )  # fmt: skip
    rig = Rig(p)
    rig.set(sp=20, pv=17, tr=0.0)  # error 3 K, but nothing is delivered
    for _ in range(4 * 3600 // 10):
        rig.clock.advance(10)
    assert float(rig.out("c")) < 30.0  # type: ignore[arg-type]  # settles, not 100
    free = Rig(plan([("sp", "IN_REAL"), ("pv", "IN_REAL"), ("c", "PID", {"KP": 10, "TI": 3600})],
                    ["sp.OUT>c.SP", "pv.OUT>c.PV"]))  # fmt: skip
    free.set(sp=20, pv=17)
    for _ in range(4 * 3600 // 10):
        free.clock.advance(10)
    assert float(free.out("c")) > 99.0  # type: ignore[arg-type]  # unwired TRACK: old behaviour


def test_track_tt_param() -> None:
    def final_out(tt: float) -> float:
        p = plan(
            [("sp", "IN_REAL"), ("pv", "IN_REAL"), ("tr", "IN_REAL"),
             ("c", "PID", {"KP": 10, "TI": 3600, "track_ti": tt})],
            ["sp.OUT>c.SP", "pv.OUT>c.PV", "tr.OUT>c.TRACK"],
        )  # fmt: skip
        rig = Rig(p)
        rig.set(sp=20, pv=17, tr=0.0)
        for _ in range(120):
            rig.clock.advance(10)
        return float(rig.out("c"))  # type: ignore[arg-type]

    assert final_out(60) < final_out(7200)  # shorter Tt pulls faster


def test_i_rate_limit() -> None:
    rig = Rig(plan([("sp", "IN_REAL"), ("pv", "IN_REAL"),
                    ("c", "PID", {"KP": 5.0, "TI": 100, "i_rate_pct_h": 20})],
                   ["sp.OUT>c.SP", "pv.OUT>c.PV"]))  # fmt: skip
    rig.set(sp=20, pv=19)  # e = 1: p = 5 %, free I would grow 3 %/min
    for _ in range(3600):
        rig.clock.advance(1)
    assert float(rig.out("c")) == pytest.approx(5 + 20, abs=0.5)  # type: ignore[arg-type]


def test_deadband_is_soft() -> None:
    def out(pv: float, db: float) -> float:
        rig = Rig(plan([("sp", "IN_REAL"), ("pv", "IN_REAL"),
                        ("c", "PID", {"KP": 10.0, "deadband_k": db})],
                       ["sp.OUT>c.SP", "pv.OUT>c.PV"]))  # fmt: skip
        rig.set(sp=20, pv=pv)
        return float(rig.out("c"))  # type: ignore[arg-type]

    assert out(19.95, 0.1) == 0.0
    assert out(19.9, 0.1) == pytest.approx(0.0, abs=1e-9)  # inside the band: no output
    assert out(19.8, 0.1) == pytest.approx(1.0)  # only the part beyond the band counts
    assert out(19.8, 0.0) == pytest.approx(2.0)


class Room:
    """First-order room with dead time: dT/dt = (T_out - T) / tau + g * Q(t - dead)."""

    def __init__(self, tau: float = 14400.0, gain_k: float = 16.7, dead: float = 90.0) -> None:
        self.t, self.tout, self.tau = 20.0, 20.0, tau
        self.g = gain_k / tau
        self.q_hist = [0.0] * max(int(dead / 10), 1)

    def step(self, q: bool, dt: float = 10.0) -> float:
        self.q_hist.append(1.0 if q else 0.0)
        qd = self.q_hist.pop(0)
        self.t += dt * ((self.tout - self.t) / self.tau + self.g * qd)
        return self.t


def room_loop(quantize: bool, hours: float, sp: float = 21.0) -> list[float]:
    p = plan(
        [("sp", "IN_REAL"), ("pv", "IN_REAL"),
         ("c", "PID", {"KP": 30.0, "TI": 7200.0, "cycle_s": 60}),
         ("w", "PWM", {"quantize": quantize, "MIN_ON": 180, "MIN_OFF": 180})],
        ["sp.OUT>c.SP", "pv.OUT>c.PV", "c.OUT>w.IN", "w.TRACK>c.TRACK~"],
    )  # fmt: skip
    rig = Rig(p)
    room = Room()
    rig.set(sp=sp, pv=room.t)
    temps = []
    for _ in range(int(hours * 360)):
        rig.clock.advance(10)
        rig.set(pv=room.step(bool(rig.out("w", "Q"))))
        temps.append(room.t)
    return temps


def test_dead_zone_quantizer_holds_small_duty_without_plateau() -> None:
    """Holding 20.4 °C needs ~2.4 % duty (far below MIN_ON / cycle = 15 %): with the
    quantizer (MIN_ON pulses every few cycles) the room stays on target."""
    t = room_loop(True, 96, sp=20.4)[-24 * 360 :]
    assert max(abs(x - 20.4) for x in t) < 0.35
    assert sum(t) / len(t) == pytest.approx(20.4, abs=0.05)


def gated_loop(track: bool) -> tuple[list[float], list[float]]:
    """Valve disabled (window open) for 6 h with the room 1 K too cold, then enabled."""
    wires = ["sp.OUT>c.SP", "pv.OUT>c.PV", "c.OUT>w.IN", "en.OUT>w.EN"]
    p = plan(
        [("sp", "IN_REAL"), ("pv", "IN_REAL"), ("en", "IN_BOOL"),
         ("c", "PID", {"KP": 30.0, "TI": 7200.0, "cycle_s": 60, "OUT_MAX": 90}),
         ("w", "PWM", {})],
        wires + (["w.TRACK>c.TRACK~"] if track else []),
    )  # fmt: skip
    rig = Rig(p)
    room = Room()
    rig.set(sp=21.0, pv=room.t, en=False)
    temps, outs = [], []
    for k in range(30 * 360):
        if k == 6 * 360:
            rig.set(en=True)
        rig.clock.advance(10)
        rig.set(pv=room.step(bool(rig.out("w", "Q"))))
        temps.append(room.t)
        outs.append(float(rig.out("c")))  # type: ignore[arg-type]
    return temps, outs


def test_leaving_disabled_state_has_no_jump_with_track() -> None:
    temps, outs = gated_loop(True)
    assert outs[6 * 360 - 1] < 30.0  # I did not wind up while disabled
    assert max(outs[6 * 360 :]) < 40.0  # no jump to the limit after enabling
    assert max(temps) < 21.4  # first-order room with dead time: no big overshoot
    old_temps, old_outs = gated_loop(False)  # unwired TRACK: old behaviour
    assert old_outs[6 * 360 - 1] == 90.0  # wound up to OUT_MAX
    assert max(old_temps) > 21.8
