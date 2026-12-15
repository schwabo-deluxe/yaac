"""Optimum start: lead time from the room model and the next comfort start of a weekly program.
Pure functions, must not import homeassistant.

``lead_hours`` answers "how long before the arrival must the heating start so that the room is at
its setpoint": closed form without floor lag and regulator, else a short simulation with
``thermal.building_step``. An internal heat gain (a PC, appliances) raises the equilibrium by
``k_g`` K per kW; ``credit_gain`` is the cautious estimate of the gain that is held over the lead
time. ``program_state`` finds the value of a weekly program now and its
next rising edge (a switching point from 0 to a value other than 0)."""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from . import calendar as cal
from .thermal import Building, building_step

#: the target counts as unreachable when the equilibrium at full output is not this far above it
REACH_MARGIN_K = 0.2


@dataclass(frozen=True)
class Lead:
    """``hours`` until ``target - tol`` is reached (``max_h`` when it is not within ``max_h``);
    ``reachable`` False: not reachable at all or not within ``max_h``."""

    hours: float
    reachable: bool
    t_eq: float


def model_building(model: Any) -> Building | None:
    """``Building`` from a ``THERMAL_ID.MODEL`` bundle; None unless it is ok and complete."""
    if not isinstance(model, dict) or model.get("ok") is not True:
        return None

    def num(key: str) -> float | None:
        v = model.get(key)
        if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
            return None
        return float(v)

    tau, k_h, k_0 = num("tau"), num("k_h"), num("k_0")
    if tau is None or k_h is None or k_0 is None or tau <= 0 or k_h <= 0:
        return None
    return Building(
        tau_h=tau,
        k_h=k_h,
        k_s=max(num("k_s") or 0.0, 0.0),
        k_0=k_0,
        q_nom_w=1.0,
        tau_floor_h=max(num("tau_floor") or 0.0, 0.0),
        k_g=max(num("k_g") or 0.0, 0.0),
    )


def credit_gain(credited_w: float, gain_w: float | None, dt_s: float, rise_min: float) -> float:
    """The internal heat gain (W) a heating start may count on, from the measured ``gain_w``.

    Slow up, at once down: the credit follows a higher gain with the time constant ``rise_min``
    (0 = at once) and drops to a lower gain immediately, so only a gain that has been there for a
    while counts and a consumer that switches off (or a dip of its power) is never credited.
    ``None`` (not measured) gives 0."""
    if gain_w is None or not math.isfinite(gain_w) or gain_w <= 0:
        return 0.0
    if gain_w <= credited_w or rise_min <= 0:
        return gain_w
    if dt_s <= 0:
        return max(credited_w, 0.0)
    c = max(credited_w, 0.0)
    return c + (gain_w - c) * (1.0 - math.exp(-dt_s / (rise_min * 60.0)))


def lead_hours(
    b: Building,
    t_room: float,
    target: float,
    t_out: float,
    sun: float = 0.0,
    u_max: float = 1.0,
    kp_pct_k: float = 0.0,
    tol_k: float = 0.0,
    max_h: float = 6.0,
    step_min: float = 5.0,
    u_f0: float = 0.0,
    gain_kw: float = 0.0,
) -> Lead:
    """Hours of heating from ``t_room`` until ``target - tol_k``.

    Heat input ``u = u_max`` (0..1), or ``min(u_max, kp/100 * (target - T))`` with ``kp_pct_k``
    > 0 (a P regulator in %/K; the integral part is ignored: conservative). ``u_f0`` is the
    filtered heat input at the start (floor / radiator lag). ``gain_kw`` is the internal heat
    gain in kW, held over the whole lead time (acts through ``b.k_g``; 0 or ``k_g`` 0: exactly
    the result without a gain)."""
    t_eq = t_out + b.k_s * sun + b.k_0 + b.k_h * u_max
    if not (gain_kw > 0 and b.k_g > 0):
        gain_kw = 0.0
    else:
        t_eq += b.k_g * gain_kw
    goal = target - tol_k
    if t_room >= goal:
        return Lead(0.0, True, t_eq)
    if t_eq <= target + REACH_MARGIN_K:
        return Lead(max_h, False, t_eq)
    if b.tau_floor_h <= 0 and kp_pct_k <= 0:
        hours = b.tau_h * math.log((t_eq - t_room) / (t_eq - goal))
        return Lead(min(hours, max_h), hours <= max_h, t_eq)
    dt_h = max(step_min, 0.1) / 60.0
    t, u_f = t_room, u_f0
    for i in range(max(int(math.ceil(max_h / dt_h)), 1)):
        u = u_max
        if kp_pct_k > 0:
            u = min(u_max, max(kp_pct_k / 100.0 * (target - t), 0.0))
        t1, u_f = building_step(b, t, u_f, t_out, sun, u, dt_h, gain_kw)
        if t1 >= goal:
            frac = (goal - t) / (t1 - t) if t1 > t else 1.0
            hours = (i + frac) * dt_h
            return Lead(min(hours, max_h), hours <= max_h, t_eq)
        t = t1
    return Lead(max_h, False, t_eq)


def lead_from_rate(min_per_k: float, delta_k: float) -> float:
    """Fallback without a model: ``min_per_k`` minutes per K of difference -> hours."""
    return max(min_per_k * delta_k, 0.0) / 60.0


def program_state(
    points: list[cal.Point], now: float, days_ahead: int = 8
) -> tuple[float | None, float | None]:
    """``(value now, next rising edge)`` of a weekly program (``cal.parse_program``).

    Value now: the last switching point at or before ``now`` (None: none within a week back).
    Next rising edge: the first later switching point whose value is not 0 while the value before
    it is 0 (None: none within ``days_ahead`` days). ``Mo-Fr 06:30=1`` after ``22:00=0`` is one,
    a change from 1 to 2 is not."""
    if not points:
        return None, None
    start = cal.local(now).date() - timedelta(days=8)
    now_value: float | None = None
    cur: float | None = None
    for ts, v in cal.occurrences(points, start, 9 + days_ahead):
        if ts <= now:
            now_value = cur = float(v)
            continue
        if cur is not None and cur == 0 and v != 0:
            return now_value, ts
        cur = float(v)
    return now_value, None


def next_change(points: list[cal.Point], now: float, days_ahead: int = 8) -> float | None:
    """Time of the next switching point of a weekly program after ``now`` (None: none)."""
    if not points:
        return None
    start = cal.local(now).date() - timedelta(days=1)
    for ts, _v in cal.occurrences(points, start, 2 + days_ahead):
        if ts > now:
            return ts
    return None
