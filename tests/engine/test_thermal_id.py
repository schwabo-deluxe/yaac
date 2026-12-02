"""Identification of the building model on synthetic data with known parameters."""

from __future__ import annotations

import math
import random

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_id as tid
from custom_components.yaac.engine.thermal import Building

TRUE = Building(tau_h=80.0, k_h=30.0, k_s=0.015, k_0=2.5, q_nom_w=5000.0)


def synth(
    b: Building = TRUE,
    days: int = 42,
    noise: float = 0.05,
    sub: int = 6,
    seed: int = 1,
) -> tid.IdData:
    """Thermostat in the loop (PI on a noisy sensor, night setback), hourly means of inputs.

    Simulated at ``sub`` steps per hour; temperature sampled at the hour, inputs averaged.
    """
    rnd = random.Random(seed)
    n = days * 24
    dt = 1.0 / sub
    t, uf, integ = 20.0, 0.0, 0.3
    drift = 0.0
    temp, tout, sun, u = [], [], [], []
    cloud = 1.0
    for h in range(n):
        hod = h % 24
        if hod == 0:
            cloud = rnd.choice((0.1, 0.3, 0.6, 1.0))
            drift += rnd.gauss(0, 2.0)
            drift *= 0.8
        temp.append(t + rnd.gauss(0, noise))
        setp = 21.0 if 6 <= hod < 22 else 18.5
        acc_o = acc_s = acc_u = 0.0
        for s in range(sub):
            x = hod + s * dt
            to = 3.0 + drift + 4.0 * math.sin((x - 9) / 24 * 2 * math.pi)
            g = max(0.0, 450.0 * cloud * math.sin((x - 7) / 10 * math.pi)) if 7 <= x < 17 else 0
            meas = t + rnd.gauss(0, noise)
            e = setp - meas
            integ = min(max(integ + 0.02 * e * dt * 6, 0.0), 1.0)
            uu = min(max(0.6 * e + integ, 0.0), 1.0)
            t, uf = th.building_step(b, t, uf, to, g, uu, dt)
            acc_o += to
            acc_s += g
            acc_u += uu
        tout.append(acc_o / sub)
        sun.append(acc_s / sub)
        u.append(acc_u / sub)
    return tid.IdData(temp, tout, sun, u)


def test_grid_means_and_gaps() -> None:
    pts = [(-100.0, 1.0), (1800.0, 3.0), (3600.0, None), (7200.0, 5.0)]
    assert tid.grid_means(pts, 0.0, 3) == [2.0, None, 5.0]
    assert tid.grid_means([(5000.0, 1.0)], 0.0, 2) == [None, 1.0]
    assert tid.fill_gaps([1.0, None, None, 4.0, None]) == [1.0, 2.0, 3.0, 4.0, None]
    assert tid.fill_gaps([1.0, None, None, None, 5.0], 2)[2] is None
    assert tid.expand_exclude([0, 1, 0, 0, 0, 0], after=2) == [
        False, True, True, True, False, False,
    ]  # fmt: skip


def test_combine_and_heat_input() -> None:
    assert tid.combine([[1.0, None], [3.0, 2.0]], [1, 3]) == [2.5, None]
    assert tid.heat_input("duty", [50.0, None]) == [0.5, None]
    assert tid.heat_input("power_th", [4000.0], 8000) == [0.5]
    hp = th.heat_pump_from({"defrost_pct": 0})
    el = tid.heat_input("power_el", [1000.0], 8000, [7.0], hp)[0]
    assert el == pytest.approx(1000 * th.cop(hp, 7.0, th.flow_temp(hp, 7.0)) / 8000)
    with pytest.raises(ValueError):
        tid.heat_input("power_el", [1.0])
    with pytest.raises(ValueError):
        tid.heat_input("x", [1.0])


def test_windows() -> None:
    v = [True] * 100 + [False] + [True] * 30 + [False] + [True] * 160
    w = tid.windows(v, min_len=48, window=72)
    assert w == [(0, 100), (132, 204), (204, 292)]
    assert tid.windows([True] * 10, 48) == []


def test_solve_gains_constraints() -> None:
    # exact data -> exact recovery of the gains at the true tau (hourly-held inputs)
    rnd = random.Random(3)
    n = 400
    tout = [rnd.uniform(-5, 10) for _ in range(n)]
    sun = [rnd.choice((0.0, 0.0, 300.0)) for _ in range(n)]
    u = [rnd.random() for _ in range(n)]
    temp = th.simulate(TRUE, 20.0, tout, sun, u)[:n]
    d = tid.IdData(temp, tout, sun, u)
    g, rows = tid._gram(d, [(0, n)], TRUE.tau_h, 0.0)
    sol = tid._solve_gains(g, {})
    assert sol.theta["k_h"] == pytest.approx(TRUE.k_h, rel=1e-6)
    assert sol.theta["k_s"] == pytest.approx(TRUE.k_s, rel=1e-6)
    assert sol.theta["k_0"] == pytest.approx(TRUE.k_0, rel=1e-5)
    assert sol.sse < 1e-8
    fixed = tid._solve_gains(g, {"k_s": 0.0})
    assert fixed.theta["k_s"] == 0.0 and "k_s" not in fixed.free
    # no irradiance at all -> k_s column is zero, solved without it
    d0 = tid.IdData(temp, tout, [0.0] * n, u)
    g0, _ = tid._gram(d0, [(0, n)], TRUE.tau_h, 0.0)
    s0 = tid._solve_gains(g0, {})
    assert s0.theta["k_s"] == 0.0


def test_fit_exact_data_recovers_parameters() -> None:
    rnd = random.Random(5)
    n = 24 * 21
    tout = [5 + 5 * math.sin(k / 24 * 2 * math.pi) + rnd.gauss(0, 1) for k in range(n)]
    sun = [max(0.0, 400 * math.sin((k % 24 - 7) / 10 * math.pi)) if 7 <= k % 24 < 17 else 0.0
           for k in range(n)]  # fmt: skip
    u = [min(max(0.5 + 0.3 * math.sin(k / 37) + rnd.gauss(0, 0.1), 0), 1) for k in range(n)]
    temp = th.simulate(TRUE, 20.0, tout, sun, u)[:n]
    r = tid.fit(tid.IdData(temp, tout, sun, u), q_nom_w=5000.0, do_validate=False)
    assert r.building is not None
    assert r.building.tau_h == pytest.approx(80.0, rel=0.01)
    assert r.building.k_h == pytest.approx(30.0, rel=0.01)
    assert r.building.tau_floor_h == 0.0
    assert r.fit["rmse"] < 0.01


def test_fit_thermostat_in_loop_within_15_percent() -> None:
    d = synth()
    r = tid.fit(d, q_nom_w=5000.0)
    b = r.building
    assert b is not None, r.warnings
    assert b.tau_h == pytest.approx(TRUE.tau_h, rel=0.15)
    assert b.k_h == pytest.approx(TRUE.k_h, rel=0.15)
    assert b.k_s == pytest.approx(TRUE.k_s, rel=0.15)
    assert b.k_0 == pytest.approx(TRUE.k_0, abs=1.0)
    assert r.fit["rmse"] < 0.2
    for k in ("k_h", "k_s"):
        assert r.stderr[k] is not None and r.stderr[k] > 0
    v = r.validation
    assert v["folds"] == 6 and v["folds_used"] == 6
    assert v["rmse24"] < 0.3
    assert r.accepted
    checks = {c.key: c for c in r.checks}
    assert checks["data_hours"].ok and checks["sunny_days"].ok
    out = r.to_dict()
    assert out["params"]["tau_h"] == b.tau_h
    assert len(out["series"]["meas"]) == len(d)


def test_fit_floor_lag_detected() -> None:
    truth = Building(tau_h=60.0, k_h=30.0, k_s=0.015, k_0=2.0, q_nom_w=5000.0, tau_floor_h=4.0)
    d = synth(truth, days=28, noise=0.02, seed=2)
    r = tid.fit(d, q_nom_w=5000.0, do_validate=False)
    assert r.building is not None
    assert r.building.tau_floor_h in (3.0, 4.0, 6.0)
    assert r.building.tau_h == pytest.approx(60.0, rel=0.2)


def test_fit_short_data_is_flagged() -> None:
    d = synth(days=5)
    r = tid.fit(d, q_nom_w=5000.0)
    assert r.building is not None
    checks = {c.key: c for c in r.checks}
    assert not checks["data_hours"].ok
    assert r.validation["folds"] == 2


def test_fit_no_data_and_exclusions() -> None:
    d = synth(days=3)
    empty = tid.IdData(d.temp, d.t_out, d.sun, d.u, exclude=[True] * len(d))
    r = tid.fit(empty)
    assert r.building is None and r.warnings and not r.accepted
    with pytest.raises(ValueError):
        tid.IdData([1.0], [1.0, 2.0], [0.0], [0.0])


def test_fit_without_heating_effect() -> None:
    rnd = random.Random(9)
    n = 24 * 10
    tout = [5 + rnd.gauss(0, 3) for _ in range(n)]
    u = [rnd.random() for _ in range(n)]
    no_heat = Building(tau_h=50.0, k_h=1e-9, k_s=0.0, k_0=15.0)
    temp = th.simulate(no_heat, 20.0, tout, [0.0] * n, u)[:n]
    r = tid.fit(tid.IdData(temp, tout, [0.0] * n, u), do_validate=False)
    assert r.building is None or r.building.k_h < 0.5


def test_arx_sanity() -> None:
    d = synth(days=21, noise=0.0)
    a = tid.arx_fit(d)
    assert a is not None
    assert 20 < a["tau_h"] < 200
    assert tid.arx_fit(tid.IdData([1.0] * 5, [1.0] * 5, [0.0] * 5, [0.0] * 5)) is None
