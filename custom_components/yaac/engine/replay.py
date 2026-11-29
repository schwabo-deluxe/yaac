"""Backtest: run a plan against recorded input series with a FakeClock. HA-free, writes nothing.

Inputs are given per input block (IN_*, REF_IN_*, FORECAST) as ``[(t, value), ...]``, already
parsed for that block (number/bool/None; FORECAST: list of hourly values). The value at ``t0`` is
the last sample at or before ``t0``. Every block output is recorded as change points; OUT/REF_OUT
blocks record their input, and OUT blocks also the values their output gate would have written
(deadband, minimum interval, fallback).
"""

from __future__ import annotations

import bisect
from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from typing import Any

from ..blocks.inout import _In, _Out
from .clock import FakeClock
from .graph import Plan
from .io import OutputGate
from .runtime import EngineError, Runtime
from .series import HOUR, hourly_means
from .types import CodePolicy, Value

Sample = tuple[float, Any]

MAX_SPAN = 31 * 86400.0


@dataclass
class ReplayResult:
    t0: float
    t1: float
    #: ``"block.port"`` -> change points ``[(t, value)]``, first point at ``t0``
    series: dict[str, list[tuple[float, Value]]] = field(default_factory=dict)
    #: OUT block -> values that would have been written to HA
    writes: dict[str, list[tuple[float, Value]]] = field(default_factory=dict)
    status: dict[str, str] = field(default_factory=dict)
    error: str | None = None
    error_t: float | None = None

    def as_dict(self) -> dict[str, Any]:
        return {
            "t0": self.t0,
            "t1": self.t1,
            "series": {k: [list(p) for p in v] for k, v in self.series.items()},
            "writes": {k: [list(p) for p in v] for k, v in self.writes.items()},
            "status": self.status,
            "error": self.error,
            "error_t": self.error_t,
        }


class _Recorder:
    def __init__(self, clock: FakeClock, result: ReplayResult) -> None:
        self.clock = clock
        self.result = result
        self.last: dict[str, Value] = {}

    def put(self, key: str, value: Value) -> None:
        if key in self.last and self.last[key] == value:
            return
        self.last[key] = value
        points = self.result.series.setdefault(key, [])
        t = self.clock.now()
        if points and points[-1][0] == t:
            points[-1] = (t, value)
        else:
            points.append((t, value))

    def snapshot(
        self, values: Mapping[tuple[str, str], Value], keys: Iterable[tuple[str, str]]
    ) -> None:
        for bid, port in keys:
            value = values[(bid, port)]
            if not isinstance(value, str | dict | list):  # TEXT/DATA are not charted
                self.put(f"{bid}.{port}", value)


def _writer(clock: FakeClock, points: list[tuple[float, Value]]) -> Callable[[Value], None]:
    return lambda v: points.append((clock.now(), v))


def _value_at(samples: Sequence[Sample], t: float) -> Any:
    times = [s[0] for s in samples]
    i = bisect.bisect_right(times, t) - 1
    return samples[i][1] if i >= 0 else None


def replay(
    plan: Plan | dict[str, Any],
    inputs: Mapping[str, Iterable[Sample]],
    t0: float,
    t1: float,
    policy: CodePolicy | None = None,
) -> ReplayResult:
    """Run ``plan`` from ``t0`` to ``t1`` (seconds) on the given input series.

    ``policy``: whether code blocks may run (default: a plan with code blocks is refused)."""
    if t1 <= t0:
        raise ValueError("t1 must be after t0")
    if t1 - t0 > MAX_SPAN:
        raise ValueError("replay span is limited to 31 days")
    if isinstance(plan, dict):
        plan = Plan.from_dict(plan)
    clock = FakeClock(t0)
    result = ReplayResult(t0, t1)
    rec = _Recorder(clock, result)

    def on_output(bid: str, value: Value) -> None:
        rec.put(f"{bid}.IN", value)
        gate = gates.get(bid)
        if gate is not None:
            gate.update(value)

    rt = Runtime(plan, clock, on_output=on_output, policy=policy)
    gates: dict[str, OutputGate] = {}
    for spec in plan.blocks:
        block = rt.blocks[spec.id]
        if isinstance(block, _Out):
            p = block.p
            bid = spec.id
            gates[bid] = OutputGate(
                clock,
                _writer(clock, result.writes.setdefault(bid, [])),
                type(block).inputs["IN"],
                deadband=float(p.get("deadband", 0) or 0),
                min_interval=float(p.get("min_interval_s", 0) or 0),
                fallback=p.get("fallback"),
            )

    series = {bid: sorted(samples, key=lambda s: s[0]) for bid, samples in inputs.items()}
    unknown = [bid for bid in series if not isinstance(rt.blocks.get(bid), _In)]
    if unknown:
        raise ValueError(f"not input blocks: {', '.join(sorted(unknown))}")
    for bid, samples in series.items():
        block = rt.blocks[bid]
        assert isinstance(block, _In)
        block.accept(_value_at(samples, t0))

    orig_run = rt._run
    rt.changed = set()

    def run(dirty: set[str]) -> None:
        orig_run(dirty)
        if not rt._running and rt.changed:
            rec.snapshot(rt.values, rt.changed)
            rt.changed = set()

    rt._run = run  # type: ignore[method-assign]

    events = sorted(
        (t, bid, v) for bid, samples in series.items() for t, v in samples if t0 < t <= t1
    )
    try:
        rt.start()
        for t, bid, value in events:
            clock.advance(t - clock.now())
            rt.set_input(bid, value)
        clock.advance(t1 - clock.now())
    except EngineError as err:
        result.error, result.error_t = str(err), clock.now()
    finally:
        rt.stop()
        for gate in gates.values():
            gate.close()
    result.status = dict(rt.status)
    return result


def thin(
    points: Sequence[tuple[float, Value]], t0: float, t1: float, n: int
) -> list[tuple[float, Value]]:
    """At most ~``n`` buckets: per bucket keep first, min, max and last point (shape-preserving)."""
    if len(points) <= n * 2 or n <= 0:
        return list(points)
    width = (t1 - t0) / n
    out: list[tuple[float, Value]] = []
    bucket: list[tuple[float, Value]] = []
    current = None

    def flush() -> None:
        if not bucket:
            return
        nums = [p for p in bucket if isinstance(p[1], int | float) and not isinstance(p[1], bool)]
        keep = {bucket[0], bucket[-1]}
        if nums:
            keep.add(min(nums, key=lambda p: p[1]))  # type: ignore[arg-type,return-value]
            keep.add(max(nums, key=lambda p: p[1]))  # type: ignore[arg-type,return-value]
        else:  # BOOL/None: keep every change inside the bucket boundaries only
            keep.update(
                bucket[i] for i in range(1, len(bucket)) if bucket[i][1] != bucket[i - 1][1]
            )
        out.extend(sorted(keep, key=lambda p: p[0]))

    for pt in points:
        b = int((pt[0] - t0) // width) if width > 0 else 0
        if b != current:
            flush()
            bucket = []
            current = b
        bucket.append(pt)
    flush()
    return out


def forecast_inputs(
    samples: Sequence[tuple[float, float | None]],
    t0: float,
    t1: float,
    hours_back: float,
    hours_ahead: float,
    refresh_s: float,
    known_until: float,
) -> list[Sample]:
    """FORECAST input for a backtest with "perfect foresight": at every refresh the block gets
    the hourly means of the *measured* values ``hours_back`` before and ``hours_ahead`` after,
    the future limited to ``known_until`` (end of the recorded data)."""
    out: list[Sample] = []
    t = t0
    step = max(refresh_s, 60.0)
    while t <= t1:
        if hours_back <= 0 and hours_ahead <= 0:  # current value
            cur = [v for ts, v in samples if ts <= t]
            out.append((t, [cur[-1]] if cur and cur[-1] is not None else None))
            t += step
            continue
        past = hourly_means(samples, t - hours_back * HOUR, t) if hours_back > 0 else []
        end = min(t + hours_ahead * HOUR, known_until)
        ahead = hourly_means(samples, t, end) if hours_ahead > 0 and end > t else []
        values = past + ahead
        out.append((t, values or None))
        t += step
    return out
