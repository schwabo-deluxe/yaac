from __future__ import annotations

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL


@register("AND", "logic", "&")
class And(Block):
    inputs = {"IN1": B, "IN2": B, "IN3": B, "IN4": B}
    outputs = {"OUT": B}
    input_defaults = {"IN1": True, "IN2": True, "IN3": True, "IN4": True}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": all(inp.values())}


@register("OR", "logic", "≥1")
class Or(Block):
    inputs = {"IN1": B, "IN2": B, "IN3": B, "IN4": B}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": any(inp.values())}


@register("NOT", "logic", "1")
class Not(Block):
    inputs = {"IN": B}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": not inp["IN"]}


@register("XOR", "logic", "=1")
class Xor(Block):
    inputs = {"IN1": B, "IN2": B}
    outputs = {"OUT": B}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": bool(inp["IN1"]) != bool(inp["IN2"])}
