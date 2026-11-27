"""Event-driven plan runtime. No homeassistant imports."""

from __future__ import annotations

import heapq
import logging
from collections.abc import Callable
from typing import Any

from ..blocks.base import Block, get_block_class
from ..blocks.inout import _In
from .clock import Clock, Timer
from .graph import Plan, check, topo_sort
from .types import Value, coerce, default_for

_LOGGER = logging.getLogger(__name__)
MAX_WAVES = 1000
_UNSET: Any = object()

OutputCallback = Callable[[str, Value], None]


class EngineError(Exception):
    """Runtime failure (e.g. non-converging feedback)."""


class Runtime:
    """Executes a validated plan. ``on_output(block_id, value)`` fires when an OUT input changes."""

    def __init__(
        self, plan: Plan, clock: Clock, on_output: OutputCallback | None = None
    ) -> None:
        check(plan)
        self.plan = plan
        self.clock = clock
        self._on_output = on_output
        self.blocks: dict[str, Block] = {}
        self._consts: dict[str, dict[str, Value]] = {}
        self._driver: dict[tuple[str, str], tuple[str, str, bool]] = {}
        self._consumers: dict[tuple[str, str], list[tuple[str, str, bool]]] = {}
        self.values: dict[tuple[str, str], Value] = {}
        self.status: dict[str, str] = {}
        self._delayed: dict[tuple[str, str], Value] = {}
        self._last_exec: dict[str, float] = {}
        self._last_out: dict[str, Value] = {}
        self._timers: dict[str, Timer] = {}
        self._running = False
        self._pending: set[str] = set()
        self._build()

    def _build(self) -> None:
        specs = {b.id: b for b in self.plan.blocks}
        for spec in self.plan.blocks:
            cls = get_block_class(spec.type)
            assert cls is not None  # checked by validate
            bid = spec.id
            self.blocks[bid] = cls(bid, spec.params, self._scheduler_for(bid))
            consts: dict[str, Value] = {}
            for port, ptype in cls.inputs.items():
                raw = spec.params.get(port, cls.input_defaults.get(port))
                consts[port] = default_for(ptype) if raw is None else coerce(ptype, raw)
            self._consts[bid] = consts
            self.status[bid] = "ok"
        edges: list[tuple[str, str]] = []
        for w in self.plan.wires:
            self._driver[(w.dst, w.dst_port)] = (w.src, w.src_port, w.delay)
            self._consumers.setdefault((w.src, w.src_port), []).append((w.dst, w.dst_port, w.delay))
            if w.delay:
                # initial feedback value: explicit constant, else the type default
                ptype = type(self.blocks[w.dst]).inputs[w.dst_port]
                raw = specs[w.dst].params.get(w.dst_port)
                init = default_for(ptype) if raw is None else coerce(ptype, raw)
                self._delayed[(w.dst, w.dst_port)] = init
            else:
                edges.append((w.src, w.dst))
        order, _ = topo_sort([b.id for b in self.plan.blocks], edges)
        self.order = order
        self.rank = {bid: i for i, bid in enumerate(order)}

    # -- public API -------------------------------------------------------
    def start(self) -> None:
        """Compute every block once to establish the initial state."""
        self._run(set(self.blocks))

    def stop(self) -> None:
        for timer in self._timers.values():
            timer.cancel()
        self._timers.clear()

    def set_input(self, block_id: str, value: Any) -> None:
        """Feed an external value (None = unavailable) into an IN block."""
        block = self.blocks[block_id]
        if not isinstance(block, _In):
            raise EngineError(f"{block_id!r} is not an input block")
        port_type = type(block).outputs["OUT"]
        block.value = coerce(port_type, value)
        self._run({block_id})

    def get_output(self, block_id: str, port: str = "OUT") -> Value:
        return self.values.get((block_id, port))

    # -- internals --------------------------------------------------------
    def _scheduler_for(self, bid: str) -> Callable[[float], None]:
        def schedule(seconds: float) -> None:
            old = self._timers.pop(bid, None)
            if old is not None:
                old.cancel()
            self._timers[bid] = self.clock.call_later(seconds, lambda: self._wake(bid))

        return schedule

    def _wake(self, bid: str) -> None:
        self._timers.pop(bid, None)
        self._run({bid})

    def _gather(self, bid: str) -> dict[str, Value]:
        block = self.blocks[bid]
        inp: dict[str, Value] = {}
        for port, ptype in type(block).inputs.items():
            drv = self._driver.get((bid, port))
            if drv is None:
                inp[port] = self._consts[bid][port]
                continue
            src, src_port, delay = drv
            if delay:
                value = self._delayed[(bid, port)]
            else:
                value = self.values.get((src, src_port))
            inp[port] = coerce(ptype, value)
        return inp

    def _execute(self, bid: str) -> dict[str, Value]:
        block = self.blocks[bid]
        cls = type(block)
        inp = self._gather(bid)
        now = self.clock.now()
        dt = now - self._last_exec.get(bid, now)
        self._last_exec[bid] = now
        invalid: dict[str, Value] = {p: None for p in cls.outputs}
        if not cls.handles_invalid and any(v is None for v in inp.values()):
            self.status[bid] = "invalid"
            return invalid
        try:
            raw = block.execute(inp, dt)
        except Exception:
            _LOGGER.exception("block %s (%s) failed", bid, cls.type_name)
            self.status[bid] = "error"
            return invalid
        out = {p: coerce(t, raw.get(p)) for p, t in cls.outputs.items()}
        self.status[bid] = "invalid" if any(v is None for v in out.values()) else "ok"
        if cls.is_output:
            self._emit_output(bid, inp["IN"])
        return out

    def _emit_output(self, bid: str, value: Value) -> None:
        if bid in self._last_out and self._last_out[bid] == value:
            return
        self._last_out[bid] = value
        if self._on_output is not None:
            self._on_output(bid, value)

    def _run(self, dirty: set[str]) -> None:
        if self._running:  # re-entrant call from a callback: handle after this run
            self._pending |= dirty
            return
        self._running = True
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

    def _wave(self, dirty: set[str]) -> set[str]:
        heap = [(self.rank[b], b) for b in dirty]
        heapq.heapify(heap)
        queued = set(dirty)
        delayed_updates: dict[tuple[str, str], Value] = {}
        next_dirty: set[str] = set()
        while heap:
            _, bid = heapq.heappop(heap)
            out = self._execute(bid)
            for port, value in out.items():
                key = (bid, port)
                if key in self.values and self.values[key] == value:
                    continue
                self.values[key] = value
                for dst, dst_port, delay in self._consumers.get(key, []):
                    if delay:
                        # feedback holds the last valid value, else invalid would latch forever
                        if value is not None and self._delayed[(dst, dst_port)] != value:
                            delayed_updates[(dst, dst_port)] = value
                            next_dirty.add(dst)
                    elif dst not in queued:
                        queued.add(dst)
                        heapq.heappush(heap, (self.rank[dst], dst))
        self._delayed.update(delayed_updates)
        return next_dirty
