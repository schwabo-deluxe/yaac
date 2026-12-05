"""Selector and sample-and-hold blocks."""

from __future__ import annotations

import math
from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL


@register("SEL", "select", "SEL")
class Sel(Block):
    """OUT = IN<K>; K is rounded and clamped to the used inputs (NaN -> IN0).

    Only K and the selected input must be valid: an invalid input that is not selected does
    not invalidate OUT (a fallback value stays usable while another branch has no value)."""

    pure = True
    handles_invalid = True

    inputs = {"K": R, **{f"IN{i}": R for i in range(8)}}
    outputs = {"OUT": R}
    variadic = (3, 9)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        n = len(inp) - 1
        k = cast(float | None, inp["K"])
        if k is None:
            return {"OUT": None}
        i = 0 if math.isnan(k) else min(max(int(round(k)), 0), n - 1)
        return {"OUT": inp[f"IN{i}"]}


@register("SEL_DATA", "select", "SEL")
class SelData(Sel):
    """SEL for DATA values (dicts/lists), e.g. one scene per input."""

    inputs = {"K": R, **{f"IN{i}": PortType.DATA for i in range(8)}}
    outputs = {"OUT": PortType.DATA}


B = PortType.BOOL
MOVE_MODES = ("edge", "level")


@register("MOVE", "select", "MOVE")
class Move(Block):
    """Sample and hold: copies IN to OUT on a rising edge of EN (or while EN is true)."""

    inputs = {"IN": R, "EN": B}
    outputs = {"OUT": R}
    params = {"mode": "edge"}
    meta = {"mode": {"options": list(MOVE_MODES), "desc": "when to copy"}}
    handles_invalid = True
    retain = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.prev: bool | None = None
        self.held: float | None = None

    def get_state(self) -> Any:
        return self.held

    def set_state(self, state: Any) -> None:
        if isinstance(state, int | float) and not isinstance(state, bool):
            self.held = float(state)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x, en = inp["IN"], inp["EN"]
        if en is not None:
            cur = bool(en)
            prev, self.prev = self.prev, cur
            # edge: the first valid EN is only the reference (no copy after a restart with EN true)
            copy = cur if self.p.get("mode") == "level" else (cur and prev is False)
            if copy and x is not None:
                self.held = cast(float, x)
        # nothing copied yet: pass IN through, so a downstream SEL stays valid
        return {"OUT": x if self.held is None else self.held}
