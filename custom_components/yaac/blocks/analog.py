"""Analog blocks: HYST, SCALE, SOLAR_TEMP, RAMP, PT1, conversions B2R/R2B."""

from __future__ import annotations

import math
from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
EPS = 1e-9


def _f(inp: Inputs, port: str) -> float:
    return cast(float, inp[port])


def _rate(inp: Inputs, step: str, time: str) -> float:
    """Change per second from "``step`` in ``time`` seconds"; 0 = jump."""
    s, t = _f(inp, step), _f(inp, time)
    return s / t if s > 0 and t > 0 else 0.0


@register("B2R", "convert", "B→R")
class B2R(Block):
    pure = True

    inputs = {"IN": B}
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": 1.0 if inp["IN"] else 0.0}


@register("R2B", "convert", "R→B")
class R2B(Block):
    """True when IN is not 0."""

    pure = True

    inputs = {"IN": R}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": _f(inp, "IN") != 0.0}


@register("HYST", "analog", "HYST")
class Hyst(Block):
    """Q on at IN >= HIGH, off at IN <= LOW, else hold. LOW > HIGH -> invalid."""

    retain = True

    inputs = {"IN": R, "HIGH": R, "LOW": R}
    outputs = {"Q": B}
    input_defaults = {"HIGH": 1.0, "LOW": 0.0}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x, hi, lo = _f(inp, "IN"), _f(inp, "HIGH"), _f(inp, "LOW")
        if lo > hi:
            return {"Q": None}
        if x >= hi:
            self.q = True
        elif x <= lo:
            self.q = False
        return {"Q": self.q}


@register("SCALE", "analog", "SCALE")
class Scale(Block):
    """Linear map [IN_MIN, IN_MAX] -> [OUT_MIN, OUT_MAX]; IN_MIN == IN_MAX -> invalid."""

    pure = True

    inputs = {"IN": R, "IN_MIN": R, "IN_MAX": R, "OUT_MIN": R, "OUT_MAX": R}
    outputs = {"OUT": R}
    input_defaults = {"IN_MIN": 0.0, "IN_MAX": 100.0, "OUT_MIN": 0.0, "OUT_MAX": 100.0}
    params = {"clamp": False}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x0, x1 = _f(inp, "IN_MIN"), _f(inp, "IN_MAX")
        y0, y1 = _f(inp, "OUT_MIN"), _f(inp, "OUT_MAX")
        if x0 == x1:
            return {"OUT": None}
        y = y0 + (_f(inp, "IN") - x0) * (y1 - y0) / (x1 - x0)
        if self.p["clamp"]:
            y = min(max(y, min(y0, y1)), max(y0, y1))
        return {"OUT": y}


@register("SOLAR_TEMP", "analog", "T+☀")
class SolarTemp(Block):
    """Solar-corrected temperature: OUT = IN + K * RAD (W/m², negative -> 0).

    The offset is limited to MAX (MAX <= 0: no limit). Invalid RAD -> no correction
    (OUT = IN), invalid IN -> invalid.
    """

    pure = True

    inputs = {"IN": R, "RAD": R, "K": R, "MAX": R}
    outputs = {"OUT": R}
    input_defaults = {"K": 0.0125, "MAX": 0.0}
    handles_invalid = True

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        t: Any = inp.get("IN")
        rad: Any = inp.get("RAD")
        if t is None:
            return {"OUT": None}
        if rad is None:
            return {"OUT": t}
        k: Any = inp.get("K")
        lim: Any = inp.get("MAX")
        off = float(k if k is not None else 0.0125) * max(float(rad), 0.0)
        if lim is not None and float(lim) > 0:
            off = min(off, float(lim))
        return {"OUT": float(t) + off}


AUTO_STEP_MIN, AUTO_STEP_MAX = 1.0, 60.0
#: smallest ``step_s`` (the ``min`` of its meta); smaller given steps are raised to it
STEP_MIN = 0.01


def _given_step(step_s: Any) -> float | None:
    """``step_s`` as a number when given (``None``: empty, automatic)."""
    if step_s is None or step_s == "":
        return None
    return float(step_s)


def auto_step(step_s: Any, scale: float, parts: float) -> float:
    """Wake-up interval of a moving block: ``step_s`` when given (at least ``STEP_MIN``), else
    ``scale / parts`` between 1 and 60 s (fine enough for the curve, without waking every second
    for hours). A step that is not a positive number (only in a plan saved before it was
    checked) counts as automatic, so the block never wakes at the same instant again and again."""
    try:
        step = _given_step(step_s)
    except (TypeError, ValueError):
        step = None
    if step is not None and math.isfinite(step) and step > 0:
        return max(step, STEP_MIN)
    return min(max(scale / parts, AUTO_STEP_MIN), AUTO_STEP_MAX)


def check_step(params: dict[str, Any]) -> list[str]:
    """``step_s`` is empty (automatic) or a number of at least ``STEP_MIN`` seconds."""
    try:
        step = _given_step(params.get("step_s"))
    except (TypeError, ValueError):
        step = math.nan
    if step is not None and not (math.isfinite(step) and step >= STEP_MIN):
        return [f"step_s must be at least {STEP_MIN} s (empty = automatic)"]
    return []


@register("RAMP", "analog", "TIMERAMP")
class Ramp(Block):
    """Time ramp: OUT follows IN, rising at most UP per T_UP seconds, falling DOWN per T_DOWN.

    Starts at the first IN value. RESET, a step <= 0 or a time <= 0 jumps to IN. While
    moving, the block wakes every ``step_s`` seconds (or earlier, when it reaches IN);
    without ``step_s`` every 1/100 of the remaining ramp time, 1 to 60 s.
    """

    retain = True

    inputs = {"IN": R, "UP": R, "T_UP": R, "DOWN": R, "T_DOWN": R, "RESET": B}
    outputs = {"OUT": R, "BUSY": B}
    input_defaults = {"UP": 1.0, "T_UP": 1.0, "DOWN": 1.0, "T_DOWN": 1.0}
    params = {"step_s": None}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return check_step(params)

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.out: float | None = None
        self.busy = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        if not self.busy:
            dt = 0.0  # time spent at rest must not count as ramp time
        target = _f(inp, "IN")
        up, down = _rate(inp, "UP", "T_UP"), _rate(inp, "DOWN", "T_DOWN")
        out = self.out
        if out is None or inp["RESET"]:
            out = target
        elif out < target:
            out = target if up <= 0 else min(out + up * dt, target)
        elif out > target:
            out = target if down <= 0 else max(out - down * dt, target)
        if abs(out - target) <= EPS:
            out = target
        self.out = out
        busy = self.busy = out != target
        if busy:
            rate = up if out < target else down
            remaining = abs(target - out) / rate
            self.schedule(min(auto_step(self.p["step_s"], remaining, 100), remaining))
        return {"OUT": out, "BUSY": busy}


@register("PT1", "analog", "PT1")
class Pt1(Block):
    """First-order lag y' = (K*IN - y) / T, exact discretisation; doubles as plant model.

    The previous IN is applied over the elapsed interval. While not settled the
    block wakes every ``step_s`` seconds, without ``step_s`` every T/50 (1 to 60 s; the
    discretisation is exact, a longer step only updates OUT less often). T <= 0 passes K*IN
    through. Without
    ``init`` the output starts at the first K*IN (no start-up transient).
    """

    retain = True

    inputs = {"IN": R, "K": R, "T": R}
    outputs = {"OUT": R}
    input_defaults = {"K": 1.0, "T": 10.0}
    params = {"step_s": None, "init": None}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return check_step(params)

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        init = self.p["init"]
        self.y: float | None = None if init is None or init == "" else float(init)
        self.target: float | None = None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        k, t = _f(inp, "K"), _f(inp, "T")
        if self.y is None:
            self.y = k * _f(inp, "IN")
        if self.target is not None and dt > 0:
            if t <= 0:
                self.y = self.target
            else:
                self.y += (self.target - self.y) * (1.0 - math.exp(-dt / t))
        self.target = k * _f(inp, "IN")
        if t <= 0 or abs(self.target - self.y) <= 1e-6 * max(1.0, abs(self.target)):
            self.y = self.target
        else:
            self.schedule(auto_step(self.p["step_s"], t, 50))
        return {"OUT": self.y}


# debug recording (engine/trace.py)
Pt1.debug_record = "coarse"
