"""Selector block."""

from __future__ import annotations

import math
from typing import cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL


@register("SEL", "select", "SEL")
class Sel(Block):
    """OUT = IN<K>; K is rounded and clamped to the used inputs (NaN -> IN0)."""

    inputs = {"K": R, **{f"IN{i}": R for i in range(8)}}
    outputs = {"OUT": R}
    variadic = (3, 9)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        n = len(inp) - 1
        k = cast(float, inp["K"])
        i = 0 if math.isnan(k) else min(max(int(round(k)), 0), n - 1)
        return {"OUT": inp[f"IN{i}"]}
