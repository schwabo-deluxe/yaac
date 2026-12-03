"""PID controller, ISA (ideal) form: u = KP * (e + 1/TI * int(e) + TD * de/dt)."""

from __future__ import annotations

from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
EPS = 1e-9


@register("PID", "control", "PID")
class Pid(Block):
    """PID with clamping anti-windup, bumpless MAN/AUTO and selectable direction.

    - e = SP - PV; with ``reverse`` (e.g. cooling) e = PV - SP.
    - TI <= 0 disables the I part (it then holds its value as a bias).
    - D acts on PV only (no setpoint kick) and is updated every ``cycle_s``.
    - The I part integrates on every evaluation over the elapsed interval with the
      previous error; it is frozen while it would push the output further into a limit.
    - MAN: OUT = MAN_VAL (clamped); the I part tracks so that AUTO starts bumpless.
    - Wakes every ``cycle_s`` seconds.
    """

    retain = True

    inputs = {
        "SP": R,
        "PV": R,
        "KP": R,
        "TI": R,
        "TD": R,
        "OUT_MIN": R,
        "OUT_MAX": R,
        "MAN": B,
        "MAN_VAL": R,
    }
    outputs = {"OUT": R}
    input_defaults = {"KP": 1.0, "TI": 0.0, "TD": 0.0, "OUT_MIN": 0.0, "OUT_MAX": 100.0}
    params = {"reverse": False, "cycle_s": 1.0}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.i = 0.0
        self.d = 0.0
        self.e_prev: float | None = None
        self.pv_prev: float | None = None
        self.since_tick = 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        f = cast(dict[str, float], inp)  # no invalid inputs reach execute
        lo, hi = f["OUT_MIN"], f["OUT_MAX"]
        if lo > hi:
            return {"OUT": None}
        kp, ti, td, pv = f["KP"], f["TI"], f["TD"], f["PV"]
        sign = -1.0 if self.p["reverse"] else 1.0
        e = sign * (f["SP"] - pv)
        cycle = max(float(self.p["cycle_s"]), 0.01)

        self.since_tick += dt
        if self.pv_prev is None:
            self.pv_prev, self.since_tick = pv, 0.0
        elif self.since_tick >= cycle - EPS:
            self.d = -sign * kp * td * (pv - self.pv_prev) / self.since_tick
            self.pv_prev, self.since_tick = pv, 0.0
        self.schedule(cycle - self.since_tick)

        p = kp * e
        if inp["MAN"]:
            out = min(max(f["MAN_VAL"], lo), hi)
            self.i = out - p - self.d
            self.e_prev = e
            return {"OUT": out}

        i_new = self.i
        if ti > 0 and self.e_prev is not None:
            i_new += kp * self.e_prev * dt / ti
        u = p + i_new + self.d
        if (u > hi and i_new > self.i) or (u < lo and i_new < self.i):
            i_new = self.i
        self.i = i_new
        self.e_prev = e
        return {"OUT": min(max(p + self.i + self.d, lo), hi)}


def _on_time(duty: float, cycle: float, min_on: float, min_off: float) -> float:
    """ON time (s) of a cycle for ``duty`` %: a pulse shorter than ``min_on`` becomes 0, a
    pause shorter than ``min_off`` becomes a full cycle (0 % and 100 % never toggle)."""
    on = min(max(duty, 0.0), 100.0) / 100.0 * cycle
    if on <= EPS or on < min_on - EPS:
        return 0.0
    if cycle - on <= EPS or cycle - on < min_off - EPS:
        return cycle
    return on


@register("PWM", "control", "PWM")
class Pwm(Block):
    """Time-proportional output: Q is on for IN % of every CYCLE seconds.

    - The duty is sampled at the start of a cycle (ON phase first, then OFF).
    - A pulse shorter than MIN_ON is dropped (0 %), a pause shorter than MIN_OFF is filled
      (100 %); 0 % stays off and 100 % stays on without toggling.
    - IN changes during the ON phase shorten or extend it at once (a running pulse still
      lasts MIN_ON; a remaining pause shorter than MIN_OFF keeps Q on to the cycle end).
      During the OFF phase a new IN waits for the next cycle.
    - A cycle end that was passed (late wake-up, restart, time jump) starts the next cycle
      at that moment; skipped cycles are not caught up.
    - EN false: Q off; EN back on starts a new cycle at once.
    """

    retain = True

    inputs = {"IN": R, "EN": B, "CYCLE": R, "MIN_ON": R, "MIN_OFF": R}
    outputs = {"Q": B, "DUTY": R, "ET": R}
    input_defaults = {"EN": True, "CYCLE": 1200.0, "MIN_ON": 120.0, "MIN_OFF": 120.0}
    meta = {
        "IN": {"unit": "%", "min": 0, "max": 100},
        "CYCLE": {"unit": "s", "min": 1},
        "MIN_ON": {"unit": "s", "min": 0},
        "MIN_OFF": {"unit": "s", "min": 0},
        "DUTY": {"unit": "%"},
        "ET": {"unit": "s"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.running = False
        self.et = 0.0
        self.on = 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        f = cast(dict[str, float], inp)  # no invalid inputs reach execute
        if not inp["EN"]:
            self.running, self.et, self.on = False, 0.0, 0.0
            return {"Q": False, "DUTY": 0.0, "ET": 0.0}
        cycle = max(f["CYCLE"], 1.0)
        min_on, min_off = max(f["MIN_ON"], 0.0), max(f["MIN_OFF"], 0.0)
        target = _on_time(f["IN"], cycle, min_on, min_off)
        if self.running:
            self.et += dt
        if not self.running or self.et >= cycle - EPS:
            self.running, self.et, self.on = True, 0.0, target
        elif self.et < self.on - EPS:  # ON phase: follow IN, a started pulse lasts MIN_ON
            on = max(target, self.et, min(min_on, cycle))
            if cycle - on < min_off - EPS:
                on = cycle
            self.on = on
        q = self.et < self.on - EPS
        self.schedule((self.on if q else cycle) - self.et)
        return {"Q": q, "DUTY": 100.0 * self.on / cycle, "ET": self.et}
