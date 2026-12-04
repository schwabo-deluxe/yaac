"""Heat-pump schedule (SG Ready states per stage) over the planner stages (HA-free, pure Python).

Why not ``dp.solve``: the backward recursion keeps the value function on a fixed grid and
interpolates it. A heat pump changes the room by a few hundredths of a kelvin per 15-minute
stage, far less than any affordable grid step, so every stage moves the state a small fraction
of a cell and the interpolation smears it (numerical diffusion). With a 0.25 K / 3 K grid the
solver then sees locking as nearly free and plans long locks the real house cannot afford.

This module therefore runs a **forward DP with exact states**: every surviving candidate
carries its real ``(T_b, u_f, T_w)`` (floor lag included) and SG timing, computed with
``thermal.prepare_slot`` per stage and action. Candidates are merged per cell (room ×
tank × SG state × lock/pause phase); within a cell the one with the lowest *adjusted* cost
survives, ``cost − λ_b·T_b − λ_f·u_f − λ_w·T_w``, where ``λ`` is the value of stored heat (the same
weights as the terminal value). Nothing is interpolated, so small drifts add up exactly;
the cell only decides which candidates compete, and the heat-value correction makes a
slightly warmer candidate win against a slightly cheaper colder one when it is worth more.

The SG Ready rules (``sg_rules``: hold times, single lock, pause, daily lock budget, economic
lock from boost only after its hold) are applied along each candidate, so the plan needs no
projection afterwards. ``tests/engine/test_thermal_plan.py`` checks the result against brute
force and on typical days.
"""

from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field, fields
from typing import Any

from . import slots
from . import thermal as th
from .sg_rules import SgRules
from .thermal import BOOST, FORCE, LOCK, NORMAL

_INF = math.inf
#: room setpoint of the model outside the heating season: the rooms get no heat
NO_HEAT_C = -100.0
#: seasons (``season``): heating, none (hot water only), cooling
HEATING, NO_SEASON, COOLING = 1, 0, -1
#: SG timing tags beyond this many quarter hours count as "plenty" (merge)
_TAG_CAP = 8


@dataclass(frozen=True)
class Settings:
    """Planner settings (fields of the settings kind ``thermal_plan``, see ``settings_from``)."""

    comfort_low_k: float = 0.5
    comfort_high_k: float = 1.5
    #: ct per K·h outside the comfort band (room) / below ``dhw_min`` (tank)
    penalty_ct_kh: float = 200.0
    penalty_dhw_ct_kh: float = 50.0
    use_lock: bool = True
    use_force: bool = False
    force_below_ct: float = 0.0
    #: ct per change of the SG state (wear)
    switch_ct: float = 2.0
    #: below this predicted saving the plan stays all normal
    min_saving_ct: float = 5.0
    #: merge cells (K); smaller = closer to the optimum, slower
    cell_room_k: float = 0.1
    cell_dhw_k: float = 1.0


@dataclass(frozen=True)
class Problem:
    """Immutable snapshot of one planning job (safe to hand to a worker thread)."""

    led: slots.Ledger
    model: th.Model
    #: per stage: outdoor °C, irradiance W/m², room setpoint °C, DHW draw Wh
    t_out: tuple[float, ...]
    sun: tuple[float, ...]
    t_set: tuple[float, ...]
    draw_wh: tuple[float, ...]
    #: measured state: room °C, floor lag (0..1 of q_nom), tank °C
    x0: tuple[float, float, float]
    #: SG state running now and the seconds it has run
    a0: int = NORMAL
    t_state_s: float = 1e9
    #: running lock (s), pause left after the last lock (s), lock minutes left today
    lock_s: float = 0.0
    pause_s: float = 0.0
    lock_left_min: float | None = None
    #: index of the first stage of the next local day (the daily lock budget restarts), None
    day_k: int | None = None
    rules: SgRules = field(default_factory=SgRules)
    settings: Settings = field(default_factory=Settings)
    #: per stage: extra K the room may drop below the band (comfort program), () = none
    extra_low: tuple[float, ...] = ()
    #: heating season; False = hot water only (rooms get no heat, no room comfort band, no
    #: value of room heat)
    heating: bool = True
    #: the first stages under an external (utility) lock: fixed to LOCK whatever the SG rules
    #: say; their time counts into the lock run and the daily budget like an own lock
    ext_lock_n: int = 0
    #: the first stages under §14a dimming: no boost / force (``SG_READY`` refuses them); the
    #: ledger's ``cap_w`` bounds the heat pump's extra import there for boost / force only,
    #: normal operation is dimmed by the control box itself and never becomes a lock
    limit_n: int = 0


@dataclass
class Plan:
    """The schedule: SG state per stage and the predicted end-of-stage values."""

    actions: list[int]
    t_b: list[float]
    t_w: list[float]
    #: electric power of the heat pump per stage (W)
    p_w: list[float]
    #: ct over the horizon incl. penalties, switching and terminal value
    cost: float
    base_cost: float
    why: str = "plan"
    assumed: tuple[str, ...] = ()
    #: model evaluations (bounds the work instead of the wall-clock time)
    transitions: int = 0
    #: ct for the energy alone (no penalties, switching or end value)
    money: float = 0.0

    @property
    def saving(self) -> float:
        return self.base_cost - self.cost

    @property
    def valid(self) -> bool:
        return self.why in ("plan", "no_gain")


def _cop_mean(m: th.Model, t_out: Sequence[float], boost: bool, dhw: bool) -> float:
    hp = m.hp
    vals = []
    for t in t_out:
        flow = hp.dhw_set + 5.0 if dhw else th.flow_temp(hp, t, boost)
        vals.append(th.cop(hp, t, flow))
    return math.fsum(vals) / len(vals) if vals else 3.0


def heat_values(p: Problem) -> tuple[float, float, float]:
    """λ_b, λ_f, λ_w: the value of stored heat (mean price / mean COP) in ct per K of room
    temperature, per unit of floor lag (heat still in the screed, ``u_f · q_nom · tau_floor``)
    and per K of tank temperature."""
    m = p.model
    price = math.fsum(p.led.price) / len(p.led.price)
    per_wh = price / 1000.0 / _cop_mean(m, p.t_out, False, False)
    lam_b = m.b.c_wh_k * per_wh if p.heating else 0.0
    lam_f = m.b.q_nom_w * m.b.tau_floor_h * per_wh if p.heating else 0.0
    lam_w = m.hp.c_dhw_wh_k * price / 1000.0 / _cop_mean(m, p.t_out, False, True)
    return lam_b, lam_f, lam_w


def _terminal(
    p: Problem, lam: tuple[float, float, float], t_b: float, u_f: float, t_w: float
) -> float:
    """Value of the end state: stored heat above the setpoints is worth ``λ`` (negative cost)."""
    hp = p.model.hp
    return (
        -lam[0] * (t_b - p.t_set[-1]) - lam[1] * u_f - lam[2] * (t_w - (hp.dhw_set - hp.dhw_hyst))
    )


def _group(a: int) -> int:
    return BOOST if a in (BOOST, FORCE) else a


class _Cand:
    """One candidate path end (linked to its parent for the backtrack)."""

    __slots__ = (
        "a",
        "adj",
        "cost",
        "day_lock",
        "e",
        "lock_s",
        "parent",
        "pause",
        "t_b",
        "t_state",
        "t_w",
        "u_f",
    )

    def __init__(
        self,
        cost: float,
        adj: float,
        t_b: float,
        u_f: float,
        t_w: float,
        a: int,
        t_state: float,
        lock_s: float,
        pause: float,
        day_lock: float,
        parent: _Cand | None,
        e: float,
    ) -> None:
        self.cost = cost
        self.adj = adj
        self.t_b = t_b
        self.u_f = u_f
        self.t_w = t_w
        self.a = a
        self.t_state = t_state
        self.lock_s = lock_s
        self.pause = pause
        self.day_lock = day_lock
        self.parent = parent
        self.e = e


def _allowed_actions(p: Problem, k: int) -> list[int]:
    """Actions of stage ``k``; only states the heat pump supports (``rules.states``)."""
    ok = p.rules.states
    if k < p.ext_lock_n:
        # an external lock the contacts cannot show acts like §14a dimming (sg_rules)
        return [LOCK] if LOCK in ok else [NORMAL]
    s = p.settings
    out = [NORMAL] if k < p.limit_n or BOOST not in ok else [NORMAL, BOOST]
    if s.use_lock and LOCK in ok:
        out.insert(0, LOCK)
    if s.use_force and FORCE in ok and k >= p.limit_n and p.led.price[k] <= s.force_below_ct:
        out.append(FORCE)
    return out


def _drives(p: Problem) -> list[th.Drive]:
    st = p.led.stages
    return [
        th.Drive(
            st.hours(k),
            p.t_out[k],
            p.sun[k],
            p.t_set[k] if p.heating else NO_HEAT_C,
            p.draw_wh[k],
        )
        for k in range(len(st))
    ]


def _money(led: slots.Ledger, k: int, e_wh: float, dt_h: float, capped: bool = True) -> float:
    """``slots.cost`` inlined for the inner loop (``inf`` above the import cap when
    ``capped``: boost / force; normal and lock are never refused by the cap)."""
    net = led.net_w[k]
    new = net + e_wh / dt_h
    if capped and (new if new > 0 else 0.0) - (net if net > 0 else 0.0) > led.cap_w[k] + 1e-9:
        return _INF
    kwh = dt_h / 1000.0

    def m(x: float) -> float:
        if x >= 0:
            return led.price[k] * x * kwh
        return -led.feed_in[k] * min(-x, led.export_max_w) * kwh

    return m(new) - m(net)


def simulate(p: Problem, actions: Sequence[int]) -> Plan:
    """The plan of a fixed action sequence (same costs and terminal value as ``solve``)."""
    s = p.settings
    lam = heat_values(p)
    t_b, u_f, t_w = p.x0
    mode = p.a0
    cost = 0.0
    plan = Plan([], [], [], [], 0.0, 0.0)
    for k, (a, d) in enumerate(zip(actions, _drives(p), strict=True)):
        r = th.prepare_slot(p.model, a, d, mode == LOCK).run(t_b, u_f, t_w)
        t_b, u_f, t_w, e = r[0], r[1], r[2], r[3]
        money = _money(p.led, k, e, d.dt_h, a in (BOOST, FORCE))
        plan.money += money
        cost += money + _penalty(p, k, d.dt_h, t_b, t_w) + (s.switch_ct if a != mode else 0.0)
        mode = a
        plan.actions.append(a)
        plan.t_b.append(t_b)
        plan.t_w.append(t_w)
        plan.p_w.append(e / d.dt_h)
    plan.cost = cost + _terminal(p, lam, t_b, u_f, t_w)
    plan.base_cost = plan.cost
    return plan


def _penalty(p: Problem, k: int, dt: float, t_b: float, t_w: float) -> float:
    s = p.settings
    out = 0.0
    hp = p.model.hp
    if hp.c_dhw_wh_k > 0 and t_w < hp.dhw_min:
        out += s.penalty_dhw_ct_kh * dt * (hp.dhw_min - t_w)
    if not p.heating:
        return out
    lo = p.t_set[k] - s.comfort_low_k - (p.extra_low[k] if p.extra_low else 0.0)
    hi = p.t_set[k] + s.comfort_high_k
    if t_b < lo:
        out += s.penalty_ct_kh * dt * (lo - t_b)
    elif t_b > hi:
        out += s.penalty_ct_kh * dt * (t_b - hi)
    return out


def _search(p: Problem) -> tuple[_Cand | None, int]:
    """Forward DP; returns the best end candidate (terminal value included in ``cost``)."""
    s, r = p.settings, p.rules
    led = p.led
    lam = heat_values(p)
    lam_b, lam_f, lam_w = lam
    cb, cw = 1.0 / s.cell_room_k, 1.0 / max(s.cell_dhw_k, 1e-6)
    hold_n, hold_b = r.hold_min * 60.0, r.boost_hold_min * 60.0
    lock_max, pause_len = r.lock_max_min * 60.0, r.lock_pause_min * 60.0
    day_max = r.lock_day_max_min * 60.0
    day0 = 0.0 if p.lock_left_min is None else max(day_max - p.lock_left_min * 60.0, 0.0)
    t_b, u_f, t_w = p.x0
    start = _Cand(
        0.0,
        -lam_b * t_b - lam_f * u_f - lam_w * t_w,
        t_b,
        u_f,
        t_w,
        p.a0,
        p.t_state_s,
        p.lock_s if p.a0 == LOCK else 0.0,
        p.pause_s,
        day0,
        None,
        0.0,
    )
    layer = [start]
    drives = _drives(p)
    calls = 0
    for k, d in enumerate(drives):
        dt_h = d.dt_h
        dt_s = dt_h * 3600.0
        acts = _allowed_actions(p, k)
        slots_k = {a: th.prepare_slot(p.model, a, d) for a in acts}
        # the slot after a lock differs only when the heat pump setting says so
        slots_rel = (
            {a: th.prepare_slot(p.model, a, d, True) for a in acts if a != LOCK}
            if p.model.hp.lock_catchup != "integrate" and LOCK in {c.a for c in layer}
            else slots_k
        )
        best: dict[tuple[int, int, int, int], _Cand] = {}
        for c in layer:
            mode = c.a
            hold = hold_b if mode in (BOOST, FORCE) else hold_n
            held = c.t_state >= hold - 1e-6
            day_used = 0.0 if k == p.day_k else c.day_lock  # local midnight: new budget
            for a in acts:
                if k < p.ext_lock_n:
                    pass  # external lock: no SG rule applies
                elif a != mode and _group(a) != _group(mode):
                    # the external lock just ended: leaving it needs no hold
                    ext_end = k == p.ext_lock_n and k > 0 and mode == LOCK
                    # leaving a state needs its hold time; an economic lock from normal is
                    # immediate (sg_rules)
                    if not held and not ext_end and not (a == LOCK and mode == NORMAL):
                        continue
                if a == LOCK:
                    run = c.lock_s + dt_s if mode == LOCK else dt_s
                    if k >= p.ext_lock_n and (
                        (mode != LOCK and c.pause > 1e-6)
                        or run > lock_max + 1e-6
                        or day_used + dt_s > day_max + 1e-6
                    ):
                        continue
                res = (slots_rel if mode == LOCK and a != LOCK else slots_k)[a].run(
                    c.t_b, c.u_f, c.t_w
                )
                calls += 1
                tb1, tw1, e = res[0], res[2], res[3]
                money = _money(led, k, e, dt_h, a in (BOOST, FORCE))
                if money == _INF:
                    continue
                cost = c.cost + money + _penalty(p, k, dt_h, tb1, tw1)
                if a != mode:
                    cost += s.switch_ct
                # tag: the SG timing that limits the next stages (lock time left, pause left,
                # boost hold), in quarter hours and capped, so candidates differing only in
                # timing that no longer matters merge
                if a == LOCK:
                    lock_s, pause, day_lock = run, 0.0, day_used + dt_s
                    left = min(lock_max - run, day_max - day_lock)
                    tag = min(int(left / 900.0 + 0.5), _TAG_CAP)
                else:
                    lock_s, day_lock = 0.0, day_used
                    pause = pause_len if mode == LOCK else c.pause
                    pause = max(pause - dt_s, 0.0)
                    tag = -min(int(math.ceil(pause / 900.0 - 1e-9)), _TAG_CAP)
                t_state = c.t_state + dt_s if _group(a) == _group(mode) else dt_s
                if a in (BOOST, FORCE) and t_state < hold_b - 1e-6:
                    tag = 100  # boost not yet held: cannot leave next stage
                adj = cost - lam_b * tb1 - lam_f * res[1] - lam_w * tw1
                key = (math.floor(tb1 * cb), math.floor(tw1 * cw), a, tag)
                old = best.get(key)
                if old is None or adj < old.adj:
                    best[key] = _Cand(
                        cost, adj, tb1, res[1], tw1, a, t_state, lock_s, pause, day_lock, c, e
                    )
        layer = list(best.values())
        if not layer:
            return None, calls
    end = None
    end_v = _INF
    for c in layer:
        v = c.cost + _terminal(p, lam, c.t_b, c.u_f, c.t_w)
        if v < end_v:
            end, end_v = c, v
    if end is not None:
        end.cost = end_v
    return end, calls


def solve(p: Problem) -> Plan:
    """The schedule for ``p``: ``why`` = plan, no_gain (saving below ``min_saving_ct``: all
    normal), no_data (the ledger has neither prices nor PV: all normal) or infeasible."""
    n = len(p.led.stages)
    ext = min(max(p.ext_lock_n, 0), n)
    base = simulate(p, [LOCK] * ext + [NORMAL] * (n - ext))
    base.assumed = p.led.assumed
    if not p.led.valid:
        base.why = "no_data"
        return base
    end, calls = _search(p)
    if end is None:
        base.why = "infeasible"
        base.transitions = calls
        return base
    seq: list[int] = []
    c: _Cand | None = end
    while c is not None and c.parent is not None:
        seq.append(c.a)
        c = c.parent
    seq.reverse()
    plan = simulate(p, seq)
    plan.base_cost = base.cost
    plan.assumed = p.led.assumed
    plan.transitions = calls
    if plan.saving < p.settings.min_saving_ct:
        base.why = "no_gain"
        base.transitions = calls
        return base
    return plan


def season(
    prev: int | None,
    t_mean: float | None,
    heat_limit_c: float,
    cool_limit_c: float | None = None,
    hyst_k: float = 1.0,
) -> int:
    """Season from the mean outdoor temperature ``t_mean`` of the coming hours, with
    hysteresis: heating starts below ``heat_limit_c`` and ends above ``heat_limit_c + hyst_k``;
    cooling (only with ``cool_limit_c``) starts above it and ends below ``cool_limit_c -
    hyst_k``; in between none (hot water only). ``t_mean`` None keeps ``prev`` (heating when
    that is unknown too)."""
    if t_mean is None:
        return HEATING if prev is None else prev
    hyst = max(hyst_k, 0.0)
    if t_mean < heat_limit_c or (prev == HEATING and t_mean <= heat_limit_c + hyst):
        return HEATING
    if cool_limit_c is not None and (
        t_mean > cool_limit_c or (prev == COOLING and t_mean >= cool_limit_c - hyst)
    ):
        return COOLING
    return NO_SEASON


def settings_from(cfg: Mapping[str, Any]) -> Settings:
    """Settings from a settings dict (kind ``thermal_plan``); missing keys take the defaults."""
    kw: dict[str, Any] = {}
    for f in fields(Settings):
        v = cfg.get(f.name)
        if isinstance(f.default, bool):
            kw[f.name] = v if isinstance(v, bool) else f.default
        elif isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v):
            kw[f.name] = float(v)
    return Settings(**kw)
