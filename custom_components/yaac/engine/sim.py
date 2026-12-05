"""Simulation session: a plan on a FakeClock, fed from input series and by hand. HA-free.

``SimSession`` is the core of the backtest (``replay`` = ``SimSession(...).run_until(t1)``) and of
the interactive simulation: it can run in pieces, step to the next event, take hand-set inputs,
forces and parameter changes (recorded as ``overrides`` so a scenario can be re-run as a batch)
and stops at a budget (block executions or wall time) with ``truncated`` set. It never writes to
HA: OUT blocks only record what their output gate would have written. Network blocks (NET_*)
record what they would send, nothing goes out; they get ``net.SIM_RESULT`` as their answer
(OK false, STATUS 0, RESPONSE ``{"simulated": true}``).

``write_back`` (the interactive simulation): input blocks follow what the plan's own outputs
write to the entity they read (``engine/writeback.py``), like they would in HA, e.g. a lamp
brightness set by ``OUT_DATA`` ``light.turn_on``. The inputs see a write ``WRITE_BACK_DELAY``
(0.1 s simulated) after it, so a plan that feeds its output back to its own input moves the
clock on; more than ``MAX_FEEDS_PER_INSTANT`` updates at one instant end the run with "write-back
loop on <entity>". An input set by hand (also by a scenario) keeps that value until the plan
writes its entity again (a write the hand change came after does not count); one following a
test signal is left alone while the signal runs.
A backtest keeps it off: its inputs replay the recorded history, which already holds what the
real writes did.
"""

from __future__ import annotations

import bisect
import copy
import dataclasses
import logging
import random
import time
from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from typing import Any

from ..blocks.ask import Ask
from ..blocks.inout import _Fetched, _In, _Out
from ..blocks.net import NetBlock
from ..blocks.refs import RefIn
from . import ask, net
from .clock import FakeClock
from .composite import Expansion
from .graph import Plan
from .io import OutputGate, write_service, written_attribute
from .jumps import local_refs
from .runtime import EngineError, Runtime
from .scenarios import KINDS
from .signals import Signal, plan_signals
from .types import SCALAR_TYPES, CodePolicy, PortType, Value, coerce
from .writeback import EntityModel, write_effect

_LOGGER = logging.getLogger(__name__)

Sample = tuple[float, Any]

MAX_SPAN = 31 * 86400.0
#: default budget of one batch run: block executions and wall-clock seconds
MAX_EXECUTIONS = 5_000_000
MAX_SECONDS = 20.0
#: most hand-set values one session records in ``overrides`` (later ones still apply)
MAX_OVERRIDES = 1000
#: block errors kept per run (``ReplayResult.block_errors``; ``block_error_count`` counts all)
MAX_BLOCK_ERRORS = 100
#: seed of random blocks without their own ``seed``: a simulation is reproducible
SIM_SEED = "yaac-sim"
#: synthetic signals are turned into input changes this far ahead of the clock (seconds)
SIGNAL_CHUNK = 3600.0
#: write-back: simulated time from an OUT block's write until the inputs reading the entity
#: see the new state (in HA the service call and the state change take about as long); a plan
#: that feeds its own output back (IN -> ... -> OUT on the same entity) so runs at this pace
#: instead of looping at one instant
WRITE_BACK_DELAY = 0.1
#: write-back: most input updates at one simulated instant, then the run ends with an error
MAX_FEEDS_PER_INSTANT = 1000


@dataclass
class ReplayResult:
    t0: float
    t1: float
    #: ``"block.port"`` -> change points ``[(t, value)]``, first point at ``t0``
    series: dict[str, list[tuple[float, Value]]] = field(default_factory=dict)
    #: OUT block -> values that would have been written to HA (network blocks: sent)
    writes: dict[str, list[tuple[float, Value]]] = field(default_factory=dict)
    status: dict[str, str] = field(default_factory=dict)
    error: str | None = None
    error_t: float | None = None
    #: the budget ran out: the run ended at ``t_end`` instead of ``t1``
    truncated: bool = False
    t_end: float | None = None
    #: block executions of the run
    executions: int = 0
    #: OUT block -> number of writes (exact also after ``writes`` was thinned)
    write_counts: dict[str, int] = field(default_factory=dict)
    #: a block turned to error (e.g. an exception in a PY block; the plan goes on like live):
    #: ``{"t", "block", "text"}`` with the text of the live block error and event log, the
    #: first ``MAX_BLOCK_ERRORS``; ``block_error_count``: all of them
    block_errors: list[dict[str, Any]] = field(default_factory=list)
    block_error_count: int = 0
    last_block_error: dict[str, Any] | None = None

    def as_dict(self) -> dict[str, Any]:
        return {
            "t0": self.t0,
            "t1": self.t1,
            "series": {k: [list(p) for p in v] for k, v in self.series.items()},
            "writes": {k: [list(p) for p in v] for k, v in self.writes.items()},
            "write_counts": self.write_counts or {k: len(v) for k, v in self.writes.items()},
            "status": self.status,
            "error": self.error,
            "error_t": self.error_t,
            "truncated": self.truncated,
            "t_end": self.t_end,
            "executions": self.executions,
            "block_errors": self.block_errors,
            "block_error_count": self.block_error_count,
        }


class Budget:
    """Limits one run: block executions and wall-clock seconds (``None`` = unlimited)."""

    def __init__(
        self, executions: int | None = MAX_EXECUTIONS, seconds: float | None = MAX_SECONDS
    ) -> None:
        self.executions = executions
        self.seconds = seconds


class _Recorder:
    def __init__(self, clock: FakeClock, result: ReplayResult, keys: set[str] | None) -> None:
        self.clock = clock
        self.result = result
        self.keys = keys
        self.last: dict[str, Value] = {}
        self._names: dict[tuple[str, str], str] = {}

    def put(self, key: str, value: Value) -> None:
        if self.keys is not None and key not in self.keys:
            return
        if key in self.last and self.last[key] == value:
            return
        if isinstance(value, dict | list):  # a block may change its DATA value in place later
            value = copy.deepcopy(value)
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
        names = self._names
        for key in keys:
            # TEXT/DATA too: they are not charted, but the canvas shows them at the cursor
            name = names.get(key)
            if name is None:
                name = names[key] = f"{key[0]}.{key[1]}"
            self.put(name, values[key])


def _scripted(o: Any) -> bool:
    """A usable scenario entry (the shape; whether its block fits is checked when due)."""
    if not isinstance(o, Mapping) or o.get("kind") not in KINDS or not o.get("key"):
        return False
    dt = o.get("dt")
    return not isinstance(dt, bool) and isinstance(dt, int | float) and dt >= 0


def _event_key(e: tuple[float, str, Any]) -> tuple[float, str]:
    return e[0], e[1]


def coerced(port_type: PortType, value: Any) -> Any:
    """``value`` converted to ``port_type``; ValueError (for the websocket) when it does not fit."""
    try:
        return coerce(port_type, value)
    except (TypeError, ValueError, OverflowError) as err:
        raise ValueError(f"bad value {value!r} for {port_type.value}: {err}") from err


def _reader_entity(block: Any) -> str:
    """The entity an input block reads for write-back (``""``: none, e.g. FORECAST, PRICES)."""
    if not isinstance(block, _In) or isinstance(block, _Fetched | RefIn):
        return ""
    return str(block.p.get("entity_id") or "").strip()


def _value_at(samples: Sequence[Sample], t: float) -> Any:
    times = [s[0] for s in samples]
    i = bisect.bisect_right(times, t) - 1
    return samples[i][1] if i >= 0 else None


class SimSession:
    """Run ``plan`` from ``t0`` on input series (per input block ``[(t, value)]``).

    ``keys``: record only these ``"block.port"`` series (``None`` = all).
    ``policy``: whether code blocks may run (default: a plan with code blocks is refused).
    ``seed``: random blocks without their own seed draw from ``seed`` + block id (``None``:
    a new random sequence like live). Retained states start fresh unless ``states`` is given.
    ``signals``: synthetic signals per input block (``engine/signals.py``, times from ``t0``),
    they replace the block's series; ``None``: the plan's ``sim.signals``.
    ``states``: retained states to start from (``Runtime.retained_states``, e.g. those of the
    running plan); a state that does not fit its block (other type, broken) is left out.

    ``scenario``: scripted hand changes ``{"dt", "kind", "key", "value"}`` (``engine/scenarios``)
    applied at ``t0 + dt`` like hand changes (after the input changes of the same time); one
    whose block is gone or does not fit is skipped.
    ``write_back``: inputs follow the plan's own writes to the entity they read (see above);
    ``write_back_from``: only from this time on (e.g. the end of a played history, before it
    the history holds what the writes did), then the inputs take the entity state at once.
    ``outputs``: the current value of the entity per OUT block (like live, the output gate
    does not write a value the entity already has); an OUT block left out takes the start
    value of an input block reading the same entity state, if any.
    """

    def __init__(
        self,
        plan: Plan | dict[str, Any],
        inputs: Mapping[str, Iterable[Sample]],
        t0: float,
        t1: float,
        policy: CodePolicy | None = None,
        keys: Iterable[str] | None = None,
        seed: str | None = SIM_SEED,
        signals: Mapping[str, Mapping[str, Any]] | None = None,
        states: Mapping[str, Any] | None = None,
        scenario: Iterable[Mapping[str, Any]] | None = None,
        write_back: bool = False,
        write_back_from: float | None = None,
        outputs: Mapping[str, Value] | None = None,
    ) -> None:
        if t1 <= t0:
            raise ValueError("t1 must be after t0")
        if t1 - t0 > MAX_SPAN:
            raise ValueError("replay span is limited to 31 days")
        if isinstance(plan, dict):
            plan = Plan.from_dict(plan)
        # page references inside the plan: no routing here, wired like jump marks
        plan = local_refs(plan)
        self.clock = FakeClock(t0)
        self.result = ReplayResult(t0, t1)
        #: hand-set values in order: ``{"t", "kind", "key", "value"}`` (re-runnable as a batch)
        self.overrides: list[dict[str, Any]] = []
        #: hand changes recorded (at most ``MAX_OVERRIDES``; replayed scenario entries are
        #: recorded too but do not count), more were dropped, a scenario entry is applied
        self._hand_changes = 0
        self._dropped = False
        self._scripting = False
        self._rec = _Recorder(self.clock, self.result, None if keys is None else set(keys))
        self._budget: Budget | None = None
        self._started_exec = 0
        self._started_wall = 0.0
        self._closed = False
        # code may not reach outside (socket is a dummy, no UDP to a lamp); input blocks skip
        # their staleness check (the history records changes, not unchanged reports)
        policy = dataclasses.replace(policy or CodePolicy(), sandbox=True)
        self.rt = Runtime(
            plan,
            self.clock,
            on_output=self._on_output,
            on_block_error=self._block_error,
            policy=policy,
        )
        self.rt.measure = False  # no compute-time statistics in a simulation
        self._gates: dict[str, OutputGate] = {}
        self._net: dict[str, net.NetGate] = {}
        self.write_back = write_back
        #: write-back only from this time on (``None``: from the start)
        self.write_back_from = write_back_from if write_back else None
        #: input updates from write-back so far
        self.fed_back = 0
        #: write-back: time of the last pending input update (``settle``), updates at the
        #: current instant (loop guard)
        self._feed_due: float | None = None
        self._feed_t: float | None = None
        self._feed_n = 0
        self._entities = EntityModel()
        #: entity -> input blocks reading it (write-back)
        self._readers: dict[str, list[str]] = {}
        #: input blocks following a signal: write-back leaves them alone
        self._hand: set[str] = set()
        #: input block -> number of hand changes: a write-back value from a write made before
        #: the latest hand change is dropped (the hand value holds until the next write)
        self._held: dict[str, int] = {}
        #: write-back before ``write_back_from``: input block -> ``_held`` at the last write
        self._wrote: dict[str, int] = {}
        for spec in plan.blocks:
            block = self.rt.blocks[spec.id]
            rng = getattr(block, "rng", None)
            if seed is not None and isinstance(rng, random.Random) and not block.p.get("seed"):
                rng.seed(f"{seed}:{spec.id}")
            if isinstance(block, _Out):
                p = block.p
                points = self.result.writes.setdefault(spec.id, [])
                self._gates[spec.id] = OutputGate(
                    self.clock,
                    self._writer(spec.id, points),
                    type(block).inputs["IN"],
                    deadband=float(p.get("deadband", 0) or 0),
                    min_interval=float(p.get("min_interval_s", 0) or 0),
                    fallback=p.get("fallback"),
                    fallback_after=float(p.get("fallback_after_s", 0) or 0),
                    repeat_s=float(p.get("repeat_s", 0) or 0),
                )
            elif isinstance(block, Ask):
                block.asker = self._asker(spec.id, self.result.writes.setdefault(spec.id, []))
            elif isinstance(block, NetBlock):
                points = self.result.writes.setdefault(spec.id, [])
                self._net[spec.id] = net.NetGate(
                    self.clock,
                    self._net_writer(spec.id, points),
                    str(block.p.get("mode") or "change"),
                    float(block.p.get("min_interval_s") or 0),
                )
            elif write_back and (entity := _reader_entity(block)):
                self._readers.setdefault(entity, []).append(spec.id)
        series = {bid: sorted(samples, key=lambda s: s[0]) for bid, samples in inputs.items()}
        unknown = [bid for bid in series if not isinstance(self.rt.blocks.get(bid), _In)]
        if unknown:
            raise ValueError(f"not input blocks: {', '.join(sorted(unknown))}")
        #: the given input series (a signal removed later falls back to them)
        self._series = series
        #: synthetic signals per input block; their changes are merged into ``_events`` in
        #: chunks up to ``_horizon`` as the clock advances
        self._signals: dict[str, Signal] = {}
        self._horizon = t0
        specs = plan_signals(plan.sim) if signals is None else dict(signals)
        for bid, sig_spec in specs.items():
            sig = self._signal(bid, sig_spec)
            if sig is not None:
                self._signals[bid] = sig
                self._hand.add(bid)
        for bid, samples in series.items():
            if bid not in self._signals:
                self._accept(bid, _value_at(samples, t0))
        for bid, sig in self._signals.items():
            self._accept(bid, self._signal_value(bid, sig.value(t0)))
        #: input changes after ``t0``, in time order; ``_next`` is the first not yet fed
        self._events: list[tuple[float, str, Any]] = sorted(
            (
                (t, bid, v)
                for bid, samples in series.items()
                if bid not in self._signals
                for t, v in samples
                if t0 < t <= t1
            ),
            key=_event_key,
        )
        self._next = 0
        self._extend()
        for bid, raw in (states or {}).items():
            try:
                self.rt.restore({bid: raw}, every=True)
            except Exception:  # noqa: BLE001 - a state that does not fit starts fresh
                _LOGGER.debug("simulation: state of %s not restored", bid, exc_info=True)
        self._preset_gates(outputs or {})
        if self.write_back_from is not None and self.write_back_from > t0:
            self.clock.call_later(self.write_back_from - t0, self._sync_back)
        self._orig_run = self.rt._run
        self.rt.changed = set()
        self.rt._run = self._run  # type: ignore[method-assign]
        #: scripted hand changes ``(t, entry)`` in time order; ``_snext``: the first not applied
        self._script: list[tuple[float, dict[str, Any]]] = sorted(
            ((t0 + float(o["dt"]), dict(o)) for o in scenario or () if _scripted(o)),
            key=lambda e: e[0],
        )
        self._snext = 0
        self._guard(self.rt.start)
        self._play_script()

    # -- public API -------------------------------------------------------
    @property
    def now(self) -> float:
        return self.clock.now()

    @property
    def done(self) -> bool:
        """Stopped: reached ``t1``, failed or closed (a truncated run can go on)."""
        return self._closed or self.result.error is not None or self.now >= self.result.t1

    def run_until(self, t: float, budget: Budget | None = None) -> bool:
        """Advance to ``t`` (at most ``t1``); ``False`` when stopped early (budget or error)."""
        target = min(t, self.result.t1)
        self._arm(budget)
        try:
            while not self.done and self.now < target:
                self._extend()
                limit = min(target, self._horizon) if self._signals else target
                ts = self._script_due()
                te = self._events[self._next][0] if self._next < len(self._events) else None
                if ts is not None and ts <= limit and (te is None or ts < te):
                    # a scripted hand change (input changes of the same time come first)
                    self._guard(self.clock.advance, ts - self.now, self._stopped)
                    if self._stopped():
                        break
                    self._play_script()
                elif te is not None and te <= limit:
                    te, bid, value = self._events[self._next]
                    self._guard(self.clock.advance, te - self.now, self._stopped)
                    if self._stopped():
                        break
                    self._next += 1
                    self._guard(self.rt.set_input, bid, value)
                else:
                    self._guard(self.clock.advance, limit - self.now, self._stopped)
                if self._stopped():
                    break
            if not self._stopped():
                self._play_script()  # the ones due right at the target
        finally:
            self._budget = None
        return not self._stopped() and self.now >= target

    def step(self, budget: Budget | None = None) -> bool:
        """Advance to the next input change or timer (at most ``t1``)."""
        due = self.next_due()
        return self.run_until(max(self.result.t1 if due is None else due, self.now), budget)

    def next_due(self) -> float | None:
        """Time of the next input change or timer (``None``: nothing pending, at most ``t1``)."""
        due = []
        self._extend(ahead=True)
        if self._next < len(self._events):
            due.append(self._events[self._next][0])
        timer = self.clock.next_due()
        if timer is not None:
            due.append(timer)
        script = self._script_due()
        if script is not None:
            due.append(script)
        return min(min(due), self.result.t1) if due else None

    def pending_feed(self) -> float | None:
        """Time the last write-back update now pending arrives (``None``: none pending)."""
        due = self._feed_due
        return due if due is not None and due > self.now and not self.done else None

    def scenario(self) -> list[dict[str, Any]]:
        """The hand changes so far plus the scripted ones still to come, as scenario entries
        (``dt`` from ``t0``): saved as a scenario, a new session or backtest repeats them."""
        t0 = self.result.t0
        done = [
            {"dt": o["t"] - t0, "kind": o["kind"], "key": o["key"], "value": o["value"]}
            for o in self.overrides
        ]
        rest = [o for _, o in self._script[self._snext :]]
        entries = sorted(done + rest, key=lambda o: float(o["dt"]))
        return copy.deepcopy(entries[:MAX_OVERRIDES])  # a scenario holds at most that many

    @property
    def overrides_full(self) -> bool:
        """Hand changes were dropped (more than ``MAX_OVERRIDES``) or ``scenario`` cuts its
        entries to ``MAX_OVERRIDES``: a scenario saved from this session misses the later ones."""
        rest = len(self._script) - self._snext
        return self._dropped or len(self.overrides) + rest > MAX_OVERRIDES

    def set_input(self, block_id: str, value: Any) -> None:
        """Hand-set the value of an input block (until its series changes again or, with
        write-back, the plan writes its entity again). A value the block cannot take raises
        ValueError and changes nothing; a FORECAST block takes one number as its only hourly
        value."""
        value = self._input_value(block_id, value)
        self._override("input", block_id, value)
        self._held[block_id] = self._held.get(block_id, 0) + 1
        self._guard(self.rt.set_input, block_id, value)

    def set_signal(self, block_id: str, spec: Mapping[str, Any] | None) -> None:
        """Let an input block follow a synthetic signal from now on (times count from ``t0``);
        ``None``: back to its series (or keep the current value when it has none). A bad
        signal raises ValueError and changes nothing."""
        block = self.rt.blocks.get(block_id)
        if not isinstance(block, _In):
            raise ValueError(f"{block_id} is not an input block")
        sig = None if spec is None else self._signal(block_id, spec)
        self._override("signal", block_id, None if spec is None else dict(spec))
        now = self.now
        rest = [e for e in self._events[self._next :] if e[1] != block_id]
        value: Any = None
        feed = True
        if sig is None:
            self._signals.pop(block_id, None)
            self._hand.discard(block_id)
            samples = self._series.get(block_id, [])
            rest += [(t, block_id, v) for t, v in samples if now < t <= self.result.t1]
            value, feed = _value_at(samples, now), bool(samples)
        else:
            if not self._signals:
                self._horizon = now
            self._signals[block_id] = sig
            self._hand.add(block_id)
            rest += [
                (t, block_id, self._signal_value(block_id, v))
                for t, v in sig.points(now, self._horizon)
            ]
            value = self._signal_value(block_id, sig.value(now))
        rest.sort(key=_event_key)
        self._events, self._next = rest, 0
        if feed:
            self._guard(self.rt.set_input, block_id, value)
        self._extend()

    def force(self, block_id: str, port: str, value: Any) -> None:
        """Hold an output at ``value``; a value that does not fit the output raises ValueError
        and is neither applied nor recorded."""
        block = self.rt.blocks.get(block_id)
        if block is None or port not in block.out_ports:
            raise ValueError(f"{block_id}.{port} is not an output")
        value = coerced(block.out_ports[port], value)
        self._guard(self.rt.force, block_id, port, value)
        if self.result.error is None:
            self._override("force", f"{block_id}.{port}", value)

    def answer(self, block_id: str, value: Any) -> None:
        """Answer the open question of an ASK block by hand (``yes``, ``no``, ``alt`` or a button
        label), as if it was tapped on the phone; ValueError when the block has no open
        question or no such button."""
        block = self.rt.blocks.get(block_id)
        if not isinstance(block, Ask):
            raise ValueError(f"{block_id} is not a question block (ASK)")
        key = ask.button_of(value, block.p)
        if not block.open:
            raise ValueError(f"{block_id} has no open question")
        self._override("answer", block_id, key)
        self._guard(self.rt.deliver, block_id, {"answer": {"nonce": block.nonce, "button": key}})

    def release(self, block_id: str, port: str | None = None) -> None:
        self._override("release", block_id if port is None else f"{block_id}.{port}", None)
        self._guard(self.rt.release, block_id, port)

    def set_params(self, block_id: str, params: dict[str, Any]) -> None:
        error = self.result.error
        self._guard(self.rt.set_params, block_id, params)  # a bad value is not recorded
        if self.result.error is not error:
            return
        self._retune(block_id)
        self._override("params", block_id, params)

    def _retune(self, bid: str) -> None:
        """After a param change: the output or send gate and the write-back readers follow."""
        block = self.rt.blocks[bid]
        p = block.p
        gate = self._gates.get(bid)
        if gate is not None:
            gate.retune(
                deadband=float(p.get("deadband", 0) or 0),
                min_interval=float(p.get("min_interval_s", 0) or 0),
                fallback=p.get("fallback"),
                fallback_after=float(p.get("fallback_after_s", 0) or 0),
                repeat_s=float(p.get("repeat_s", 0) or 0),
            )
        ngate = self._net.get(bid)
        if ngate is not None:
            ngate.trigger_only = str(p.get("mode") or "change") == "trigger"
            ngate.gate.retune(
                deadband=0.0, min_interval=float(p.get("min_interval_s") or 0), fallback=None
            )
        if self.write_back and isinstance(block, _In):
            for entity, readers in list(self._readers.items()):
                if bid in readers:
                    readers.remove(bid)
                    if not readers:
                        del self._readers[entity]
            if entity := _reader_entity(block):
                self._readers.setdefault(entity, []).append(bid)

    def _preset_gates(self, outputs: Mapping[str, Value]) -> None:
        """Start value of the output gates: the entity's current value (``outputs``) or the
        start value of an input block reading the same entity state (cover tilt: the same
        attribute, ``io.written_attribute``)."""
        seen: dict[tuple[str, str, PortType], Value] = {}
        for block in self.rt.blocks.values():
            if not isinstance(block, _In) or not _reader_entity(block):
                continue
            if not block.p.get("match"):
                attr = str(block.p.get("attribute") or "")
                key = (_reader_entity(block), attr, type(block).outputs["OUT"])
                if block.value is not None:
                    seen.setdefault(key, block.value)
        for bid, gate in self._gates.items():
            block = self.rt.blocks[bid]
            port_type = type(block).inputs["IN"]
            if port_type not in SCALAR_TYPES:
                continue
            value = outputs.get(bid)
            if value is None:
                entity = str(block.p.get("entity_id") or "").strip()
                attr = written_attribute(
                    entity, write_service(entity, block.p, port_type), port_type
                )
                value = seen.get((entity, attr, port_type))
            if value is None:
                continue
            try:
                gate.last = gate.previous = coerce(port_type, value)
            except (TypeError, ValueError, OverflowError):
                continue

    def _sync_back(self) -> None:
        """Write-back starts (end of the history): the readers take the entity states the
        plan's writes left."""
        for entity, readers in list(self._readers.items()):
            for rid in readers:
                if rid in self._hand or self._wrote.get(rid) != self._held.get(rid, 0):
                    continue  # a signal, no write, or set by hand after the last write
                p = self.rt.blocks[rid].p
                known, new = self._entities.read(
                    entity,
                    str(p.get("attribute") or ""),
                    type(self.rt.blocks[rid]).outputs["OUT"],
                    str(p.get("match") or ""),
                )
                if known:
                    self._guard(self._fed, rid, entity, new)

    def values(self) -> dict[str, Value]:
        """Current value of every port as ``"block.port"``."""
        return {f"{b}.{p}": v for (b, p), v in self.rt.values.items()}

    def snapshot(self, flat: Expansion | None = None) -> dict[str, Any]:
        """Live view in the shape of ``Manager.snapshot`` (values, blocks, forces, hands,
        timers with due times on the simulated clock, errors); ``flat``: the expansion of the
        plan, adds the instance outputs under the instance ids."""
        error = self.result.error
        out: dict[str, Any] = {
            "status": "error" if error else "running",
            "error": error,
            **self.rt.snapshot(),
        }
        if flat is not None:
            flat.add_live_aliases(out)
        return out

    def close(self) -> ReplayResult:
        """Stop the runtime and the output gates; the result carries the final status."""
        if not self._closed:
            self._closed = True
            self.rt.stop()
            for gate in self._gates.values():
                gate.close()
            for ngate in self._net.values():
                ngate.close()
            self.result.status = dict(self.rt.status)
            self.result.write_counts = {k: len(v) for k, v in self.result.writes.items()}
            if self.result.truncated:
                self.result.t_end = self.now
        return self.result

    # -- internals --------------------------------------------------------
    def _input_value(self, bid: str, value: Any) -> Any:
        """``value`` as the input block ``bid`` takes it; ValueError when it does not fit."""
        block = self.rt.blocks.get(bid)
        if not isinstance(block, _In):
            raise ValueError(f"{bid} is not an input block")
        if isinstance(block, _Fetched):  # FORECAST, PRICES: their own value forms
            return block.sim_value(value)
        return coerced(type(block).outputs["OUT"], value)

    def _accept(self, bid: str, value: Any) -> None:
        block = self.rt.blocks[bid]
        assert isinstance(block, _In)
        block.accept(value)

    def _signal(self, bid: str, spec: Mapping[str, Any]) -> Signal | None:
        """Parsed signal of an input block (``None``: no such input block, e.g. left over
        from an edit); ValueError for a bad signal."""
        block = self.rt.blocks.get(bid)
        if not isinstance(block, _In):
            return None
        port_type = PortType.REAL if isinstance(block, _Fetched) else type(block).outputs["OUT"]
        return Signal(spec, port_type, self.result.t0)

    def _signal_value(self, bid: str, value: Any) -> Any:
        """A FORECAST block takes a list of hourly values (one value is that list), a PRICES
        block a flat price."""
        block = self.rt.blocks.get(bid)
        if isinstance(block, _Fetched) and value is not None:
            return block.sim_value(value)
        return value

    def _extend(self, ahead: bool = False) -> None:
        """Merge the signal changes of the next chunk into the input changes once the clock
        comes within half a chunk of the horizon. ``ahead``: go on until a change is pending
        within the horizon or the horizon reached ``t1`` (for ``next_due``)."""
        if not self._signals:
            return
        t1 = self.result.t1
        while self._horizon < t1:
            if self._horizon - self.now >= SIGNAL_CHUNK / 2:  # far enough ahead
                if not ahead:
                    break
                if self._next < len(self._events) and self._events[self._next][0] <= self._horizon:
                    break
            a = self._horizon
            b = min(max(a, self.now) + SIGNAL_CHUNK, t1)
            new = [
                (t, bid, self._signal_value(bid, v))
                for bid, sig in self._signals.items()
                for t, v in sig.points(a, b)
            ]
            self._horizon = b
            if new:
                rest = self._events[self._next :] + new
                rest.sort(key=_event_key)
                self._events, self._next = rest, 0

    def _writer(self, bid: str, points: list[tuple[float, Value]]) -> Callable[[Value], None]:
        def write(value: Value) -> None:
            points.append((self.clock.now(), value))
            if self.write_back:
                self._feed_back(bid, value)

        return write

    def _feed_back(self, bid: str, value: Value) -> None:
        """Write-back: the entity takes what the OUT block ``bid`` wrote; the input blocks
        reading it get their new value right after the run, like a state change from HA."""
        block = self.rt.blocks[bid]
        entity = str(block.p.get("entity_id") or "").strip()
        readers = self._readers.get(entity)
        if not readers:
            return
        port_type = type(block).inputs["IN"]
        effect = write_effect(entity, write_service(entity, block.p, port_type), port_type, value)
        if effect is None:
            return
        self._entities.apply(entity, effect)
        if self.write_back_from is not None and self.now < self.write_back_from:
            for rid in readers:  # the history holds what the writes did; ``_sync_back``
                self._wrote[rid] = self._held.get(rid, 0)  # catches up at its end
            return
        for rid in readers:
            if rid in self._hand:
                continue
            p = self.rt.blocks[rid].p
            known, new = self._entities.read(
                entity,
                str(p.get("attribute") or ""),
                type(self.rt.blocks[rid]).outputs["OUT"],
                str(p.get("match") or ""),
            )
            if known:
                self._feed_due = self.now + WRITE_BACK_DELAY
                held = self._held.get(rid, 0)
                self.clock.call_later(WRITE_BACK_DELAY, self._feeder(rid, entity, new, held))

    def _feeder(self, bid: str, entity: str, value: Value, held: int) -> Callable[[], None]:
        return lambda: self._guard(self._fed, bid, entity, value, held)

    def _fed(self, bid: str, entity: str, value: Value, held: int | None = None) -> None:
        """Feed a write-back value; ``held``: the hand changes of ``bid`` when it was written
        (``None``: no check, the start of write-back)."""
        block = self.rt.blocks[bid]
        if (
            bid in self._hand
            or (held is not None and held != self._held.get(bid, 0))
            or (isinstance(block, _In) and block.value == value)
        ):
            return  # follows a signal, set by hand after the write, or nothing changes
        now = self.now
        if now != self._feed_t:
            self._feed_t, self._feed_n = now, 0
        self._feed_n += 1
        if self._feed_n > MAX_FEEDS_PER_INSTANT:
            raise EngineError(f"write-back loop on {entity}")
        self.fed_back += 1
        self.rt.set_input(bid, value)

    def _net_writer(self, bid: str, points: list[tuple[float, Value]]) -> Callable[[Value], None]:
        def send(value: Value) -> None:
            points.append((self.clock.now(), value))
            # the answer comes after the send, like live (nothing was sent: clearly marked)
            self.clock.call_later(0, lambda: self._guard(self.rt.deliver, bid, net.SIM_RESULT))

        return send

    def _asker(self, bid: str, points: list[tuple[float, Value]]) -> Callable[[str, str], None]:
        """A question block asks (the message is recorded as a write) or withdraws (not
        recorded); nothing is sent, answers come by hand (``answer``) or from a scenario."""

        def asker(op: str, nonce: str) -> None:
            if op == "ask":
                block = self.rt.blocks[bid]
                text = ask.message(block.qp if isinstance(block, Ask) else block.p)
                points.append((self.clock.now(), text))

        return asker

    def _on_output(self, bid: str, value: Value) -> None:
        self._rec.put(f"{bid}.IN", value)
        ngate = self._net.get(bid)
        if ngate is not None:
            block = self.rt.blocks[bid]
            ngate.update(value, isinstance(block, NetBlock) and block.kick)
            return
        gate = self._gates.get(bid)
        if gate is not None:
            gate.update(value, safe=bool(getattr(self.rt.blocks.get(bid), "safe", False)))

    def _block_error(self, bid: str, text: str) -> None:
        """A block turned to error: noted like the live event log (the plan goes on)."""
        res = self.result
        entry = {"t": self.now, "block": bid, "text": text}
        res.block_error_count += 1
        res.last_block_error = entry
        if len(res.block_errors) < MAX_BLOCK_ERRORS:
            res.block_errors.append(entry)

    def _override(self, kind: str, key: str, value: Any) -> None:
        if self._closed:
            raise ValueError("simulation is closed")
        if not self._scripting:
            if self._hand_changes >= MAX_OVERRIDES:
                self._dropped = True
                return
            self._hand_changes += 1
        self.overrides.append({"t": self.now, "kind": kind, "key": key, "value": value})

    def _run(self, dirty: set[str]) -> None:
        """Runtime run hook: record the changed values, then check the budget (the run ends
        normally; the clock halts after it, so the runtime stays consistent and can go on)."""
        rt = self.rt
        self._orig_run(dirty)
        if rt._running:
            return
        if rt.changed:
            self._rec.snapshot(rt.values, rt.changed)
            rt.changed = set()
        self.result.executions = rt.executions
        b = self._budget
        if b is None:
            return
        if (b.executions is not None and rt.executions - self._started_exec >= b.executions) or (
            b.seconds is not None and time.monotonic() - self._started_wall >= b.seconds
        ):
            self.result.truncated = True

    def _arm(self, budget: Budget | None) -> None:
        self._budget = budget
        self._started_exec = self.rt.executions
        self._started_wall = time.monotonic()
        self.result.truncated = False

    def _guard(self, fn: Callable[..., object], *args: Any) -> None:
        """Run ``fn``; an engine error ends the session."""
        if self.result.error is not None or self._closed:
            return
        try:
            fn(*args)
        except EngineError as err:
            self.result.error, self.result.error_t = str(err), self.now

    def _stopped(self) -> bool:
        return self.result.truncated or self.result.error is not None

    def _script_due(self) -> float | None:
        return self._script[self._snext][0] if self._snext < len(self._script) else None

    def _play_script(self) -> None:
        """Apply the scripted hand changes due by now."""
        while (
            self._snext < len(self._script)
            and self._script[self._snext][0] <= self.now
            and self.result.error is None
            and not self._closed
        ):
            entry = self._script[self._snext][1]
            self._snext += 1
            self._scripting = True
            try:
                self._apply_scripted(entry)
            except (EngineError, ValueError, TypeError, KeyError):
                _LOGGER.debug("simulation: scenario entry %s skipped", entry, exc_info=True)
            finally:
                self._scripting = False

    def _apply_scripted(self, o: Mapping[str, Any]) -> None:
        """One scripted hand change; skipped when its block is gone or does not fit (a value
        that does not fit raises ValueError before anything changes)."""
        kind, key, value = o["kind"], str(o["key"]), o.get("value")
        blocks = self.rt.blocks
        if kind in ("input", "signal"):
            if not isinstance(blocks.get(key), _In):
                return
            if kind == "input":
                self.set_input(key, value)
            else:
                self.set_signal(key, value)
        elif kind == "force":
            bid, _, port = key.rpartition(".")
            block = blocks.get(bid)
            if block is not None and port in block.out_ports:
                self.force(bid, port, value)
        elif kind == "release":
            if key in blocks:
                self.release(key)
            else:
                bid, _, port = key.rpartition(".")
                if bid in blocks:
                    self.release(bid, port)
        elif kind == "params" and isinstance(value, dict):
            self.rt.check_params(key, value)
            self.set_params(key, dict(value))
        elif kind == "answer" and isinstance(blocks.get(key), Ask):
            self.answer(key, value)


def replay(
    plan: Plan | dict[str, Any],
    inputs: Mapping[str, Iterable[Sample]],
    t0: float,
    t1: float,
    policy: CodePolicy | None = None,
    keys: Iterable[str] | None = None,
    budget: Budget | None = None,
    signals: Mapping[str, Mapping[str, Any]] | None = None,
    scenario: Iterable[Mapping[str, Any]] | None = None,
) -> ReplayResult:
    """Run ``plan`` from ``t0`` to ``t1`` (seconds) on the given input series.

    ``budget``: stop early with ``truncated`` (default: no limit; the websocket passes one).
    ``scenario``: scripted hand changes (see ``SimSession``)."""
    sim = SimSession(plan, inputs, t0, t1, policy, keys, signals=signals, scenario=scenario)
    sim.run_until(t1, budget)
    return sim.close()
