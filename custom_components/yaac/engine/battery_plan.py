"""Battery planner: dynamic programming over the state of charge on the planner stage grid
(``BATTERY_STRATEGY`` with a PV forecast). Pure Python, must not import homeassistant.

State: the SoC on ``NODES`` grid points from the floor (minimum or reserve) to ``soc_max``.
Actions: the battery modes of ``engine.battery`` (0 auto, 1 grid charge, 2 hold, 3 no charge,
4 export with ``allow_export``). One stage: the residual of the ledger (``net_w`` = load +
TAKEN - PV) gives the battery power of the mode (``battery.target_power`` / ``limit`` /
``soc_step``), whose grid exchange costs ``slots.cost`` (lost feed-in for surplus, the price for
import, the feed-in for export) plus ``cycle_ct`` per discharged kWh (wear). Switching the mode
costs ``switch_ct``. The energy left at the end is worth the median price less the cycle cost
(times the discharge efficiency), so the plan does not empty the battery for nothing at the
horizon.

Masks: grid charging only where MiSpeL and ``grid_charge`` allow it; while an EV charges from
the grid (``hold`` stages) the battery does not discharge unless ``ev_from_battery``.
"""

from __future__ import annotations

import math
import statistics
from collections.abc import Sequence
from dataclasses import dataclass

from . import battery as bm
from . import dp
from . import slots as sl

#: SoC grid points
NODES = 41


@dataclass(frozen=True)
class Problem:
    led: sl.Ledger
    bat: bm.Battery
    grid_ok: bool = False
    allow_export: bool = False
    ev_from_battery: bool = False
    cycle_ct: float = 0.0
    switch_ct: float = 0.0
    #: per stage: an EV charges from the grid (no discharge)
    hold: tuple[bool, ...] = ()
    #: highest grid-charge power (W, §14a), None = p_charge_w
    p_grid_w: float | None = None


def grid(bat: bm.Battery) -> tuple[float, ...]:
    lo, hi = bat.soc_floor, max(bat.soc_max, bat.soc_floor)
    if hi - lo < 1e-6:
        return (lo,)
    return tuple(lo + (hi - lo) * i / (NODES - 1) for i in range(NODES))


def power(pr: Problem, k: int, soc: float, a: int) -> float:
    """Battery power (W, + charge) of mode ``a`` in stage ``k`` from ``soc``."""
    led, bat = pr.led, pr.bat
    r = led.net_w[k]
    p_set = pr.p_grid_w if a == bm.GRID_CHARGE else None
    p = bm.target_power(bat, a, r, soc, p_set)
    if a == bm.GRID_CHARGE and math.isfinite(led.cap_w[k]):
        p = min(p, max(-r, 0.0) + led.cap_w[k])
    return bm.limit(bat, p, soc, led.stages.hours(k))


def step(pr: Problem, k: int, soc: float, a: int) -> tuple[float, float, float]:
    """(SoC after the stage, cost ct, battery power W) of mode ``a``."""
    h = pr.led.stages.hours(k)
    p = power(pr, k, soc, a)
    soc2 = bm.soc_step(pr.bat, soc, p, h)
    c = sl.cost(pr.led, k, p)
    if p < 0:
        c += pr.cycle_ct * (-p) * h / 1000.0
    return soc2, c, p


def actions(pr: Problem) -> int:
    return 5 if pr.allow_export else 4


def allowed(pr: Problem, k: int, a: int) -> bool:
    if a == bm.GRID_CHARGE and not pr.grid_ok:
        return False
    held = pr.hold[k] if k < len(pr.hold) else False
    return not (held and not pr.ev_from_battery and a in (bm.AUTO, bm.NO_CHARGE, bm.EXPORT))


def value_per_pct(pr: Problem) -> float:
    """ct a stored SoC percent is worth at the horizon."""
    price = statistics.median(pr.led.price) if pr.led.price else 0.0
    return pr.bat.wh_per_pct / 1000.0 * pr.bat.eta * max(price - pr.cycle_ct, 0.0)


def solve(pr: Problem) -> dp.Policy:
    worth = value_per_pct(pr)
    floor = pr.bat.soc_floor

    def st(k: int, x: dp.State, a: int) -> tuple[dp.State, float]:
        soc2, c, _ = step(pr, k, x[0], a)
        return (soc2,), c

    return dp.solve(
        len(pr.led.stages),
        [grid(pr.bat)],
        actions(pr),
        st,
        terminal=lambda x: -max(x[0] - floor, 0.0) * worth,
        mask=lambda k, a: allowed(pr, k, a),
        switch_cost=pr.switch_ct,
    )


def first(pol: dp.Policy, pr: Problem, soc: float, mode: int | None) -> int:
    """Best mode of stage 0 from the real ``soc`` (one-step look-ahead on the policy)."""
    best, bv = bm.AUTO, math.inf
    for a in range(pol.actions):
        if not allowed(pr, 0, a):
            continue
        soc2, c, _ = step(pr, 0, soc, a)
        if c == math.inf:
            continue
        sw = pr.switch_ct if mode is not None and a != mode else 0.0
        v = c + sw + pol.value(1, (soc2,), a)
        if v < bv - 1e-9:
            best, bv = a, v
    return best


@dataclass
class Course:
    modes: list[int]
    soc: list[float]
    p_w: list[float]
    cost: float
    saving: float


def course(pol: dp.Policy, pr: Problem, soc: float, mode: int | None) -> Course:
    """The planned course from ``soc``: modes, SoC at every stage start (n + 1), battery power,
    cost (ct) and the saving against no battery (ct, the end value counted)."""
    path = dp.forward(pol, (soc,), mode)
    modes = [max(a, 0) for a in path.actions]
    socs = [x[0] for x in path.states]
    p_w = [step(pr, k, socs[k], a)[2] for k, a in enumerate(modes)]
    worth = value_per_pct(pr)
    end_gain = (socs[-1] - socs[0]) * worth
    total = math.fsum(path.costs)
    return Course(modes, socs, p_w, total, -(total - end_gain))


def planned_soc(c: Course, st: sl.Stages, now: float) -> float:
    """SoC the course expects at ``now`` (linear within the stage)."""
    k = st.index(now)
    if k is None:
        return c.soc[-1] if now >= st.end else c.soc[0]
    w = (now - st.starts[k]) / st.dts[k]
    return c.soc[k] + (c.soc[k + 1] - c.soc[k]) * w


def run_target(c: Course, k: int) -> float:
    """SoC at the end of the grid-charge run starting at stage ``k``."""
    j = k
    while j < len(c.modes) and c.modes[j] == bm.GRID_CHARGE:
        j += 1
    return c.soc[j]


def hold_flags(series: object, st: sl.Stages) -> tuple[bool, ...]:
    """Per stage: the ``hold`` flags of a USED series (EV grid charging) are set somewhere."""
    if not isinstance(series, dict) or not isinstance(series.get("hold"), Sequence):
        return (False,) * len(st)
    h = {"t0": series.get("t0"), "step": series.get("step"), "v": list(series["hold"])}
    try:
        vals = sl.resample(h, st, "max")
    except (TypeError, ValueError):
        return (False,) * len(st)
    return tuple(bool(v) for v in vals)
