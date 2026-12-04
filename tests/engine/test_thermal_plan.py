"""Heat-pump schedule (engine/thermal_plan.py): forward DP with exact states."""

from __future__ import annotations

import itertools
import math
import time
from typing import Any

import pytest

from custom_components.yaac.engine import dp
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_plan as tp
from custom_components.yaac.engine.sg_rules import SgRules
from custom_components.yaac.engine.thermal import BOOST, FORCE, LOCK, NORMAL

T0 = 1_780_000_000 - 1_780_000_000 % 86400  # a UTC midnight
MODEL = th.Model(th.Building(100.0, 40.0), th.HeatPump())
FREE = SgRules(0.0, 0.0, 1440.0, 0.0, 1440.0)  # no SG timing rules


def peak_price(t: float) -> float:
    """Cheap night 01-05, cheaper noon 11-15, evening peak 17-21, else 30 ct."""
    h = ((t - T0) / 3600) % 24
    if 17 <= h < 21:
        return 45.0
    if 1 <= h < 5:
        return 18.0
    if 11 <= h < 15:
        return 22.0
    return 30.0


def price_series(fn: Any, hours: int = 48) -> dict[str, Any]:
    return {"t0": T0, "step": 900, "v": [fn(T0 + 900 * i) for i in range(4 * hours)]}


def problem(
    prices: dict[str, Any] | None,
    *,
    st: sl.Stages | None = None,
    x0: tuple[float, float, float] = (21.0, 0.0, 48.0),
    t_out: float = 0.0,
    pv: dict[str, Any] | None = None,
    model: th.Model = MODEL,
    led_kw: dict[str, Any] | None = None,
    **kw: Any,
) -> tp.Problem:
    st = st or sl.stages(T0)
    led = sl.build(st, prices, pv=pv, load=300.0, feed_in=8.0, **(led_kw or {}))
    n = len(st)
    draw = tuple(
        th.draw_wh(model.hp, int(((s - T0) / 3600) % 24), st.hours(k))
        for k, s in enumerate(st.starts)
    )
    return tp.Problem(
        led, model, (t_out,) * n, (0.0,) * n, (21.0,) * n, draw, x0, **kw
    )  # fmt: skip


def lo_band(p: tp.Problem) -> float:
    return 21.0 - p.settings.comfort_low_k


# --- the bug this module fixes ---------------------------------------------------------------


def test_grid_dp_with_interpolation_locks_where_the_exact_plan_does_not() -> None:
    """The backward DP on a 0.25 K / 3 K grid (``dp.solve``) sees the slow drift of a locked
    house only as a fraction of a cell (and the floor lag not at all) and plans long locks;
    simulated exactly, its schedule leaves the comfort band by kelvins. The forward DP keeps
    the band at a lower true cost."""
    model = th.Model(th.Building(100.0, 40.0, tau_floor_h=3.0), th.HeatPump())
    p = problem(price_series(peak_price), model=model)
    st = p.led.stages
    s = p.settings
    lam = tp.heat_values(p)
    pre = [[th.prepare_slot(model, a, d) for a in (LOCK, NORMAL, BOOST)] for d in tp._drives(p)]

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        r = pre[k][a].run(x[0], 0.0, x[1])
        money = tp._money(p.led, k, r[3], st.hours(k))
        return (r[0], r[2]), money + tp._penalty(p, k, st.hours(k), r[0], r[2])

    rooms = [19.5 + 0.25 * i for i in range(21)]
    tanks = [37.0 + 3.0 * i for i in range(9)]
    pol = dp.solve(
        len(st), [rooms, tanks], 3, step,
        lambda x: tp._terminal(p, lam, x[0], 0.0, x[1]), switch_cost=s.switch_ct,
    )  # fmt: skip
    grid_acts = [(LOCK, NORMAL, BOOST)[a] for a in dp.forward(pol, (21.0, 48.0)).actions]
    grid_plan = tp.simulate(p, grid_acts)
    plan = tp.solve(p)
    assert grid_plan.actions.count(LOCK) > plan.actions.count(LOCK) + 10
    assert min(grid_plan.t_b) < lo_band(p) - 2.0
    assert min(plan.t_b) >= lo_band(p) - 0.02
    assert plan.cost < grid_plan.cost


def test_solver_cost_equals_the_exact_simulation_of_its_schedule() -> None:
    """No interpolation: the cost the search found is the cost of re-simulating its actions."""
    p = problem(price_series(peak_price), x0=(20.83, 0.37, 45.3))
    end, _ = tp._search(p)
    assert end is not None
    seq = []
    c = end
    while c.parent is not None:
        seq.append(c.a)
        c = c.parent
    assert tp.simulate(p, seq[::-1]).cost == pytest.approx(end.cost, abs=1e-6)


# --- optimality -------------------------------------------------------------------------------


@pytest.mark.parametrize("x0", [(21.0, 0.0, 48.0), (20.6, 0.0, 44.0), (21.4, 0.0, 52.0)])
def test_matches_brute_force_on_eight_stages(x0: tuple[float, float, float]) -> None:
    """8 quarter hours, 3 actions = 6561 sequences: the search finds the optimum within 1 %."""
    st = sl.stages(T0 + 16 * 3600, fine_h=2, horizon_h=2)
    assert len(st) == 8

    def price(t: float) -> float:
        return (12.0, 40.0, 25.0, 9.0, 33.0, 50.0, 15.0, 28.0)[int((t - st.t0) // 900) % 8]

    s = tp.Settings(min_saving_ct=-1e9)
    p = problem(price_series(price), st=st, x0=x0, rules=FREE, settings=s)
    plan = tp.solve(p)
    best = min(
        tp.simulate(p, list(seq)).cost for seq in itertools.product((LOCK, NORMAL, BOOST), repeat=8)
    )
    assert plan.cost <= best + 0.01 * abs(best) + 0.1


# --- typical days -----------------------------------------------------------------------------


def test_peak_day_uses_cheap_hours_keeps_comfort_and_locks_only_when_it_pays() -> None:
    p = problem(price_series(peak_price))
    t = time.perf_counter()
    plan = tp.solve(p)
    took = time.perf_counter() - t
    print(f"thermal plan 60 stages: {took * 1000:.0f} ms, {plan.transitions} transitions")
    assert plan.why == "plan" and plan.valid
    assert plan.saving > 50.0  # ct over 36 h against all normal
    prices = list(p.led.price)
    acts = plan.actions
    boost = [prices[k] for k, a in enumerate(acts) if a == BOOST]
    lock = [prices[k] for k, a in enumerate(acts) if a == LOCK]
    assert boost and lock
    # heat is stored before dearer hours, never in the peak; locks sit at dearer prices
    assert max(boost) < max(prices)
    assert sum(boost) / len(boost) < sum(lock) / len(lock) - 5.0
    assert sum(pr <= 22.0 for pr in boost) > len(boost) / 2
    assert all(pr >= 30.0 for pr in lock)  # locks never in the cheap night or noon
    peak = [k for k, s in enumerate(p.led.stages.starts) if peak_price(s) == 45.0]
    assert all(acts[k] != BOOST for k in peak)
    assert any(acts[k] == LOCK for k in peak)
    assert min(plan.t_b) >= lo_band(p) - 0.02
    assert max(plan.t_b) <= 21.0 + p.settings.comfort_high_k + 0.02
    assert min(plan.t_w) >= MODEL.hp.dhw_min
    assert plan.transitions < 60_000
    assert took < 5.0


def test_flat_prices_without_pv_stay_normal() -> None:
    plan = tp.solve(problem(price_series(lambda t: 30.0)))
    assert plan.why == "no_gain"
    assert set(plan.actions) == {NORMAL}
    assert plan.saving == 0.0


def test_pv_surplus_is_stored_as_heat() -> None:
    """Flat 30 ct, 6 kW PV 10-15 h: boost while the surplus lasts (feed-in 8 ct), no lock
    into the expensive grid hours that would need make-up heat."""

    def pv_w(t: float) -> float:
        h = ((t - T0) / 3600) % 24
        return 6000.0 if 10 <= h < 15 else 0.0

    pv = {"t0": T0, "step": 3600, "v": [pv_w(T0 + 3600 * i) for i in range(48)]}
    p = problem(price_series(lambda t: 30.0), pv=pv)
    plan = tp.solve(p)
    assert plan.why == "plan"
    sunny = [k for k, s in enumerate(p.led.stages.starts) if pv_w(s) > 0]
    assert sum(plan.actions[k] == BOOST for k in sunny) >= len(sunny) // 2
    assert all(a != BOOST for k, a in enumerate(plan.actions) if k not in sunny)


def test_negative_price_forces_with_use_force() -> None:
    def price(t: float) -> float:
        h = ((t - T0) / 3600) % 24
        return -5.0 if 12 <= h < 14 else 30.0

    hp = th.HeatPump(force_heater_w=3000.0)
    model = th.Model(MODEL.b, hp)
    s = tp.Settings(use_force=True, force_below_ct=0.0)
    p = problem(price_series(price), model=model, settings=s)
    plan = tp.solve(p)
    neg = [k for k, st in enumerate(p.led.stages.starts) if price(st) < 0]
    assert all(plan.actions[k] == FORCE for k in neg)
    assert FORCE not in [a for k, a in enumerate(plan.actions) if k not in neg]
    without = tp.solve(problem(price_series(price), model=model))
    assert FORCE not in without.actions
    assert any(without.actions[k] == BOOST for k in neg)


def test_wider_band_never_costs_more_and_switch_cost_reduces_changes() -> None:
    prices = price_series(peak_price)
    narrow = tp.solve(problem(prices, settings=tp.Settings(comfort_low_k=0.3)))
    wide = tp.solve(problem(prices, settings=tp.Settings(comfort_low_k=1.0)))
    assert wide.cost <= narrow.cost + 1e-6

    def changes(plan: tp.Plan) -> int:
        return sum(a != b for a, b in zip(plan.actions, plan.actions[1:], strict=False))

    cheap = tp.solve(problem(prices, settings=tp.Settings(switch_ct=0.0)))
    dear = tp.solve(problem(prices, settings=tp.Settings(switch_ct=30.0)))
    assert changes(dear) < changes(cheap)


def test_import_cap_limits_the_heat_pump_power() -> None:
    p = problem(price_series(peak_price), led_kw={"cap_w": 2500.0})
    plan = tp.solve(p)
    assert max(plan.p_w) <= 2500.0 + 1e-6


def test_floor_lag_is_tracked_exactly() -> None:
    b = th.Building(100.0, 40.0, tau_floor_h=3.0)
    model = th.Model(b, th.HeatPump())
    p = problem(price_series(peak_price), model=model, x0=(21.0, 0.4, 48.0))
    plan = tp.solve(p)
    again = tp.simulate(p, plan.actions)
    assert again.t_b == plan.t_b
    assert min(plan.t_b) >= lo_band(p) - 0.05


# --- SG Ready rules ---------------------------------------------------------------------------


def _runs(actions: list[int], st: sl.Stages, state: int) -> list[float]:
    """Lengths in minutes of the runs of ``state``."""
    out: list[float] = []
    cur = 0.0
    for a, dt in zip(actions, st.dts, strict=True):
        if a == state:
            cur += dt / 60
        elif cur:
            out.append(cur)
            cur = 0.0
    if cur:
        out.append(cur)
    return out


def test_lock_limits_pause_and_boost_hold() -> None:
    rules = SgRules(hold_min=10, boost_hold_min=30, lock_max_min=60, lock_pause_min=90)
    p = problem(price_series(peak_price), rules=rules)
    plan = tp.solve(p)
    st = p.led.stages
    assert max(_runs(plan.actions, st, LOCK)) <= 60
    assert min(_runs(plan.actions, st, BOOST)[:-1] or [30]) >= 30
    # pause: after a lock at least 90 min of other states before the next lock
    gaps: list[float] = []
    cur = None
    for a, dt in zip(plan.actions, st.dts, strict=True):
        if a == LOCK:
            if cur is not None:
                gaps.append(cur)
            cur = None
        elif cur is not None or gaps or LOCK in plan.actions:
            cur = (cur or 0.0) + dt / 60
    assert all(g >= 90 for g in gaps)


def test_daily_lock_budget_and_running_state() -> None:
    p = problem(price_series(peak_price), lock_left_min=0.0, day_k=None)
    assert LOCK not in tp.solve(p).actions
    st = p.led.stages
    day_k = st.index(T0 + 86400)
    p2 = problem(price_series(peak_price), lock_left_min=0.0, day_k=day_k)
    plan = tp.solve(p2)
    assert LOCK not in plan.actions[:day_k]
    assert LOCK in plan.actions[day_k:]
    # a lock running for 110 of 120 min may not go on past the limit
    p3 = problem(price_series(peak_price), a0=LOCK, lock_s=110 * 60, t_state_s=110 * 60)
    assert tp.solve(p3).actions[0] != LOCK
    # boost started 5 min ago (hold 20): the first stage stays boost
    p4 = problem(price_series(peak_price), a0=BOOST, t_state_s=300)
    assert tp.solve(p4).actions[0] == BOOST


def test_no_data_and_determinism() -> None:
    p = problem(None)
    plan = tp.solve(p)
    assert plan.why == "no_data" and not plan.valid
    assert set(plan.actions) == {NORMAL}
    q = problem(price_series(peak_price))
    a, b = tp.solve(q), tp.solve(q)
    assert a.actions == b.actions and a.cost == b.cost
    assert not math.isnan(a.cost)


def test_only_supported_states_are_planned() -> None:
    def price(t: float) -> float:
        h = ((t - T0) / 3600) % 24
        return -5.0 if 12 <= h < 14 else 45.0 if 17 <= h < 21 else 20.0

    hp = th.HeatPump(force_heater_w=3000.0)
    model = th.Model(MODEL.b, hp)
    s = tp.Settings(use_lock=True, use_force=True, force_below_ct=0.0)
    full = tp.solve(problem(price_series(price), model=model, settings=s, rules=FREE))
    assert {LOCK, FORCE} <= set(full.actions)
    for states, banned in (
        (frozenset((1, 2, 3)), {FORCE}),
        (frozenset((2, 3, 4)), {LOCK}),
        (frozenset((2, 3)), {LOCK, FORCE}),
    ):
        rules = SgRules(0.0, 0.0, 1440.0, 0.0, 1440.0, states=states)
        plan = tp.solve(problem(price_series(price), model=model, settings=s, rules=rules))
        assert not banned & set(plan.actions), states
    # an external lock the contacts cannot show: normal (no boost) while it runs
    rules = SgRules(0.0, 0.0, 1440.0, 0.0, 1440.0, states=frozenset((2, 3)))
    plan = tp.solve(
        problem(price_series(price), model=model, settings=s, rules=rules, ext_lock_n=4)
    )
    assert plan.actions[:4] == [NORMAL] * 4


# --- lock_catchup -----------------------------------------------------------------------------


def _after_lock(mode: str, heater_w: float = 0.0) -> tuple[float, float]:
    """Money (ct) and energy (Wh) of a 2 h lock followed by normal (-5 C outside)."""
    hp = th.heat_pump_from({"lock_catchup": mode, "force_heater_w": heater_w})
    p = problem(price_series(lambda t: 30.0), model=th.Model(th.Building(100.0, 40.0), hp))
    n = len(p.led.stages)
    p = tp.Problem(p.led, p.model, (-5.0,) * n, p.sun, p.t_set, p.draw_wh, (21.0, 0.0, 48.0))
    plan = tp.simulate(p, [LOCK] * 8 + [NORMAL] * (n - 8))
    wh = sum(w * p.led.stages.hours(k) for k, w in enumerate(plan.p_w[:16]))
    return plan.money, wh


def test_lock_catchup_default_is_integrate_and_unchanged() -> None:
    assert th.HeatPump().lock_catchup == "integrate"
    assert th.heat_pump_from({}).lock_catchup == "integrate"
    assert th.heat_pump_from({"lock_catchup": "bogus"}).lock_catchup == "integrate"
    d = th.Drive(0.25, -5.0)
    m = th.Model(th.Building(100.0, 40.0), th.HeatPump())
    a = th.slot_step(m, 20.0, 0.5, 48.0, NORMAL, d)
    assert a == th.slot_step(m, 20.0, 0.5, 48.0, NORMAL, d, True)  # integrate = before
    assert a == th.prepare_slot(m, NORMAL, d).step(20.0, 0.5, 48.0)


def test_lock_catchup_modes_change_energy_after_a_two_hour_lock() -> None:
    integ = _after_lock("integrate")
    reset = _after_lock("reset")
    aux0 = _after_lock("aux_after_lock")
    aux = _after_lock("aux_after_lock", 6000.0)
    assert reset[1] < integ[1]  # no catch-up: less energy right after the lock
    assert reset[0] < integ[0]
    assert aux0 == integ  # without a heater nothing to add
    assert aux[1] >= integ[1]  # heater at COP 1 on top of the compressor
    assert aux[0] >= integ[0]
