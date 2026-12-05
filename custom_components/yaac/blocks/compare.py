from __future__ import annotations

from typing import cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL


@register("GT", "compare", ">")
class Gt(Block):
    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": cast(float, inp["IN1"]) > cast(float, inp["IN2"])}


@register("LT", "compare", "<")
class Lt(Block):
    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": cast(float, inp["IN1"]) < cast(float, inp["IN2"])}


@register("EQ", "compare", "=")
class Eq(Block):
    """Equal within eps (default exact)."""

    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": B}
    params = {"eps": 0.0}
    commutative = ("IN1", "IN2")

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        diff = abs(cast(float, inp["IN1"]) - cast(float, inp["IN2"]))
        return {"OUT": diff <= float(self.p["eps"])}
