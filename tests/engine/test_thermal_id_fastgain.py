"""Room identification: fast internal-gain term, held-gain validation, fall mask, tau edge."""

from __future__ import annotations

import math
import random
from typing import Any

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_id as ti

from .test_thermal_id_room import STEP, step_response, synth_room

K_GF, TAU_GAIN, TAU, TAU_FLOOR = 4.0, 1.0, 60.0, 2.3


def lag(gain_w: list[float], tau_h: float) -> list[float]:
    """State (K per kW scale) of the gain lag at each index (starts at the first value)."""
    ag = math.exp(-STEP / tau_h)
    x = gain_w[0] / 1000.0
    out = []
    for g in gain_w:
        out.append(x)
        x = ag * x + (1 - ag) * g / 1000.0
    return out


def synth_fast(
    days: float = 21,
    k_gf: float = K_GF,
    tau_gain: float = TAU_GAIN,
    k_g: float = 0.0,
    tau: float = TAU,
    noise: float = 0.02,
    seed: int = 5,
    falls: tuple[int, ...] = (),
) -> ti.IdData:
    """Valve in random holds, a PC of 0 / 100 / 400 W in blocks; the PC acts through the slow
    ``k_g`` and the fast ``k_gf`` (direct offset through a lag of ``tau_gain``). ``falls``:
    sample indices of window openings (1.8 K fall in 40 min, back with a 1.5 h lag)."""
    base = synth_room(days, tau=tau, tau_floor=TAU_FLOOR, noise=0.0, seed=seed)
    rnd = random.Random(seed + 1)
    n = len(base)
    gain: list[float] = []
    pc, hold = 0.0, 0
    for _ in range(n):
        if hold <= 0:
            pc = rnd.choice([0.0, 100.0, 400.0])
            hold = int(rnd.uniform(2, 10) / STEP)
        hold -= 1
        gain.append(pc)
    b = th.Building(tau, 6.0, 0.004, 1.5, 1.0, TAU_FLOOR, k_g)
    sim = th.simulate(
        b, 20.0, base.t_out, base.sun, base.u, STEP, u_f0=base.u[0],
        gain_kw=[g / 1000 for g in gain],
    )  # fmt: skip
    fast = lag(gain, tau_gain)
    temp = [sim[k] + k_gf * fast[k] + rnd.gauss(0, noise) for k in range(n)]
    for f in falls:
        for j in range(60):
            d = -1.8 * min(j / 3.0, 1.0) if j < 3 else -1.8 * math.exp(-(j - 3) * STEP / 1.5)
            if f + j < n:
                temp[f + j] += d
    return ti.IdData(temp, base.t_out, base.sun, base.u, step_h=STEP, gain=gain)


@pytest.fixture(scope="module")
def fast_fit() -> tuple[ti.IdData, ti.FitResult]:
    d = synth_fast()
    return d, ti.fit_room(d, {}, None, None, (), (6.0, 12.0))


def test_known_truth_is_recovered(fast_fit: tuple[ti.IdData, ti.FitResult]) -> None:
    _, r = fast_fit
    b = r.building
    assert b is not None
    assert b.k_gf == pytest.approx(K_GF, rel=0.1)
    assert b.tau_gain_h == TAU_GAIN
    assert b.k_g == 0.0  # the slow term does not earn its place next to the fast one
    assert b.tau_h == pytest.approx(TAU, rel=0.25)
    assert b.tau_floor_h == pytest.approx(TAU_FLOOR, rel=0.15)
    assert "k_gf" in b.to_dict() and "tau_gain_h" in b.to_dict()
    assert r.stderr["k_gf"] is not None and ti.fast_gain_clear(b.k_gf, r.stderr["k_gf"])
    assert r.fit["k_gf"] == b.k_gf


def test_other_lag_of_the_grid_is_found() -> None:
    d = synth_fast(tau_gain=2.0, seed=8)
    r = ti.fit_room(d, {}, None, None, (), (6.0,))
    assert r.building is not None and r.building.tau_gain_h == 2.0
    assert r.building.k_gf == pytest.approx(K_GF, rel=0.15)


def test_slow_gain_term_is_kept_when_it_earns_its_place() -> None:
    d = synth_fast(k_gf=0.0, k_g=3.0, seed=9)
    r = ti.fit_room(d, {}, None, None, (), (6.0,))
    assert r.building is not None
    assert r.building.k_g == pytest.approx(3.0, rel=0.15)
    assert r.building.k_gf == 0.0 and "k_gf" not in r.building.to_dict()


def test_validation_holds_the_gain_and_reports_the_known_future(
    fast_fit: tuple[ti.IdData, ti.FitResult],
) -> None:
    d, r = fast_fit
    v = r.validation
    for h in ("6", "12"):
        assert v[f"rmse_known_{h}"] < 0.1  # the model is right when the future gain is known
        assert v[f"rmse_{h}"] > 3 * v[f"rmse_known_{h}"]  # a held gain cannot foresee switching
        assert v[f"persistence_{h}"] > 0
    # decided on the held numbers, not the known ones
    held_ok = {
        "horizons": [6.0],
        "rmse_6": 0.5,
        "persistence_6": 0.6,
        "rmse_known_6": 0.05,
    }
    assert not ti.FitResult(r.building, validation=held_ok).accepted


def test_held_window_equals_a_simulation_with_the_start_gain() -> None:
    d = synth_fast(days=6)
    b = th.Building(TAU, 6.0, 0.004, 1.5, 1.0, TAU_FLOOR, 0.0, K_GF, TAU_GAIN)
    s, e = 300, 340
    assert len(set(d.gain[s:e])) > 1  # type: ignore[index]
    held = ti._sim_windows(b, d, [(s, e)], hold_gain=True)[0][1]
    flat = list(d.gain)  # type: ignore[arg-type]
    flat[s : e - 1] = [d.gain[s]] * (e - 1 - s)  # type: ignore[index]
    d2 = ti.IdData(d.temp, d.t_out, d.sun, d.u, step_h=STEP, gain=flat)
    assert held == pytest.approx(ti._sim_windows(b, d2, [(s, e)])[0][1])
    known = ti._sim_windows(b, d, [(s, e)])[0][1]
    assert known != pytest.approx(held)


def test_fall_mask_masks_unexplained_falls_only() -> None:
    n = 120
    temp: list[float | None] = [20.0] * n
    gain: list[float | None] = [0.0] * n
    for k in range(40, n):  # window opening: 1.2 K within an hour, no gain change
        temp[k] = 20.0 - min((k - 40) / 4, 1.0) * 1.2
    mask, events = ti.fall_mask(temp, gain, STEP)
    assert events == 1
    first = mask.index(True)
    assert 34 <= first <= 40  # starts about an hour before the fall is seen
    last = max(k for k, m in enumerate(mask) if m)
    assert last - first >= 4 + 12  # to 3 h after it
    assert not mask[0] and not mask[-1]
    # the same fall with the PC switched off before it: explained
    gain2: list[float | None] = [400.0] * 38 + [0.0] * (n - 38)
    assert not any(ti.fall_mask(temp, gain2, STEP)[0])
    # slow cooling (0.15 K/h), a rise and a missing value are never masked
    cool = [20.0 - 0.15 * k * STEP for k in range(n)]
    assert not any(ti.fall_mask(cool, gain, STEP)[0])
    rise = [20.0 + 0.8 * k * STEP for k in range(n)]
    assert not any(ti.fall_mask(rise, gain, STEP)[0])
    assert not any(ti.fall_mask([None] * n, gain, STEP)[0])


def test_step_test_response_is_not_masked() -> None:
    d, _ = step_response(60.0, 2.0, noise=0.02)
    mask, events = ti.fall_mask(d.temp, [250.0] * len(d), STEP)
    assert events == 0 and not any(mask)


def test_falls_are_masked_in_the_fit_and_reported() -> None:
    gain = synth_fast(seed=11).gain
    assert gain is not None
    falls: list[int] = []  # openings while the PC power stays flat (nothing explains them)
    for k in range(100, len(gain) - 80):
        if (not falls or k - falls[-1] > 300) and len(set(gain[k - 12 : k + 6])) == 1:
            falls.append(k)
        if len(falls) == 3:
            break
    d = synth_fast(falls=tuple(falls), seed=11)
    masked = ti.fit_room(d, {}, None, None, (), (6.0,))
    assert masked.fit["falls"] == 3
    assert 3 * (ti.FALL_BEFORE_H + ti.FALL_AFTER_H) <= masked.fit["masked_h"] < 60
    b = masked.building
    assert b is not None and b.k_gf == pytest.approx(K_GF, rel=0.2)
    # the validation targets and the persistence use the same mask: no start / target inside it
    plain = ti.fit(
        d, 1.0, {}, sorted(set(ti.TAU_GRID)), sorted(ti.FLOOR_GRID_FINE[1:]), refine_floor=True,
        horizons_h=(6.0,),
    )  # fmt: skip
    assert "masked_h" in plain.fit and plain.fit["masked_h"] == 0.0
    assert masked.validation["n_6"] > 0


def test_mask_only_with_a_gain_column() -> None:
    d = synth_room(14, noise=0.02)
    r = ti.fit_room(d, {}, None, None, (), (6.0,))
    assert "masked_h" not in r.fit and "k_gf" not in r.fit
    assert not any(k.startswith("rmse_known") for k in r.validation)


def test_no_gain_fit_is_numerically_the_one_before() -> None:
    d = synth_room(14, noise=0.02)
    d = ti.IdData(d.temp, d.t_out, d.sun, d.u, step_h=STEP)
    r = ti.fit_room(d, {}, None, None, (), (6.0, 12.0))
    b = r.building
    assert b is not None
    # values of the engine before the fast gain term (same data), to 1e-9
    assert (b.tau_h, b.k_h, b.k_s, b.k_0, b.tau_floor_h) == pytest.approx(
        (59.79058599136843, 6.026426571937817, 0.004073556634952236,
         1.4849631688367273, 2.4001466274871714), rel=1e-9,
    )  # fmt: skip
    assert r.validation["rmse_6"] == pytest.approx(0.027824570155476368, rel=1e-9)
    assert r.validation["rmse_12"] == pytest.approx(0.027272258048411994, rel=1e-9)
    assert r.validation["persistence_12"] == pytest.approx(0.7895812049589143, rel=1e-9)
    assert b.k_gf == 0 and r.accepted


def test_tau_at_the_grid_edge_warns_and_is_never_accepted() -> None:
    d = synth_room(21, tau=3000.0, noise=0.01)
    taus = [t for t in ti.TAU_GRID if t < 900]
    r = ti.fit(d, 1.0, {}, taus, [2.0, 2.5, 3.0], horizons_h=(6.0,))
    assert r.building is not None and r.building.tau_h >= max(taus) * 0.99
    assert any(w.startswith("tau_edge") for w in r.warnings)
    assert r.fit["tau_edge"] == 1.0 and not r.accepted
    good = {"horizons": [6.0], "rmse_6": 0.05, "persistence_6": 0.6}
    assert not ti.FitResult(r.building, fit={"tau_edge": 1.0}, validation=good).accepted
    assert ti.FitResult(r.building, fit={}, validation=good).accepted


def test_step_fit_subtracts_the_fast_gain_effect() -> None:
    d, start = step_response(60.0, 2.0, noise=0.0)
    n = len(d)
    gain = [0.0] * 30 + [500.0] * (n - 30)  # a PC switched on during the rise
    fast = lag(gain, 1.0)
    temp = [t + 3.0 * f for t, f in zip(d.temp, fast, strict=True)]
    dg = ti.IdData(temp, d.t_out, d.sun, d.u, step_h=STEP, warm_h=12.0)
    plain = ti.fit_step(dg, 60.0, {"k_s": 0.0}, start=start)
    fixed = ti.fit_step(dg, 60.0, {"k_s": 0.0}, start=start, gain=gain, fast=(3.0, 1.0))
    assert plain is not None and fixed is not None
    assert abs(fixed.tau_floor_h - 2.0) < abs(plain.tau_floor_h - 2.0)
    assert fixed.tau_floor_h == pytest.approx(2.0, rel=0.15)
    # no k_gf / incomplete gain: exactly as without
    same = ti.fit_step(dg, 60.0, {"k_s": 0.0}, start=start, gain=gain)
    assert same == plain
    gap: list[Any] = [*gain[:5], None, *gain[6:]]
    assert ti.fit_step(dg, 60.0, {"k_s": 0.0}, start=start, gain=gap, fast=(3.0, 1.0)) == plain


def test_pinned_floor_lag_is_used_as_it_is() -> None:
    d = synth_fast(days=14, seed=12)
    r = ti.fit_room(d, {}, None, None, (), (6.0,), fixed_floor=1.8)
    assert r.building is not None and r.building.tau_floor_h == 1.8
    free = ti.fit_room(d, {}, 1.8, None, (), (6.0,))  # a seed only joins the grid
    assert free.building is not None and free.building.tau_floor_h != 1.8


def test_fast_gain_clear() -> None:
    assert ti.fast_gain_clear(0.5, None) and ti.fast_gain_clear(0.5, 0.2)
    assert not ti.fast_gain_clear(0.5, 0.3) and not ti.fast_gain_clear(0.05, None)
    assert not ti.fast_gain_clear(None, None) and not ti.fast_gain_clear(0.0, 0.0)
