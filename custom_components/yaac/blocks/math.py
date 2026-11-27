from __future__ import annotations

import math
from typing import cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
MAX_INPUTS = 8
INS = [f"IN{i}" for i in range(1, MAX_INPUTS + 1)]


def _f(inp: Inputs, port: str) -> float:
    return cast(float, inp[port])


@register("ADD", "math", "+")
class Add(Block):
    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": math.fsum(cast(list[float], list(inp.values())))}


@register("AVG", "math", "Ø")
class Avg(Block):
    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        vals = cast(list[float], list(inp.values()))
        return {"OUT": math.fsum(vals) / len(vals)}


@register("SUB", "math", "−")
class Sub(Block):
    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": _f(inp, "IN1") - _f(inp, "IN2")}


@register("MUL", "math", "×")
class Mul(Block):
    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    outputs = {"OUT": R}
    input_defaults = dict.fromkeys(INS, 1.0)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": math.prod(cast(list[float], list(inp.values())))}


@register("DIV", "math", "÷")
class Div(Block):
    """Division; divisor 0 yields an invalid output."""

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": R}
    input_defaults = {"IN1": 0.0, "IN2": 1.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        divisor = _f(inp, "IN2")
        return {"OUT": None if divisor == 0 else _f(inp, "IN1") / divisor}


@register("MIN", "math", "MIN")
class Min(Block):
    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": min(cast(list[float], list(inp.values())))}


@register("MAX", "math", "MAX")
class Max(Block):
    inputs = dict.fromkeys(INS, R)
    variadic = (2, MAX_INPUTS)
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": max(cast(list[float], list(inp.values())))}


@register("LIMIT", "math", "LIMIT")
class Limit(Block):
    """Clamp IN to [MIN, MAX]; MIN > MAX is an invalid configuration -> invalid."""

    inputs = {"IN": R, "MIN": R, "MAX": R}
    outputs = {"OUT": R}
    input_defaults = {"MIN": 0.0, "MAX": 100.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        lo, hi = _f(inp, "MIN"), _f(inp, "MAX")
        if lo > hi:
            return {"OUT": None}
        return {"OUT": min(max(_f(inp, "IN"), lo), hi)}
