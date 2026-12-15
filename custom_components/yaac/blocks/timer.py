"""IEC timers and edge detection. Elapsed time accumulates from ``dt``.

Edge-sensitive blocks (TP, R_TRIG, F_TRIG) take their first valid input as the
reference and do not fire on it, so a HA restart with IN already true does not
produce a spurious pulse.
"""

from __future__ import annotations

import functools
from typing import Any, ClassVar, cast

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


#: which changes of IN a multi-tap counts
TAP_EDGES = ("both", "rising", "falling")


@register("TAPS", "timer", "TAP")
class Taps(Block):
    """Multi-tap: Q pulses (one evaluation) when IN changed N times within PT seconds, e.g. a
    wall switch flipped on-off-on quickly or a button pressed three times. The first valid IN
    is the reference (no change); after a pulse the count starts again."""

    inputs = {"IN": B, "N": R, "PT": R}
    outputs = {"Q": B, "CNT": R}
    input_defaults = {"N": 3.0, "PT": 3.0}
    params = {"edges": "both"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "N": {"min": 1, "desc": "number of changes"},
        "PT": {"unit": "s", "min": 0, "desc": "window: the N changes within this time"},
        "edges": {"options": list(TAP_EDGES), "desc": "changes counted"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.prev: bool | None = None
        #: seconds since each counted change that is still inside the window (oldest first)
        self.ages: list[float] = []

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        edges = params.get("edges", "both")
        return [] if edges in TAP_EDGES else [f"edges must be one of {', '.join(TAP_EDGES)}"]

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        n = max(round(cast(float, inp["N"])), 1)
        pt = _pt(inp)
        cur = bool(inp["IN"])
        prev, self.prev = self.prev, cur
        self.ages = [a + dt for a in self.ages if a + dt < pt - EPS]
        edges = self.p.get("edges", "both")
        changed = prev is not None and cur != prev
        if changed and (edges == "both" or (edges == "rising") == cur):
            self.ages.append(0.0)
        if len(self.ages) >= n:
            self.ages = []
            self.schedule(0.0)  # Q back to false at once
            return {"Q": True, "CNT": float(n)}
        if self.ages:
            self.schedule(pt - self.ages[0])  # the oldest change leaves the window
        return {"Q": False, "CNT": float(len(self.ages))}


def parse_steps(text: str) -> list[tuple[float, float]]:
    """``"-1:1, 1:0.5, 0:0.2"`` -> ``[(-1, 1), (1, 0.5), (0, 0.2)]`` (value, seconds)."""
    steps: list[tuple[float, float]] = []
    for part in text.replace(";", ",").split(","):
        if not part.strip():
            continue
        value, sep, seconds = part.partition(":")
        if not sep:
            raise ValueError(f"step {part.strip()!r}: write value:seconds")
        try:
            v, s = float(value), float(seconds)
        except ValueError:
            raise ValueError(f"step {part.strip()!r}: value and seconds must be numbers") from None
        if s < 0:
            raise ValueError(f"step {part.strip()!r}: seconds must not be negative")
        steps.append((v, s))
    return steps


@register("SEQ", "timer", "SEQ")
class Seq(Block):
    """Sequence: a rising TRIG plays ``steps`` (value:seconds, ...) at OUT, then OUT goes back to
    ``idle`` and DONE pulses (one evaluation). INV mirrors the values (taken at the start), EN
    false skips the steps (DONE at once). A trigger while it plays is ignored. Invalid inputs do
    not make it invalid (DONE often feeds a shared release): an invalid TRIG is no edge, an
    invalid EN counts as true, an invalid INV as false."""

    handles_invalid = True
    inputs = {"TRIG": B, "EN": B, "INV": B}
    outputs = {"OUT": R, "BUSY": B, "DONE": B}
    input_defaults = {"EN": True, "INV": False}
    params = {"steps": "-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5", "idle": 0.0}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "steps": {"desc": "value:seconds, ... (e.g. a cover jog: -1 close, 1 open, 0 stop)"},
        "idle": {"desc": "OUT outside the sequence"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.prev: bool | None = None
        self.step = -1  # index of the step playing, -1 = idle
        self.et = 0.0  # seconds into the current step
        self.sign = 1.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        try:
            parse_steps(str(params.get("steps", "")))
        except ValueError as err:
            return [str(err)]
        return []

    def timer(self) -> float | None:
        steps = _steps(str(self.p.get("steps", "")))
        return sum(s for _, s in steps) if self.step >= 0 else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        steps = _steps(str(self.p.get("steps", "")))
        idle = float(self.p.get("idle") or 0.0)
        trig = inp["TRIG"]
        rising = trig is not None and self.prev is not None and bool(trig) and not self.prev
        if trig is not None:
            self.prev = bool(trig)
        done = False
        if self.step >= 0:
            self.et += dt
            while self.step < len(steps) and self.et >= steps[self.step][1] - EPS:
                self.et -= steps[self.step][1]
                self.step += 1
            if self.step >= len(steps):
                self.step, self.et, done = -1, 0.0, True
        elif rising:
            if inp["EN"] is not False and steps:
                self.step, self.et, self.sign = 0, 0.0, -1.0 if inp["INV"] else 1.0
                while self.step < len(steps) and steps[self.step][1] <= EPS:
                    self.step += 1  # zero-length steps are skipped
                if self.step >= len(steps):
                    self.step, done = -1, True
            else:
                done = True
        if done:
            self.schedule(0.0)  # DONE back to false at once
            return {"OUT": idle, "BUSY": False, "DONE": True}
        if self.step < 0:
            return {"OUT": idle, "BUSY": False, "DONE": False}
        value, seconds = steps[self.step]
        self.schedule(seconds - self.et)
        return {"OUT": value * self.sign, "BUSY": True, "DONE": False}


@register("CONFIRM_JOG", "timer", "JOG")
class ConfirmJog(Seq):
    """Confirmation jog of a cover after a wall-switch gesture: a rising TRIG (e.g. from TAPS) plays
    ``steps`` (value:seconds; default: 2 s down, three slat wobbles, 2 s back, stop) at MOVE
    (-1 down, 1 up, 0 stop; wire it to OUT_REAL with cover ``move``). A cover that stands down
    (POS below ``below`` % now or in the last ``hold_s`` seconds) gets the mirrored jog, so it moves
    up first. When the jog is over AUTO pulses (one evaluation); AUTO also follows the button BTN
    (back to automatic). A trigger while it plays is ignored."""

    handles_invalid = True
    inputs = {"TRIG": B, "POS": R, "BTN": B}
    outputs = {"MOVE": R, "BUSY": B, "AUTO": B}
    input_defaults: ClassVar[dict[str, Any]] = {}
    params: ClassVar[dict[str, Any]] = {
        "steps": "-1:2, 1:0.5, -1:0.2, 1:0.2, -1:0.2, 1:0.5, -1:0.2, 1:0.2, -1:0.2, 1:0.5, "
        "-1:0.2, 1:0.2, -1:0.2, 1:2, 0:0.5",
        "idle": 0.0,
        "below": 5.0,
        "hold_s": 10.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "steps": {"desc": "value:seconds, ... (-1 down, 1 up, 0 stop)"},
        "idle": {"desc": "MOVE outside the jog"},
        "below": {"unit": "%", "min": 0, "max": 100, "desc": "below this: the cover is down"},
        "hold_s": {"unit": "s", "min": 0, "desc": "so long after standing down it counts as down"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: seconds the cover still counts as down (it stood down and was moved up since)
        self.hold_left = 0.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = Seq.check_params(params)
        for key, hi in (("below", 100.0), ("hold_s", 3600.0)):
            v = params.get(key, cls.params[key])
            if isinstance(v, bool) or not isinstance(v, int | float) or not 0 <= v <= hi:
                out.append(f"{key}: a number from 0 to {hi:g}")
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pos = inp["POS"]
        below = float(self.p.get("below", 5.0))
        if pos is not None and cast(float, pos) < below:
            self.hold_left = float(self.p.get("hold_s", 10.0))
        else:
            self.hold_left = max(self.hold_left - dt, 0.0)
        down = self.hold_left > 0.0 or (pos is not None and cast(float, pos) < below)
        out = super().execute({"TRIG": inp["TRIG"], "EN": True, "INV": down}, dt)
        return {
            "MOVE": out["OUT"],
            "BUSY": out["BUSY"],
            "AUTO": bool(out["DONE"]) or bool(inp["BTN"]),
        }


@functools.lru_cache(maxsize=64)
def _steps(text: str) -> list[tuple[float, float]]:
    """Parsed once per parameter text (invalid text: no steps; the plan check reports it)."""
    try:
        return parse_steps(text)
    except ValueError:
        return []


# debug recording (engine/trace.py)
for _timer in (Ton, Tof, Tp):
    _timer.debug_coarse = frozenset({"ET"})
