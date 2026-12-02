"""Shared planner core: stages / resample / emit / ledger (engine.slots), DP (engine.dp) and the
compute hook (Block.offload, Runtime(compute=...))."""

from __future__ import annotations

import itertools
import math
import time
from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.blocks.base import Block, Inputs, Outputs, register
from custom_components.yaac.engine import dp
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import PortType

from .helpers import plan

H = 3600.0
T0 = 1_780_000_000 - 1_780_000_000 % 86400  # a UTC midnight


def series(v: list[Any], t0: float = T0, step: int = 3600) -> dict[str, Any]:
    return {"t0": t0, "step": step, "v": v}


# --- stages / resample / emit ----------------------------------------------------------------


def test_default_stages_from_a_full_hour() -> None:
    st = sl.stages(T0 + 600)
    assert st.t0 == T0
    assert len(st) == 60
    assert st.dts[:32] == (900,) * 32 and st.dts[32:] == (3600,) * 28
    assert st.end == T0 + 36 * H
    assert st.index(T0 + 8 * H + 1) == 32
    assert st.index(st.end) is None


def test_stages_from_a_quarter_hour_fill_up_to_the_full_hour() -> None:
    st = sl.stages(T0 + 1000, fine_h=1, horizon_h=3)  # from 00:15
    assert st.t0 == T0 + 900
    assert st.dts == (900,) * 7 + (3600,) * 2  # 00:15 .. 02:00 fine, then 2 hours
    assert st.end == T0 + 4 * H


def test_resample_means_and_gaps() -> None:
    st = sl.stages(T0, fine_h=1, horizon_h=3)
    s = series([10.0, 20.0, None], step=3600)
    # four quarters of hour 0 take 10, hour 1 = 20, hour 2 missing
    assert sl.resample(s, st) == [10.0] * 4 + [20.0, None]
    quarter = series([0, 4, 8, 12] * 3, step=900)
    st2 = sl.Stages(T0, (3600, 3600, 3600, 3600))
    assert sl.resample(quarter, st2) == [6.0, 6.0, 6.0, None]
    assert sl.resample(quarter, st2, "max")[:3] == [12.0] * 3
    assert sl.resample(None, st2) == [None] * 4


def test_emit_is_a_uniform_quarter_hour_series() -> None:
    st = sl.stages(T0)
    out = sl.emit(st, [1.04] * 32 + [2.0] * 28)
    assert out["t0"] == T0 and out["step"] == 900
    assert len(out["v"]) == 144
    assert out["v"][0] == 1.0 and out["v"][32] == 2.0 and out["v"][-1] == 2.0
    # what the next planner reads back is the same per stage
    assert sl.resample(out, st)[31:33] == [1.0, 2.0]
    assert len(str(out)) < 1200


# --- ledger ----------------------------------------------------------------------------------


def test_ledger_cost_surplus_grid_and_export_limit() -> None:
    st = sl.Stages(T0, (3600,))
    led = sl.build(
        st, series([30.0]), pv=series([3000.0]), load=1000.0, feed_in=8.0, export_max_w=1500
    )
    assert led.net_w == (-2000.0,) and led.assumed == ()
    # 1 kW from the surplus: export 2 kW -> 1 kW, of which only 0.5 kW earned (limit 1.5 kW)
    assert sl.cost(led, 0, 1000.0) == pytest.approx(4.0)
    # 3 kW: 2 kW surplus (only 1.5 kW of it exported -> 12 ct lost) + 1 kW grid (30 ct)
    assert sl.cost(led, 0, 3000.0) == pytest.approx(12.0 + 30.0)
    # 0.5 kW: export stays at the limit (1.5 kW), nothing lost
    assert sl.cost(led, 0, 500.0) == pytest.approx(0.0)
    # feeding in more earns nothing beyond the export limit
    assert sl.cost(led, 0, -1000.0) == pytest.approx(0.0)


def test_ledger_cap_masks_extra_import() -> None:
    st = sl.Stages(T0, (900,))
    led = sl.build(st, series([20.0]), pv=series([0.0]), load=500.0, cap_w=4200.0)
    assert sl.cost(led, 0, 4200.0) == pytest.approx(20.0 * 4.2 / 4)
    assert sl.cost(led, 0, 4300.0) == math.inf


def test_taken_adds_to_the_net_and_commit_adds_own() -> None:
    st = sl.Stages(T0, (900, 900))
    taken = series([2000.0, 0.0], step=900)
    led = sl.build(st, series([20.0]), pv=series([0.0]), taken=taken)
    assert led.net_w == (2000.0, 0.0)
    used = sl.commit(led, [1000.0, 500.0])
    assert used == {"t0": T0, "step": 900, "v": [3000.0, 500.0]}


def test_fallbacks() -> None:
    st = sl.stages(T0 + 10 * H, fine_h=2, horizon_h=24)  # 10:00 .. 10:00 tomorrow
    today = series([float(h) for h in range(24)])  # price = hour of the day
    led = sl.build(st, today, pv=series([0.0] * 48))
    assert "prices_repeated" in led.assumed and led.valid
    k = st.index(T0 + 27 * H + 1)  # 03:00 tomorrow = 03:00 today
    assert k is not None and led.price[k] == pytest.approx(3.0)
    flat = sl.build(st, None, pv=series([0.0] * 48))
    assert flat.assumed == ("flat_price",) and set(flat.price) == {sl.PRICE_FALLBACK_CT}
    none = sl.build(st, None)
    assert none.assumed == ("flat_price", "no_pv", "no_data") and not none.valid
    full = sl.build(st, series([1.0] * 48), pv=series([0.0] * 48))
    assert full.assumed == ()


def test_replan_rule() -> None:
    a = series([1000.0] * 12)
    assert not sl.changed(a, series([1050.0] * 12), T0)
    assert sl.changed(a, series([1200.0] * 12), T0)
    assert not sl.changed(None, None, T0)
    assert sl.changed(None, a, T0)
    # a change only after the next 6 h does not count
    assert not sl.changed(a, series([1000.0] * 6 + [0.0] * 6), T0)


# --- DP ------------------------------------------------------------------------------------


def _battery(prices: list[float], cap: float = 4.0) -> tuple[list[float], dp.Step]:
    """1 kWh per stage charge (a=1) / discharge (a=2) / idle; must end with >= 2 kWh."""
    grid = [float(i) for i in range(int(cap) + 1)]

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        d = (0.0, 1.0, -1.0)[a]
        soc = x[0] + d
        if soc < -1e-9 or soc > cap + 1e-9:
            return x, math.inf
        return (soc,), prices[k] * d * (0.9 if d < 0 else 1.0)

    return grid, step


def _brute(n: int, actions: int, step: dp.Step, x0: tuple[float, ...], terminal: Any,
           switch: float = 0.0, mode0: int | None = None) -> float:  # fmt: skip
    best = math.inf
    for seq in itertools.product(range(actions), repeat=n):
        x, total, mode = x0, 0.0, mode0
        for k, a in enumerate(seq):
            x, c = step(k, x, a)
            total += c + (switch if mode is not None and a != mode else 0.0)
            mode = a
            if total == math.inf:
                break
        best = min(best, total + terminal(x))
    return best


def test_dp_matches_brute_force_one_state() -> None:
    prices = [30.0, 10.0, 25.0, 5.0, 40.0, 35.0]
    grid, step = _battery(prices)

    def terminal(x: tuple[float, ...]) -> float:
        return 0.0 if x[0] >= 2 - 1e-9 else 1000.0

    for switch in (0.0, 7.0):
        pol = dp.solve(len(prices), [grid], 3, step, terminal, switch_cost=switch)
        path = dp.forward(pol, (1.0,), mode0=0)
        assert path.feasible
        brute = _brute(len(prices), 3, step, (1.0,), terminal, switch, 0)
        assert path.total + terminal(path.states[-1]) == pytest.approx(brute)
    # the plan charges in the cheap stages
    assert path.actions[1] == 1 and path.actions[3] == 1


def test_dp_matches_brute_force_two_states_and_mask() -> None:
    prices = [20.0, 5.0, 30.0, 8.0, 50.0]
    g = [0.0, 1.0, 2.0, 3.0]

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        # two stores: a=1 fills store A, a=2 store B (2 kWh), both lose 1 per stage of use
        da, db = (0.0, 1.0, 0.0)[a], (0.0, 0.0, 2.0)[a]
        xa, xb = x[0] + da, x[1] + db
        if xa > 3 or xb > 3:
            return x, math.inf
        return (xa, xb), prices[k] * (da + db)

    def mask(k: int, a: int) -> bool:
        return not (a == 2 and k == 1)  # B unavailable in stage 1

    def terminal(x: tuple[float, ...]) -> float:
        return 100.0 * max(2.0 - x[0], 0.0) + 100.0 * max(2.0 - x[1], 0.0)

    pol = dp.solve(len(prices), [g, g], 3, step, terminal, mask)
    path = dp.forward(pol, (0.0, 0.0))

    def masked(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        return (x, math.inf) if not mask(k, a) else step(k, x, a)

    brute = _brute(len(prices), 3, masked, (0.0, 0.0), terminal)
    assert path.total + terminal(path.states[-1]) == pytest.approx(brute)
    assert 2 not in path.actions[1:2]


def test_dp_interpolates_between_nodes() -> None:
    # a store filled by 0.5 per action; values between nodes interpolate linearly
    prices = [10.0, 1.0, 10.0, 1.0]

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        return (min(x[0] + 0.5 * a, 2.0),), prices[k] * 0.5 * a

    def terminal(x: tuple[float, ...]) -> float:
        return 40.0 * max(1.0 - x[0], 0.0)

    pol = dp.solve(4, [[0.0, 0.5, 1.0, 1.5, 2.0]], 2, step, terminal)
    path = dp.forward(pol, (0.0,))
    assert path.actions == [0, 1, 0, 1]
    assert path.states[-1] == (1.0,)
    assert pol.value(0, (0.25,)) == pytest.approx(
        0.5 * (pol.value(0, (0.0,)) + pol.value(0, (0.5,)))
    )


def test_dp_infeasible_is_reported() -> None:
    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        return x, math.inf

    pol = dp.solve(3, [[0.0, 1.0]], 2, step)
    path = dp.forward(pol, (0.0,))
    assert not path.feasible and path.actions == [-1, -1, -1]


def test_dp_benchmark_two_states_sixty_stages() -> None:
    """The size of a heat-pump plan (room 21 × tank 9 nodes, 3 actions, 60 stages): the work is
    bounded by stages × nodes × actions; the time is printed (pure Python, the test HA is
    10-15× slower than a dev PC) and only checked loosely."""
    st = sl.stages(T0)
    rooms = [19.0 + 0.2 * i for i in range(21)]
    tanks = [40.0 + 2.5 * i for i in range(9)]
    prices = [20.0 + 10.0 * math.sin(k / 5) for k in range(len(st))]

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        h = st.hours(k)
        room = x[0] + h * (0.3 * (a == 1) - 0.1)
        tank = x[1] + h * (4.0 * (a == 2) - 1.0)
        return (room, tank), prices[k] * h * (2.0 if a else 0.0)

    def terminal(x: tuple[float, ...]) -> float:
        return 50.0 * max(21.0 - x[0], 0.0) + 5.0 * max(45.0 - x[1], 0.0)

    t = time.perf_counter()
    pol = dp.solve(len(st), [rooms, tanks], 3, step, terminal, switch_cost=1.0)
    path = dp.forward(pol, (21.0, 50.0), mode0=0)
    took = time.perf_counter() - t
    print(f"dp 60 stages x 189 nodes x 3 actions: {took * 1000:.0f} ms")
    assert pol.transitions == len(st) * 21 * 9 * 3
    assert pol.transitions <= len(st) * 189 * 4
    assert path.feasible and len(path.actions) == 60
    assert took < 5.0


def test_dp_benchmark_real_heat_pump_step() -> None:
    """S15: the real slot model (``thermal.prepare_slot`` once per stage and action), room 21 ×
    tank 9 nodes, 4 SG states, 60 stages. Dev PC about 50 ms (was 140 ms with ``slot_step``
    per transition); checked loosely."""
    from custom_components.yaac.engine import thermal as th

    st = sl.stages(T0)
    m = th.Model(th.Building(100.0, 40.0), th.HeatPump())
    rooms = [18 + i * 0.25 for i in range(21)]
    tanks = [38 + i * 3 for i in range(9)]
    prices = [0.30 + 0.10 * math.sin(k / 5) for k in range(len(st))]
    pre = [
        [th.prepare_slot(m, a + 1, th.Drive(st.hours(k), 2.0, 0.0, 21.0, 250.0 * st.hours(k)))
         for a in range(4)]
        for k in range(len(st))
    ]  # fmt: skip

    def step(k: int, x: tuple[float, ...], a: int) -> tuple[tuple[float, ...], float]:
        r = pre[k][a].run(x[0], 0.0, x[1])
        return (r[0], r[2]), r[3] / 1000 * prices[k]

    def terminal(x: tuple[float, ...]) -> float:
        return 50.0 * max(20.5 - x[0], 0.0) + 5.0 * max(42.0 - x[1], 0.0)

    t = time.perf_counter()
    pol = dp.solve(len(st), [rooms, tanks], 4, step, terminal, switch_cost=0.01)
    path = dp.forward(pol, (21.0, 48.0), mode0=1)
    took = time.perf_counter() - t
    print(f"dp heat pump 60 stages x 189 nodes x 4 SG states: {took * 1000:.0f} ms")
    assert pol.transitions == len(st) * 189 * 4
    assert path.feasible and len(path.actions) == len(st)
    assert took < 2.0


def _choose_naive(
    q: list[list[float]], actions: int, modes: int, sc: float
) -> tuple[list[list[float]], list[list[int]]]:
    vk, bk = [], []
    for m in range(modes):
        vm, bm = [], []
        for n in range(len(q[0])):
            b, bv = -1, math.inf
            for a in range(actions):
                c = q[a][n] + (sc if modes > 1 and a != m else 0.0)
                if c < bv:
                    b, bv = a, c
            vm.append(bv)
            bm.append(b)
        vk.append(vm)
        bk.append(bm)
    return vk, bk


def test_dp_choose_matches_the_naive_mode_loop() -> None:
    """S15: best/second-best per node gives the same values and actions (ties: lowest index,
    nothing feasible: -1) as trying every action for every mode."""
    import random

    rnd = random.Random(3)
    for _ in range(500):
        actions = rnd.randint(1, 5)
        n = rnd.randint(1, 6)
        sc = rnd.choice((0.0, 1.0, 2.0))
        modes = actions if sc else 1
        pool = (math.inf, 0.0, 1.0, 2.0, 3.0)
        q = [[rnd.choice(pool) if rnd.random() < 0.6 else rnd.uniform(-2, 4) for _ in range(n)]
             for _ in range(actions)]  # fmt: skip
        assert dp._choose(q, n, actions, modes, sc) == _choose_naive(q, actions, modes, sc)


# --- compute hook ----------------------------------------------------------------------------


SOLVES: list[float] = []


@register("T_OFFLOAD")
class _Offload(Block):
    """Offloads ``IN * 2`` and outputs the latest result."""

    inputs = {"IN": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x = float(inp["IN"] or 0)
        if getattr(self, "asked", None) != x:
            self.asked = x
            self.offload(lambda: SOLVES.append(x) or x * 2, self._got)
        return {"OUT": getattr(self, "res", None)}

    def _got(self, result: Any) -> None:
        self.res = result


PL = plan([("i", "IN_REAL"), ("b", "T_OFFLOAD"), ("o", "OUT_REAL")], ["i.OUT>b.IN", "b.OUT>o.IN"])


def test_offload_without_hook_runs_inline() -> None:
    rt = Runtime(PL, FakeClock(0))
    rt.start()
    rt.set_input("i", 3.0)
    assert rt.get_output("b") == 6.0


class _Later:
    def __init__(self) -> None:
        self.jobs: list[tuple[str, Callable[[], Any], Callable[[Any], None]]] = []

    def __call__(self, bid: str, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
        self.jobs.append((bid, fn, done))

    def run(self) -> None:
        jobs, self.jobs = self.jobs, []
        for _, fn, done in jobs:
            done(fn())


def test_offload_with_hook_delivers_later_and_reruns() -> None:
    hook = _Later()
    outs: list[Any] = []
    rt = Runtime(PL, FakeClock(0), on_output=lambda bid, v: outs.append(v), compute=hook)
    rt.start()
    rt.set_input("i", 4.0)
    assert rt.get_output("b") is None and hook.jobs[-1][0] == "b"
    hook.run()
    assert rt.get_output("b") == 8.0 and rt.trigger == "compute:b"
    assert outs[-1] == 8.0


def test_offload_result_after_stop_is_dropped() -> None:
    hook = _Later()
    rt = Runtime(PL, FakeClock(0), compute=hook)
    rt.start()
    rt.set_input("i", 5.0)
    rt.stop()
    hook.run()
    assert rt.blocks["b"].__dict__.get("res") is None


def test_offload_stale_result_after_restart_is_dropped() -> None:
    """S14: a job submitted before stop must not deliver after the runtime started again."""
    hook = _Later()
    rt = Runtime(PL, FakeClock(0), compute=hook)
    rt.start()
    rt.set_input("i", 5.0)
    old = hook.jobs[:]
    rt.stop()
    rt.start()
    for _, fn, done in old:
        done(fn())
    assert rt.blocks["b"].__dict__.get("res") is None


def test_offload_one_job_per_block_coalesces_to_the_newest() -> None:
    """S14: while a job runs, newer requests wait and only the newest is submitted next."""
    hook = _Later()
    rt = Runtime(PL, FakeClock(0), compute=hook)
    rt.start()
    SOLVES.clear()
    rt.set_input("i", 1.0)
    rt.set_input("i", 2.0)
    rt.set_input("i", 3.0)
    assert len(hook.jobs) == 1
    hook.run()  # the job for 1 finishes, the one for 3 starts (2 was replaced)
    assert len(hook.jobs) == 1
    hook.run()
    assert SOLVES == [1.0, 3.0] and rt.get_output("b") == 6.0


def test_offload_exception_in_done_sets_block_error() -> None:
    """S14: a failing result handler puts the block in error instead of raising into the loop."""
    hook = _Later()
    errors: list[tuple[str, str]] = []
    rt = Runtime(
        PL, FakeClock(0), compute=hook, on_block_error=lambda bid, t: errors.append((bid, t))
    )
    rt.start()
    rt.set_input("i", 1.0)
    bid, fn, _ = hook.jobs.pop()

    def bad(_: Any) -> None:
        raise ValueError("boom")

    hook.jobs.clear()
    rt._inflight.clear()
    rt._offload(bid, fn, bad)
    hook.run()
    assert rt.status["b"] == "error" and "boom" in rt.errors["b"]
    assert errors == [("b", "ValueError: boom")]


def test_manager_keys_compute_jobs_by_plan_and_block() -> None:
    """S14: the IO sees ``plan/block`` so failure logging is per plan."""
    from custom_components.yaac.engine.manager import Manager

    seen: list[str] = []

    class IO:
        def compute(self, key: str, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
            seen.append(key)

    fake = type("M", (), {"io": IO()})()
    hook = Manager._compute_hook(fake, "plan1")  # type: ignore[arg-type]
    assert hook is not None
    hook("b", lambda: 1, lambda r: None)
    assert seen == ["plan1/b"]
