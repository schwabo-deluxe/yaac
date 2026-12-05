"""Interactive simulation: a ``SimSession`` driven by wall-clock ticks. HA-free.

The websocket session (``yaac/sim/*``) owns one ``LiveSim``. ``tick(wall_dt)`` runs about ten
times a second and advances the simulated time by ``speed * wall_dt`` within a wall-time budget:
a plan too slow for the chosen speed falls behind (``slow``) instead of blocking. ``control``
plays, pauses, steps, changes the speed or jumps ahead; the caller drives a jump (or a step
that did not finish in one tick) with ``run_chunk`` instead, in a worker thread, one chunk of
``JUMP_CHUNK`` seconds at a time, so it neither blocks the event loop nor crawls at the tick
budget; ``apply`` takes hand-set inputs, forces and parameter changes; ``message`` returns
what changed since the last message, in the shape of the online live messages plus ``sim``.

Nothing is ever written to HA: the session has no ``PlanIO``, OUT blocks only count what their
output gate would have written (``writes`` in ``info``). With write-back on (the websocket
session) inputs follow those writes; ``fed_back`` in ``info`` counts the input updates.
"""

from __future__ import annotations

from typing import Any

from .composite import Expansion
from .runtime import EngineError, live_diff
from .sim import Budget, SimSession

#: simulated seconds per wall-clock second the user can choose (the blinds demo: 720 = a day
#: in two minutes)
SPEEDS = (1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720)
#: wall-clock interval of the ticks and the computing time one tick may use (seconds)
TICK_SECONDS = 0.1
TICK_BUDGET = 0.02
#: computing time of one jump chunk (``run_chunk``, in a worker thread)
JUMP_CHUNK = 0.25
#: longest wall-clock gap one tick catches up (e.g. after the event loop was busy)
MAX_TICK_GAP = 1.0
#: a step without a pending timer or input change advances this far
MAX_STEP = 3600.0
#: longest jump ahead
MAX_JUMP = 7 * 86400.0
#: ``keepalive`` only marks the session as in use (a page watching it without input)
CONTROLS = ("play", "pause", "step", "speed", "jump", "keepalive")
SETS = ("set_input", "force", "release", "set_params", "set_signal", "answer")


class LiveSim:
    """Play/pause/step/speed/jump over a ``SimSession``; ``flat`` resolves instance outputs."""

    def __init__(
        self,
        sim: SimSession,
        flat: Expansion | None = None,
        speed: int = 1,
        playing: bool = True,
        budget: float = TICK_BUDGET,
    ) -> None:
        if speed not in SPEEDS:
            raise ValueError(f"speed must be one of {', '.join(map(str, SPEEDS))}")
        self.sim = sim
        self.flat = flat
        self.speed = speed
        self.playing = playing
        self.budget = budget
        #: jump or step target the ticks run towards (``None``: none)
        self.target: float | None = None
        #: the last tick could not keep up with the speed (budget hit)
        self.slow = False
        #: simulated seconds the last ticks fell short of the speed: the next ticks make them up
        #: (at most one wall second's worth), so a plan whose average tick fits the budget keeps
        #: the speed even when single ticks run over
        self.lag = 0.0
        #: OUT block -> number of values its output gate would have written
        self.writes: dict[str, int] = {}
        self._last: dict[str, Any] | None = None
        #: something may have changed since the last ``message`` (time, values, controls)
        self._dirty = True
        self._count_writes()

    # -- time ---------------------------------------------------------------
    def tick(self, wall_dt: float = TICK_SECONDS, budget: float | None = None) -> None:
        """Advance by ``speed * wall_dt`` (playing) or towards the jump target, computing at
        most ``budget`` seconds (default: the tick budget)."""
        sim = self.sim
        if sim.done:
            if self.playing or self.target is not None or self.slow:
                self._stop()
            return
        if self.target is not None:
            goal = self.target
        elif self.playing:
            goal = sim.now + self.speed * max(0.0, min(wall_dt, MAX_TICK_GAP)) + self.lag
        else:
            return
        self._dirty = True
        seconds = self.budget if budget is None else budget
        reached = sim.run_until(goal, Budget(executions=None, seconds=seconds))
        self.slow = not reached and not sim.done
        playing = self.target is None and self.playing
        self.lag = (
            min(max(0.0, goal - sim.now), self.speed * MAX_TICK_GAP)
            if playing and not reached
            else 0.0
        )
        if reached and self.target is not None:
            self.target = None
        self._count_writes()
        if sim.done:
            self._stop()

    @property
    def jumping(self) -> bool:
        """A jump or step target is still ahead (``run_chunk`` gets there)."""
        return self.target is not None and not self.sim.done

    def run_chunk(self, budget: float = JUMP_CHUNK) -> None:
        """Run towards the jump target for at most ``budget`` seconds. The only method that
        may run in a worker thread; nothing else may touch the session meanwhile."""
        if self.target is not None:
            self.tick(0.0, budget)

    def control(self, action: str, speed: int | None = None, seconds: float | None = None) -> None:
        """``play``, ``pause``, ``step`` (to the next timer or input change, pauses),
        ``speed`` (one of ``SPEEDS``), ``jump`` (``seconds`` ahead, driven by the ticks; a
        jump while one is still running adds to its target, so quick clicks add up) or
        ``keepalive`` (nothing; the caller counts it as use)."""
        sim = self.sim
        if action == "keepalive":
            return
        self._dirty = True
        if action == "speed":
            if speed not in SPEEDS:
                raise ValueError(f"speed must be one of {', '.join(map(str, SPEEDS))}")
            self.speed = speed
            self.lag = 0.0
            return
        if action == "pause":
            self.playing = False
            self.lag = 0.0
            self.target = None
            return
        if action not in CONTROLS:
            raise ValueError(f"unknown action {action}")
        if sim.done:
            raise ValueError("the simulation has ended")
        if action == "play":
            self.playing = True
        elif action == "step":
            self.playing = False
            self.target = None
            due = sim.next_due()
            goal = sim.now + MAX_STEP if due is None else min(due, sim.now + MAX_STEP)
            # a timer due right now fires when the clock moves on by a hair
            self.target = max(goal, sim.now + 1e-3)
            self.tick(0.0)
        elif action == "jump":
            if seconds is None or not 0 < seconds <= MAX_JUMP:
                raise ValueError(f"jump must be between 0 and {MAX_JUMP:.0f} s")
            base = sim.now if self.target is None else max(self.target, sim.now)
            self.target = min(base + seconds, sim.result.t1)

    def _stop(self) -> None:
        self._dirty = True
        self.playing = False
        self.target = None
        self.slow = False

    # -- hand-set values ----------------------------------------------------
    def apply(
        self,
        action: str,
        block_id: str,
        port: str | None = None,
        value: Any = None,
        params: dict[str, Any] | None = None,
    ) -> None:
        """``set_input`` (input block value), ``force``/``release`` (an output, also of a block
        type instance), ``set_params`` (in place, the ports must stay; of a block type
        instance: its params, each set as ``IN`` of the area input behind it; params left out
        stay) or ``set_signal`` (``value``: a synthetic signal for an input block, ``None``:
        back to its series) or ``answer`` (``value``: the button for the open question of an ASK
        block). A bad request raises ValueError and leaves the session running."""
        sim = self.sim
        if sim.done:
            raise ValueError("the simulation has ended")
        self._dirty = True
        rt = sim.rt
        if action == "set_input":
            sim.set_input(block_id, value)
        elif action in ("force", "release"):
            bid, real = (block_id, port) if port is None else self._resolve(block_id, port)
            block = rt.blocks.get(bid)
            if block is None:
                raise ValueError(f"unknown block {block_id}")
            if action == "release":
                sim.release(bid, None if port is None else real)
            elif real is None or real not in block.out_ports:
                raise ValueError(f"{block_id}.{port} is not an output")
            else:
                sim.force(bid, real, value)
        elif action == "answer":
            sim.answer(block_id, value)
        elif action == "set_signal":
            if value is not None and not isinstance(value, dict):
                raise ValueError("a signal must be an object or null")
            sim.set_signal(block_id, value)
        elif action == "set_params":
            changes = self._param_targets(block_id, params or {})
            try:
                for bid, p in changes:
                    rt.check_params(bid, p)
            except EngineError as err:
                raise ValueError(str(err)) from err
            for bid, p in changes:
                sim.set_params(bid, p)
        else:
            raise ValueError(f"unknown action {action}")
        self._count_writes()
        self._settle()

    def _settle(self) -> None:
        """Paused: let the write-back of a hand change arrive (the clock moves on by the
        write-back delay, 0.1 s), so the inputs reading the written entity do not look stale."""
        if self.playing or self.target is not None:
            return
        due = self.sim.pending_feed()
        if due is not None:
            self.target = due
            self.tick(0.0)

    def _param_targets(
        self, block_id: str, params: dict[str, Any]
    ) -> list[tuple[str, dict[str, Any]]]:
        """The blocks and params a ``set_params`` changes: the block itself, or for a block
        type instance the area input behind each given param (``IN`` = the value)."""
        inputs = {
            pid: real
            for (inst, pid, direction), (real, _) in (self.flat.ports if self.flat else {}).items()
            if inst == block_id and direction == "in"
        }
        if not inputs or block_id in self.sim.rt.blocks:
            return [(block_id, dict(params))]
        unknown = sorted(set(params) - set(inputs))
        if unknown:
            raise ValueError(f"{block_id}: unknown param {', '.join(unknown)}")
        blocks = self.sim.rt.blocks
        return [(inputs[pid], {**blocks[inputs[pid]].p, "IN": v}) for pid, v in params.items()]

    def _resolve(self, block_id: str, port: str) -> tuple[str, str]:
        return self.flat.resolve(block_id, port, "out") if self.flat else (block_id, port)

    # -- views --------------------------------------------------------------
    def info(self) -> dict[str, Any]:
        sim = self.sim
        return {
            "now": round(sim.now, 3),
            "t0": sim.result.t0,
            "t1": sim.result.t1,
            "playing": self.playing,
            "speed": self.speed,
            "target": None if self.target is None else round(self.target, 3),
            "slow": self.slow,
            "done": sim.done,
            "error": sim.result.error,
            "writes": dict(self.writes),
            "overrides_full": sim.overrides_full,
            "write_back": sim.write_back,
            "write_back_from": sim.write_back_from,
            "fed_back": sim.fed_back,
            "block_errors": sim.result.block_error_count,
            "last_block_error": sim.result.last_block_error,
        }

    def snapshot(self) -> dict[str, Any]:
        """Full live view (``SimSession.snapshot``) plus ``sim`` (``info``)."""
        return {**self.sim.snapshot(self.flat), "sim": self.info()}

    def message(self) -> dict[str, Any] | None:
        """First call: the full snapshot; then what changed since the last message (``None``:
        nothing; not even built while nothing ran or was set, e.g. paused)."""
        if not self._dirty and self._last is not None:
            return None
        self._dirty = False
        snap = self.snapshot()
        last, self._last = self._last, snap
        if last is None:
            return snap
        return live_diff(last, snap) or None

    def close(self) -> None:
        self.sim.close()

    def _count_writes(self) -> None:
        """Count the gate writes and drop them (an interactive session may run for days)."""
        for bid, points in self.sim.result.writes.items():
            self.writes[bid] = self.writes.get(bid, 0) + len(points)
            points.clear()
