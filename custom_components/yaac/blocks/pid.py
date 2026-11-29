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
