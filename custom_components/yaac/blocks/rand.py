"""Random blocks, e.g. for presence simulation. Must not import homeassistant.

Each block draws from its own ``random.Random``: seeded with the param ``seed`` when it is set
(the same sequence after every start, for tests and reproducible backtests), else from the
operating system on every start. Waiting times run on the engine timer (``schedule``) and
accumulate ``dt`` like the IEC timers, so a retained wait goes on after a restart where it was
when the plan stopped (time while stopped does not count).
"""

from __future__ import annotations

import random
from typing import Any, ClassVar, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
EPS = 1e-9
#: shortest on/off phase of RANDOM_SWITCH, so zero ranges cannot make it toggle endlessly
MIN_PHASE_S = 1.0

SEED_META: dict[str, dict[str, Any]] = {
    "seed": {"desc": "empty = new random sequence on every start"}
}


def _num(v: Any) -> float | None:
    return float(v) if isinstance(v, int | float) and not isinstance(v, bool) else None


class _Random(Block):
    """Common part: own random generator, seeded from ``params.seed`` if set."""

    retain = True
    params: ClassVar[dict[str, Any]] = {"seed": ""}
    meta = SEED_META

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        seed = self.p.get("seed")
        self.rng = random.Random(str(seed) if seed not in (None, "") else None)

    def draw(self, a: Any, b: Any) -> float:
        lo, hi = sorted((cast(float, a), cast(float, b)))
        return self.rng.uniform(lo, hi)


@register("RANDOM", "random", "RND")
class RandomValue(_Random):
    """Random number in [MIN, MAX], new every PT seconds and on a rising TRIG while EN is true."""

    inputs = {"EN": B, "MIN": R, "MAX": R, "PT": R, "TRIG": B}
    outputs = {"OUT": R}
    input_defaults = {"EN": True, "MIN": 0.0, "MAX": 100.0, "PT": 60.0, "TRIG": False}
    meta = {
        **SEED_META,
        "PT": {"unit": "s", "min": 0, "desc": "new value every PT, 0 = only on TRIG"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.value: float | None = None
        self.et = 0.0
        self.pt = 0.0
        self.running = False
        self.prev: bool | None = None

    def timer(self) -> float | None:
        return self.pt if self.running else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pt = self.pt = max(cast(float, inp["PT"]), 0.0)
        trig = bool(inp["TRIG"])
        rising = self.prev is not None and trig and not self.prev
        self.prev = trig
        if self.value is None:  # first run: start with a value
            self.value, self.et = self.draw(inp["MIN"], inp["MAX"]), 0.0
        elif not inp["EN"]:
            self.running, self.et = False, 0.0
            return {"OUT": self.value}
        elif rising:
            self.value, self.et = self.draw(inp["MIN"], inp["MAX"]), 0.0
        elif self.running:
            self.et += dt
            if pt > EPS and self.et >= pt - EPS:
                self.value, self.et = self.draw(inp["MIN"], inp["MAX"]), 0.0
        self.running = bool(inp["EN"]) and pt > EPS
        if self.running:
            self.schedule(pt - self.et)
        else:
            self.et = 0.0
        return {"OUT": self.value}

    def get_state(self) -> Any:
        return {"value": self.value, "et": self.et, "running": self.running, "prev": self.prev}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        if (v := _num(state.get("value"))) is not None:
            self.value = v
        if (et := _num(state.get("et"))) is not None and et >= 0:
            self.et = et
        if isinstance(state.get("running"), bool):
            self.running = state["running"]
        if isinstance(state.get("prev"), bool):
            self.prev = state["prev"]


@register("RANDOM_SWITCH", "random", "RND SW")
class RandomSwitch(_Random):
    """While EN is true, Q switches on and off with random durations (presence simulation)."""

    inputs = {"EN": B, "ON_MIN": R, "ON_MAX": R, "OFF_MIN": R, "OFF_MAX": R}
    outputs = {"Q": B, "REMAIN": R}
    input_defaults = {"ON_MIN": 600.0, "ON_MAX": 3600.0, "OFF_MIN": 600.0, "OFF_MAX": 3600.0}
    meta = {
        **SEED_META,
        **{k: {"unit": "s", "min": 0} for k in ("ON_MIN", "ON_MAX", "OFF_MIN", "OFF_MAX")},
        "REMAIN": {"unit": "s"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False
        self.active = False
        self.remain = 0.0
        self.phase = 0.0

    def timer(self) -> float | None:
        return self.phase if self.active else None

    def _next(self, inp: Inputs) -> None:
        """Draw the length of the phase that starts now (Q already has its new value)."""
        lo, hi = ("ON_MIN", "ON_MAX") if self.q else ("OFF_MIN", "OFF_MAX")
        self.phase = max(self.draw(inp[lo], inp[hi]), MIN_PHASE_S)
        self.remain += self.phase

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        if not inp["EN"]:
            self.q, self.active, self.remain, self.phase = False, False, 0.0, 0.0
            return {"Q": False, "REMAIN": 0.0}
        if not self.active:  # EN turned on: start with a random off phase
            self.q, self.active, self.remain = False, True, 0.0
            self._next(inp)
        else:
            self.remain -= dt
            while self.remain <= EPS:
                self.q = not self.q
                self._next(inp)
        self.schedule(self.remain)
        return {"Q": self.q, "REMAIN": self.remain}

    def get_state(self) -> Any:
        return {"q": self.q, "active": self.active, "remain": self.remain, "phase": self.phase}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict) or state.get("active") is not True:
            return
        remain, phase = _num(state.get("remain")), _num(state.get("phase"))
        if remain is None or phase is None:
            return
        self.q, self.active = state.get("q") is True, True
        self.remain, self.phase = max(remain, 0.0), max(phase, 0.0)


EDGES = ("both", "rising")


@register("RANDOM_DELAY", "random", "RND DLY")
class RandomDelay(_Random):
    """Q follows IN after a random delay between DMIN and DMAX, drawn for every change."""

    inputs = {"IN": B, "DMIN": R, "DMAX": R}
    outputs = {"Q": B, "REMAIN": R}
    input_defaults = {"DMIN": 0.0, "DMAX": 600.0}
    params = {"edges": "both", "seed": ""}
    meta = {
        **SEED_META,
        "edges": {"options": list(EDGES), "desc": "which changes are delayed"},
        "DMIN": {"unit": "s", "min": 0},
        "DMAX": {"unit": "s", "min": 0},
        "REMAIN": {"unit": "s"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q: bool | None = None
        self.pending = False
        self.remain = 0.0
        self.delay = 0.0

    def timer(self) -> float | None:
        return self.delay if self.pending else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        cur = bool(inp["IN"])
        if self.q is None:  # first value: taken over at once, like after a restart
            self.q, self.pending = cur, False
        elif cur == self.q:  # back to the output value before the delay ran out
            self.pending, self.remain = False, 0.0
        elif not cur and self.p.get("edges") == "rising":
            self.q, self.pending, self.remain = False, False, 0.0
        elif self.pending:
            self.remain -= dt
        else:
            self.pending = True
            self.delay = max(self.draw(inp["DMIN"], inp["DMAX"]), 0.0)
            self.remain = self.delay
        if self.pending and self.remain <= EPS:
            self.q, self.pending, self.remain = cur, False, 0.0
        if self.pending:
            self.schedule(self.remain)
        return {"Q": self.q, "REMAIN": self.remain}

    def get_state(self) -> Any:
        return {"q": self.q, "pending": self.pending, "remain": self.remain, "delay": self.delay}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict) or not isinstance(state.get("q"), bool):
            return
        self.q = state["q"]
        remain, delay = _num(state.get("remain")), _num(state.get("delay"))
        if state.get("pending") is True and remain is not None and delay is not None:
            self.pending, self.remain, self.delay = True, max(remain, 0.0), max(delay, 0.0)


# debug recording (engine/trace.py)
_Random.debug_record = "coarse"
