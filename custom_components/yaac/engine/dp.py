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
    if len(grids) == 1:
        return _interp1(grids[0], v, x)
    return _interp2(grids[0], grids[1], v, x)


def _interp1(g: Sequence[float], v: Sequence[float], x: State) -> float:
    """``_interp`` for one grid (the inner loop of ``solve``: weights and mix inlined)."""
    x0 = x[0]
    if x0 <= g[0] or len(g) == 1:
        return v[0]
    if x0 >= g[-1]:
        return v[-1]
    j = bisect.bisect_right(g, x0)
    i = j - 1
    w = (x0 - g[i]) / (g[j] - g[i])
    return v[i] if w <= 0.0 else (1.0 - w) * v[i] + w * v[j]


def _interp2(g0: Sequence[float], g1: Sequence[float], v: Sequence[float], x: State) -> float:
    """``_interp`` for two grids, bilinear (same result as ``_weights``/``_mix``)."""
    a, b = x
    n0, n1 = len(g0), len(g1)
    if n0 == 1 or a <= g0[0]:
        i0 = j0 = 0
        w0 = 0.0
    elif a >= g0[-1]:
        i0 = j0 = n0 - 1
        w0 = 0.0
    else:
        j0 = bisect.bisect_right(g0, a)
        i0 = j0 - 1
        w0 = (a - g0[i0]) / (g0[j0] - g0[i0])
    if n1 == 1 or b <= g1[0]:
        i1 = j1 = 0
        w1 = 0.0
    elif b >= g1[-1]:
        i1 = j1 = n1 - 1
        w1 = 0.0
    else:
        j1 = bisect.bisect_right(g1, b)
        i1 = j1 - 1
        w1 = (b - g1[i1]) / (g1[j1] - g1[i1])
    r = i0 * n1
    lo = v[r + i1] if w1 <= 0.0 else (1.0 - w1) * v[r + i1] + w1 * v[r + j1]
    if w0 <= 0.0:
        return lo
    r = j0 * n1
    hi = v[r + i1] if w1 <= 0.0 else (1.0 - w1) * v[r + i1] + w1 * v[r + j1]
    return (1.0 - w0) * lo + w0 * hi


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
    two = len(gs) == 2
    g0, g1 = gs[0], gs[-1]
    for k in range(n_stages - 1, -1, -1):
        nxt = values[0]
        q: list[list[float]] = []
        for a in range(actions):
            if mask is not None and not mask(k, a):
                q.append([INF] * len(pts))
                continue
            v_next = nxt[a if modes > 1 else 0]
            row: list[float] = []
            put = row.append
            if two:
                for x in pts:
                    x2, c = step(k, x, a)
                    put(INF if c == INF else c + _interp2(g0, g1, v_next, x2))
            else:
                for x in pts:
                    x2, c = step(k, x, a)
                    put(INF if c == INF else c + _interp1(g0, v_next, x2))
            calls += len(pts)
            q.append(row)
        vk, bk = _choose(q, len(pts), actions, modes, switch_cost)
        values.insert(0, vk)
        best.insert(0, bk)
    return Policy(gs, actions, modes, values, best, step, mask, float(switch_cost), calls)


def _choose(
    q: list[list[float]], n_pts: int, actions: int, modes: int, switch_cost: float
) -> tuple[list[list[float]], list[list[int]]]:
    """Per mode and node the best action (lowest index on ties, -1 = none feasible) and its
    value. With modes, the best and second-best action per node decide every mode at once:
    staying in mode ``m`` costs ``q[m]``, any other action its value plus ``switch_cost``."""
    if modes == 1:
        vm, bm = [], []
        for n in range(n_pts):
            b, bv = -1, INF
            for a in range(actions):
                c = q[a][n]
                if c < bv:
                    b, bv = a, c
            vm.append(bv)
            bm.append(b)
        return [vm], [bm]
    vk: list[list[float]] = [[] for _ in range(modes)]
    bk: list[list[int]] = [[] for _ in range(modes)]
    for n in range(n_pts):
        b1, v1, b2, v2 = -1, INF, -1, INF
        for a in range(actions):
            c = q[a][n]
            if c < v1:
                b1, v1, b2, v2 = a, c, b1, v1
            elif c < v2:
                b2, v2 = a, c
        for m in range(modes):
            own = q[m][n]
            ao, o = (b2, v2) if m == b1 else (b1, v1)
            other = o + switch_cost
            if own < other or (own == other and m < ao):
                b, bv = m, own
            else:
                b, bv = ao, other
            if bv == INF:
                b = -1
            vk[m].append(bv)
            bk[m].append(b)
    return vk, bk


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
