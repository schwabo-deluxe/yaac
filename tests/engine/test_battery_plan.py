"""Battery planner (engine.battery_plan, BATTERY_STRATEGY with PV wired): DP against brute force,
losses and wear block arbitrage, reserve, export, EV hold, §14a, fallback to the heuristic.
FakeClock; t = 0 is local midnight (UTC in the tests)."""

from __future__ import annotations

import itertools
import math
from typing import Any

import pytest

from custom_components.yaac.engine import battery as bm
from custom_components.yaac.engine import battery_plan as bp
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

# states land on the grid nodes: 10 kWh, 0..100 % in 2.5 % = 250 Wh steps, lossless
EXACT = bm.Battery(10.0, 0.0, 100.0, 0.0, 2500.0, 2500.0, 1.0, 0.0)


def problem(
    prices: list[float],
    net: list[float],
    bat: bm.Battery = EXACT,
    **kw: Any,
) -> bp.Problem:
    n = len(prices)
    st = sl.Stages(0.0, (3600,) * n)
    load = {"t0": 0, "step": 3600, "v": [max(x, 0.0) for x in net]}
    pv = {"t0": 0, "step": 3600, "v": [max(-x, 0.0) for x in net]}
    feed = kw.pop("feed_in", 8.0)
    cap = kw.pop("cap_w", None)
    led = sl.build(st, {"t0": 0, "step": 3600, "v": prices}, pv, load, None, feed, cap)
    return bp.Problem(led, bat, **kw)


def brute(pr: bp.Problem, soc0: float) -> float:
    worth = bp.value_per_pct(pr)
    best = math.inf
    n = len(pr.led.stages)
    for seq in itertools.product(range(bp.actions(pr)), repeat=n):
        soc, total, prev = soc0, 0.0, None
        for k, a in enumerate(seq):
            if not bp.allowed(pr, k, a):
                total = math.inf
                break
            soc, c, _ = bp.step(pr, k, soc, a)
            total += c + (pr.switch_ct if prev is not None and a != prev else 0.0)
            prev = a
        total -= max(soc - pr.bat.soc_floor, 0.0) * worth
        best = min(best, total)
    return best


def plan_total(pr: bp.Problem, soc0: float) -> float:
    pol = bp.solve(pr)
    cs = bp.course(pol, pr, soc0, None)
    return cs.cost - max(cs.soc[-1] - pr.bat.soc_floor, 0.0) * bp.value_per_pct(pr)


def test_dp_matches_brute_force_on_8_stages() -> None:
    prices = [10, 30, 5, 40, 40, 12, 35, 20]
    net = [500, 1000, -2000, 1500, 2500, -1000, 2000, 750]
    pr = problem(prices, net, grid_ok=True, switch_ct=1.0)
    assert plan_total(pr, 50.0) == pytest.approx(brute(pr, 50.0), abs=1e-6)
    pr2 = problem(prices, net, grid_ok=False, allow_export=True, cycle_ct=2.0)
    assert plan_total(pr2, 20.0) == pytest.approx(brute(pr2, 20.0), abs=1e-6)


def test_losses_and_wear_block_small_spreads() -> None:
    bat = bm.Battery(10.0, 10.0, 100.0, 0.0, 3000.0, 3000.0, 0.9, 0.0)
    prices = [20, 20, 25, 25, 25, 25, 20, 20]
    net = [400] * 8
    pr = problem(prices, net, bat, grid_ok=True, cycle_ct=4.0)
    cs = bp.course(bp.solve(pr), pr, 10.0, None)
    assert bm.GRID_CHARGE not in cs.modes
    # a big spread pays
    pr2 = problem([5, 5, 50, 50, 50, 50, 50, 50], net, bat, grid_ok=True, cycle_ct=4.0)
    cs2 = bp.course(bp.solve(pr2), pr2, 10.0, None)
    assert cs2.modes[0] == bm.GRID_CHARGE
    assert cs2.saving > 0


def test_reserve_is_kept() -> None:
    bat = bm.Battery(10.0, 10.0, 100.0, 30.0, 3000.0, 3000.0, 0.9, 0.0)
    pr = problem([40] * 8, [2000] * 8, bat)
    cs = bp.course(bp.solve(pr), pr, 60.0, None)
    assert min(cs.soc) >= 30.0 - 1e-6


def test_export_only_when_allowed() -> None:
    prices = [10] * 4 + [60] * 4
    net = [0] * 8
    pr = problem(prices, net, feed_in=50.0)
    assert bm.EXPORT not in bp.course(bp.solve(pr), pr, 90.0, None).modes
    pr2 = problem(prices, net, allow_export=True, feed_in=50.0)
    cs = bp.course(bp.solve(pr2), pr2, 90.0, None)
    assert bm.EXPORT in cs.modes


def test_ev_hold_stops_discharging() -> None:
    hold = (False, True, True, False, False, False, False, False)
    pr = problem([30] * 8, [3000] * 8, hold=hold)
    cs = bp.course(bp.solve(pr), pr, 80.0, None)
    assert cs.p_w[1] >= 0 and cs.p_w[2] >= 0
    assert cs.p_w[0] < 0  # discharges outside the hold
    pr2 = problem([30] * 8, [3000] * 8, hold=hold, ev_from_battery=True)
    assert bp.course(bp.solve(pr2), pr2, 80.0, None).p_w[1] < 0


def test_limit_caps_grid_charging() -> None:
    pr = problem([5] + [50] * 7, [0] * 8, grid_ok=True, p_grid_w=1000.0)
    cs = bp.course(bp.solve(pr), pr, 0.0, None)
    assert cs.modes[0] == bm.GRID_CHARGE
    assert cs.p_w[0] == pytest.approx(1000.0)


def test_hold_flags_from_used() -> None:
    st = sl.Stages(0.0, (900, 900, 3600))
    used = {"t0": 0, "step": 900, "v": [0] * 6, "hold": [0, 1, 0, 0, 1, 0]}
    assert bp.hold_flags(used, st) == (False, True, True)
    assert bp.hold_flags(None, st) == (False, False, False)


# --- the block -------------------------------------------------------------------------------

PRICES = {"t0": 0, "step": 3600, "v": [10, 10, 40, 40, 40, 40] + [20] * 42}
PV = {"t0": 0, "step": 3600, "v": [0.0] * 8 + [3000.0] * 8 + [0.0] * 32}
GRID = {"mispel": "delimitation", "mode_hold_min": 15}


def strat(params: dict[str, Any] | None = None, pv: Any = PV, **start: Any) -> Rig:
    blocks: list[Any] = [
        ("soc", "IN_REAL"),
        ("lim", "IN_BOOL"),
        ("s", "BATTERY_STRATEGY", {"LOAD": 1000, "PRICES": PRICES, "PV": pv, **(params or {})}),
    ]
    p = plan(blocks, ["soc.OUT>s.SOC", "lim.OUT>s.LIMIT"])
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"lim": False, "soc": 10.0, **start})
    return r


def s(r: Rig, port: str) -> Any:
    return r.out("s", port)


def test_block_plans_with_pv_and_falls_back_without() -> None:
    r = strat(GRID)
    assert s(r, "WHY").startswith("plan:")
    assert s(r, "MODE") == 1  # cheap hours before the 40 ct peak
    assert s(r, "CHARGE") is True
    assert s(r, "TARGET_SOC") > 10
    assert s(r, "SAVING") > 0
    pl = s(r, "PLAN")
    assert pl["n"] == [32, 28]
    assert len(pl["s"]) == len(pl["a"]) + 1
    assert s(r, "USED")["step"] == 900
    r2 = strat(GRID, pv=None)
    assert s(r2, "WHY").startswith("rule:")
    assert s(r2, "PLAN") is None


def test_block_exclusive_mispel_never_grid_charges() -> None:
    r = strat()
    assert s(r, "MODE") != 1
    for _ in range(8):
        r.clock.advance(900)
        assert s(r, "MODE") != 1


def test_block_limit_and_no_soc() -> None:
    # 50 W of grid charging is not worth a cycle: the plan leaves it
    r = strat({**GRID, "LIMIT_W": 50.0}, lim=True)
    assert s(r, "MODE") != 1
    assert s(r, "P_SET") == 0
    r1 = strat({**GRID, "LIMIT_W": 1000.0}, lim=True)
    assert s(r1, "MODE") == 1
    assert s(r1, "P_SET") == 1000
    r2 = strat(GRID, soc=-1.0)
    assert s(r2, "VALID") is False


def test_block_replans_when_soc_jumps() -> None:
    r = strat(GRID)
    before = s(r, "PLAN")["s"][0]
    r.set(soc=95.0)
    assert s(r, "PLAN")["s"][0] == pytest.approx(95.0)
    assert before == pytest.approx(10.0)
    # the plan wants no more grid charging, the running mode keeps its minimum time
    assert s(r, "WHY") == "mode_hold"
    r.clock.advance(15 * 60 + 1)
    assert s(r, "MODE") != 1
