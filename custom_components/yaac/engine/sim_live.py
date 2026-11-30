"""Interactive simulation: a ``SimSession`` driven by wall-clock ticks. HA-free.

The websocket session (``yaac/sim/*``) owns one ``LiveSim``. ``tick(wall_dt)`` runs about ten
times a second and advances the simulated time by ``speed * wall_dt`` within a wall-time budget:
a plan too slow for the chosen speed falls behind (``slow``) instead of blocking. ``control``
plays, pauses, steps, changes the speed or jumps ahead (a jump is driven by the ticks too, so it
never blocks); ``apply`` takes hand-set inputs, forces and parameter changes; ``message`` returns
what changed since the last message, in the shape of the online live messages plus ``sim``.

Nothing is ever written to HA: the session has no ``PlanIO``, OUT blocks only count what their
output gate would have written (``writes`` in ``info``).
"""

from __future__ import annotations

from typing import Any

from ..blocks.inout import Forecast, _In
from .composite import Expansion
from .runtime import EngineError, live_diff
from .sim import Budget, SimSession
from .types import coerce

#: simulated seconds per wall-clock second the user can choose
SPEEDS = (1, 10, 60, 600)
#: wall-clock interval of the ticks and the computing time one tick may use (seconds)
TICK_SECONDS = 0.1
TICK_BUDGET = 0.02
#: longest wall-clock gap one tick catches up (e.g. after the event loop was busy)
MAX_TICK_GAP = 1.0
#: a step without a pending timer or input change advances this far
MAX_STEP = 3600.0
#: longest jump ahead
MAX_JUMP = 7 * 86400.0
CONTROLS = ("play", "pause", "step", "speed", "jump")
SETS = ("set_input", "force", "release", "set_params", "set_signal")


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
        #: OUT block -> number of values its output gate would have written
        self.writes: dict[str, int] = {}
        self._last: dict[str, Any] | None = None
        self._count_writes()

    # -- time ---------------------------------------------------------------
    def tick(self, wall_dt: float = TICK_SECONDS) -> None:
        """Advance by ``speed * wall_dt`` (playing) or towards the jump target."""
        sim = self.sim
        if sim.done:
            self._stop()
            return
        if self.target is not None:
            goal = self.target
        elif self.playing:
            goal = sim.now + self.speed * max(0.0, min(wall_dt, MAX_TICK_GAP))
        else:
            return
        reached = sim.run_until(goal, Budget(executions=None, seconds=self.budget))
        self.slow = not reached and not sim.done
        if reached and self.target is not None:
            self.target = None
        self._count_writes()
        if sim.done:
            self._stop()

    def control(self, action: str, speed: int | None = None, seconds: float | None = None) -> None:
        """``play``, ``pause``, ``step`` (to the next timer or input change, pauses),
        ``speed`` (one of ``SPEEDS``) or ``jump`` (``seconds`` ahead, driven by the ticks)."""
        sim = self.sim
        if action == "speed":
            if speed not in SPEEDS:
                raise ValueError(f"speed must be one of {', '.join(map(str, SPEEDS))}")
            self.speed = speed
            return
        if action == "pause":
            self.playing = False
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
            self.target = min(sim.now + seconds, sim.result.t1)

    def _stop(self) -> None:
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
        type instance), ``set_params`` (in place, the ports must stay) or ``set_signal``
        (``value``: a synthetic signal for an input block, ``None``: back to its series). A bad
        request raises ValueError and leaves the session running."""
        sim = self.sim
        if sim.done:
            raise ValueError("the simulation has ended")
        rt = sim.rt
        if action == "set_input":
            block = rt.blocks.get(block_id)
            if not isinstance(block, _In):
                raise ValueError(f"{block_id} is not an input block")
            if isinstance(block, Forecast):
                if isinstance(value, int | float) and not isinstance(value, bool):
                    value = [float(value)]  # one hourly value: the aggregate is that value
            else:
                value = _coerced(type(block).outputs["OUT"], value)
            sim.set_input(block_id, value)
        elif action in ("force", "release"):
            bid, real = (block_id, port) if port is None else self._resolve(block_id, port)
            block = rt.blocks.get(bid)
            if block is None:
                raise ValueError(f"unknown block {block_id}")
            if action == "release":
                sim.release(bid, None if port is None else real)
                return
            if real is None or real not in block.out_ports:
                raise ValueError(f"{block_id}.{port} is not an output")
            sim.force(bid, real, _coerced(block.out_ports[real], value))
        elif action == "set_signal":
            if value is not None and not isinstance(value, dict):
                raise ValueError("a signal must be an object or null")
            sim.set_signal(block_id, value)
        elif action == "set_params":
            try:
                rt.check_params(block_id, params or {})
            except EngineError as err:
                raise ValueError(str(err)) from err
            sim.set_params(block_id, dict(params or {}))
        else:
            raise ValueError(f"unknown action {action}")
        self._count_writes()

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
        }

    def snapshot(self) -> dict[str, Any]:
        """Full live view (``SimSession.snapshot``) plus ``sim`` (``info``)."""
        return {**self.sim.snapshot(self.flat), "sim": self.info()}

    def message(self) -> dict[str, Any] | None:
        """First call: the full snapshot; then what changed since the last message (``None``:
        nothing)."""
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


def _coerced(port_type: Any, value: Any) -> Any:
    try:
        return coerce(port_type, value)
    except (TypeError, ValueError, OverflowError) as err:
        raise ValueError(f"bad value {value!r} for {port_type.value}: {err}") from err
