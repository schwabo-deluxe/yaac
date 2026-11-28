"""IEC timers and edge detection. Elapsed time accumulates from ``dt``.

Edge-sensitive blocks (TP, R_TRIG, F_TRIG) take their first valid input as the
reference and do not fire on it, so a HA restart with IN already true does not
produce a spurious pulse.
"""

from __future__ import annotations

from typing import Any, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
EPS = 1e-9


def _pt(inp: Inputs) -> float:
    return max(cast(float, inp["PT"]), 0.0)


@register("TON", "timer", "TON")
class Ton(Block):
    """On-delay: Q becomes true after IN has been true for PT seconds."""

    retain = True

    inputs = {"IN": B, "PT": R}
    outputs = {"Q": B, "ET": R}
    input_defaults = {"PT": 1.0}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.running = False
        self.et = 0.0
        self.pt = 0.0

    def timer(self) -> float | None:
        return self.pt if self.running and self.et < self.pt - EPS else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pt = self.pt = _pt(inp)
        if not inp["IN"]:
            self.running, self.et = False, 0.0
            return {"Q": False, "ET": 0.0}
        if self.running:
            self.et += dt
        else:
            self.running, self.et = True, 0.0
        if self.et >= pt - EPS:
            self.et = pt
            return {"Q": True, "ET": pt}
        self.schedule(pt - self.et)
        return {"Q": False, "ET": self.et}


@register("TOF", "timer", "TOF")
class Tof(Block):
    """Off-delay: Q follows a rising IN at once and stays true PT seconds after IN falls."""

    retain = True

    inputs = {"IN": B, "PT": R}
    outputs = {"Q": B, "ET": R}
    input_defaults = {"PT": 1.0}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False
        self.timing = False
        self.et = 0.0
        self.pt = 0.0

    def timer(self) -> float | None:
        return self.pt if self.timing else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pt = self.pt = _pt(inp)
        if inp["IN"]:
            self.q, self.timing, self.et = True, False, 0.0
            return {"Q": True, "ET": 0.0}
        if not self.q:
            return {"Q": False, "ET": self.et}
        if self.timing:
            self.et += dt
        else:
            self.timing, self.et = True, 0.0
        if self.et >= pt - EPS:
            self.q, self.timing, self.et = False, False, pt
            return {"Q": False, "ET": pt}
        self.schedule(pt - self.et)
        return {"Q": True, "ET": self.et}


@register("TP", "timer", "TP")
class Tp(Block):
    """Pulse: a rising IN starts a PT-long pulse; not retriggerable while running."""

    retain = True

    inputs = {"IN": B, "PT": R}
    outputs = {"Q": B, "ET": R}
    input_defaults = {"PT": 1.0}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.prev: bool | None = None
        self.pulsing = False
        self.et = 0.0
        self.pt = 0.0

    def timer(self) -> float | None:
        return self.pt if self.pulsing else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pt = self.pt = _pt(inp)
        cur = bool(inp["IN"])
        rising = self.prev is not None and cur and not self.prev
        self.prev = cur
        if self.pulsing:
            self.et += dt
            if self.et >= pt - EPS:
                self.pulsing, self.et = False, pt
        elif rising:
            self.pulsing, self.et = True, 0.0
            if pt <= EPS:
                self.pulsing, self.et = False, pt
        if self.pulsing:
            self.schedule(pt - self.et)
        elif not cur:
            self.et = 0.0
        return {"Q": self.pulsing, "ET": self.et}


class _Edge(Block):
    """Q is true for one evaluation after the edge, then reset by a zero-delay wake-up."""

    retain = True

    inputs = {"IN": B}
    outputs = {"Q": B}
    rising: bool = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.prev: bool | None = None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        cur = bool(inp["IN"])
        prev, self.prev = self.prev, cur
        if prev is None:
            return {"Q": False}
        q = (cur and not prev) if self.rising else (prev and not cur)
        if q:
            self.schedule(0.0)
        return {"Q": q}


@register("R_TRIG", "timer", "R_TRIG")
class RTrig(_Edge):
    rising = True


@register("F_TRIG", "timer", "F_TRIG")
class FTrig(_Edge):
    rising = False


@register("SR", "logic", "SR")
class Sr(Block):
    """Set-dominant flip-flop."""

    retain = True

    inputs = {"S1": B, "R": B}
    outputs = {"Q1": B}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        self.q = bool(inp["S1"]) or (self.q and not inp["R"])
        return {"Q1": self.q}


@register("RS", "logic", "RS")
class Rs(Block):
    """Reset-dominant flip-flop."""

    retain = True

    inputs = {"S": B, "R1": B}
    outputs = {"Q1": B}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        self.q = not inp["R1"] and (bool(inp["S"]) or self.q)
        return {"Q1": self.q}
