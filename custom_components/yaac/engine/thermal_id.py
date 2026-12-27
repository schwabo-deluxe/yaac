"""Identification of the building model (``thermal.Building``) from history (HA-free).

Separable least squares on the **simulation error**: for fixed time constants (``tau``,
``tau_floor``) the simulated room temperature of a window is linear in the gains
``k_s, k_h, k_0``::

    T_sim[k] = F[k] + k_s*X_s[k] + k_h*X_h[k] + k_0*X_0[k]

``F`` = free response from the measured start value driven by the outdoor temperature, ``X_*``
= responses of the same first-order system to irradiance, filtered heat input and 1. A grid over
the time constants (golden-section refinement of ``tau``) and a small constrained linear solve
per candidate give the fit; a one-step ARX regression is kept as a sanity check. Validation:
held-out blocks (weeks when there is enough data) predicted from the measured start value.

Input series are aligned lists at a fixed step (default 1 h, 15 min for single rooms) with ``None``
for missing values.
The heat input ``u`` is 0..1 of ``q_nom`` (see ``heat_input``). Pure Python, no numpy.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass, field, replace
from typing import Any

from .thermal import Building, HeatPump, cop, flow_temp, simulate

GAINS = ("k_s", "k_h", "k_0")
#: with an internal heat gain column (``IdData.gain``) the gains are these (``k_g``: K per kW)
GAINS_G = (*GAINS, "k_g", "k_gf")
#: fast internal-gain term: direct temperature offset ``k_gf`` (K per kW) through its own lag
#: ``tau_gain`` (h, small grid; the gain of a PC reaches the room sensor within about an hour)
GAIN_LAG_GRID = (0.5, 1.0, 1.5, 2.0)
GAIN_LAG_DEFAULT = 1.0
#: the fast gain state at a window start is warmed up over this many hours of earlier gain
GAIN_WARM_H = 8.0
#: the slow gain term ``k_g`` is kept only when fixing it at 0 raises the SSE by more than 2 %
K_G_KEEP_RATIO = 1.02
#: ``k_gf`` counts as clearly positive (step fit correction) from this value (K/kW) and when it is
#: at least twice its standard error (when known)
FAST_GAIN_CLEAR = 0.1
#: window openings and similar fast falls are masked (only with a gain column): a fall of at least
#: ``FALL_K`` within ``FALL_WINDOW_H`` that no gain drop of ``FALL_GAIN_DROP_W`` within the last
#: ``FALL_EXPLAIN_H`` explains; masked from ``FALL_BEFORE_H`` before to ``FALL_AFTER_H`` after it
FALL_K = 0.5
FALL_WINDOW_H = 1.0
FALL_GAIN_DROP_W = 100.0
FALL_EXPLAIN_H = 2.5
FALL_BEFORE_H = 1.0
FALL_AFTER_H = 3.0
#: a fitted tau within this share of the grid end counts as at the edge (never accepted)
TAU_EDGE_TOL = 0.01
#: default grid: tau 24 log-spaced values in 10..1000 h (flats between heated neighbours reach
#: several hundred hours), floor lag in hours
TAU_GRID = tuple(10.0 * 100.0 ** (i / 23) for i in range(24))
FLOOR_GRID = (0.0, 1.0, 2.0, 3.0, 4.0, 6.0, 8.0)
#: finer floor lag grid for 15 min data (single rooms; ``refine_floor`` polishes between the points)
FLOOR_GRID_FINE = (0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 6.0)
#: warm-up of the floor filter before each window of a room fit (hours)
ROOM_WARM_H = 12.0
#: floor lags added to the grids for radiators (their lag is minutes; 15 min data hardly resolve it)
RADIATOR_FLOORS = (0.25,)
# acceptance for use in the optimiser
ACCEPT_RMSE24_K = 0.5
#: validation horizons (h) the model is judged on; the absolute RMSE limit at horizon ``h`` is
#: ``ACCEPT_RMSE24_K * min(1, max(sqrt(h / 24), ACCEPT_SCALE_MIN))`` (0.5 K at >= 24 h, 0.35 K at
#: 12 h, 0.25 K at 6 h: the error of a free simulation grows about with the square root of the
#: time, but never below 40 % of the 24 h limit)
DEFAULT_HORIZONS_H = (24.0,)
ACCEPT_SCALE_MIN = 0.4
HORIZON_MIN_H, HORIZON_MAX_H = 1.0, 48.0
ACCEPT_VS_PERSISTENCE = 0.7

Series = Sequence[float | None]


@dataclass
class IdData:
    """Aligned input series for the identification (``None`` = missing).

    ``temp`` room °C, ``t_out`` outdoor °C, ``sun`` global irradiance W/m², ``u`` heat input
    0..1, ``exclude`` True = do not use this step (e.g. window open). ``t0`` epoch seconds of
    index 0, ``step_h`` the step in hours.
    """

    temp: Series
    t_out: Series
    sun: Series
    u: Series
    exclude: Sequence[bool] | None = None
    t0: float = 0.0
    step_h: float = 1.0
    #: the filtered heat input at a window start is warmed up over this many hours of earlier
    #: ``u`` (0 = assumed equal to ``u`` at the start, the old behaviour)
    warm_h: float = 0.0
    #: internal heat gain in W (unmeasured waste heat of a PC...); None = not modelled. A step
    #: without a value is invalid like any other missing input.
    gain: Series | None = None

    def __post_init__(self) -> None:
        n = len(self.temp)
        if any(len(s) != n for s in (self.t_out, self.sun, self.u)):
            raise ValueError("series must have the same length")
        if self.exclude is not None and len(self.exclude) != n:
            raise ValueError("exclude must have the length of the series")
        if self.gain is not None and len(self.gain) != n:
            raise ValueError("series must have the same length")

    def __len__(self) -> int:
        return len(self.temp)

    def uf0(self, s: int, tau_floor: float) -> float:
        """Filtered heat input at index ``s``: ``u[s]`` or, with ``warm_h``, the floor filter run
        over the earlier ``u`` (gaps hold the last value)."""
        u_s = self.u[s]
        assert u_s is not None
        warm = int(round(self.warm_h / self.step_h))
        if tau_floor <= 0 or warm <= 0 or s == 0:
            return u_s
        af = math.exp(-self.step_h / tau_floor)
        first = max(s - warm, 0)
        uf = next((v for v in self.u[first:s] if v is not None), u_s)
        for k in range(first, s):
            uk = self.u[k]
            if uk is not None:
                uf = uk + (uf - uk) * af
        return uf

    def gf0(self, s: int, tau_gain: float) -> float:
        """State (kW) of the gain lag at index ``s``: the lag run over the earlier gain
        (``GAIN_WARM_H``, gaps hold the last value)."""
        gain = self.gain
        assert gain is not None
        g_s = gain[s]
        assert g_s is not None
        warm = int(round(GAIN_WARM_H / self.step_h))
        if s == 0 or warm <= 0:
            return g_s / 1000.0
        ag = math.exp(-self.step_h / tau_gain)
        first = max(s - warm, 0)
        x = next((v for v in gain[first:s] if v is not None), g_s) / 1000.0
        for k in range(first, s):
            gk = gain[k]
            if gk is not None:
                x = gk / 1000.0 + (x - gk / 1000.0) * ag
        return x

    def valid(self) -> list[bool]:
        ex = self.exclude
        gain = self.gain
        return [
            self.temp[k] is not None
            and self.t_out[k] is not None
            and self.sun[k] is not None
            and self.u[k] is not None
            and (gain is None or gain[k] is not None)
            and not (ex is not None and ex[k])
            for k in range(len(self))
        ]


# ---------------------------------------------------------------- data preparation


def grid_means(
    points: Sequence[tuple[float, float | None]],
    t0: float,
    n: int,
    step_s: float = 3600.0,
    min_cover: float = 0.5,
) -> list[float | None]:
    """Time-weighted mean per step from change points ``(ts, value)`` (sorted, None = gap).

    A point before ``t0`` gives the value at ``t0``; the last value holds to the end. Steps
    covered less than ``min_cover`` are None.
    """
    out: list[float | None] = []
    j = 0
    m = len(points)
    for k in range(n):
        a, b = t0 + k * step_s, t0 + (k + 1) * step_s
        while j + 1 < m and points[j + 1][0] <= a:
            j += 1
        area = covered = 0.0
        i = j
        while i < m and points[i][0] < b:
            t, v = points[i]
            t_next = points[i + 1][0] if i + 1 < m else b
            lo, hi = max(t, a), min(t_next, b)
            if hi > lo and v is not None and math.isfinite(v):
                area += v * (hi - lo)
                covered += hi - lo
            i += 1
        out.append(area / covered if covered >= min_cover * step_s else None)
    return out


def fill_gaps(values: Series, max_gap: int = 2) -> list[float | None]:
    """Linear interpolation over runs of at most ``max_gap`` missing values inside the data."""
    out = list(values)
    k, n = 0, len(out)
    while k < n:
        if out[k] is not None:
            k += 1
            continue
        start = k
        while k < n and out[k] is None:
            k += 1
        if start > 0 and k < n and k - start <= max_gap:
            a, b = out[start - 1], out[k]
            assert a is not None and b is not None
            for i in range(start, k):
                out[i] = a + (b - a) * (i - start + 1) / (k - start + 1)
    return out


def expand_exclude(flags: Series, after: int = 2, threshold: float = 0.0) -> list[bool]:
    """Exclusion mask from flags (value > threshold = excluded) plus ``after`` steps afterwards."""
    out = [False] * len(flags)
    left = 0
    for k, v in enumerate(flags):
        if v is not None and v > threshold:
            left = after + 1
        if left > 0:
            out[k] = True
            left -= 1
    return out


def combine(series: Sequence[Series], weights: Sequence[float] | None = None) -> list[float | None]:
    """Weighted mean of aligned series (None where any member is None)."""
    if not series:
        return []
    w = list(weights) if weights is not None else [1.0] * len(series)
    total = sum(w)
    out: list[float | None] = []
    for k in range(len(series[0])):
        vals = [s[k] for s in series]
        if any(v is None for v in vals):
            out.append(None)
        else:
            out.append(sum(wi * v for wi, v in zip(w, vals, strict=True) if v is not None) / total)
    return out


def heat_input(
    kind: str,
    values: Series,
    q_nom_w: float = 8000.0,
    t_out: Series | None = None,
    hp: HeatPump | None = None,
) -> list[float | None]:
    """Heat input ``u`` (0..1 of ``q_nom``) from a measured series.

    ``duty`` percent (0..100) -> /100; ``power_th`` heat W -> /q_nom; ``power_el`` electric W
    of the heat pump -> x COP(t_out, heating curve) / q_nom (needs ``t_out`` and ``hp``).
    """
    if kind == "duty":
        return [None if v is None else v / 100.0 for v in values]
    if kind == "power_th":
        return [None if v is None else v / q_nom_w for v in values]
    if kind == "power_el":
        if t_out is None or hp is None:
            raise ValueError("power_el needs t_out and hp")
        out: list[float | None] = []
        for v, t in zip(values, t_out, strict=True):
            if v is None or t is None:
                out.append(None)
            else:
                out.append(v * cop(hp, t, flow_temp(hp, t)) / q_nom_w)
        return out
    raise ValueError(f"unknown heat kind {kind!r}")


def fast_gain_clear(k_gf: float | None, stderr: float | None = None) -> bool:
    """``k_gf`` is clearly positive: at least ``FAST_GAIN_CLEAR`` K/kW and, when the standard error
    is known, at least twice that."""
    if k_gf is None or k_gf < FAST_GAIN_CLEAR:
        return False
    return stderr is None or k_gf >= 2.0 * stderr


def fall_mask(temp: Series, gain: Series, step_h: float) -> tuple[list[bool], int]:
    """Mask of fast temperature falls that the internal gain does not explain (window openings...)
    and the number of falls found.

    A fall: the temperature is at least ``FALL_K`` below a value within the last ``FALL_WINDOW_H``
    and the gain did not drop by ``FALL_GAIN_DROP_W`` or more within the last ``FALL_EXPLAIN_H``
    (the PC being switched off explains a fall). The mask runs from ``FALL_BEFORE_H`` before to
    ``FALL_AFTER_H`` after the point where the fall is seen. Slow cooling and rises never match.
    Steps without a temperature or gain value are skipped.
    """
    n = len(temp)
    n1 = max(int(round(FALL_WINDOW_H / step_h)), 1)
    n2 = max(int(round(FALL_EXPLAIN_H / step_h)), 1)
    nb = int(round(FALL_BEFORE_H / step_h))
    na = int(round(FALL_AFTER_H / step_h))
    mask = [False] * n
    events = 0
    last = -(10**9)
    for k in range(n1, n):
        t = temp[k]
        g = gain[k]
        if t is None or g is None:
            continue
        top = max((v for v in temp[k - n1 : k] if v is not None), default=None)
        if top is None or top - t < FALL_K:
            continue
        drop = max((v for v in gain[max(k - n2, 0) : k + 1] if v is not None), default=g) - g
        if drop >= FALL_GAIN_DROP_W:
            continue
        if k - last > nb + na:
            events += 1
        last = k
        for j in range(max(k - nb, 0), min(k + na + 1, n)):
            mask[j] = True
    return mask, events


def windows(valid: Sequence[bool], min_len: int = 48, window: int = 72) -> list[tuple[int, int]]:
    """Continuous valid runs of at least ``min_len`` samples, cut into ``window`` pieces.

    Returns ``(start, end)`` index pairs (end exclusive). A remainder shorter than ``min_len``
    is added to the previous piece.
    """
    out: list[tuple[int, int]] = []
    k, n = 0, len(valid)
    while k < n:
        if not valid[k]:
            k += 1
            continue
        start = k
        while k < n and valid[k]:
            k += 1
        if k - start < min_len:
            continue
        pieces = []
        s = start
        while s < k:
            e = min(s + window, k)
            pieces.append([s, e])
            s = e
        if len(pieces) > 1 and pieces[-1][1] - pieces[-1][0] < min_len:
            last = pieces.pop()
            pieces[-1][1] = last[1]
        out.extend((a, b) for a, b in pieces)
    return out


# ---------------------------------------------------------------- linear algebra


def _solve(a: list[list[float]], b: list[float]) -> list[float] | None:
    """Gaussian elimination with partial pivoting; None when singular."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    scale = max((abs(m[i][i]) for i in range(n)), default=0.0) or 1.0
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(m[r][c]))
        if abs(m[p][c]) <= 1e-10 * scale:
            return None
        m[c], m[p] = m[p], m[c]
        for r in range(c + 1, n):
            f = m[r][c] / m[c][c]
            if f:
                for j in range(c, n + 1):
                    m[r][j] -= f * m[c][j]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (m[r][n] - sum(m[r][j] * x[j] for j in range(r + 1, n))) / m[r][r]
    return x


def _inverse(a: list[list[float]]) -> list[list[float]] | None:
    n = len(a)
    cols = []
    for i in range(n):
        e = [1.0 if j == i else 0.0 for j in range(n)]
        x = _solve(a, e)
        if x is None:
            return None
        cols.append(x)
    return [[cols[j][i] for j in range(n)] for i in range(n)]


# ---------------------------------------------------------------- basis responses


def _gram(
    data: IdData,
    wins: Sequence[tuple[int, int]],
    tau: float,
    tau_floor: float,
    tau_gain: float | None = None,
) -> tuple[list[list[float]], int]:
    """Gram matrix of z = [X_s, X_h, X_0, (X_g, (X_gf,)) T - F] over all windows, and the row count.

    ``X_gf`` (only with a gain column and ``tau_gain``) is the fast gain term: the gain through its
    own lag ``tau_gain`` minus the part of its start state that the slow model carries along (the
    slow state starts at the measured temperature minus the fast part), so it is linear in
    ``k_gf``.
    """
    a = math.exp(-data.step_h / tau)
    b = 1.0 - a
    af = math.exp(-data.step_h / tau_floor) if tau_floor > 0 else 0.0
    gain = data.gain
    fast = gain is not None and tau_gain is not None
    ag = math.exp(-data.step_h / tau_gain) if fast and tau_gain else 0.0
    m = 6 if fast else (5 if gain is not None else 4)
    g = [[0.0] * m for _ in range(m)]
    rows = 0
    temp, t_out, sun, u = data.temp, data.t_out, data.sun, data.u
    for s, e in wins:
        f = temp[s]
        xs = xh = x0 = xg = 0.0
        xf = dd = data.gf0(s, tau_gain) if fast and tau_gain else 0.0
        uf = data.uf0(s, tau_floor)
        assert f is not None
        for k in range(s, e - 1):
            uk = u[k]
            uf = uk + (uf - uk) * af  # type: ignore[operator]
            f = a * f + b * t_out[k]  # type: ignore[operator]
            xs = a * xs + b * sun[k]  # type: ignore[operator]
            xh = a * xh + b * uf
            x0 = a * x0 + b
            y = temp[k + 1] - f  # type: ignore[operator]
            if gain is not None:
                xg = a * xg + b * gain[k] / 1000.0  # type: ignore[operator]
                if fast:
                    xf = ag * xf + (1.0 - ag) * gain[k] / 1000.0  # type: ignore[operator]
                    dd *= a
                    z: tuple[float, ...] = (xs, xh, x0, xg, xf - dd, y)
                else:
                    z = (xs, xh, x0, xg, y)
            else:
                z = (xs, xh, x0, y)
            for i in range(m):
                zi = z[i]
                gi = g[i]
                for j in range(i, m):
                    gi[j] += zi * z[j]
            rows += 1
    for i in range(m):
        for j in range(i):
            g[i][j] = g[j][i]
    return g, rows


@dataclass
class _Gains:
    theta: dict[str, float]
    free: tuple[str, ...]
    sse: float


def _solve_gains(g: list[list[float]], fixed: Mapping[str, float]) -> _Gains:
    """Least squares of the gains with ``fixed`` values, all gains >= 0 (active set)."""
    names = GAINS_G[: len(g) - 1]
    ny = len(names)  # index of the y column
    fix = {k: float(v) for k, v in fixed.items() if k in names}
    idx = {k: i for i, k in enumerate(names)}
    while True:
        free = [k for k in names if k not in fix]
        # y' = y - sum fixed_j X_j  ->  Gram entries of free columns and y'
        fj = [(idx[k], v) for k, v in fix.items()]

        def xy(i: int, fj: list[tuple[int, float]] = fj) -> float:
            return g[i][ny] - sum(v * g[i][j] for j, v in fj)

        yy = g[ny][ny] - 2 * sum(v * g[j][ny] for j, v in fj)
        yy += sum(v * w * g[j][l] for j, v in fj for l, w in fj)  # noqa: E741
        theta = dict(fix)
        if free:
            dead = [k for k in free if g[idx[k]][idx[k]] <= 1e-12]
            if dead:  # a column without excitation (e.g. no irradiance): gain 0
                fix[dead[0]] = 0.0
                continue
            ii = [idx[k] for k in free]
            a = [[g[i][j] for j in ii] for i in ii]
            rhs = [xy(i) for i in ii]
            # Jacobi scaling so the singularity test does not depend on the column units
            sc = [math.sqrt(a[i][i]) for i in range(len(ii))]
            a_s = [[a[i][j] / (sc[i] * sc[j]) for j in range(len(ii))] for i in range(len(ii))]
            sol_s = _solve(a_s, [rhs[i] / sc[i] for i in range(len(ii))])
            if sol_s is None:  # collinear columns: fix the least excited gain at 0
                k = min(free, key=lambda k: g[idx[k]][idx[k]])
                fix[k] = 0.0
                continue
            sol = [v / sc[i] for i, v in enumerate(sol_s)]
            neg = [(v, k) for k, v in zip(free, sol, strict=True) if v < 0]
            if neg:
                fix[min(neg)[1]] = 0.0
                continue
            theta.update(zip(free, sol, strict=True))
            sse = yy - 2 * sum(s * r for s, r in zip(sol, rhs, strict=True))
            sse += sum(sol[p] * sol[q] * a[p][q] for p in range(len(ii)) for q in range(len(ii)))
        else:
            sse = yy
        return _Gains(theta, tuple(free), max(sse, 0.0))


# ---------------------------------------------------------------- fit


@dataclass
class _Candidate:
    tau: float
    tau_floor: float
    gains: _Gains
    rows: int
    tau_gain: float | None = None


def _golden(cost: Callable[[float], float], lo: float, hi: float, iters: int) -> None:
    """Golden-section search of ``cost`` on [lo, hi]; ``cost`` records what it evaluates."""
    r = (math.sqrt(5) - 1) / 2
    x1, x2 = hi - r * (hi - lo), lo + r * (hi - lo)
    f1, f2 = cost(x1), cost(x2)
    for _ in range(iters):
        if f1 < f2:
            hi, x2, f2 = x2, x1, f1
            x1 = hi - r * (hi - lo)
            f1 = cost(x1)
        else:
            lo, x1, f1 = x1, x2, f2
            x2 = lo + r * (hi - lo)
            f2 = cost(x2)


def _refine_floor(
    data: IdData,
    wins: Sequence[tuple[int, int]],
    fixed: Mapping[str, float],
    floors: Sequence[float],
    best: _Candidate,
    tg: float | None = None,
) -> list[_Candidate]:
    """Polish the floor lag between the neighbours of the best grid point (golden section on
    the floor lag at the best tau), then tau again in a narrow band around its value."""
    fl = sorted(set(floors))
    i = fl.index(best.tau_floor)
    lo = max(fl[i - 1] if i > 0 else 0.0, 0.05)
    hi = fl[i + 1] if i + 1 < len(fl) else best.tau_floor * 1.5
    out: list[_Candidate] = []

    def evaluate(tau: float, tf: float) -> float:
        g, rows = _gram(data, wins, tau, tf, tg)
        c = _Candidate(tau, tf, _solve_gains(g, fixed), rows, tg)
        out.append(c)
        return c.gains.sse

    if hi > lo:
        _golden(lambda tf: evaluate(best.tau, tf), lo, hi, 10)
    cur = min([*out, best], key=lambda c: c.gains.sse)
    _golden(
        lambda lt: evaluate(math.exp(lt), cur.tau_floor),
        math.log(cur.tau / 1.1),
        math.log(cur.tau * 1.1),
        8,
    )
    return out


def _fit_tau(
    data: IdData,
    wins: Sequence[tuple[int, int]],
    fixed: Mapping[str, float],
    taus: Sequence[float],
    floors: Sequence[float],
    refine_floor: bool = False,
) -> tuple[_Candidate | None, list[_Candidate]]:
    """``_fit_tau1`` and, with a gain column, the lag of the fast gain term: searched at the best
    (tau, floor lag) of a first pass with ``GAIN_LAG_DEFAULT``; when another value of
    ``GAIN_LAG_GRID`` is better, the tau line is searched again at the best floor lag with it."""
    if data.gain is None:
        return _fit_tau1(data, wins, fixed, taus, floors, refine_floor)
    top, allc = _fit_tau1(data, wins, fixed, taus, floors, refine_floor, GAIN_LAG_DEFAULT)
    if top is None:
        return None, []
    best = top
    for tg in GAIN_LAG_GRID:
        if tg == GAIN_LAG_DEFAULT:
            continue
        g, rows = _gram(data, wins, top.tau, top.tau_floor, tg)
        c = _Candidate(top.tau, top.tau_floor, _solve_gains(g, fixed), rows, tg)
        allc.append(c)
        if c.gains.sse < best.gains.sse:
            best = c
    if best is not top:
        _, more = _fit_tau1(data, wins, fixed, taus, (top.tau_floor,), False, best.tau_gain)
        allc += more
    return min(allc, key=lambda c: c.gains.sse), allc


def _fit_tau1(
    data: IdData,
    wins: Sequence[tuple[int, int]],
    fixed: Mapping[str, float],
    taus: Sequence[float],
    floors: Sequence[float],
    refine_floor: bool = False,
    tg: float | None = None,
) -> tuple[_Candidate | None, list[_Candidate]]:
    """Grid over (tau, tau_floor), golden-section refinement of tau at the best floor lag
    (``refine_floor``: and of the floor lag between its grid neighbours); ``tg`` the lag of the
    fast gain term (only with a gain column)."""
    grid: list[_Candidate] = []
    for tf in floors:
        for tau in taus:
            g, rows = _gram(data, wins, tau, tf, tg)
            if rows == 0:
                return None, []
            grid.append(_Candidate(tau, tf, _solve_gains(g, fixed), rows, tg))
    best = min(grid, key=lambda c: c.gains.sse)
    same = sorted((c for c in grid if c.tau_floor == best.tau_floor), key=lambda c: c.tau)
    i = same.index(best)
    lo = math.log(same[max(i - 1, 0)].tau)
    hi = math.log(same[min(i + 1, len(same) - 1)].tau)
    refined: list[_Candidate] = []

    def cost(lt: float) -> float:
        g, rows = _gram(data, wins, math.exp(lt), best.tau_floor, tg)
        c = _Candidate(math.exp(lt), best.tau_floor, _solve_gains(g, fixed), rows, tg)
        refined.append(c)
        return c.gains.sse

    if hi > lo:
        r = (math.sqrt(5) - 1) / 2
        x1, x2 = hi - r * (hi - lo), lo + r * (hi - lo)
        f1, f2 = cost(x1), cost(x2)
        for _ in range(18):
            if f1 < f2:
                hi, x2, f2 = x2, x1, f1
                x1 = hi - r * (hi - lo)
                f1 = cost(x1)
            else:
                lo, x1, f1 = x1, x2, f2
                x2 = lo + r * (hi - lo)
                f2 = cost(x2)
    allc = grid + refined
    top = min(allc, key=lambda c: c.gains.sse)
    if refine_floor and top.tau_floor > 0 and len(floors) > 1:
        allc += _refine_floor(data, wins, fixed, floors, top, tg)
        top = min(allc, key=lambda c: c.gains.sse)
    return top, allc


def _sim_windows(
    b: Building,
    data: IdData,
    wins: Sequence[tuple[int, int]],
    hold_gain: bool = False,
) -> list[tuple[int, list[float]]]:
    """Simulated temperature per window from the measured start value.

    With ``hold_gain`` the gain stays at its value at the window start over the whole window (a
    planner does not know the future gain); the fast gain state at the start always comes from the
    recorded gain.
    """
    out = []
    fast = b.k_gf > 0 and b.tau_gain_h > 0 and data.gain is not None
    for s, e in wins:
        t0 = data.temp[s]
        assert t0 is not None
        gain_kw = None
        if data.gain is not None:
            gain_kw = [float(v) / 1000.0 for v in data.gain[s : e - 1]]  # type: ignore[arg-type]
            if hold_gain and gain_kw:
                gain_kw = [gain_kw[0]] * len(gain_kw)
        x0 = data.gf0(s, b.tau_gain_h) if fast else 0.0
        sim = simulate(
            b,
            t0 - b.k_gf * x0 if fast else t0,
            [float(v) for v in data.t_out[s : e - 1]],  # type: ignore[arg-type]
            [float(v) for v in data.sun[s : e - 1]],  # type: ignore[arg-type]
            [float(v) for v in data.u[s : e - 1]],  # type: ignore[arg-type]
            data.step_h,
            u_f0=data.uf0(s, b.tau_floor_h),
            gain_kw=gain_kw,
        )
        if fast and gain_kw is not None:
            ag = math.exp(-data.step_h / b.tau_gain_h)
            x = x0
            sim[0] += b.k_gf * x
            for i, g in enumerate(gain_kw):
                x = ag * x + (1.0 - ag) * g
                sim[i + 1] += b.k_gf * x
        out.append((s, sim))
    return out


def _std(vals: Sequence[float]) -> float:
    if len(vals) < 2:
        return 0.0
    m = sum(vals) / len(vals)
    return math.sqrt(sum((v - m) ** 2 for v in vals) / (len(vals) - 1))


def _corr(x: Sequence[float], y: Sequence[float]) -> float | None:
    sx, sy = _std(x), _std(y)
    if sx == 0 or sy == 0 or len(x) < 3:
        return None
    mx, my = sum(x) / len(x), sum(y) / len(y)
    return sum((a - mx) * (b - my) for a, b in zip(x, y, strict=True)) / ((len(x) - 1) * sx * sy)


def arx_fit(data: IdData) -> dict[str, float] | None:
    """One-step regression ``T[k+1]-T[k]`` on ``(T_out-T, G, u, 1)`` -> parameters or None.

    Fast and biased (underestimates tau with a thermostat in the loop and sensor noise); kept as
    start value and sanity check.
    """
    valid = data.valid()
    g = [[0.0] * 5 for _ in range(5)]
    rows = 0
    for k in range(len(data) - 1):
        if not (valid[k] and valid[k + 1]):
            continue
        t = data.temp[k]
        z = (
            data.t_out[k] - t,  # type: ignore[operator]
            data.sun[k],
            data.u[k],
            1.0,
            data.temp[k + 1] - t,  # type: ignore[operator]
        )
        for i in range(5):
            for j in range(5):
                g[i][j] += z[i] * z[j]  # type: ignore[operator]
        rows += 1
    if rows < 10:
        return None
    sol = _solve([r[:4] for r in g[:4]], [g[i][4] for i in range(4)])
    if sol is None or not 0 < sol[0] < 1:
        return None
    alpha, beta, gamma, delta = sol
    return {
        "tau_h": -data.step_h / math.log(1 - alpha),
        "k_s": beta / alpha,
        "k_h": gamma / alpha,
        "k_0": delta / alpha,
        "n": float(rows),
    }


def parse_horizons(value: Any) -> tuple[float, ...] | None:
    """Validation horizons from "6,12" (or a list of numbers): sorted, unique, 1..48 h each;
    ``None`` when the text is not usable."""
    if isinstance(value, str):
        parts: list[Any] = [x for x in value.replace(";", ",").replace(" ", ",").split(",") if x]
    elif isinstance(value, (list, tuple)):
        parts = list(value)
    elif isinstance(value, (int, float)) and not isinstance(value, bool):
        parts = [value]
    else:
        return None
    out: set[float] = set()
    for x in parts:
        try:
            h = float(x)
        except (TypeError, ValueError):
            return None
        if not HORIZON_MIN_H <= h <= HORIZON_MAX_H:
            return None
        out.add(round(h, 3))
    return tuple(sorted(out)) if out else None


def accept_limit(h: float) -> float:
    """Absolute RMSE limit (K) of the validation at horizon ``h`` hours."""
    return ACCEPT_RMSE24_K * min(1.0, max(math.sqrt(h / 24.0), ACCEPT_SCALE_MIN))


@dataclass
class Check:
    key: str
    ok: bool
    value: float | None
    limit: str

    def to_dict(self) -> dict[str, Any]:
        return {"key": self.key, "ok": self.ok, "value": self.value, "limit": self.limit}


@dataclass
class FitResult:
    """Result of ``fit``; ``to_dict`` gives the JSON shape for the later websocket / dialog."""

    building: Building | None
    stderr: dict[str, float | None] = field(default_factory=dict)
    tau_range: tuple[float | None, float | None] = (None, None)
    fit: dict[str, float] = field(default_factory=dict)
    validation: dict[str, Any] = field(default_factory=dict)
    checks: list[Check] = field(default_factory=list)
    arx: dict[str, float] | None = None
    series: dict[str, Any] = field(default_factory=dict)
    warnings: list[str] = field(default_factory=list)

    @property
    def accepted(self) -> bool:
        """Good enough for the optimiser: at EVERY validation horizon the RMSE beats persistence
        (``ACCEPT_VS_PERSISTENCE``) and stays under ``accept_limit(h)``."""
        v = self.validation
        if self.building is None or self.fit.get("tau_edge"):
            return False
        hs = v.get("horizons") or ([24.0] if "rmse24" in v else [])
        if not hs:
            return False
        for h in hs:
            k = f"{h:g}"
            r = v.get(f"rmse_{k}", v.get("rmse24") if h == 24 else None)
            p = v.get(f"persistence_{k}", v.get("persistence24") if h == 24 else None)
            if r is None or p is None or r > accept_limit(h) or r > ACCEPT_VS_PERSISTENCE * p:
                return False
        return True

    def to_dict(self) -> dict[str, Any]:
        return {
            "params": self.building.to_dict() if self.building else None,
            "stderr": self.stderr,
            "tau_range": list(self.tau_range),
            "fit": self.fit,
            "validation": self.validation,
            "checks": [c.to_dict() for c in self.checks],
            "arx": self.arx,
            "accepted": self.accepted,
            "warnings": self.warnings,
            "series": self.series,
        }


def _fit_core(
    data: IdData,
    wins: Sequence[tuple[int, int]],
    q_nom_w: float,
    fixed: Mapping[str, float],
    taus: Sequence[float],
    floors: Sequence[float],
    refine_floor: bool = False,
) -> tuple[Building | None, _Candidate | None, list[_Candidate]]:
    lagged = tuple(f for f in floors if f > 0)
    best, allc = _fit_tau(
        data, wins, fixed, taus, (0.0,) if 0.0 in floors else lagged, refine_floor
    )
    if best is None:
        return None, None, []
    if 0.0 in floors and lagged:
        m2, more = _fit_tau(data, wins, fixed, taus, lagged, refine_floor)
        allc += more
        # the floor lag must earn its place: RMSE at least 10 % better than M1
        if m2 is not None and m2.gains.sse <= 0.81 * best.gains.sse:
            best = m2
    if data.gain is not None and best.gains.theta.get("k_g", 0.0) > 0:
        # the slow gain term must earn its place next to the fast one
        g, _ = _gram(data, wins, best.tau, best.tau_floor, best.tau_gain)
        g0 = _solve_gains(g, {**fixed, "k_g": 0.0})
        if g0.sse <= K_G_KEEP_RATIO * best.gains.sse:
            best = replace(best, gains=g0)
    th = best.gains.theta
    if th.get("k_h", 0.0) <= 0:
        return None, best, allc
    k_gf = th.get("k_gf", 0.0)
    b = Building(
        tau_h=best.tau,
        k_h=th["k_h"],
        k_s=th.get("k_s", 0.0),
        k_0=th.get("k_0", 0.0),
        q_nom_w=q_nom_w,
        tau_floor_h=best.tau_floor,
        k_g=th.get("k_g", 0.0),
        k_gf=k_gf,
        tau_gain_h=(best.tau_gain or 0.0) if k_gf > 0 else 0.0,
    )
    return b, best, allc


def _folds(valid: Sequence[bool], step_h: float) -> list[tuple[int, int]]:
    """Held-out blocks: weeks when there are at least two, else two halves of the valid span."""
    idx = [k for k, v in enumerate(valid) if v]
    if not idx:
        return []
    first, last = idx[0], idx[-1] + 1
    span = last - first
    week = int(round(168 / step_h))
    if span >= 2 * week:
        out = [(s, min(s + week, last)) for s in range(first, last, week)]
        if len(out) > 1 and out[-1][1] - out[-1][0] < week // 3:
            out[-2] = (out[-2][0], out.pop()[1])
        return out
    half = first + span // 2
    return [(first, half), (half, last)]


def validate(
    data: IdData,
    q_nom_w: float,
    tau_floor_h: float,
    fixed: Mapping[str, float] | None = None,
    taus: Sequence[float] = TAU_GRID,
    min_len: int = 48,
    horizons_h: Sequence[float] = DEFAULT_HORIZONS_H,
    stride_h: float = 6.0,
) -> dict[str, Any]:
    """Leave-one-block-out validation: fit on the rest, predict the block from measured starts.

    For every horizon in ``horizons_h``: ``rmse_<h>``, ``persistence_<h>`` ("temperature stays"),
    ``bias_<h>``, ``n_<h>`` of predictions started every ``stride_h`` inside the held-out block
    (a window needs only ``h + 1`` samples). With a gain column the predictions hold the gain at
    its value at the start (the future gain is unknown to a planner; these numbers decide the
    acceptance) and ``rmse_known_<h>`` / ``bias_known_<h>`` give the same predictions with the
    recorded future gain, for information. With 24 h among the horizons the legacy keys
    ``rmse24``, ``persistence24``, ``bias24``, ``max24``, ``n24`` and ``rmse48`` are given too.
    """
    valid = data.valid()
    folds = _folds(valid, data.step_h)
    hs = sorted({float(h) for h in horizons_h})
    legacy = 24.0 in hs
    steps = {h: int(round(h / data.step_h)) for h in hs}
    if legacy:
        steps[48.0] = 2 * steps[24.0]
    hmin, hmax = min(steps.values()), max(steps.values())
    stride = max(int(round(stride_h / data.step_h)), 1)
    err: dict[float, list[float]] = {h: [] for h in steps}
    known: dict[float, list[float]] = {h: [] for h in steps}
    per: dict[float, list[float]] = {h: [] for h in steps}
    used = 0
    for fs, fe in folds:
        train = [v and not (fs <= k < fe) for k, v in enumerate(valid)]
        wins = windows(train, min_len)
        if not wins:
            continue
        b, _, _ = _fit_core(data, wins, q_nom_w, fixed or {}, taus, (tau_floor_h,))
        if b is None:
            continue
        test = [v and fs <= k < fe for k, v in enumerate(valid)]
        runs = windows(test, hmin + 1, len(test))
        if not runs:
            continue
        used += 1
        for s, e in runs:
            for st in range(s, e - hmin, stride):
                end = min(st + hmax + 1, e)
                sim = _sim_windows(b, data, [(st, end)], hold_gain=True)[0][1]
                sim_k = _sim_windows(b, data, [(st, end)])[0][1] if data.gain is not None else None
                t_st = data.temp[st]
                assert t_st is not None
                for h, hk in steps.items():
                    if st + hk >= end:
                        continue
                    m = data.temp[st + hk]
                    assert m is not None
                    err[h].append(sim[hk] - m)
                    if sim_k is not None:
                        known[h].append(sim_k[hk] - m)
                    per[h].append(t_st - m)

    def rmse(v: Sequence[float]) -> float | None:
        return math.sqrt(sum(x * x for x in v) / len(v)) if v else None

    out: dict[str, Any] = {
        "folds": len(folds),
        "folds_used": used,
        "fold_h": (folds[0][1] - folds[0][0]) * data.step_h if folds else None,
        "horizons": hs,
    }
    for h in hs:
        k = f"{h:g}"
        eh = err[h]
        out[f"n_{k}"] = len(eh)
        out[f"rmse_{k}"] = rmse(eh)
        out[f"bias_{k}"] = sum(eh) / len(eh) if eh else None
        out[f"persistence_{k}"] = rmse(per[h])
        if data.gain is not None:
            out[f"rmse_known_{k}"] = rmse(known[h])
            out[f"bias_known_{k}"] = sum(known[h]) / len(known[h]) if known[h] else None
    if legacy:
        e24, e48 = err[24.0], err[48.0]
        out.update(
            n24=len(e24),
            rmse24=rmse(e24),
            bias24=sum(e24) / len(e24) if e24 else None,
            max24=max((abs(x) for x in e24), default=None),
            n48=len(e48),
            rmse48=rmse(e48),
            persistence24=rmse(per[24.0]),
        )
    return out


def fit(
    data: IdData,
    q_nom_w: float = 8000.0,
    fixed: Mapping[str, float] | None = None,
    taus: Sequence[float] = TAU_GRID,
    floors: Sequence[float] = FLOOR_GRID,
    min_len_h: float = 48.0,
    window_h: float = 72.0,
    do_validate: bool = True,
    refine_floor: bool = False,
    horizons_h: Sequence[float] = DEFAULT_HORIZONS_H,
    mask_falls: bool = False,
) -> FitResult:
    """Fit ``Building`` parameters; result with standard errors, checks and validation.

    ``refine_floor`` polishes the floor lag between the points of ``floors`` (golden section).
    ``mask_falls`` (only with a gain column) leaves out fast falls of the temperature that the
    gain does not explain (``fall_mask``): for the fit, the validation targets and the persistence
    alike; ``fit["masked_h"]`` / ``fit["falls"]`` report how much.
    A tau at the edge of ``taus`` adds the warning ``tau_edge`` and the fit is never accepted.

    ``fixed`` pins gains (e.g. ``{"k_s": 0.02}`` without irradiance data). Failed checks are
    warnings, not errors; ``FitResult.accepted`` tells whether the model may drive a planner.
    """
    fixed = dict(fixed or {})
    masked_steps = falls = 0
    if mask_falls and data.gain is not None:
        before = data.valid()
        fm, falls = fall_mask(data.temp, data.gain, data.step_h)
        ex = list(data.exclude) if data.exclude is not None else [False] * len(data)
        data = replace(data, exclude=[x or y for x, y in zip(ex, fm, strict=True)])
        masked_steps = sum(1 for a, v in zip(before, data.valid(), strict=True) if a and not v)
    valid = data.valid()
    min_len = max(int(round(min_len_h / data.step_h)), 3)
    wins = windows(valid, min_len, max(int(round(window_h / data.step_h)), min_len))
    res = FitResult(None)
    res.arx = arx_fit(data)
    hours = sum(e - s for s, e in wins) * data.step_h
    if not wins:
        res.warnings.append(f"no continuous valid data of at least {min_len_h:g} h")
        return res
    b, best, allc = _fit_core(data, wins, q_nom_w, fixed, taus, floors, refine_floor)
    if best is None:
        res.warnings.append("no data rows")
        return res
    if b is None:
        res.warnings.append("heating gain k_h came out as 0: heat input does not explain the data")
        return res
    res.building = b
    edge = b.tau_h <= min(taus) * (1 + TAU_EDGE_TOL) or b.tau_h >= max(taus) * (1 - TAU_EDGE_TOL)
    if edge:
        res.warnings.append(
            f"tau_edge: tau {b.tau_h:.4g} h is at the edge of the grid "
            f"{min(taus):g}..{max(taus):g} h, the fit is not accepted"
        )

    # residuals, autocorrelation-corrected effective sample size
    sims = _sim_windows(b, data, wins)
    resid: list[float] = []
    rho_num = rho_den = 0.0
    meas_series: list[float | None] = [None] * len(data)
    sim_series: list[float | None] = [None] * len(data)
    for s, sim in sims:
        prev = None
        for i, v in enumerate(sim):
            m = data.temp[s + i]
            assert m is not None
            meas_series[s + i] = m
            sim_series[s + i] = v
            if i == 0:
                continue
            r = v - m
            resid.append(r)
            if prev is not None:
                rho_num += r * prev
                rho_den += prev * prev
            prev = r
    n = len(resid)
    rho = min(max(rho_num / rho_den, 0.0), 0.99) if rho_den > 0 else 0.0
    n_eff = max(n * (1 - rho) / (1 + rho), 1.0)
    sse = sum(r * r for r in resid)
    rmse = math.sqrt(sse / n) if n else 0.0
    res.fit = {
        "rmse": rmse,
        "bias": sum(resid) / n if n else 0.0,
        "n": float(n),
        "n_eff": n_eff,
        "rho1": rho,
        "windows": float(len(wins)),
        "hours": hours,
    }
    if edge:
        res.fit["tau_edge"] = 1.0
    if data.gain is not None:
        res.fit["masked_h"] = masked_steps * data.step_h
        res.fit["falls"] = float(falls)
        res.fit["k_gf"] = b.k_gf
        res.fit["tau_gain_h"] = b.tau_gain_h

    # standard errors of the free gains: sigma^2 (X'X)^-1, inflated for autocorrelation
    g, _ = _gram(data, wins, b.tau_h, b.tau_floor_h, best.tau_gain)
    free = best.gains.free
    names = GAINS_G[: len(g) - 1]
    res.stderr = {k: None for k in names}
    p = len(free) + 1 + (1 if b.tau_floor_h > 0 else 0)
    if free and n_eff > p:
        ii = [names.index(k) for k in free]
        inv = _inverse([[g[i][j] for j in ii] for i in ii])
        if inv is not None:
            sigma2 = sse / max(n - p, 1) * (n / n_eff)
            for q, k in enumerate(free):
                res.stderr[k] = math.sqrt(max(inv[q][q] * sigma2, 0.0))

    # tau interval: candidates with SSE < SSE_min * (1 + 4 / n_eff) at the chosen floor lag
    same = [c for c in allc if c.tau_floor == b.tau_floor_h and c.tau_gain == best.tau_gain]
    lim = min(c.gains.sse for c in same) * (1 + 4 / n_eff)
    inside = [c.tau for c in same if c.gains.sse <= lim]
    lo, hi = min(inside), max(inside)
    res.tau_range = (
        None if lo <= min(taus) * 1.0001 else lo,
        None if hi >= max(taus) * 0.9999 else hi,
    )

    # identifiability checks
    vk = [k for k, v in enumerate(valid) if v]
    uu = [float(data.u[k]) for k in vk]  # type: ignore[arg-type]
    tt = [float(data.temp[k]) for k in vk]  # type: ignore[arg-type]
    to = [float(data.t_out[k]) for k in vk]  # type: ignore[arg-type]
    corr = _corr(uu, to)
    day = int(round(24 / data.step_h))
    sunny = 0
    for d0 in range(0, len(data), day):
        peak = max((data.sun[k] or 0.0 for k in range(d0, min(d0 + day, len(data))) if valid[k]),
                   default=0.0)  # fmt: skip
        sunny += peak > 200
    checks = [
        Check("data_hours", hours >= 21 * 24, hours, ">= 504 h (3 weeks)"),
        Check("excitation_u", _std(uu) >= 0.15, _std(uu), "std >= 0.15"),
        Check("excitation_t", _std(tt) >= 0.2, _std(tt), "std >= 0.2 K"),
        Check("corr_u_tout", corr is None or abs(corr) < 0.9, corr, "|r| < 0.9"),
        Check("sunny_days", sunny >= 5, float(sunny), ">= 5 days with peak > 200 W/m²"),
        Check(
            "tau_bounded",
            None not in res.tau_range,
            b.tau_h,
            f"interval inside {min(taus):g}..{max(taus):g} h",
        ),
    ]
    for k in ("k_h", "k_s"):
        se, v = res.stderr.get(k), res.building.to_dict()[k]
        if k in free and se is not None and v > 0:
            checks.append(Check(f"rel_se_{k}", se / v <= 0.3, se / v, "<= 0.3"))
        elif k not in fixed:
            checks.append(Check(f"rel_se_{k}", False, None, "<= 0.3 (gain clamped at 0)"))
    res.checks = checks

    if do_validate:
        res.validation = validate(data, q_nom_w, b.tau_floor_h, fixed, taus, min_len, horizons_h)
        if not any(res.validation.get(f"n_{h:g}") for h in res.validation["horizons"]):
            res.warnings.append("no held-out data for validation")
    res.series = {"t0": data.t0, "step_h": data.step_h, "meas": meas_series, "sim": sim_series}
    return res


# ---------------------------------------------------------------- single rooms (15 min)


def fit_room(
    data: IdData,
    fixed: Mapping[str, float] | None = None,
    seed_floor: float | None = None,
    seed_tau: float | None = None,
    extra_floors: Sequence[float] = (),
    horizons_h: Sequence[float] = DEFAULT_HORIZONS_H,
    fixed_floor: float | None = None,
) -> FitResult:
    """Fit one room with floor heating from 15 min data: the floor lag is always modelled (the
    fine grid without 0, polished by golden section), ``seed_*`` (e.g. from a step test) joins the
    grids. ``fixed_floor`` (an identified step floor lag) is used as it is instead of a search.
    With a gain column the fast gain term is fitted and fast falls are masked (see ``fit``).
    Heat input ``u`` = valve level 0..1, so ``k_h`` is the temperature rise at a fully open
    valve."""
    if data.warm_h <= 0:
        data = replace(data, warm_h=ROOM_WARM_H)
    floors = {f for f in (*FLOOR_GRID_FINE, *extra_floors) if f > 0}
    if seed_floor is not None and seed_floor > 0:
        floors.add(round(seed_floor, 3))
    taus = set(TAU_GRID)
    if seed_tau is not None and seed_tau > 0:
        taus.add(round(seed_tau, 3))
    pinned = fixed_floor is not None and fixed_floor > 0
    return fit(
        data,
        q_nom_w=1.0,
        fixed=fixed,
        taus=sorted(taus),
        floors=[float(fixed_floor)] if pinned else sorted(floors),  # type: ignore[arg-type]
        refine_floor=not pinned,
        horizons_h=horizons_h,
        mask_falls=True,
    )


#: step test: the room must rise by at least this much (K) for the floor lag to count as
#: identified (sensor resolution ~0.1 K and a room that wanders about +-0.3 K without heating)
STEP_MIN_RISE_K = 0.5
#: floor lag profile of ``fit_step``: geometric grid (h); the SSE interval must stay inside it
STEP_PROFILE = tuple(0.25 * (16.0 / 0.25) ** (i / 29) for i in range(30))
#: the SSE interval of the floor lag may span at most this ratio hi / lo
STEP_MAX_RATIO = 2.0


@dataclass
class StepFit:
    """Result of ``fit_step``: ``tau_h`` only when the step data bound it. ``ok``: the floor lag
    is identified (see ``fit_step``); ``reason`` says why not, ``lo``/``hi`` is its SSE interval.
    The RMSE alone proves nothing (a flat response fits any lag)."""

    tau_floor_h: float
    tau_h: float | None
    rmse: float
    n: int
    ok: bool = False
    reason: str | None = None
    lo: float | None = None
    hi: float | None = None
    rise_k: float | None = None

    def to_dict(self) -> dict[str, Any]:
        def r(v: float | None) -> float | None:
            return None if v is None else round(v, 3)

        return {
            "tau_floor_h": self.tau_floor_h,
            "tau_h": self.tau_h,
            "rmse": self.rmse,
            "n": self.n,
            "ok": self.ok,
            "reason": self.reason,
            "lo": r(self.lo),
            "hi": r(self.hi),
            "rise_k": r(self.rise_k),
        }


def _profile_interval(
    prof: Sequence[tuple[float, float]], f_best: float, sse_best: float, lim: float
) -> tuple[float | None, float | None]:
    """Interval of the profile ``(f, sse)`` around the fitted ``f_best`` where the SSE stays
    within ``lim``. The profile grid is coarse (about 15 % per step), so the end points are the
    crossings of ``lim`` interpolated linearly in (log f, sse) between the last point inside
    and the first outside; a profile that never leaves ``lim`` reaches the grid end."""
    pts = sorted([*prof, (f_best, sse_best)])
    k = min(range(len(pts)), key=lambda i: (pts[i][1], abs(math.log(pts[i][0] / f_best))))
    if pts[k][1] > lim:
        return None, None

    def cross(step: int) -> float:
        i = k
        while 0 <= i + step < len(pts) and pts[i + step][1] <= lim:
            i += step
        j = i + step
        if not 0 <= j < len(pts):
            return pts[i][0]  # still inside at the end of the grid
        (f0, s0), (f1, s1) = pts[i], pts[j]
        w = (lim - s0) / (s1 - s0) if s1 > s0 else 0.0
        return math.exp(math.log(f0) + w * (math.log(f1) - math.log(f0)))

    return min(cross(-1), f_best), max(cross(1), f_best)


def fit_step(
    data: IdData,
    tau_hint: float,
    fixed: Mapping[str, float] | None = None,
    floors: Sequence[float] = FLOOR_GRID_FINE,
    taus: Sequence[float] = TAU_GRID,
    start: int = 0,
    gain: Series | None = None,
    fast: tuple[float, float] | None = None,
) -> StepFit | None:
    """Floor lag (and tau when identifiable) from one recorded step response.

    One window from sample ``start`` (the samples before it only warm up the floor filter, see
    ``IdData.warm_h``) to the end (no gaps allowed). The floor lag is fitted at ``tau_hint``; a
    second fit over ``taus`` only gives a tau when its SSE interval (SSE within 1 + 16/n of the
    minimum) stays inside the grid. The floor lag counts as identified (``StepFit.ok``) only when
    the rise is >= ``STEP_MIN_RISE_K``, the fitted lag is inside the ``floors`` range (not at its
    edge: the polish may overshoot the last point by 50 %) and its SSE interval over
    ``STEP_PROFILE`` is bounded at both ends with hi / lo <= ``STEP_MAX_RATIO``.
    ``None``: gap in the data, no heat gain or too few samples.

    ``gain`` (W, same length) with ``fast = (k_gf, tau_gain)`` of a room fit: the fast gain effect
    ``k_gf * lag(gain)`` is subtracted from the temperature first (a PC that switched during the
    step must not look like floor heating). Without a complete gain series, or without ``fast``,
    nothing is subtracted.
    """
    if fast is not None and fast[0] > 0 and fast[1] > 0 and gain is not None:
        if len(gain) == len(data) and all(v is not None for v in gain):
            ag = math.exp(-data.step_h / fast[1])
            x = float(gain[0]) / 1000.0  # type: ignore[arg-type]
            adj: list[float | None] = []
            for t, g in zip(data.temp, gain, strict=True):
                adj.append(None if t is None else t - fast[0] * x)
                x = ag * x + (1.0 - ag) * float(g) / 1000.0  # type: ignore[arg-type]
            data = replace(data, temp=adj, gain=None)
    n = len(data)
    if n - start < 8 or not all(data.valid()[start:]):
        return None
    wins = [(start, n)]
    fixed = dict(fixed or {})
    lagged = tuple(f for f in floors if f > 0)
    best, _ = _fit_tau(data, wins, fixed, (tau_hint,), lagged, True)
    if best is None or best.gains.theta.get("k_h", 0.0) <= 0:
        return None
    tau: float | None = None
    joint, _ = _fit_tau(data, wins, fixed, taus, lagged, True)
    if joint is not None and joint.gains.theta.get("k_h", 0.0) > 0:
        # profile of the SSE over tau at the floor lag found: bounded inside the grid = identifiable
        prof = []
        for t in taus:
            gm, _rows = _gram(data, wins, t, joint.tau_floor)
            prof.append((t, _solve_gains(gm, fixed).sse))
        lim = joint.gains.sse * (1 + 16 / max(joint.rows, 1)) + 1e-9
        inside = [t for t, sse in prof if sse <= lim]
        lo, hi = min(inside, default=0.0), max(inside, default=0.0)
        if lo > min(taus) * 1.0001 and hi < max(taus) * 0.9999 and hi / lo <= 2.0:
            tau = joint.tau
            best = joint
    rows = max(best.rows, 1)
    sf = StepFit(best.tau_floor, tau, math.sqrt(best.gains.sse / rows), rows)
    temps = [t for t in data.temp[start:] if t is not None]
    sf.rise_k = max(temps) - temps[0] if temps else 0.0
    # SSE profile over the floor lag at the tau used (same interval rule as for tau)
    prof = []
    for f in STEP_PROFILE:
        gm, _rows = _gram(data, wins, best.tau, f)
        prof.append((f, _solve_gains(gm, fixed).sse))
    lim = best.gains.sse * (1 + 16 / rows) + 1e-9
    sf.lo, sf.hi = _profile_interval(prof, best.tau_floor, best.gains.sse, lim)
    edge = max(lagged) * 0.9999 if lagged else 0.0
    if sf.rise_k < STEP_MIN_RISE_K:
        sf.reason = "rise_small"
    elif best.tau_floor >= edge or best.tau_floor <= min(lagged, default=0.0) * 1.0001:
        sf.reason = "edge"
    elif (
        sf.lo is None
        or sf.hi is None
        or sf.lo <= STEP_PROFILE[0] * 1.0001
        or sf.hi >= STEP_PROFILE[-1] * 0.9999
    ):
        sf.reason = "unbounded"
    elif sf.hi / sf.lo > STEP_MAX_RATIO:
        sf.reason = "wide"
    else:
        sf.ok = True
    return sf
