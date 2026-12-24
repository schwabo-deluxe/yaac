"""Room identification at 15 min: fine floor grid, floor-lag refinement, warm-up, step fit."""

from __future__ import annotations

import math
import random

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_id as tid

STEP = 0.25


def synth_room(
    days: float = 28,
    tau: float = 60.0,
    tau_floor: float = 2.3,
    noise: float = 0.0,
    seed: int = 1,
    warm_h: float = 0.0,
) -> tid.IdData:
    """Open-loop valve (random holds of 1..6 h) on a room with floor lag, sampled every 15 min."""
    rnd = random.Random(seed)
    n = int(days * 24 / STEP)
    b = th.Building(tau_h=tau, k_h=6.0, k_s=0.004, k_0=1.5, q_nom_w=1.0, tau_floor_h=tau_floor)
    to = [
        5 + 4 * math.sin(2 * math.pi * (k * STEP - 14) / 24) + 3 * math.sin(k * STEP / 19)
        for k in range(n)
    ]
    sun = [
        max(0.0, 400 * math.sin(2 * math.pi * (k * STEP - 6) / 24))
        * (0.3 + 0.7 * math.sin(k * STEP / 37) ** 2)
        for k in range(n)
    ]
    u: list[float] = []
    level, hold = 0.0, 0
    for _ in range(n):
        if hold <= 0:
            level = rnd.choice([0, 0, 0.3, 0.6, 1.0])
            hold = int(rnd.uniform(1, 6) / STEP)
        hold -= 1
        u.append(level)
    sim = th.simulate(b, 20.0, to, sun, u, STEP, u_f0=u[0])
    temp = [v + rnd.gauss(0, noise) for v in sim[:n]]
    return tid.IdData(temp, to, sun, u, step_h=STEP, warm_h=warm_h)


def test_fine_floor_grid_and_default_grid_unchanged() -> None:
    assert tid.FLOOR_GRID_FINE == (0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 6.0)
    assert tid.FLOOR_GRID == (0.0, 1.0, 2.0, 3.0, 4.0, 6.0, 8.0)  # 1 h behaviour unchanged


def test_warm_up_matches_simulation_of_the_whole_series() -> None:
    d = synth_room(days=3, tau_floor=3.0, warm_h=12.0)
    # filtered input at index 200 = the filter run from the start of the series
    af = math.exp(-STEP / 3.0)
    uf = d.u[0]
    for k in range(200):
        uf = d.u[k] + (uf - d.u[k]) * af
    # warm_h 12 h = 48 samples of history: the start-up error decays by af**48
    assert abs(d.uf0(200, 3.0) - uf) <= abs(uf - d.u[0]) * af**48 + 1e-9
    d0 = tid.IdData(d.temp, d.t_out, d.sun, d.u, step_h=STEP)
    assert d0.uf0(200, 3.0) == d0.u[200]  # without warm_h: the old assumption


def test_floor_lag_between_grid_points_is_recovered_at_15_min() -> None:
    for true in (1.2, 2.3, 3.4):
        d = synth_room(tau_floor=true, warm_h=tid.ROOM_WARM_H)
        res = tid.fit_room(d)
        assert res.building is not None and res.accepted
        assert abs(res.building.tau_floor_h - true) <= 0.05 * true + 0.02
        assert abs(res.building.tau_h - 60.0) <= 3.0


def test_floor_lag_with_sensor_noise() -> None:
    d = synth_room(tau_floor=2.7, noise=0.03, seed=5)
    res = tid.fit_room(d)
    assert res.building is not None and res.accepted
    assert abs(res.building.tau_floor_h - 2.7) <= 0.25 * 2.7
    assert abs(res.building.tau_h - 60.0) <= 0.1 * 60.0


def test_without_refinement_the_floor_lag_sticks_to_the_grid() -> None:
    d = synth_room(tau_floor=2.3, warm_h=tid.ROOM_WARM_H)
    res = tid.fit(d, q_nom_w=1.0, floors=tid.FLOOR_GRID_FINE, refine_floor=False)
    assert res.building is not None
    assert res.building.tau_floor_h in tid.FLOOR_GRID_FINE


def test_seed_joins_the_grids() -> None:
    d = synth_room(tau_floor=2.3, warm_h=tid.ROOM_WARM_H, days=14)
    res = tid.fit_room(d, seed_floor=2.3, seed_tau=60.0)
    assert res.building is not None
    assert abs(res.building.tau_floor_h - 2.3) < 0.02


def step_response(
    tau: float, tau_floor: float, noise: float = 0.0, seed: int = 3
) -> tuple[tid.IdData, int]:
    """6 h quiet (valve 0), 2 h valve open, 8 h closed; returns the data and the fit start."""
    rnd = random.Random(seed)
    pre, heat, cool = 24, 8, 32
    n = pre + heat + cool
    b = th.Building(tau_h=tau, k_h=12.0, k_s=0.004, k_0=1.5, q_nom_w=1.0, tau_floor_h=tau_floor)
    u = [0.0] * pre + [1.0] * heat + [0.0] * cool
    to = [3.0] * n
    sim = th.simulate(b, 4.5, to, [0.0] * n, u, STEP, u_f0=0.0)
    temp = [round(v + rnd.gauss(0, noise), 2) for v in sim[:n]]
    return tid.IdData(temp, to, [0.0] * n, u, step_h=STEP, warm_h=12.0), pre - 4


def test_step_fit_gives_the_floor_lag_even_with_a_wrong_tau_hint() -> None:
    for tau, tf, noise in ((60.0, 1.5, 0.0), (60.0, 2.5, 0.03), (120.0, 1.0, 0.03)):
        d, start = step_response(tau, tf, noise)
        for hint in (0.7, 1.0, 1.4):
            r = tid.fit_step(d, tau * hint, {"k_s": 0.0}, start=start)
            assert r is not None
            assert abs(r.tau_floor_h - tf) <= 0.15 * tf + 0.05, (tau, tf, hint, r)
            assert r.tau_h is None  # 10 h of data do not bound a tau of days


def test_step_fit_needs_complete_data() -> None:
    d, start = step_response(60.0, 2.0)
    d.temp[start + 5] = None  # type: ignore[index]
    assert tid.fit_step(d, 60.0, start=start) is None
    assert (
        tid.fit_step(tid.IdData([20.0] * 4, [3.0] * 4, [0.0] * 4, [0.0] * 4, step_h=STEP), 60.0)
        is None
    )


def test_fit_runtime_28_days_15_min_is_a_few_seconds() -> None:
    """Pure Python: 2688 samples; stays below 10 s even on a slow machine (about 1 s here)."""
    import time

    d = synth_room(tau_floor=2.0, noise=0.02)
    t = time.perf_counter()
    tid.fit_room(d)
    assert time.perf_counter() - t < 10.0


# ------------------------------------------------------------------ identified floor lag


def _step(
    k_h: float, tau_floor: float, noise: float, drift: float = 0.0, heat: int = 8, seed: int = 4
) -> tuple[tid.IdData, int]:
    rnd = random.Random(seed)
    pre, cool = 24, 32
    n = pre + heat + cool
    b = th.Building(tau_h=60.0, k_h=k_h, k_s=0.004, k_0=1.5, q_nom_w=1.0, tau_floor_h=tau_floor)
    u = [0.0] * pre + [1.0] * heat + [0.0] * cool
    to = [3.0] * n
    sim = th.simulate(b, 4.5, to, [0.0] * n, u, STEP, u_f0=0.0)
    temp = [round(v + drift * k * STEP + rnd.gauss(0, noise), 2) for k, v in enumerate(sim[:n])]
    return tid.IdData(temp, to, [0.0] * n, u, step_h=STEP, warm_h=12.0), pre - 4


def test_small_noisy_step_with_drift_is_not_identified() -> None:
    d, start = _step(k_h=2.0, tau_floor=2.0, noise=0.08, drift=-0.03)
    r = tid.fit_step(d, 60.0, {"k_s": 0.0}, start=start)
    assert r is not None
    assert r.rise_k < tid.STEP_MIN_RISE_K and r.ok is False and r.reason is not None


def test_clean_large_step_identifies_the_floor_lag() -> None:
    d, start = _step(k_h=12.0, tau_floor=2.0, noise=0.02, heat=16)
    r = tid.fit_step(d, 60.0, {"k_s": 0.0}, start=start)
    assert r is not None and r.ok is True, r
    assert abs(r.tau_floor_h - 2.0) <= 0.3
    assert r.lo is not None and r.hi is not None and r.hi / r.lo <= tid.STEP_MAX_RATIO
    assert r.to_dict()["reason"] is None


def test_profile_interval_interpolates_between_the_coarse_grid_points() -> None:

    grid = [0.25 * (16.0 / 0.25) ** (i / 29) for i in range(30)]  # ~15 % per step
    prof = [(f, 1.0 + math.log(f / 2.0) ** 2) for f in grid]
    lim = 1.04  # true crossings at 2 * exp(+-0.2)
    lo, hi = tid._profile_interval(prof, 2.0, 1.0, lim)
    assert lo is not None and hi is not None
    assert lo == pytest.approx(2.0 * math.exp(-0.2), rel=0.03)
    assert hi == pytest.approx(2.0 * math.exp(0.2), rel=0.03)
    # a profile that never rises above the limit reaches the grid ends
    lo, hi = tid._profile_interval([(f, 1.0) for f in grid], 2.0, 1.0, lim)
    assert lo == grid[0] and hi == grid[-1]


def test_step_interval_is_not_collapsed_onto_the_fit() -> None:
    d, start = _step(k_h=12.0, tau_floor=2.0, noise=0.02, heat=16)
    r = tid.fit_step(d, 60.0, {"k_s": 0.0}, start=start)
    assert r is not None and r.lo is not None and r.hi is not None
    assert r.lo < r.tau_floor_h < r.hi
    # about one grid step (15 %) or more on each side is not a point interval
    assert r.hi / r.lo > 1.1


def test_floor_lag_at_the_grid_edge_is_never_identified() -> None:
    d, start = _step(k_h=40.0, tau_floor=9.0, noise=0.0, heat=16)
    r = tid.fit_step(d, 60.0, {"k_s": 0.0}, start=start)
    assert r is not None and r.ok is False
    assert r.reason in ("edge", "unbounded", "wide")


# ------------------------------------------------------------------ validation horizons


def test_parse_horizons() -> None:
    assert tid.parse_horizons("6,12") == (6.0, 12.0)
    assert tid.parse_horizons(" 12 ; 6 6") == (6.0, 12.0)
    assert tid.parse_horizons([24, 6]) == (6.0, 24.0)
    for bad in ("", "x", "0.5", "49", None, True, "6,,x"):
        assert tid.parse_horizons(bad) is None, bad


def test_validate_gives_keys_per_horizon() -> None:
    d = synth_room(days=14, noise=0.02)
    v = tid.validate(d, 1.0, 2.3, {"k_s": 0.004}, horizons_h=(6, 12))
    assert v["horizons"] == [6.0, 12.0]
    for k in ("6", "12"):
        assert v[f"n_{k}"] > 20 and v[f"rmse_{k}"] < 0.3
        assert v[f"persistence_{k}"] > v[f"rmse_{k}"] and v[f"bias_{k}"] is not None
    assert v["n_6"] >= v["n_12"] and "rmse24" not in v
    v24 = tid.validate(d, 1.0, 2.3, {"k_s": 0.004}, horizons_h=(12, 24))
    assert v24["rmse_24"] == v24["rmse24"] and v24["n48"] >= 0


def _res(val: dict) -> tid.FitResult:
    return tid.FitResult(th.Building(60.0, 5.0, 0.0, 1.0, 1.0, 2.0), validation=val)


def test_accepted_needs_every_horizon() -> None:
    good = {"horizons": [6.0, 12.0], "rmse_6": 0.1, "persistence_6": 0.4,
            "rmse_12": 0.2, "persistence_12": 0.5}  # fmt: skip
    assert _res(good).accepted
    assert not _res({**good, "rmse_12": 0.4}).accepted  # above the 12 h limit (~0.35 K)
    assert not _res({**good, "rmse_6": 0.28}).accepted  # above the 6 h limit (0.25 K)
    assert not _res({**good, "rmse_6": 0.3, "persistence_6": 0.35}).accepted  # vs persistence
    assert not _res({**good, "rmse_12": None}).accepted
    assert tid.accept_limit(6) < tid.accept_limit(12) < tid.accept_limit(24) == 0.5
    # legacy validation (only 24 h keys)
    assert _res({"rmse24": 0.3, "persistence24": 0.6}).accepted
    assert not _res({"rmse24": 0.45, "persistence24": 0.6}).accepted
