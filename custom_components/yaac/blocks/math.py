from __future__ import annotations

import math
from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
MAX_INPUTS = 8
INS = [f"IN{i}" for i in range(1, MAX_INPUTS + 1)]


def _f(inp: Inputs, port: str) -> float:
    return cast(float, inp[port])


@register("ADD", "math", "+")
class Add(Block):
    pure = True

    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": math.fsum(cast(list[float], list(inp.values())))}


@register("AVG", "math", "Ø")
class Avg(Block):
    pure = True

    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        vals = cast(list[float], list(inp.values()))
        return {"OUT": math.fsum(vals) / len(vals)}


@register("SUB", "math", "−")
class Sub(Block):
    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": _f(inp, "IN1") - _f(inp, "IN2")}


@register("MUL", "math", "×")
class Mul(Block):
    pure = True

    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)
    outputs = {"OUT": R}
    input_defaults = dict.fromkeys(INS, 1.0)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        # sorted: the product does not depend on the order of the inputs (rounding, overflow)
        return {"OUT": math.prod(sorted(cast(list[float], list(inp.values()))))}


@register("DIV", "math", "÷")
class Div(Block):
    """Division; divisor 0 yields an invalid output."""

    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": R}
    input_defaults = {"IN1": 0.0, "IN2": 1.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        divisor = _f(inp, "IN2")
        return {"OUT": None if divisor == 0 else _f(inp, "IN1") / divisor}


@register("MIN", "math", "MIN")
class Min(Block):
    pure = True

    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": min(cast(list[float], list(inp.values())))}


@register("MAX", "math", "MAX")
class Max(Block):
    pure = True

    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    commutative = tuple(INS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": max(cast(list[float], list(inp.values())))}


@register("LIMIT", "math", "LIMIT")
class Limit(Block):
    """Clamp IN to [MIN, MAX]; MIN > MAX is an invalid configuration -> invalid."""

    pure = True

    inputs = {"IN": R, "MIN": R, "MAX": R}
    outputs = {"OUT": R}
    input_defaults = {"MIN": 0.0, "MAX": 100.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        lo, hi = _f(inp, "MIN"), _f(inp, "MAX")
        if lo > hi:
            return {"OUT": None}
        return {"OUT": min(max(_f(inp, "IN"), lo), hi)}


@register("ROUND", "math", "ROUND")
class Round(Block):
    """Round IN to a multiple of STEP (1 = integer, 0.5 = half steps); STEP <= 0 -> IN unchanged.

    HYST > 0: the last output is kept while IN stays within STEP/2 + HYST of it
    (no flapping when IN hovers around a rounding edge).
    """

    pure = False  # keeps the last output for HYST
    retain = True

    inputs = {"IN": R, "STEP": R, "HYST": R}
    outputs = {"OUT": R}
    input_defaults = {"STEP": 1.0, "HYST": 0.0}
    params = {"MODE": "nearest"}
    meta = {"MODE": {"options": ["nearest", "up", "down"]}}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.last: float | None = None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x, step = _f(inp, "IN"), _f(inp, "STEP")
        if step <= 0:
            return {"OUT": x}
        hyst = max(0.0, _f(inp, "HYST"))
        last = self.last
        if hyst > 0 and last is not None and abs(x - last) <= step / 2 + hyst + 1e-9:
            return {"OUT": last}
        out = self._round(x, step)
        self.last = out
        return {"OUT": out}

    def _round(self, x: float, step: float) -> float:
        q = x / step
        mode = self.p.get("MODE", "nearest")
        if mode == "up":
            n = math.ceil(q - 1e-9)
        elif mode == "down":
            n = math.floor(q + 1e-9)
        else:  # half away from zero (2.5 -> 3, -2.5 -> -3)
            n = int(math.copysign(math.floor(abs(q) + 0.5 + 1e-9), q))
        digits = max(0, -math.floor(math.log10(step)) + 3)
        return round(n * step, digits) + 0.0
