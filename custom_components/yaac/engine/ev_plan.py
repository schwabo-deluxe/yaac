"""EV charging planner (``EV_PLAN``): when to charge the car so it has its energy by the
departure at the lowest cost. Pure Python, must not import homeassistant (docs/energy-planner.md).

The problem is one-dimensional and separable per stage: the energy of a stage costs what
``slots.cost`` says for the extra power on top of the ledger. That cost is piecewise linear in
the power: first the surplus beyond the export limit (free), then the rest of the surplus (the
lost feed-in), then grid energy (the price), up to ``cap_w`` of extra import and the charging
power. A greedy over all segments of all stages, cheapest first (earlier first on ties), is
optimal for such a problem; two fix-ups make the plan drivable:

* a stage with less than the minimum charging power (``p_min_w``) is either raised to it or
  dropped, whichever costs less (a car does not charge below 6 A);
* every start costs ``start_ct``: a short run is dropped when the energy fits elsewhere for
  less than that.

Without a departure (``deadline`` None) only surplus is planned (cost not above the feed-in).
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, field

from . import slots as sl

EPS = 1e-6
#: most fix-up rounds (minimum power, starts)
MAX_ROUNDS = 12


@dataclass(frozen=True)
class Problem:
    led: sl.Ledger
    #: energy to draw from the grid connection (Wh, AC side, losses included)
    need_wh: float
    #: highest / lowest charging power (W)
    p_max_w: float
    p_min_w: float
    #: share of every stage that can be used (now .. deadline), 0..1
    avail: tuple[float, ...]
    start_ct: float = 0.0
    #: only surplus (no departure)
    surplus_only: bool = False


@dataclass
class Plan:
    #: planned power per stage (W, over the usable share of the stage)
    p_w: list[float] = field(default_factory=list)
    #: share of each stage's power that comes from the grid (W)
    grid_w: list[float] = field(default_factory=list)
    #: energy planned (Wh) and cost (ct, starts included)
    wh: float = 0.0
    cost: float = 0.0
    #: the need fits before the deadline
    ok: bool = True
    starts: int = 0


def _segments(pr: Problem, k: int, lo: float, hi: float) -> list[tuple[float, float, float]]:
    """``(unit ct/Wh, from W, to W)`` of stage ``k`` between ``lo`` and ``hi``, convex
    (a cheaper later segment is merged into the one before)."""
    led = pr.led
    net = led.net_w[k]
    surplus = max(-net, 0.0)
    over = max(surplus - led.export_max_w, 0.0) if math.isfinite(led.export_max_w) else 0.0
    cuts = sorted({lo, hi, *(x for x in (over, surplus) if lo < x < hi)})
    h = led.stages.hours(k)
    segs: list[tuple[float, float, float]] = []
    for a, b in zip(cuts, cuts[1:], strict=False):
        if b - a <= EPS:
            continue
        unit = (sl.cost(led, k, b) - sl.cost(led, k, a)) / ((b - a) * h)
        if pr.surplus_only and b > surplus + EPS:
            break
        segs.append((unit, a, b))
        while len(segs) > 1 and segs[-1][0] < segs[-2][0] - EPS:
            u2, a2, b2 = segs.pop()
            u1, a1, _ = segs.pop()
            w1, w2 = b2 - a2, a2 - a1
            segs.append(((u1 * w2 + u2 * w1) / (w1 + w2), a1, b2))
    return segs


def _hi(pr: Problem, k: int) -> float:
    """Highest power of stage ``k``: charging power, ``cap_w`` of extra import on top."""
    led = pr.led
    if pr.avail[k] <= EPS:
        return 0.0
    room = max(-led.net_w[k], 0.0) + led.cap_w[k] if math.isfinite(led.cap_w[k]) else math.inf
    return max(min(pr.p_max_w, room), 0.0)


def _greedy(pr: Problem, lo: Sequence[float], hi: Sequence[float]) -> tuple[list[float], bool]:
    """Powers per stage: ``lo`` fixed, the rest of the need from the cheapest segments."""
    st = pr.led.stages
    p = [float(x) for x in lo]
    left = pr.need_wh - math.fsum(p[k] * st.hours(k) * pr.avail[k] for k in range(len(st)))
    cand: list[tuple[float, int, float, float]] = []
    for k in range(len(st)):
        if hi[k] > lo[k] + EPS:
            for unit, a, b in _segments(pr, k, lo[k], hi[k]):
                cand.append((unit, k, a, b))
    cand.sort(key=lambda c: (round(c[0], 9), c[1]))
    for _, k, a, b in cand:
        if left <= EPS:
            break
        e_per_w = st.hours(k) * pr.avail[k]
        take = min(b - a, left / e_per_w)
        p[k] = max(p[k], a) + take
        left -= take * e_per_w
    return p, left <= max(EPS, pr.need_wh * 1e-9)


def _runs(p: Sequence[float]) -> list[tuple[int, int]]:
    out: list[tuple[int, int]] = []
    k = 0
    while k < len(p):
        if p[k] > EPS:
            j = k
            while j + 1 < len(p) and p[j + 1] > EPS:
                j += 1
            out.append((k, j))
            k = j + 1
        else:
            k += 1
    return out


def _price(pr: Problem, p: Sequence[float]) -> tuple[float, int]:
    starts = len(_runs(p))
    money = math.fsum(sl.cost(pr.led, k, x) * pr.avail[k] for k, x in enumerate(p) if x > EPS)
    return money + starts * pr.start_ct, starts


def solve(pr: Problem) -> Plan:
    n = len(pr.led.stages)
    if pr.need_wh <= EPS:
        return Plan([0.0] * n, [0.0] * n)
    hi = [_hi(pr, k) for k in range(n)]
    lo = [0.0] * n
    p, ok = _greedy(pr, lo, hi)
    best = _price(pr, p)[0] if ok else math.inf
    # minimum power: raise or drop a stage below it, the cheaper (or the feasible) one
    for _ in range(MAX_ROUNDS):
        low = [k for k in range(n) if EPS < p[k] < pr.p_min_w - EPS]
        if not low or not ok:
            break
        k = low[0]
        tries = []
        if hi[k] >= pr.p_min_w - EPS:
            lo2 = list(lo)
            lo2[k] = pr.p_min_w
            tries.append((lo2, hi))
        hi2 = list(hi)
        hi2[k] = 0.0
        tries.append((lo, hi2))
        found = None
        for lo_t, hi_t in tries:
            q, q_ok = _greedy(pr, lo_t, hi_t)
            if q_ok:
                c = _price(pr, q)[0]
                if found is None or c < found[0] - EPS:
                    found = (c, q, lo_t, hi_t)
        if found is None:
            hi[k] = 0.0  # cannot be fixed: drop it, the need is checked below
            p, ok = _greedy(pr, lo, hi)
            continue
        best, p, lo, hi = found
    # starts: drop a run whose energy fits elsewhere for less than a start
    if pr.start_ct > 0 and ok:
        for _ in range(MAX_ROUNDS):
            better = None
            for a, b in sorted(_runs(p), key=lambda r: r[1] - r[0]):
                hi2 = list(hi)
                lo2 = list(lo)
                for k in range(a, b + 1):
                    hi2[k] = lo2[k] = 0.0
                q, q_ok = _greedy(pr, lo2, hi2)
                if q_ok and all(not EPS < x < pr.p_min_w - EPS for x in q):
                    c = _price(pr, q)[0]
                    if c < best - EPS:
                        better = (c, q, lo2, hi2)
                        break
            if better is None:
                break
            best, p, lo, hi = better
    if not ok:
        # not enough time (or surplus): everything that is possible, at least the minimum power
        p = [x if x >= pr.p_min_w - EPS else 0.0 for x in p]
    st = pr.led.stages
    wh = math.fsum(x * st.hours(k) * pr.avail[k] for k, x in enumerate(p))
    cost, starts = _price(pr, p)
    grid = [
        max(min(x, max(pr.led.net_w[k] + x, 0.0) - max(pr.led.net_w[k], 0.0)), 0.0)
        for k, x in enumerate(p)
    ]
    return Plan(p, grid, wh, cost, ok and wh >= pr.need_wh - 1.0, starts)


def availability(st: sl.Stages, now: float, deadline: float | None) -> tuple[float, ...]:
    """Usable share of each stage between ``now`` and ``deadline`` (None = the horizon)."""
    end = st.end if deadline is None else min(deadline, st.end)
    out = []
    for s, dt in zip(st.starts, st.dts, strict=True):
        a, b = max(s, now), min(s + dt, end)
        out.append(max(b - a, 0.0) / dt)
    return tuple(out)
