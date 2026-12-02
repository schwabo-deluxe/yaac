"""Synthetic input signals for backtest and simulation (``plan.sim.signals``). HA-free.

A signal replaces the history (backtest) or the current value (simulation) of one input block:
``{"kind": "step", "from": 18, "to": 21, "at": 3600}``. All times are seconds after the start
of the run (``t0``). Kinds and fields (missing fields take the defaults below):

- ``constant``: ``value``
- ``step``: ``from`` until ``at``, then ``to``
- ``ramp``: ``from`` until ``start``, linear to ``to`` over ``duration``, then ``to``
- ``sine``: ``offset + amplitude * sin(2 pi (t - t0) / period + phase)``, ``phase`` in degrees
- ``pulse``: ``high`` for ``width`` seconds at the start of every ``period``, else ``low``

BOOL inputs take ``constant``, ``step`` and ``pulse`` with true/false values; INT inputs get
rounded values. Ramp and sine are sampled on a grid aligned to ``t0`` (at least ``MIN_STEP``
apart), step and pulse give their exact edges; only changes are returned.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from typing import Any

from .types import PortType, Value

Sample = tuple[float, Value]

KINDS = ("constant", "step", "ramp", "sine", "pulse")
BOOL_KINDS = ("constant", "step", "pulse")
#: fields per kind with their defaults
DEFAULTS: dict[str, dict[str, float]] = {
    "constant": {"value": 0.0},
    "step": {"from": 0.0, "to": 1.0, "at": 3600.0},
    "ramp": {"from": 0.0, "to": 1.0, "start": 0.0, "duration": 3600.0},
    "sine": {"offset": 0.0, "amplitude": 1.0, "period": 86400.0, "phase": 0.0},
    "pulse": {"low": 0.0, "high": 1.0, "period": 3600.0, "width": 600.0},
}
#: fields that hold a value of the input (BOOL inputs: true/false); the others are numbers
VALUE_FIELDS = {"value", "from", "to", "low", "high", "offset", "amplitude"}
#: smallest distance of two samples / shortest period (seconds)
MIN_STEP = 1.0
#: rounding tolerance of edge times (seconds)
EPS = 1e-6
MIN_PERIOD = 2.0
#: a ramp or sine is sampled in this many steps per duration/period (at least ``MIN_STEP``)
STEPS_PER_SPAN = 100
#: default cap of ``samples``
MAX_SAMPLES = 20_000
#: longest time (seconds) a field may name: 31 days, the longest run
MAX_TIME = 31 * 86400.0
SIGNAL_TYPES = (PortType.REAL, PortType.INT, PortType.BOOL)


class Signal:
    """A parsed signal for an input of ``port_type``, started at ``t0``."""

    def __init__(
        self, spec: Mapping[str, Any], port_type: PortType = PortType.REAL, t0: float = 0.0
    ) -> None:
        if not isinstance(spec, Mapping):
            raise ValueError("a signal must be an object")
        kind = spec.get("kind")
        if kind not in KINDS:
            raise ValueError(f"unknown signal kind {kind!r}")
        if port_type not in SIGNAL_TYPES:
            raise ValueError(f"signals need a number or BOOL input, not {port_type.value}")
        if port_type is PortType.BOOL and kind not in BOOL_KINDS:
            raise ValueError(f"a BOOL input takes {', '.join(BOOL_KINDS)}, not {kind}")
        self.kind: str = kind
        self.port_type = port_type
        self.t0 = float(t0)
        f: dict[str, float] = {}
        for name, default in DEFAULTS[kind].items():
            raw = spec.get(name, default)
            if port_type is PortType.BOOL and name in VALUE_FIELDS:
                if not isinstance(raw, bool) and raw not in (0, 1):
                    raise ValueError(f"{kind}.{name}: true or false expected, got {raw!r}")
                f[name] = 1.0 if raw else 0.0
                continue
            if isinstance(raw, bool) or not isinstance(raw, int | float) or not math.isfinite(raw):
                raise ValueError(f"{kind}.{name}: a number expected, got {raw!r}")
            f[name] = float(raw)
        self.f = f
        if kind in ("sine", "pulse") and not MIN_PERIOD <= f["period"] <= MAX_TIME:
            raise ValueError(f"{kind}.period must be between {MIN_PERIOD:.0f} s and 31 days")
        if kind == "pulse" and not 0 <= f["width"] <= f["period"]:
            raise ValueError("pulse.width must be between 0 and the period")
        if kind == "ramp" and not 0 <= f["duration"] <= MAX_TIME:
            raise ValueError("ramp.duration must be between 0 and 31 days")
        for name in ("at", "start"):
            if name in f and abs(f[name]) > MAX_TIME:
                raise ValueError(f"{kind}.{name} must be within 31 days of the start")

    # -- values -------------------------------------------------------------
    def value(self, t: float) -> Value:
        """Value at the absolute time ``t``."""
        return self._out(self._raw(t - self.t0))

    def _raw(self, s: float) -> float:
        f = self.f
        kind = self.kind
        if kind == "constant":
            return f["value"]
        if kind == "step":
            return f["to"] if s >= f["at"] - EPS else f["from"]
        if kind == "ramp":
            if f["duration"] <= 0:  # a step at start
                return f["to"] if s >= f["start"] - EPS else f["from"]
            if s <= f["start"]:
                return f["from"]
            if s >= f["start"] + f["duration"]:
                return f["to"]
            return f["from"] + (f["to"] - f["from"]) * (s - f["start"]) / f["duration"]
        if kind == "sine":
            arg = 2 * math.pi * s / f["period"] + math.radians(f["phase"])
            return f["offset"] + f["amplitude"] * math.sin(arg)
        # pulse (a time right on an edge counts as after it, despite rounding)
        phase = (s + EPS) % f["period"]
        return f["high"] if phase < f["width"] else f["low"]

    def _out(self, raw: float) -> Value:
        if self.port_type is PortType.BOOL:
            return raw >= 0.5
        if self.port_type is PortType.INT:
            return round(raw)
        return round(raw, 6)

    @property
    def step(self) -> float:
        """Natural sample distance of a ramp or sine (0: exact edges, no sampling)."""
        if self.kind == "ramp":
            return max(self.f["duration"] / STEPS_PER_SPAN, MIN_STEP)
        if self.kind == "sine":
            return max(self.f["period"] / STEPS_PER_SPAN, MIN_STEP)
        return 0.0

    # -- change points ------------------------------------------------------
    def points(
        self, a: float, b: float, step: float | None = None, limit: int | None = None
    ) -> list[Sample]:
        """Changes in ``(a, b]`` (absolute times): exact edges of step/pulse/ramp, a ramp or
        sine sampled every ``step`` seconds (default ``self.step``) on a grid from ``t0``;
        at most ``limit`` changes."""
        if b <= a:
            return []
        f = self.f
        times: list[float] = []
        if self.kind == "step":
            times = [self.t0 + f["at"]]
        elif self.kind == "pulse":
            times = self._pulse_edges(a, b, limit)
        elif self.kind in ("ramp", "sine"):
            grid = max(step or self.step, MIN_STEP)
            k = math.floor((a - self.t0) / grid) + 1
            last = math.floor((b - self.t0) / grid)
            times = [self.t0 + i * grid for i in range(k, last + 1)]
            if self.kind == "ramp":  # the corners exactly
                times += [self.t0 + f["start"], self.t0 + f["start"] + f["duration"]]
                times.sort()
        out: list[Sample] = []
        prev = self.value(a)
        for t in times:
            if a < t <= b and (not out or t > out[-1][0]):
                v = self.value(t)
                if v != prev:
                    out.append((t, v))
                    prev = v
                    if limit is not None and len(out) >= limit:
                        break
        return out

    def _pulse_edges(self, a: float, b: float, limit: int | None) -> list[float]:
        period, width = self.f["period"], self.f["width"]
        if width <= 0 or width >= period:  # constant
            return []
        first = math.floor((a - self.t0) / period)
        out: list[float] = []
        n = first
        while True:
            start = self.t0 + n * period
            if start > b or limit is not None and len(out) > limit + 2:
                break
            out.extend((start, start + width))
            n += 1
        return out

    def samples(self, t0: float, t1: float, max_samples: int = MAX_SAMPLES) -> list[Sample]:
        """Series over ``[t0, t1]``: the value at ``t0`` and every change up to ``t1``, at most
        ``max_samples`` points (a ramp or sine is sampled coarser to stay below; a pulse too
        fast for the cap ends early and holds its last value)."""
        if t1 < t0:
            raise ValueError("t1 must not be before t0")
        cap = max(2, int(max_samples))
        step = max(self.step, (t1 - t0) / (cap - 1)) if self.step else None
        return [(t0, self.value(t0)), *self.points(t0, t1, step, cap - 1)]


def parse(spec: Mapping[str, Any], port_type: PortType = PortType.REAL, t0: float = 0.0) -> Signal:
    """Check and parse one signal (ValueError with the reason)."""
    return Signal(spec, port_type, t0)


def plan_signals(sim: Mapping[str, Any] | None) -> dict[str, Mapping[str, Any]]:
    """``sim.signals`` of a plan (block id -> spec); empty when missing or malformed."""
    signals = (sim or {}).get("signals")
    if not isinstance(signals, Mapping):
        return {}
    return {str(k): v for k, v in signals.items() if isinstance(v, Mapping)}


def input_type(block_type: str) -> PortType | None:
    """OUT type of an input block (IN_*, REF_IN_*; FORECAST, PRICES: REAL, a number);
    ``None`` for other blocks."""
    from ..blocks.base import get_block_class
    from ..blocks.inout import _Fetched, _In

    cls = get_block_class(block_type)
    if cls is None or not issubclass(cls, _In):
        return None
    return PortType.REAL if issubclass(cls, _Fetched) else cls.outputs["OUT"]


def check_signals(sim: Mapping[str, Any] | None, blocks: Mapping[str, str]) -> list[str]:
    """Errors of ``sim.signals`` (``blocks``: block id -> type). A signal of a block that is
    gone or no input block is ignored (left over from an edit), not an error."""
    raw = (sim or {}).get("signals")
    if raw is None:
        return []
    if not isinstance(raw, Mapping):
        return ["sim.signals must be an object"]
    errors: list[str] = []
    for bid, spec in raw.items():
        port_type = input_type(blocks[bid]) if bid in blocks else None
        if port_type is None:
            continue
        try:
            parse(spec, port_type)
        except ValueError as err:
            errors.append(f"signal {bid!r}: {err}")
    return errors
