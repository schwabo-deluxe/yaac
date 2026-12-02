"""Dynamic programming over a discretised state for the planner blocks (docs/energy-planner.md).

Pure Python, must not import homeassistant. A planner describes its problem with

* ``grids``: one or two sorted value grids of its continuous state (state of charge, room
  temperature, tank temperature, ...); the value function lives on their nodes and is
  interpolated linearly (bilinearly for two), clamped at the edges;
* ``actions``: the number of discrete actions per stage (off / steps / SG-Ready states ...);
* ``step(k, x, a) -> (x_next, cost)``: the model and the money of stage ``k`` (``cost`` = inf:
  not allowed from ``x``); ``mask(k, a)``: whether action ``a`` is allowed in stage ``k`` at
  all; ``terminal(x)``: the value of ending in ``x`` (a penalty for an empty tank);
* ``switch_cost``: added when the action differs from the one before (the *mode*), which keeps
  compressors and contactors from toggling.

``solve`` runs backwards once (stages × nodes × actions calls of ``step``), ``forward`` follows
the policy from the real (off-grid) state with a one-step look-ahead on the stored values, so
the path is consistent with the model even between nodes. Receding horizon: the block solves
again at every new stage (or when inputs moved, ``slots.changed``) and applies the first
action only.
"""

from __future__ import annotations

import bisect
import math
from collections.abc import Callable, Sequence
from dataclasses import dataclass, field

State = tuple[float, ...]
Step = Callable[[int, State, int], tuple[State, float]]
Mask = Callable[[int, int], bool]
Terminal = Callable[[State], float]

INF = math.inf


@dataclass
class Policy:
    """The solved problem: values per stage (``values[k][mode][node]``, stage ``n`` = terminal)
    and the best action per stage/mode/node (``best[k][mode][node]``, -1 = nothing feasible)."""

    grids: tuple[tuple[float, ...], ...]
    actions: int
    modes: int
    values: list[list[list[float]]]
    best: list[list[list[int]]]
    step: Step
    mask: Mask | None
    switch_cost: float
    #: calls of ``step`` (the work; the tests bound it instead of the wall-clock time)
    transitions: int = 0

    @property
    def n_stages(self) -> int:
        return len(self.best)

    def value(self, k: int, x: State, mode: int | None = None) -> float:
        """Interpolated value of being in ``x`` at the start of stage ``k`` (with ``mode`` = the
        action of the stage before)."""
        m = 0 if self.modes == 1 or mode is None else mode
        return _interp(self.grids, self.values[k][m], x)


@dataclass
class Path:
    """The plan from ``forward``: one action per stage, the states (``n + 1``) and the stage
    costs (switching included); ``feasible`` False when some stage had no allowed action."""

    actions: list[int] = field(default_factory=list)
    states: list[State] = field(default_factory=list)
    costs: list[float] = field(default_factory=list)
    feasible: bool = True

    @property
    def total(self) -> float:
        return math.fsum(self.costs)


def nodes(grids: Sequence[Sequence[float]]) -> list[State]:
    """All grid nodes, the last grid varying fastest."""
    if len(grids) == 1:
        return [(float(a),) for a in grids[0]]
    return [(float(a), float(b)) for a in grids[0] for b in grids[1]]


def _weights(grid: Sequence[float], x: float) -> tuple[int, int, float]:
    """``(i, j, w)``: x ≈ (1 - w)·grid[i] + w·grid[j], clamped to the grid."""
    n = len(grid)
    if n == 1 or x <= grid[0]:
        return 0, 0, 0.0
    if x >= grid[-1]:
        return n - 1, n - 1, 0.0
    j = bisect.bisect_right(grid, x)
    i = j - 1
    return i, j, (x - grid[i]) / (grid[j] - grid[i])


def _interp(grids: Sequence[Sequence[float]], v: Sequence[float], x: State) -> float:
    i0, j0, w0 = _weights(grids[0], x[0])
    if len(grids) == 1:
        return _mix(v[i0], v[j0], w0)
    n1 = len(grids[1])
    i1, j1, w1 = _weights(grids[1], x[1])
    lo = _mix(v[i0 * n1 + i1], v[i0 * n1 + j1], w1)
    hi = _mix(v[j0 * n1 + i1], v[j0 * n1 + j1], w1)
    return _mix(lo, hi, w0)


def _mix(a: float, b: float, w: float) -> float:
    """Linear mix that keeps inf only where it carries weight (a node that cannot reach the
    end does not poison its finite neighbour at w = 0)."""
    if w <= 0.0:
        return a
    if w >= 1.0:
        return b
    return (1.0 - w) * a + w * b


def solve(
    n_stages: int,
    grids: Sequence[Sequence[float]],
    actions: int,
    step: Step,
    terminal: Terminal | None = None,
    mask: Mask | None = None,
    switch_cost: float = 0.0,
) -> Policy:
    """Backward induction over ``n_stages`` stages. With ``switch_cost`` the previous action is
    a mode (``actions`` modes), otherwise there is one."""
    if not 1 <= len(grids) <= 2:
        raise ValueError("one or two state grids")
    gs = tuple(tuple(float(x) for x in g) for g in grids)
    if any(not g or list(g) != sorted(g) for g in gs):
        raise ValueError("grids must be non-empty and sorted")
    pts = nodes(gs)
    modes = actions if switch_cost else 1
    end = [terminal(x) if terminal is not None else 0.0 for x in pts]
    values: list[list[list[float]]] = [[end] * modes]
    best: list[list[list[int]]] = []
    calls = 0
    for k in range(n_stages - 1, -1, -1):
        nxt = values[0]
        q: list[list[float]] = []
        for a in range(actions):
            if mask is not None and not mask(k, a):
                q.append([INF] * len(pts))
                continue
            v_next = nxt[a if modes > 1 else 0]
            row = []
            for x in pts:
                x2, c = step(k, x, a)
                calls += 1
                row.append(INF if c == INF else c + _interp(gs, v_next, x2))
            q.append(row)
        vk: list[list[float]] = []
        bk: list[list[int]] = []
        for m in range(modes):
            vm, bm = [], []
            for n in range(len(pts)):
                b, bv = -1, INF
                for a in range(actions):
                    c = q[a][n]
                    if modes > 1 and a != m:
                        c += switch_cost
                    if c < bv:
                        b, bv = a, c
                vm.append(bv)
                bm.append(b)
            vk.append(vm)
            bk.append(bm)
        values.insert(0, vk)
        best.insert(0, bk)
    return Policy(gs, actions, modes, values, best, step, mask, float(switch_cost), calls)


def forward(policy: Policy, x0: Sequence[float], mode0: int | None = None) -> Path:
    """Follow the policy from ``x0`` (any value, not only nodes): in every stage the action that
    minimises stage cost + switching + interpolated value of the next state. ``mode0`` = the
    action running now (None: the first stage has no switching cost)."""
    x: State = tuple(float(v) for v in x0)
    path = Path(states=[x])
    mode = mode0
    for k in range(policy.n_stages):
        b, bv, bx, bc = -1, INF, x, INF
        for a in range(policy.actions):
            if policy.mask is not None and not policy.mask(k, a):
                continue
            x2, c = policy.step(k, x, a)
            if c == INF:
                continue
            sw = policy.switch_cost if mode is not None and a != mode else 0.0
            total = c + sw + policy.value(k + 1, x2, a)
            if total < bv:
                b, bv, bx, bc = a, total, x2, c + sw
        if b < 0:
            path.feasible = False
            path.actions.append(-1)
            path.costs.append(0.0)
            path.states.append(x)
            mode = None
            continue
        if bv == INF:
            path.feasible = False
        path.actions.append(b)
        path.costs.append(bc)
        path.states.append(bx)
        x, mode = bx, b
    return path
