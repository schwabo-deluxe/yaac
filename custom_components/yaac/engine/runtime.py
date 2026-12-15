"""Event-driven plan runtime. No homeassistant imports."""

from __future__ import annotations

import heapq
import logging
import time
from collections.abc import Callable
from typing import Any

from ..blocks.base import Block, Compute, get_block_class
from ..blocks.inout import _In
from .calendar import wall
from .clock import Clock, Timer
from .graph import Plan, check, off_blocks, topo_sort
from .trace import RecBatch, RecTap
from .types import CodePolicy, PortType, Value, coerce, default_for

_LOGGER = logging.getLogger(__name__)
MAX_WAVES = 1000
#: a wake-up this close to the next cycle is left to the cycle (seconds)
CYCLE_EPS = 1e-6
#: shortest wake-up: a block's rest below it (e.g. ``pt - et`` of a timer) wakes after it, since
#: at epoch times a smaller step is lost in float rounding and the clock would not move on
MIN_WAKE = 1e-3
_UNSET: Any = object()

OutputCallback = Callable[[str, Value], None]
ErrorCallback = Callable[["EngineError"], None]


#: a retained state reported by ``flush``: ``{STATE_KEY: state, "dt": seconds since the last run}``
STATE_KEY = "__state"


class EngineError(Exception):
    """Runtime failure (e.g. non-converging feedback)."""


def _coerce(ptype: Any, value: Any) -> Value:
    """Coerce a value given from outside (force/hand); a bad one is an EngineError."""
    try:
        return coerce(ptype, value)
    except (TypeError, ValueError, OverflowError) as err:
        raise EngineError(f"bad value {value!r} for a {ptype} output: {err}") from err


class LoadStats:
    """Compute time of a runtime (wall time of each outer evaluation, ``perf_counter``).

    Measured over the last complete 10 s window (or the running one until 10 s have
    passed) and scaled to a minute, so the values follow load changes quickly."""

    WINDOW = 10.0

    def __init__(self) -> None:
        self.runs = 0
        self.busy = 0.0
        self.max = 0.0
        self._t0 = time.monotonic()
        self._cur = [0, 0.0, 0.0]  # runs, busy, max
        self._prev: list[float] | None = None

    def add(self, seconds: float) -> None:
        now = time.monotonic()
        if now - self._t0 >= self.WINDOW:
            self._prev = self._cur if now - self._t0 < 2 * self.WINDOW else [0, 0.0, 0.0]
            self._cur, self._t0 = [0, 0.0, 0.0], now
        self.runs += 1
        self.busy += seconds
        self.max = max(self.max, seconds)
        self._cur[0] += 1
        self._cur[1] += seconds
        self._cur[2] = max(self._cur[2], seconds)

    def as_dict(self) -> dict[str, float]:
        now = time.monotonic()
        if now - self._t0 >= 2 * self.WINDOW:
            runs, busy, mx, span = 0.0, 0.0, 0.0, self.WINDOW
        elif now - self._t0 >= self.WINDOW:
            runs, busy, mx = self._cur
            span = now - self._t0
        elif self._prev is not None:
            (runs, busy, mx), span = self._prev, self.WINDOW
        else:
            runs, busy, mx = self._cur
            span = max(now - self._t0, 1.0)
        return {
            "runs_per_min": round(runs * 60 / span, 1),
            "ms_per_min": round(busy * 1000 * 60 / span, 2),
            "avg_ms": round(busy * 1000 / runs, 3) if runs else 0.0,
            "max_ms": round(mx * 1000, 2),
            "cpu_pct": round(busy * 100 / span, 3),
            "total_runs": float(self.runs),
        }


#: parts of a live snapshot sent key by key (``removed`` lists the keys that went away)
LIVE_PARTS = ("values", "blocks", "forces", "hands", "timers")


def live_diff(old: dict[str, Any], new: dict[str, Any]) -> dict[str, Any]:
    """What changed from live snapshot ``old`` to ``new``: changed keys of the ``LIVE_PARTS``,
    ``removed`` keys per part, every other changed entry whole."""
    out: dict[str, Any] = {}
    for key, value in new.items():
        if isinstance(value, dict) and key in LIVE_PARTS:
            prev = old.get(key, {})
            changed = {k: v for k, v in value.items() if prev.get(k, ...) != v}
            removed = [k for k in prev if k not in value]
            if changed:
                out[key] = changed
            if removed:
                out.setdefault("removed", {})[key] = removed
        elif old.get(key) != value:
            out[key] = value
    return out


class Runtime:
    """Executes a validated plan. ``on_output(block_id, value)`` fires when an OUT input changes."""

    def __init__(
        self,
        plan: Plan,
        clock: Clock,
        on_output: OutputCallback | None = None,
        on_error: ErrorCallback | None = None,
        on_state: Callable[[str, Any], None] | None = None,
        on_block_error: Callable[[str, str], None] | None = None,
        policy: CodePolicy | None = None,
        compute: Compute | None = None,
    ) -> None:
        """``on_error`` receives an EngineError raised from a timer; the runtime is stopped.

        ``compute(block_id, fn, done)`` runs the long computations of ``Block.offload`` (live:
        an executor thread); without it they run inline (simulation, deterministic).

        ``on_state(block_id, state)`` fires when the state of a retained block changes,
        ``on_block_error(block_id, text)`` when a block's status turns to error.
        ``policy``: what code blocks may do; by default a plan with code blocks is refused.
        """
        self.policy = policy if policy is not None else CodePolicy()
        self._compute_hook = compute
        #: set by ``stop``: results of offloaded jobs that arrive later are dropped
        self._stopped = False
        #: counts the stops: a job submitted before a stop never delivers after a restart
        self._generation = 0
        #: offloaded jobs: one in flight per block; a newer request waits (only the newest)
        self._inflight: set[str] = set()
        self._queued: dict[str, tuple[Callable[[], Any], Callable[[Any], None]]] = {}
        #: text of the last failure per block in status error (online view)
        self.errors: dict[str, str] = {}
        self._on_block_error = on_block_error
        #: what started the current evaluation (``timer:<block>``, ``cycle`` or whatever the
        #: caller set before feeding a value: the manager sets entity, hand, force, ...)
        self.trigger = ""
        check(plan, self.policy)
        self._on_state = on_state
        self._last_state: dict[str, Any] = {}
        self._no_retain = {b.id for b in plan.blocks if not b.retain}
        #: blocks on a switched-off sheet: they do not run (no computing, no timers, no sends),
        #: their outputs are invalid, as if their plan were stopped
        self.off: set[str] = off_blocks(plan)
        self._on_error = on_error
        self.plan = plan
        self.clock = clock
        self._on_output = on_output
        self.blocks: dict[str, Block] = {}
        self._consts: dict[str, dict[str, Value]] = {}
        self._driver: dict[tuple[str, str], tuple[str, str, bool]] = {}
        self._consumers: dict[tuple[str, str], list[tuple[str, str, bool]]] = {}
        self.values: dict[tuple[str, str], Value] = {}
        #: when set, collects the keys of ``values`` that changed (the replay records only those)
        self.changed: set[tuple[str, str]] | None = None
        self.status: dict[str, str] = {}
        self._delayed: dict[tuple[str, str], Value] = {}
        self._sources: dict[str, list[tuple[str, Any, Value, tuple[str, str] | None, bool]]] = {}
        self._last_exec: dict[str, float] = {}
        self._last_out: dict[str, Value] = {}
        self._timers: dict[str, Timer] = {}
        self._due: dict[str, float] = {}  # clock time of each block's pending wake-up
        #: cycle mode: wake-ups not armed because a cycle runs the block first (clock time)
        self._deferred: dict[str, float] = {}
        self._next_cycle: float | None = None
        self._wakers: dict[str, Callable[[], None]] = {}
        self._running = False
        self._pending: set[str] = set()
        self._neg: dict[str, set[str]] = {}
        self._forces: dict[tuple[str, str], Value] = {}
        #: hidden inputs (central bus): block id -> port -> value
        self._hidden: dict[str, dict[str, Any]] = {}
        self._hand: dict[tuple[str, str], Value] = {}
        self._cycle_timer: Timer | None = None
        self._cycle_n = 0
        self._cycle_t0 = 0.0
        self.load = LoadStats()
        #: measure the compute time of each run (``load``); the simulation switches it off
        self.measure = True
        #: block executions since the start (simulation budget)
        self.executions = 0
        #: called after each evaluation that was not started from within another one (the
        #: manager delivers the page reference messages of a computation then, all at once)
        self.on_idle: Callable[[], None] | None = None
        #: debug recording: collects what changed (the manager sets it for live plans only;
        #: simulation, replay and backtest runtimes never record)
        self.tap: RecTap | None = None
        self._build()

    def _make(self, cls: type[Block], bid: str, params: dict[str, Any]) -> Block:
        """A block instance wired to this runtime (clock, policy, compute hook, scheduler)."""
        block = cls(bid, params, self._scheduler_for(bid))
        block.clock = self.clock
        block.policy = self.policy
        if self._compute_hook is not None:
            block._compute = self._offload
        if isinstance(block, _In) and self.cycle_mode:
            # pulse catching: a BOOL input shows a change that went back before the next cycle
            block.latch = block.out_ports.get("OUT") == PortType.BOOL
        return block

    def _build(self) -> None:
        specs = {b.id: b for b in self.plan.blocks}
        for spec in self.plan.blocks:
            cls = get_block_class(spec.type)
            assert cls is not None  # checked by validate
            bid = spec.id
            block = self._make(cls, bid, spec.params)
            block.plan_id = self.plan.id
            self.blocks[bid] = block
            consts: dict[str, Value] = {}
            for port, ptype in block.in_ports.items():
                raw = spec.params.get(port, cls.input_defaults.get(port))
                consts[port] = default_for(ptype) if raw is None else coerce(ptype, raw)
            self._consts[bid] = consts
            for port, h in spec.hand.items():
                if h.get("on") and port in block.out_ports:
                    self._hand[(bid, port)] = coerce(block.out_ports[port], h.get("value"))
            self._neg[bid] = set(spec.neg)
            self.status[bid] = "ok"
        edges: list[tuple[str, str]] = []
        #: initial value of each feedback wire (``_delayed`` again when its block starts)
        self._delayed_init: dict[tuple[str, str], Value] = {}
        for w in self.plan.wires:
            self._driver[(w.dst, w.dst_port)] = (w.src, w.src_port, w.delay)
            self._consumers.setdefault((w.src, w.src_port), []).append((w.dst, w.dst_port, w.delay))
            if w.delay:
                # initial feedback value: explicit constant, else the type default
                ptype = self.blocks[w.dst].in_ports[w.dst_port]
                raw = specs[w.dst].params.get(w.dst_port)
                init = default_for(ptype) if raw is None else coerce(ptype, raw)
                self._delayed_init[(w.dst, w.dst_port)] = init
                # fed from a switched-off sheet: invalid like any of its values
                self._delayed[(w.dst, w.dst_port)] = (
                    None if w.src in self.off and w.dst not in self.off else init
                )
            else:
                edges.append((w.src, w.dst))
        for bid, block in self.blocks.items():
            block.wired_inputs = frozenset(p for p in block.in_ports if (bid, p) in self._driver)
        #: output blocks whose IN has no wire: they never send (a constant is no value to write,
        #: e.g. after the wire into an OUT_DATA was removed)
        self._unwired = {
            bid
            for bid, block in self.blocks.items()
            if type(block).is_output and (bid, "IN") not in self._driver
        }
        order, _ = topo_sort([b.id for b in self.plan.blocks], edges)
        self.order = order
        self.rank = {bid: i for i, bid in enumerate(order)}
        #: per block: (port, value key, consumers) of each output
        self._outs = {
            bid: [
                (port, (bid, port), self._consumers.get((bid, port), []))
                for port in self.blocks[bid].out_ports
            ]
            for bid in order
        }
        #: blocks a cycle runs; pure blocks run only when an input changed
        self._cycle_set = {bid for bid in order if not type(self.blocks[bid]).pure}
        #: blocks that deliver events (messages): ``Block.events``
        self._eventful = {bid for bid in order if type(self.blocks[bid]).events}
        #: output blocks that get an event (a message equal to the one before) in this run:
        #: they send their unchanged value again (a channel output forwards every message)
        self._kicked: set[str] = set()
        #: blocks with a debug adapter (``Block.debug_kind``)
        self._adapter_ids = {
            bid for bid, b in self.blocks.items() if type(b).debug_kind is not None
        }

    # -- public API -------------------------------------------------------
    @property
    def cycle_mode(self) -> bool:
        return self.plan.mode == "cycle"

    def start(self) -> None:
        """Compute every block once (not those on switched-off sheets); in cycle mode also
        start the periodic cycle."""
        self._stopped = False
        if self.cycle_mode:
            self._cycle_t0, self._cycle_n = self.clock.now(), 0
            self._next_cycle = self._cycle_t0 + self.plan.cycle_ms / 1000.0
        for bid in self.off:
            self.status.pop(bid, None)
        self._run(set(self.blocks) - self.off)
        if self.cycle_mode:
            self._schedule_cycle()

    def _offload(self, bid: str, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
        """Hand ``fn`` to the compute hook; its result goes to ``done`` and the block runs again
        (trigger ``compute:<id>``), unless the runtime stopped since (also when it started
        again), the block was switched off or replaced. One job per block runs at a time; a
        request while one runs waits, and a newer one replaces it (coalesced). An exception in
        ``done`` puts the block in status error instead of reaching the event loop."""
        if bid in self._inflight:
            self._queued[bid] = (fn, done)
            return
        hook = self._compute_hook
        assert hook is not None
        gen, block = self._generation, self.blocks.get(bid)
        self._inflight.add(bid)

        def finish(result: Any) -> None:
            if gen != self._generation:
                return  # stopped since: the sets were cleared, the job belongs to the old run
            self._inflight.discard(bid)
            queued = self._queued.pop(bid, None)
            if self._stopped or bid in self.off or self.blocks.get(bid) is not block:
                return
            try:
                done(result)
            except Exception as err:  # noqa: BLE001 - a bad result must not stop the plan
                text = f"{type(err).__name__}: {err}"
                if self.status.get(bid) != "error":
                    _LOGGER.exception("block %s: computation result failed", bid)
                    if self._on_block_error is not None:
                        self._on_block_error(bid, text)
                self.status[bid] = "error"
                self.errors[bid] = text
                if self.tap is not None:
                    self.tap.status.add(bid)
                queued = None
            else:
                if not self.cycle_mode:  # cycle mode shows it at the next cycle
                    self.trigger = f"compute:{bid}"
                    self._guarded({bid})
            if queued is not None and bid not in self._inflight:
                self._offload(bid, *queued)

        hook(bid, fn, finish)

    def stop(self) -> None:
        self._stopped = True
        self._generation += 1
        self._inflight.clear()
        self._queued.clear()
        for timer in self._timers.values():
            timer.cancel()
        self._timers.clear()
        self._due.clear()
        self._deferred.clear()
        self._next_cycle = None
        if self._cycle_timer is not None:
            self._cycle_timer.cancel()
            self._cycle_timer = None

    def force(self, block_id: str, port: str, value: Any) -> None:
        """Hold an output at ``value`` until ``release``; the block keeps computing."""
        block = self.blocks.get(block_id)
        if block is None or port not in block.out_ports:
            raise EngineError(f"{block_id}.{port} is not an output")
        self._forces[(block_id, port)] = _coerce(block.out_ports[port], value)
        if self.tap is not None:
            self.tap.marks.append(
                ("force", {"block": block_id, "port": port, "value": value, "on": True})
            )
        self._run({block_id})

    def release(self, block_id: str, port: str | None = None) -> None:
        """Release one forced output, or all outputs of the block when ``port`` is None."""
        keys = [k for k in self._forces if k[0] == block_id and port in (None, k[1])]
        for key in keys:
            del self._forces[key]
            if self.tap is not None:
                self.tap.marks.append(
                    ("force", {"block": block_id, "port": key[1], "value": None, "on": False})
                )
        if keys:
            self._run({block_id})

    def set_hand(self, block_id: str, port: str, value: Any, on: bool) -> None:
        """Switch manual mode of an output (persisted by the manager, not here)."""
        block = self.blocks.get(block_id)
        if block is None or port not in block.out_ports:
            raise EngineError(f"{block_id}.{port} is not an output")
        if on:
            self._hand[(block_id, port)] = _coerce(block.out_ports[port], value)
        else:
            self._hand.pop((block_id, port), None)
        if self.tap is not None:
            self.tap.marks.append(
                ("hand", {"block": block_id, "port": port, "value": value, "on": bool(on)})
            )
        self._run({block_id})

    def set_params(self, block_id: str, params: dict[str, Any]) -> None:
        """Change parameters of a running block in place (state is kept).

        Raises EngineError when the input ports would change (needs a rebuild) or a param or
        constant is bad; the block is then left as it was.
        """
        block = self.check_params(block_id, params)
        consts = self._param_consts(block_id, block, params)
        block.update_params(params)
        self._consts[block_id] = consts
        self._sources.pop(block_id, None)  # constants changed
        self._run({block_id})

    def check_params(self, block_id: str, params: dict[str, Any]) -> Block:
        """The block whose parameters ``set_params`` can change in place to ``params``;
        EngineError for an unknown block, when its ports would change or a param or constant
        is bad."""
        block = self.blocks.get(block_id)
        if block is None:
            raise EngineError(f"unknown block {block_id}")
        cls = type(block)
        new_p = {**cls.params_for(params), **params}
        if cls.input_ports(new_p) != block.in_ports or cls.output_ports(new_p) != block.out_ports:
            raise EngineError(f"{block_id}: ports change, restart needed")
        errors = cls.check_params(new_p)
        if errors:
            raise EngineError(f"{block_id}: {errors[0]}")
        self._param_consts(block_id, block, params)
        return block

    @staticmethod
    def _param_consts(block_id: str, block: Block, params: dict[str, Any]) -> dict[str, Value]:
        """Constants of the unwired inputs with ``params``; EngineError for a bad one."""
        cls = type(block)
        consts: dict[str, Value] = {}
        for port, ptype in block.in_ports.items():
            raw = params.get(port, cls.input_defaults.get(port))
            try:
                consts[port] = default_for(ptype) if raw is None else coerce(ptype, raw)
            except (TypeError, ValueError, OverflowError) as err:
                raise EngineError(f"{block_id}: bad constant for {port}: {raw!r}") from err
        return consts

    @property
    def hands(self) -> dict[tuple[str, str], Value]:
        return dict(self._hand)

    @property
    def forces(self) -> dict[tuple[str, str], Value]:
        return dict(self._forces)

    def set_input(self, block_id: str, value: Any) -> None:
        """Feed an external value (None = unavailable) into an IN block."""
        self.set_inputs(block_id, [value])

    def set_inputs(self, block_id: str, values: list[Any]) -> None:
        """Feed several values that arrive at once (messages of one delivery) into an IN block,
        then compute once; the block decides what it makes of them (a channel receiver queues)."""
        block = self.blocks[block_id]
        if not isinstance(block, _In):
            raise EngineError(f"{block_id!r} is not an input block")
        for value in values:
            block.accept(value)
        if not self.cycle_mode:  # cycle mode samples inputs at the next cycle
            self._run({block_id})

    def set_hidden(self, block_id: str, port: str, value: Any, run: bool = True) -> None:
        """Set a hidden input of a block (``Block.hidden_ports``, no wire: the central bus feeds
        it) and recompute the block. ``run`` False only stores it (before the start)."""
        block = self.blocks.get(block_id)
        if block is None or port not in type(block).hidden_ports or port not in block.in_ports:
            raise EngineError(f"{block_id!r} has no hidden input {port!r}")
        self._hidden.setdefault(block_id, {})[port] = value
        if self.tap is not None:
            self.tap.hidden.add((block_id, port))
        if run and not self.cycle_mode and not self._stopped and block_id not in self.off:
            self._run({block_id})

    def hidden(self, block_id: str, port: str) -> Any:
        """The value of a hidden input (None while nothing was set)."""
        return self._hidden.get(block_id, {}).get(port)

    def deliver(self, block_id: str, result: Any) -> None:
        """Feed an asynchronous result (the answer of a network block) and recompute the block."""
        block = self.blocks.get(block_id)
        accept = getattr(block, "accept", None)
        if block is None or isinstance(block, _In) or accept is None:
            raise EngineError(f"{block_id!r} does not take results")
        accept(result)
        if not self.cycle_mode:  # cycle mode shows it at the next cycle
            self._run({block_id})

    # -- debug recording ----------------------------------------------------
    def _sample(self, bid: str) -> tuple[str, dict[str, Any]] | None:
        block = self.blocks.get(bid)
        kind = type(block).debug_kind if block is not None else None
        if block is None or kind is None or bid in self.off:
            return None
        try:
            sample = block.debug_sample()
        except Exception:  # noqa: BLE001 - a debug view must never disturb the plan
            _LOGGER.exception("block %s: debug sample failed", bid)
            return None
        return (kind, sample) if sample is not None else None

    def drain_tap(self) -> RecBatch:
        """What changed since the last drain (values read now), then the tap is empty."""
        tap = self.tap
        batch = RecBatch()
        if tap is None:
            return batch
        batch.values = [(b, p, self.values.get((b, p))) for b, p in sorted(tap.values)]
        batch.status = [(b, self.status.get(b), self.errors.get(b)) for b in sorted(tap.status)]
        batch.hidden = [(b, p, self._hidden.get(b, {}).get(p)) for b, p in sorted(tap.hidden)]
        for bid in sorted(tap.adapters):
            s = self._sample(bid)
            if s is not None:
                batch.samples.append((bid, *s))
        batch.marks = list(tap.marks)
        for b, p in sorted(tap.fired):  # the same event again: the value did not change
            data: dict[str, Any] = {"block": b, "port": p}
            val = self.values.get((b, p))
            if val is None or isinstance(val, bool | int | float | str):
                data["value"] = val
            batch.marks.append(("fired", data))
        self.tap = RecTap()
        return batch

    def full_batch(self) -> RecBatch:
        """Every value, status, hidden input and adapter sample (first batch of a start)."""
        batch = RecBatch(full=True)
        batch.values = [(b, p, v) for (b, p), v in self.values.items()]
        batch.status = [(b, st, self.errors.get(b)) for b, st in self.status.items()]
        batch.hidden = [(b, p, v) for b, h in self._hidden.items() for p, v in h.items()]
        for bid in sorted(self._adapter_ids):
            s = self._sample(bid)
            if s is not None:
                batch.samples.append((bid, *s))
        return batch

    def get_output(self, block_id: str, port: str = "OUT") -> Value:
        return self.values.get((block_id, port))

    def timers(self) -> dict[str, tuple[float, float]]:
        """Running timer blocks: ``id -> (due epoch seconds, PT seconds)``."""
        out: dict[str, tuple[float, float]] = {}
        to_wall = wall(self.clock) - self.clock.now()
        for bid, block in self.blocks.items():
            pt = block.timer()
            if pt is not None and bid in self._due:
                out[bid] = (self._due[bid] + to_wall, pt)
        return out

    def snapshot(self) -> dict[str, Any]:
        """Live view (online mode and interactive simulation): values and forces as
        ``"block.port"``, block status and errors, manual values, running timers, load."""
        return {
            "values": {f"{b}.{p}": v for (b, p), v in self.values.items()},
            "blocks": dict(self.status),
            "forces": {f"{b}.{p}": v for (b, p), v in self._forces.items()},
            "hands": {f"{b}.{p}": v for (b, p), v in self._hand.items()},
            "timers": {
                b: {"due": round(due, 3), "pt": pt} for b, (due, pt) in self.timers().items()
            },
            "errors": dict(self.errors),
            "load": self.load.as_dict() if self.measure else None,
        }

    # -- internals --------------------------------------------------------
    def _scheduler_for(self, bid: str) -> Callable[[float], None]:
        trigger = f"timer:{bid}"
        timers, deferred, clock = self._timers, self._deferred, self.clock

        def wake() -> None:
            timers.pop(bid, None)
            if bid in self.off:
                return
            self.trigger = self.blocks[bid].wake_trigger() or trigger
            self._guarded({bid})

        def schedule(seconds: float) -> None:
            old = timers.pop(bid, None)
            if old is not None:
                old.cancel()
            if seconds > 0.0:
                seconds = max(seconds, MIN_WAKE)
            due = clock.now() + max(seconds, 0.0)
            self._due[bid] = due
            nxt = self._next_cycle
            if nxt is not None and due >= nxt - CYCLE_EPS:
                # cycle mode: the next cycle runs the block before (or when) it is due
                deferred[bid] = due
                return
            deferred.pop(bid, None)
            timers[bid] = clock.call_later(seconds, wake)

        self._wakers[bid] = wake
        return schedule

    def _schedule_cycle(self) -> None:
        self._cycle_n += 1
        due = self._cycle_t0 + self._cycle_n * self.plan.cycle_ms / 1000.0
        self._next_cycle = due
        self._cycle_timer = self.clock.call_later(due - self.clock.now(), self._cycle)

    def _cycle(self) -> None:
        self.trigger = "cycle"
        now = self.clock.now()
        # wake-ups scheduled from here on compare with the cycle after this one
        self._next_cycle = self._cycle_t0 + (self._cycle_n + 1) * self.plan.cycle_ms / 1000.0
        if not self._guarded(set(self._cycle_set)):
            return
        self._schedule_cycle()
        if self._deferred:
            self._arm_deferred(now)

    def _arm_deferred(self, now: float) -> None:
        """After a cycle: drop the wake-ups it covered, arm those due before the next one."""
        nxt = self._next_cycle
        assert nxt is not None
        for bid, due in list(self._deferred.items()):
            if due <= now + CYCLE_EPS:
                del self._deferred[bid]  # the cycle just ran the block
            elif due < nxt - CYCLE_EPS:
                del self._deferred[bid]
                self._timers[bid] = self.clock.call_later(due - now, self._wakers[bid])

    def _guarded(self, dirty: set[str]) -> bool:
        """Run from a timer: an EngineError stops the runtime and goes to ``on_error``."""
        try:
            self._run(dirty)
        except EngineError as err:
            self.stop()
            if self._on_error is None:
                raise
            self._on_error(err)
            return False
        return True

    def _gather(self, bid: str) -> dict[str, Value]:
        sources = self._sources.get(bid)
        if sources is None:  # per block: (port, type, constant or None, value key, delayed)
            sources = self._sources[bid] = []
            for port, ptype in self.blocks[bid].in_ports.items():
                drv = self._driver.get((bid, port))
                if drv is None:
                    sources.append((port, ptype, self._consts[bid][port], None, False))
                elif drv[2]:
                    sources.append((port, ptype, None, (bid, port), True))
                else:
                    sources.append((port, ptype, None, (drv[0], drv[1]), False))
        values, delayed = self.values, self._delayed
        inp: dict[str, Value] = {}
        for port, ptype, const, key, delay in sources:
            if key is None:
                inp[port] = const
            else:
                inp[port] = coerce(ptype, delayed[key] if delay else values.get(key))
        hid = self._hidden.get(bid)
        if hid:
            inp.update(hid)
        for port in self._neg[bid]:
            if inp[port] is not None:
                inp[port] = not inp[port]
        return inp

    def _execute(self, bid: str) -> dict[str, Value]:
        self.executions += 1
        tap = self.tap
        if tap is None:
            out = self._compute(bid)
        else:
            before = (self.status.get(bid), self.errors.get(bid))
            out = self._compute(bid)
            now = (self.status.get(bid), self.errors.get(bid))
            if now != before:
                tap.status.add(bid)
            if bid in self._adapter_ids and now[0] != "error":
                tap.adapters.add(bid)
        if not self._forces and not self._hand:
            return out
        for port in out:
            if (bid, port) in self._forces:
                out[port] = self._forces[(bid, port)]
            elif (bid, port) in self._hand:
                out[port] = self._hand[(bid, port)]
        return out

    def _compute(self, bid: str) -> dict[str, Value]:
        block = self.blocks[bid]
        cls = type(block)
        inp = self._gather(bid)
        now = self.clock.now()
        last = self._last_exec
        dt = now - last.get(bid, now)
        last[bid] = now
        if not cls.handles_invalid and None in inp.values():
            self.status[bid] = "invalid"
            if self.errors:
                self.errors.pop(bid, None)
            return dict.fromkeys(block.out_ports)
        try:
            raw = block.execute(inp, dt)
            out = {p: coerce(t, raw.get(p)) for p, t in block.out_ports.items()}
        except Exception as err:
            text = block.error() or f"{type(err).__name__}: {err}"
            if self.status.get(bid) != "error":
                # logged when the block turns to error, not on every execution
                _LOGGER.exception("block %s (%s) failed", bid, cls.type_name)
                if self._on_block_error is not None:
                    self._on_block_error(bid, text)
            self.status[bid] = "error"
            self.errors[bid] = text
            return dict.fromkeys(block.out_ports)
        soft = block.error() if cls.soft_error else None
        if self.errors and not soft:
            self.errors.pop(bid, None)
        if self._on_state is not None and self.retains(bid):
            st = block.get_state()
            if self._last_state.get(bid) != st:
                self._last_state[bid] = st
                if self._on_state is not None:
                    self._on_state(bid, st)
        self.status[bid] = (
            "invalid"
            if any(v is None for k, v in out.items() if k not in cls.status_ignore)
            else "ok"
        )
        if soft:  # e.g. a network block whose last send failed: outputs stay valid
            if self.errors.get(bid) != soft and self._on_block_error is not None:
                self._on_block_error(bid, soft)
            self.status[bid] = "error"
            self.errors[bid] = soft
        if cls.is_output and bid not in self._unwired:
            # network blocks: a rising edge of TRIG (``kick``) sends an unchanged value again,
            # so does a message delivered again to IN
            kick = bool(getattr(block, "kick", False))
            if self._kicked and bid in self._kicked:
                self._kicked.discard(bid)
                kick = True
            self._emit_output(bid, inp["IN"], kick)
        return out

    # -- sheets switched off / on ---------------------------------------------
    def switch_off(self, bids: set[str]) -> None:
        """Stop the blocks ``bids`` (a sheet switched off) as a plan stop would: their retained
        states are reported with the time since they last ran (like ``flush``), timers and
        forces end, their outputs turn invalid (the blocks they feed elsewhere recompute now)
        and they do not run until ``switch_on``."""
        new = {b for b in bids if b in self.blocks} - self.off
        if not new:
            return
        if self._on_state is not None:
            for bid, raw in self.retained_states().items():
                if bid in new:
                    self._last_state[bid] = raw[STATE_KEY]
                    self._on_state(bid, {STATE_KEY: raw[STATE_KEY], "dt": raw["dt"]})
        self.off |= new
        dirty: set[str] = set()
        for bid in new:
            timer = self._timers.pop(bid, None)
            if timer is not None:
                timer.cancel()
            self._due.pop(bid, None)
            self._deferred.pop(bid, None)
            self._last_out.pop(bid, None)
            self.status.pop(bid, None)
            self.errors.pop(bid, None)
            if self.tap is not None:
                self.tap.status.add(bid)
            for key in [k for k in self._forces if k[0] == bid]:
                del self._forces[key]
            for _port, key, consumers in self._outs[bid]:
                if key not in self.values:
                    continue
                del self.values[key]
                if self.changed is not None:
                    self.changed.add(key)
                if self.tap is not None:
                    self.tap.values.add(key)
                for dst, dst_port, delay in consumers:
                    if dst in self.off:
                        continue
                    if delay:
                        self._delayed[(dst, dst_port)] = None
                    dirty.add(dst)
        self._run(dirty)

    def renew(self, bids: set[str]) -> None:
        """New instances of the switched-off blocks ``bids`` with their current parameters, as
        a plan start builds them; call before ``restore`` and ``switch_on``."""
        for bid in bids & self.off:
            old = self.blocks[bid]
            block = self._make(type(old), bid, old.p)
            self.blocks[bid] = block
            self._last_exec.pop(bid, None)
            self._last_state.pop(bid, None)
            self._last_out.pop(bid, None)
            for key, init in self._delayed_init.items():
                if key[0] == bid:
                    src = self._driver[key][0]
                    self._delayed[key] = None if src in self.off and src not in bids else init

    def switch_on(self, bids: set[str]) -> None:
        """Start the switched-off blocks ``bids`` again as a plan start does: they compute once
        (with ``trigger`` as the caller set it), their outputs send under the start rules and
        the blocks they feed elsewhere recompute."""
        back = bids & self.off
        if not back:
            return
        self.off -= back
        for bid in back:
            self.status[bid] = "ok"
            if self.tap is not None:
                self.tap.status.add(bid)
            for _port, _key, consumers in self._outs[bid]:
                for dst, dst_port, delay in consumers:
                    if delay and dst not in self.off and self._delayed[(dst, dst_port)] is None:
                        self._delayed[(dst, dst_port)] = self._delayed_init[(dst, dst_port)]
        self._run(back)

    def retains(self, bid: str) -> bool:
        """The block keeps its state across restarts (has one, not switched off)."""
        block = self.blocks.get(bid)
        return block is not None and type(block).retain and bid not in self._no_retain

    def report_state(self, bid: str) -> None:
        """A retained state changed outside an execution (e.g. the data an output last sent)."""
        if not self.retains(bid):
            return
        st = self.blocks[bid].get_state()
        if self._last_state.get(bid) != st:
            self._last_state[bid] = st
            if self._on_state is not None:
                self._on_state(bid, st)

    def set_retain(self, bid: str, on: bool) -> None:
        """Switch retaining on/off for a running block; on reports the current state at once."""
        if on:
            self._no_retain.discard(bid)
        else:
            self._no_retain.add(bid)
        self._last_state.pop(bid, None)
        if on and self.retains(bid) and self._on_state is not None:
            st = self.blocks[bid].get_state()
            self._last_state[bid] = st
            self._on_state(bid, st)

    def retained_states(self, every: bool = False) -> dict[str, dict[str, Any]]:
        """State of each retaining block: ``{STATE_KEY: state, "dt": seconds since the block last
        ran, "type": block type}``; ``every``: also the blocks a plan switched retaining off for.
        The states are the blocks' own (copy them before keeping them)."""
        now = self.clock.now()
        types = {b.id: b.type for b in self.plan.blocks}
        return {
            bid: {
                STATE_KEY: block.get_state(),
                "dt": now - self._last_exec.get(bid, now),
                "type": types.get(bid, ""),
            }
            for bid, block in self.blocks.items()
            if bid not in self.off and (self.retains(bid) or (every and type(block).retain))
        }

    def flush(self) -> None:
        """Report every retained state with the time since its block last ran (before ``stop``).

        Timers then go on where they were when the plan stopped (time while stopped does not count).
        """
        if self._on_state is None:
            return
        for bid, raw in self.retained_states().items():
            self._last_state[bid] = raw[STATE_KEY]
            self._on_state(bid, {STATE_KEY: raw[STATE_KEY], "dt": raw["dt"]})

    def restore(self, states: dict[str, Any], every: bool = False) -> None:
        """Hand retained states to their blocks; call before ``start``.

        ``every``: also blocks the plan switched retaining off for (a simulation taking over the
        states of the running plan). A state with a ``type`` other than the block's is skipped.
        """
        types = {b.id: b.type for b in self.plan.blocks}
        for bid, raw in states.items():
            block = self.blocks.get(bid)
            st, dt = raw, 0.0
            if isinstance(raw, dict) and STATE_KEY in raw:
                st, dt = raw[STATE_KEY], float(raw.get("dt") or 0.0)
                if raw.get("type", types.get(bid)) != types.get(bid):
                    continue
            keeps = block is not None and (self.retains(bid) or (every and type(block).retain))
            if block is not None and keeps and st is not None:
                block.set_state(st)
                self._last_state[bid] = block.get_state()
                if dt > 0:  # the first run after the start sees the time that was still missing
                    self._last_exec[bid] = self.clock.now() - dt

    def _emit_output(self, bid: str, value: Value, kick: bool = False) -> None:
        if not kick and bid in self._last_out and self._last_out[bid] == value:
            return
        self._last_out[bid] = value
        if self._on_output is not None:
            self._on_output(bid, value)

    def _run(self, dirty: set[str]) -> None:
        if self._running:  # re-entrant call from a callback: handle after this run
            self._pending |= dirty
            return
        self._running = True
        t_start = time.perf_counter() if self.measure else 0.0
        try:
            waves = 0
            while dirty:
                waves += 1
                if waves > MAX_WAVES:
                    raise EngineError("feedback loop does not converge")
                dirty = self._wave(dirty)
                dirty |= self._pending
                self._pending = set()
        finally:
            self._running = False
            if self._kicked:
                self._kicked.clear()
            if self.measure:
                self.load.add(time.perf_counter() - t_start)
        if self.on_idle is not None:
            self.on_idle()

    @property
    def running(self) -> bool:
        """An evaluation is in progress (a value fed now is handled at its end)."""
        return self._running

    def _wave(self, dirty: set[str]) -> set[str]:
        """Execute the dirty blocks and the blocks downstream of changed values in
        topological order; returns the blocks of changed feedback (next wave)."""
        delayed_updates: dict[tuple[str, str], Value] = {}
        next_dirty: set[str] = set()
        values, changed, rank, off = self.values, self.changed, self.rank, self.off
        tap = self.tap
        eventful = self._eventful
        if len(dirty) == len(self.order):  # every block: plain topological order
            heap: list[tuple[int, str]] = []
            queued = dirty
            todo = iter(self.order)
        else:
            heap = [(rank[b], b) for b in dirty]
            heapq.heapify(heap)
            queued = set(dirty)
            todo = iter(())
        while True:
            bid = next(todo, None)
            if bid is None:
                if not heap:
                    break
                bid = heapq.heappop(heap)[1]
            if bid in off:
                continue  # switched-off sheet: does not run
            out = self._execute(bid)
            fired = bid in eventful and self.blocks[bid].fired
            for port, key, consumers in self._outs[bid]:
                value = out[port]
                if values.get(key, _UNSET) == value:
                    if not fired or key in self._forces or key in self._hand:
                        continue
                    # the same message again: an event for the blocks wired to it
                    if tap is not None:
                        tap.fired.add((bid, port))
                    for dst, _dst_port, delay in consumers:
                        if delay or dst in off:
                            continue  # feedback follows values only
                        if type(self.blocks[dst]).is_output:
                            self._kicked.add(dst)
                        if dst not in queued:
                            queued.add(dst)
                            heapq.heappush(heap, (rank[dst], dst))
                    continue
                values[key] = value
                if changed is not None:
                    changed.add(key)
                if tap is not None:
                    tap.values.add(key)
                for dst, dst_port, delay in consumers:
                    if delay:
                        # feedback holds the last valid value, else invalid would latch forever
                        if value is not None and self._delayed[(dst, dst_port)] != value:
                            delayed_updates[(dst, dst_port)] = value
                            next_dirty.add(dst)
                    elif dst not in queued:
                        queued.add(dst)
                        heapq.heappush(heap, (rank[dst], dst))
        self._delayed.update(delayed_updates)
        return next_dirty
