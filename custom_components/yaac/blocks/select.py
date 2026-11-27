from __future__ import annotations

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register


@register("SEL", "select", "SEL")
class Sel(Block):
    """OUT = IN1 if G else IN0."""

    inputs = {"G": PortType.BOOL, "IN0": PortType.REAL, "IN1": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": inp["IN1"] if inp["G"] else inp["IN0"]}
