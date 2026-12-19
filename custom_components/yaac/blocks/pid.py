"""PID controller, ISA (ideal) form: u = KP * (e + 1/TI * int(e) + TD * de/dt)."""

from __future__ import annotations

from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
EPS = 1e-9
MAX_GAP_S = 60.0  # longest interval a PID with cycle_s 0 integrates over


@register("PID", "control", "PID")
class Pid(Block):
    """PID with clamping anti-windup, bumpless MAN/AUTO and selectable direction.

    - e = SP - PV; with ``reverse`` (e.g. cooling) e = PV - SP.
    - TI <= 0 disables the I part (it then holds its value as a bias).
    - D acts on PV only (no setpoint kick) and is updated every ``cycle_s``.
    - The I part integrates on every evaluation over the elapsed interval with the
      previous error; it is frozen while it would push the output further into a limit.
    - MAN: OUT = MAN_VAL (clamped); the I part tracks so that AUTO starts bumpless.
    - TRACK (>= 0, unwired = -1): the duty that is really delivered (e.g. PWM ``TRACK``).
      Back-calculation pulls the I part by ``(TRACK - u) / Tt`` per second, ``Tt`` =
      ``track_ti`` (0 = TI / 2). Unwired TRACK = clamping only.
    - HOLD: the I part keeps its value (no integration, no tracking), e.g. while HEAT_BOOST
      doses the heat of a setpoint step; P and D go on.
    - ``i_rate_pct_h`` (> 0): the error-driven I part changes by at most this many % per hour.
    - ``deadband_k`` (> 0): errors within +-deadband_k count as 0 (soft: only the part beyond
      it counts, so the output stays continuous).
    - Wakes every ``cycle_s`` seconds.
    - A gap (no execution for more than 2 x ``cycle_s``, 60 s when ``cycle_s`` is 0, e.g. PV was
      invalid) is not integrated: I and TRACK use at most that much time, D restarts from the
      current PV. So a sensor dropout ends without a jump of the output.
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
        "TRACK": R,
        "HOLD": B,
    }
    outputs = {"OUT": R}
    input_defaults = {
        "KP": 1.0,
        "TI": 0.0,
        "TD": 0.0,
        "OUT_MIN": 0.0,
        "OUT_MAX": 100.0,
        "TRACK": -1.0,
        "HOLD": False,
    }
    params = {
        "reverse": False,
        "cycle_s": 1.0,
        "track_ti": 0.0,
        "i_rate_pct_h": 0.0,
        "deadband_k": 0.0,
    }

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
        db = max(float(self.p["deadband_k"]), 0.0)
        if db > 0:
            e = 0.0 if abs(e) <= db else e - db if e > 0 else e + db
        cycle = max(float(self.p["cycle_s"]), 0.01)

        raw_cycle = float(self.p["cycle_s"])
        cap = 2.0 * raw_cycle if raw_cycle > 0 else MAX_GAP_S
        if dt > cap:  # a gap (e.g. PV invalid): hold I, restart D from the current PV
            dt = cap
            self.pv_prev, self.since_tick = pv, 0.0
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
        if ti > 0 and self.e_prev is not None and not inp["HOLD"]:
            inc = kp * self.e_prev * dt / ti
            rate = float(self.p["i_rate_pct_h"])
            if rate > 0:
                lim = rate * dt / 3600.0
                inc = min(max(inc, -lim), lim)
            i_new += inc
            track = f["TRACK"]
            if track >= 0:  # back-calculation towards what is really delivered
                tt = float(self.p["track_ti"]) or ti / 2.0
                i_new += (track - (p + self.i + self.d)) * dt / max(tt, EPS)
        u = p + i_new + self.d
        if (u > hi and i_new > self.i) or (u < lo and i_new < self.i):
            i_new = self.i
        self.i = i_new
        self.e_prev = e
        return {"OUT": min(max(p + self.i + self.d, lo), hi)}


def _shape(on: float, cycle: float, min_on: float, min_off: float) -> float:
    """ON time (s) for ``on`` seconds wanted: a pulse shorter than ``min_on`` becomes 0, a
    pause shorter than ``min_off`` becomes a full cycle (0 % and 100 % never toggle)."""
    on = min(max(on, 0.0), cycle)
    if on <= EPS or on < min_on - EPS:
        return 0.0
    if cycle - on <= EPS or cycle - on < min_off - EPS:
        return cycle
    return on


@register("PWM", "control", "PWM")
class Pwm(Block):
    """Time-proportional output: Q is on for IN % of every CYCLE seconds.

    - The duty is sampled at the start of a cycle (ON phase first, then OFF).
    - ``quantize`` (default): the energy a cycle cannot deliver (pulse shorter than MIN_ON,
      pause shorter than MIN_OFF) is carried to the next cycles (error accumulation): a
      small duty gives one MIN_ON pulse every few cycles, a duty near 100 % one longer pause,
      so the mean duty is right and there is no dead zone. DEFICIT = energy still owed (+) or
      delivered too much (-), in % of a cycle. 0 % and 100 % reset it.
    - ``quantize`` false (old behaviour): a pulse shorter than MIN_ON is dropped (0 %), a pause
      shorter than MIN_OFF is filled (100 %); 0 % stays off and 100 % stays on without toggling.
    - IN changes during the ON phase shorten or extend it at once (a running pulse still
      lasts MIN_ON; a remaining pause shorter than MIN_OFF keeps Q on to the cycle end).
      During the OFF phase a new IN waits for the next cycle.
    - A cycle end that was passed (late wake-up, restart, time jump) starts the next cycle
      at that moment; skipped cycles are not caught up.
    - EN false: Q off, DEFICIT 0; EN back on starts a new cycle at once.
    - TRACK: the duty to feed back into ``PID.TRACK`` (IN limited to 0..100 %, 0 while EN is
      false).
    """

    retain = True

    inputs = {"IN": R, "EN": B, "CYCLE": R, "MIN_ON": R, "MIN_OFF": R}
    outputs = {"Q": B, "DUTY": R, "ET": R, "DEFICIT": R, "TRACK": R}
    input_defaults = {"EN": True, "CYCLE": 1200.0, "MIN_ON": 180.0, "MIN_OFF": 180.0}
    params = {"quantize": True}
    meta = {
        "IN": {"unit": "%", "min": 0, "max": 100},
        "CYCLE": {"unit": "s", "min": 1},
        "MIN_ON": {"unit": "s", "min": 0},
        "MIN_OFF": {"unit": "s", "min": 0},
        "DUTY": {"unit": "%"},
        "ET": {"unit": "s"},
        "DEFICIT": {"unit": "%"},
        "TRACK": {"unit": "%"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.running = False
        self.et = 0.0
        self.on = 0.0
        self.raw = 0.0  # energy wanted in this cycle (s): duty + carried energy
        self.carry = 0.0  # carried-in energy of this cycle (s)
        self.deficit = 0.0  # raw - on (s), carried into the next cycle

    def _out(self, q: bool, cycle: float, duty: float) -> Outputs:
        return {
            "Q": q,
            "DUTY": 100.0 * self.on / cycle,
            "ET": self.et,
            "DEFICIT": 100.0 * self.deficit / cycle,
            "TRACK": duty,
        }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        f = cast(dict[str, float], inp)  # no invalid inputs reach execute
        if not inp["EN"]:
            self.running, self.et, self.on = False, 0.0, 0.0
            self.raw = self.carry = self.deficit = 0.0
            return {"Q": False, "DUTY": 0.0, "ET": 0.0, "DEFICIT": 0.0, "TRACK": 0.0}
        cycle = max(f["CYCLE"], 1.0)
        min_on, min_off = max(f["MIN_ON"], 0.0), max(f["MIN_OFF"], 0.0)
        duty = min(max(f["IN"], 0.0), 100.0)
        quant = bool(self.p["quantize"])
        want = duty / 100.0 * cycle
        if self.running:
            self.et += dt
        if not self.running or self.et >= cycle - EPS:
            self.carry = self.deficit if quant and 0.0 < duty < 100.0 else 0.0
            self.raw = want + self.carry
            self.running, self.et = True, 0.0
            self.on = _shape(self.raw, cycle, min_on, min_off)
            self.deficit = min(max(self.raw - self.on, -cycle), cycle)
        elif self.et < self.on - EPS:  # ON phase: follow IN, a started pulse lasts MIN_ON
            self.raw = want + self.carry
            on = max(_shape(self.raw, cycle, min_on, min_off), self.et, min(min_on, cycle))
            if cycle - on < min_off - EPS:
                on = cycle
            self.on = on
            self.deficit = min(max(self.raw - on, -cycle), cycle)
        if not quant or not 0.0 < duty < 100.0:
            self.deficit = 0.0  # 0 % / 100 % owe nothing; the OFF phase keeps its value
        q = self.et < self.on - EPS
        self.schedule((self.on if q else cycle) - self.et)
        return self._out(q, cycle, duty)


# debug recording (engine/trace.py)
Pwm.debug_record = "coarse"
