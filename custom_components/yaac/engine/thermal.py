"""Thermal models for heat-pump planning (HA-free, pure Python, no numpy).

Building: first-order RC in temperature units (model M1) with an optional floor lag (M2)::

    dT/dt = (T_out + k_s*G + k_0 + k_h*u_f - T) / tau          u = Q / q_nom
    du_f/dt = (u - u_f) / tau_floor                             (u_f = u when tau_floor = 0)

Heat pump: COP (Carnot fraction or datasheet curves), heating curve, capacity, SG Ready
states; DHW tank (fully mixed); ``slot_step`` = one planning slot with slot-averaged controllers.

The parameter sets are plain dicts on the outside (``building_from`` / ``heat_pump_from``), so
the later settings kinds ``building`` and ``heat_pump`` can hand their output straight in;
``BUILDING_DEFAULTS`` / ``HEAT_PUMP_DEFAULTS`` hold the keys and defaults for those schemas.
"""

from __future__ import annotations

import bisect
import math
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field, replace
from typing import Any

#: heat capacity of water in Wh per litre and K
WATER_WH_LK = 1.163
#: ambient temperature around the DHW tank (°C)
TANK_AMBIENT = 20.0

# SG Ready states (1 lock, 2 normal, 3 boost, 4 force)
LOCK, NORMAL, BOOST, FORCE = 1, 2, 3, 4
SG_STATES = (LOCK, NORMAL, BOOST, FORCE)
#: ``HeatPump.lock_catchup`` modes
LOCK_CATCHUP = ("integrate", "reset", "aux_after_lock")

#: keys of a building parameter set (later settings kind ``building``); None = must be set
BUILDING_DEFAULTS: dict[str, Any] = {
    "tau_h": None,
    "k_h": None,
    "k_s": 0.02,
    "k_0": 2.0,
    "tau_floor_h": 0.0,
    "q_nom_w": 8000.0,
}

#: keys of a heat pump parameter set (later settings kind ``heat_pump``)
HEAT_PUMP_DEFAULTS: dict[str, Any] = {
    # capacity
    "q_at_m7_w": 6000.0,
    "q_at_p7_w": 8000.0,
    "mod_min_pct": 30.0,
    # cop
    "cop_mode": "carnot",
    "eta": 0.45,
    "cop_w35": "",
    "cop_w55": "",
    "cop_max": 7.0,
    "defrost_pct": 10.0,
    "p_aux_w": 60.0,
    "p_standby_w": 15.0,
    # flow (heating curve)
    "flow_at_m12": 35.0,
    "flow_at_p15": 24.0,
    # sg
    "boost_flow_k": 5.0,
    "boost_dhw_k": 8.0,
    "force_dhw_k": 12.0,
    "force_heater_w": 0.0,
    "lock_catchup": "integrate",
    # timing (used by the plant simulation, not by slot_step)
    "min_run_min": 10.0,
    "min_off_min": 10.0,
    # dhw
    "dhw_l": 300.0,
    "dhw_set": 48.0,
    "dhw_hyst": 5.0,
    "dhw_min": 42.0,
    "dhw_loss_wk": 2.0,
    "dhw_kwh_day": 6.0,
    "t_cold": 12.0,
    # buffer
    "buffer_l": 0.0,
}

#: default daily DHW draw profile: 40 % 06-08, 20 % 12-13, 40 % 18-21 (local hour -> share)
DEFAULT_DRAW_PROFILE: tuple[float, ...] = tuple(
    0.2 if h in (6, 7) else 0.2 if h == 12 else 0.4 / 3 if h in (18, 19, 20) else 0.0
    for h in range(24)
)

_DHW_APPROACH_K = 5.0  # flow above the tank temperature while charging
_HX_APPROACH_K = 4.0  # heat-exchanger approach on both sides (Carnot model)


# ---------------------------------------------------------------- building


@dataclass(frozen=True)
class Building:
    """First-order building model in temperature units (see module doc)."""

    tau_h: float
    k_h: float
    k_s: float = 0.02
    k_0: float = 2.0
    q_nom_w: float = 8000.0
    tau_floor_h: float = 0.0
    #: steady-state rise per kW of unmeasured internal heat gain (K/kW; 0 = not modelled)
    k_g: float = 0.0
    #: fast direct offset per kW of internal gain, through its own lag ``tau_gain_h`` (K/kW; 0 = not
    #: modelled). Only the identification (``thermal_id``) simulates it; ``building_step`` /
    #: ``simulate`` and PREHEAT use the slow ``k_g`` only (a knowing omission: the measured start
    #: temperature already contains the fast part, ignoring it errs on the early side).
    k_gf: float = 0.0
    tau_gain_h: float = 0.0

    @property
    def ua_w_k(self) -> float:
        """Heat loss coefficient UA in W/K (= q_nom / k_h)."""
        return self.q_nom_w / self.k_h

    @property
    def c_wh_k(self) -> float:
        """Lumped heat capacity in Wh/K (= tau * UA)."""
        return self.tau_h * self.ua_w_k

    def to_dict(self) -> dict[str, float]:
        out = {
            "tau_h": self.tau_h,
            "k_h": self.k_h,
            "k_s": self.k_s,
            "k_0": self.k_0,
            "q_nom_w": self.q_nom_w,
            "tau_floor_h": self.tau_floor_h,
        }
        if self.k_g:
            out["k_g"] = self.k_g
        if self.k_gf:
            out["k_gf"] = self.k_gf
            out["tau_gain_h"] = self.tau_gain_h
        return out


def _num(raw: Any) -> float | None:
    if isinstance(raw, bool) or raw is None:
        return None
    try:
        v = float(raw)
    except (TypeError, ValueError):
        return None
    return v if math.isfinite(v) else None


def building_from(cfg: Mapping[str, Any]) -> Building | None:
    """Building from a settings dict; None when ``tau_h`` or ``k_h`` is missing or not > 0."""
    tau, k_h = _num(cfg.get("tau_h")), _num(cfg.get("k_h"))
    if tau is None or k_h is None or tau <= 0 or k_h <= 0:
        return None

    def val(key: str) -> float:
        v = _num(cfg.get(key))
        return float(BUILDING_DEFAULTS[key]) if v is None else v

    q_nom = val("q_nom_w")
    return Building(
        tau_h=tau,
        k_h=k_h,
        k_s=max(val("k_s"), 0.0),
        k_0=val("k_0"),
        q_nom_w=q_nom if q_nom > 0 else float(BUILDING_DEFAULTS["q_nom_w"]),
        tau_floor_h=max(val("tau_floor_h"), 0.0),
        k_g=max(_num(cfg.get("k_g")) or 0.0, 0.0),
        k_gf=max(_num(cfg.get("k_gf")) or 0.0, 0.0),
        tau_gain_h=max(_num(cfg.get("tau_gain_h")) or 0.0, 0.0),
    )


def with_buffer(b: Building, buffer_l: float) -> Building:
    """The building with a buffer tank's capacity added (longer time constant)."""
    if buffer_l <= 0:
        return b
    c = b.c_wh_k + buffer_l * WATER_WH_LK
    return replace(b, tau_h=c / b.ua_w_k)


def floor_step(u_f: float, u: float, tau_floor_h: float, dt_h: float) -> float:
    """Floor lag: filtered heat input at the end of a step with ``u`` held."""
    if tau_floor_h <= 0:
        return u
    return u + (u_f - u) * math.exp(-dt_h / tau_floor_h)


def building_step(
    b: Building,
    t: float,
    u_f: float,
    t_out: float,
    sun: float,
    u: float,
    dt_h: float,
    gain_kw: float = 0.0,
) -> tuple[float, float]:
    """Exact step with inputs held over ``dt_h`` hours -> (T', u_f').

    The heat input reaches the room through the floor lag; the step uses the filtered value at
    the end of the step (identical to ``u`` without a floor lag). The identification uses the
    same discretisation.
    """
    u_f1 = floor_step(u_f, u, b.tau_floor_h, dt_h)
    t_eq = t_out + b.k_s * sun + b.k_0 + b.k_h * u_f1
    if gain_kw:
        t_eq += b.k_g * gain_kw
    return t_eq + (t - t_eq) * math.exp(-dt_h / b.tau_h), u_f1


def heat_to_hold(
    b: Building, t: float, t_out: float, sun: float, target: float, dt_h: float
) -> float:
    """Heat input ``u`` (>= 0) that ends a step of ``dt_h`` at ``target`` (M1 inverse)."""
    a = math.exp(-dt_h / b.tau_h)
    # target = t_eq + (t - t_eq) a  ->  t_eq = (target - a t) / (1 - a)
    t_eq = (target - a * t) / (1.0 - a)
    return max((t_eq - t_out - b.k_s * sun - b.k_0) / b.k_h, 0.0)


def simulate(
    b: Building,
    t0: float,
    t_out: Sequence[float],
    sun: Sequence[float],
    u: Sequence[float],
    dt_h: float = 1.0,
    u_f0: float | None = None,
    gain_kw: Sequence[float] | None = None,
) -> list[float]:
    """Room temperature at the start of each step (len = len(t_out) + 1), inputs held per step.
    ``gain_kw``: internal heat gain per step in kW (acts through ``b.k_g``)."""
    t = t0
    u_f = u_f0 if u_f0 is not None else (u[0] if u else 0.0)
    out = [t]
    for k in range(len(t_out)):
        t, u_f = building_step(
            b, t, u_f, t_out[k], sun[k], u[k], dt_h, gain_kw[k] if gain_kw is not None else 0.0
        )
        out.append(t)
    return out


# ---------------------------------------------------------------- heat pump


@dataclass(frozen=True)
class HeatPump:
    """Heat pump, DHW tank and buffer parameters (see ``HEAT_PUMP_DEFAULTS``)."""

    q_at_m7_w: float = 6000.0
    q_at_p7_w: float = 8000.0
    mod_min_pct: float = 30.0
    cop_mode: str = "carnot"
    eta: float = 0.45
    cop_w35: tuple[tuple[float, float], ...] = ()
    cop_w55: tuple[tuple[float, float], ...] = ()
    cop_max: float = 7.0
    defrost_pct: float = 10.0
    p_aux_w: float = 60.0
    p_standby_w: float = 15.0
    flow_at_m12: float = 35.0
    flow_at_p15: float = 24.0
    boost_flow_k: float = 5.0
    boost_dhw_k: float = 8.0
    force_dhw_k: float = 12.0
    force_heater_w: float = 0.0
    #: what follows a lock (SG state 1) in the planning slot model: ``integrate`` (the deficit
    #: of the lock is caught up by the compressor within its capacity: the slot model's
    #: behaviour before the setting existed), ``reset`` (no catch-up: the first slot after the
    #: lock only holds the room temperature reached), ``aux_after_lock`` (the electric heater,
    #: ``force_heater_w``, adds to the compressor in that slot, COP 1)
    lock_catchup: str = "integrate"
    #: room raise in boost / force (K); not a heat_pump setting: the caller passes
    #: ``sg_ready.boost_room_k`` (the planner) or 0 (HP_SIM takes it on its ROOM_OFS input)
    room_ofs_k: float = 1.0
    min_run_min: float = 10.0
    min_off_min: float = 10.0
    dhw_l: float = 300.0
    dhw_set: float = 48.0
    dhw_hyst: float = 5.0
    dhw_min: float = 42.0
    dhw_loss_wk: float = 2.0
    dhw_kwh_day: float = 6.0
    t_cold: float = 12.0
    buffer_l: float = 0.0
    draw_profile: tuple[float, ...] = field(default=DEFAULT_DRAW_PROFILE)

    @property
    def c_dhw_wh_k(self) -> float:
        return self.dhw_l * WATER_WH_LK


def parse_points(text: str) -> tuple[tuple[float, float], ...]:
    """``"-7:2.9; 7:4.8"`` -> ((x, y), ...), x strictly increasing, at least 2 points.

    Same syntax as the ``INTERP`` block (comma as decimal separator allowed).
    """
    pts: list[tuple[float, float]] = []
    for part in (text or "").replace("\n", ";").split(";"):
        part = part.strip()
        if not part:
            continue
        x, sep, y = part.partition(":")
        if not sep:
            raise ValueError(f"missing ':' in {part!r}")
        try:
            pt = (float(x.replace(",", ".")), float(y.replace(",", ".")))
        except ValueError:
            raise ValueError(f"not a number in {part!r}") from None
        if not all(math.isfinite(v) for v in pt):
            raise ValueError(f"not a finite number in {part!r}")
        pts.append(pt)
    if len(pts) < 2:
        raise ValueError("at least 2 points x:y needed")
    if any(q[0] <= p[0] for p, q in zip(pts, pts[1:], strict=False)):
        raise ValueError("x values must increase")
    return tuple(pts)


def _interp(pts: Sequence[tuple[float, float]], x: float) -> float:
    """Piecewise linear, end values held outside (no extrapolation)."""
    if x <= pts[0][0]:
        return pts[0][1]
    if x >= pts[-1][0]:
        return pts[-1][1]
    i = bisect.bisect_left([p[0] for p in pts], x)
    (x0, y0), (x1, y1) = pts[i - 1], pts[i]
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0)


def heat_pump_from(cfg: Mapping[str, Any], room_ofs_k: float = 1.0) -> HeatPump:
    """Heat pump from a settings dict; missing or invalid values take the defaults.

    ``room_ofs_k`` is the room raise in boost / force (``sg_ready.boost_room_k``); the retired
    heat_pump key ``room_ofs_k`` of an older stored plan wins when it is set.
    Raises ValueError for unparsable COP curves when ``cop_mode`` is ``curve``.
    """
    legacy = _num(cfg.get("room_ofs_k"))
    kw: dict[str, Any] = {"room_ofs_k": room_ofs_k if legacy is None else legacy}
    for k, d in HEAT_PUMP_DEFAULTS.items():
        raw = cfg.get(k, d)
        if isinstance(d, str):
            kw[k] = raw if isinstance(raw, str) else d
        else:
            v = _num(raw)
            kw[k] = float(d) if v is None else v
    if kw["lock_catchup"] not in LOCK_CATCHUP:
        kw["lock_catchup"] = str(HEAT_PUMP_DEFAULTS["lock_catchup"])
    mode = kw["cop_mode"] if kw["cop_mode"] in ("carnot", "curve") else "carnot"
    kw["cop_mode"] = mode
    w35, w55 = kw.pop("cop_w35"), kw.pop("cop_w55")
    kw["cop_w35"] = kw["cop_w55"] = ()
    if mode == "curve":
        kw["cop_w35"] = parse_points(w35)
        kw["cop_w55"] = parse_points(w55) if w55.strip() else kw["cop_w35"]
    profile = cfg.get("draw_profile")
    if isinstance(profile, Sequence) and not isinstance(profile, str) and len(profile) == 24:
        weights = [max(_num(w) or 0.0, 0.0) for w in profile]
        total = sum(weights)
        kw["draw_profile"] = (
            tuple(w / total for w in weights) if total > 0 else DEFAULT_DRAW_PROFILE
        )
    return HeatPump(**kw)


def defrost_factor(hp: HeatPump, t_out: float) -> float:
    """COP factor for defrosting: full ``defrost_pct`` in -5..5 °C, tapering to 0 at -7/+7 °C."""
    if hp.defrost_pct <= 0:
        return 1.0
    a = abs(t_out)
    if a <= 5.0:
        w = 1.0
    elif a >= 7.0:
        w = 0.0
    else:
        w = (7.0 - a) / 2.0
    return 1.0 - hp.defrost_pct / 100.0 * w


def cop(hp: HeatPump, t_out: float, t_flow: float) -> float:
    """Coefficient of performance at outdoor and flow temperature (>= 1)."""
    if hp.cop_mode == "curve" and hp.cop_w35:
        c35, c55 = _interp(hp.cop_w35, t_out), _interp(hp.cop_w55 or hp.cop_w35, t_out)
        tf = min(max(t_flow, 25.0), 65.0)
        raw = c35 + (c55 - c35) * (tf - 35.0) / 20.0
    else:
        hot = t_flow + _HX_APPROACH_K + 273.15
        lift = (t_flow + _HX_APPROACH_K) - (t_out - _HX_APPROACH_K)
        raw = hp.eta * hot / lift if lift > 1.0 else hp.cop_max
    return max(min(raw, hp.cop_max) * defrost_factor(hp, t_out), 1.0)


def flow_temp(hp: HeatPump, t_out: float, boost: bool = False) -> float:
    """Heating curve through (-12 °C, flow_at_m12) and (+15 °C, flow_at_p15), clamped."""
    lo, hi = min(hp.flow_at_m12, hp.flow_at_p15), max(hp.flow_at_m12, hp.flow_at_p15)
    f = hp.flow_at_m12 + (hp.flow_at_p15 - hp.flow_at_m12) * (t_out + 12.0) / 27.0
    f = min(max(f, lo), hi)
    return f + (hp.boost_flow_k if boost else 0.0)


def q_max(hp: HeatPump, t_out: float) -> float:
    """Maximum heat output in W at the outdoor temperature (linear, 50-130 % of q_at_p7)."""
    q = hp.q_at_m7_w + (hp.q_at_p7_w - hp.q_at_m7_w) * (t_out + 7.0) / 14.0
    return min(max(q, 0.5 * hp.q_at_p7_w), 1.3 * hp.q_at_p7_w)


def dhw_step(hp: HeatPump, t_w: float, q_w: float, draw_w: float, dt_h: float) -> float:
    """Tank temperature after ``dt_h`` with heat ``q_w`` and draw ``draw_w`` held (W)."""
    c = hp.c_dhw_wh_k
    if c <= 0:
        return t_w
    ua = hp.dhw_loss_wk
    if ua <= 0:
        return t_w + (q_w - draw_w) * dt_h / c
    t_eq = TANK_AMBIENT + (q_w - draw_w) / ua
    return t_eq + (t_w - t_eq) * math.exp(-dt_h * ua / c)


def draw_wh(hp: HeatPump, hour: int, dt_h: float = 1.0) -> float:
    """DHW draw energy in Wh in a slot of ``dt_h`` starting in local ``hour`` (profile share)."""
    return hp.dhw_kwh_day * 1000.0 * hp.draw_profile[hour % 24] * dt_h


# ---------------------------------------------------------------- one planning slot


@dataclass(frozen=True)
class Model:
    """Building and heat pump together (both built from the settings dicts)."""

    b: Building
    hp: HeatPump


@dataclass(frozen=True)
class Drive:
    """Inputs of one slot: length (h), outdoor °C, irradiance W/m², room setpoint, DHW draw Wh."""

    dt_h: float
    t_out: float
    sun: float = 0.0
    t_set: float = 21.0
    draw_wh: float = 0.0


@dataclass(frozen=True)
class SlotResult:
    t_b: float
    u_f: float
    t_w: float
    e_wh: float  # electric energy of the heat pump in the slot
    q_room_wh: float  # heat to the building
    q_dhw_wh: float  # heat to the tank


def slot_step(
    m: Model,
    t_b: float,
    u_f: float,
    t_w: float,
    action: int,
    d: Drive,
    released: bool = False,
) -> SlotResult:
    """One planning slot with slot-averaged controllers.

    ``action`` is the SG state (1 lock, 2 normal, 3 boost, 4 force). Normal keeps the lower edges
    (tank >= dhw_set - dhw_hyst, room >= t_set); boost and force charge towards the raised
    setpoints as far as the capacity of the slot allows, DHW first; force adds the electric heater.
    The building end state comes from ``building_step`` (floor lag included).
    ``released``: the previous slot was a lock; ``HeatPump.lock_catchup`` decides how this slot
    treats the deficit of the lock.

    A planner calls this for every grid node of a stage: ``prepare_slot`` once per stage and
    action, then ``Slot.step`` per node gives the same result without recomputing what does not
    depend on the state (COP of the space heating, capacity, decay factors, draw).
    """
    global _LAST_SLOT  # noqa: PLW0603 - a one-entry cache, replaced as a whole (thread-safe)
    hit = _LAST_SLOT
    if hit is not None and hit[0] is m and hit[1] == action and hit[2] == d and hit[4] == released:
        slot = hit[3]
    else:
        slot = prepare_slot(m, action, d, released)
        _LAST_SLOT = (m, action, d, slot, released)
    return slot.step(t_b, u_f, t_w)


#: the last ``prepare_slot`` of ``slot_step`` (callers iterate the nodes of one stage/action)
_LAST_SLOT: tuple[Model, int, Drive, Slot, bool] | None = None


@dataclass(slots=True)
class Slot:
    """Everything of one slot and action that does not depend on the state (``prepare_slot``).
    Treat as read-only (not frozen: a frozen dataclass is slow to build, one per stage and
    action)."""

    lock: bool
    dt: float
    # building (``building_step`` / ``heat_to_hold``)
    t_out: float
    ks_sun: float
    k_0: float
    k_h: float
    q_nom: float
    a_b: float  # exp(-dt / tau_h)
    a_f: float  # exp(-dt / tau_floor_h); < 0 = no floor lag
    # tank (``dhw_step``): 0 no tank, 1 no losses (linear), 2 with losses
    tank: int
    c_w: float
    ua_w: float
    a_w: float  # exp(-dt * ua / c)
    draw_w: float
    #: without heat: tank 2 = its equilibrium temperature, tank 1 = the change in the slot
    w_free: float
    # controllers and energy
    tgt_w: float
    tgt_b: float
    cap_hp: float
    cap: float
    cop_b: float
    #: curve: (c35, c55, cop_max, defrost); carnot: (eta, cop_max, defrost, t_out)
    cop_w: tuple[float, ...]
    curve: bool
    p_aux: float
    p_standby: float
    #: first slot after a lock with ``lock_catchup`` = reset: the room set point is capped at
    #: the room temperature at the start of the slot (no catch-up)
    hold_b: bool = False

    def _tank(self, t_w: float, q_w: float) -> float:
        if self.tank == 0:
            return t_w
        if self.tank == 1:
            return t_w + (q_w - self.draw_w) * self.dt / self.c_w
        t_eq = TANK_AMBIENT + (q_w - self.draw_w) / self.ua_w
        return t_eq + (t_w - t_eq) * self.a_w

    def _cop_w(self, t_flow: float) -> float:
        p = self.cop_w
        if self.curve:
            c35, c55, cop_max, defrost = p
            tf = min(max(t_flow, 25.0), 65.0)
            raw = c35 + (c55 - c35) * (tf - 35.0) / 20.0
            return max(min(raw, cop_max) * defrost, 1.0)
        eta, cop_max, defrost, t_out = p
        hot = t_flow + _HX_APPROACH_K + 273.15
        lift = (t_flow + _HX_APPROACH_K) - (t_out - _HX_APPROACH_K)
        raw = eta * hot / lift if lift > 1.0 else cop_max
        return max(min(raw, cop_max) * defrost, 1.0)

    def step(self, t_b: float, u_f: float, t_w: float) -> SlotResult:
        """The slot from the state ``(t_b, u_f, t_w)`` (same result as ``slot_step``)."""
        return SlotResult(*self.run(t_b, u_f, t_w))

    def run(
        self, t_b: float, u_f: float, t_w: float
    ) -> tuple[float, float, float, float, float, float]:
        """``step`` as a plain tuple ``(t_b, u_f, t_w, e_wh, q_room_wh, q_dhw_wh)`` (the
        planner's inner loop; the building and tank steps are inlined)."""
        dt = self.dt
        tank = self.tank
        if self.lock:
            t_w1 = self._tank(t_w, 0.0)
            u_f1 = 0.0 if self.a_f < 0 else u_f * self.a_f
            t_eq = self.t_out + self.ks_sun + self.k_0 + self.k_h * u_f1
            return (t_eq + (t_b - t_eq) * self.a_b, u_f1, t_w1, self.p_standby * dt, 0.0, 0.0)
        cap = self.cap
        q_w = 0.0
        if tank:
            w0 = self.w_free
            t_w_free = w0 + (t_w - w0) * self.a_w if tank == 2 else t_w + w0
            if t_w_free < self.tgt_w:
                q_w = min(cap, (self.tgt_w - t_w_free) * self.c_w)
        q_b = 0.0
        if cap - q_w > 0:
            a = self.a_b
            tgt_b = min(self.tgt_b, t_b) if self.hold_b else self.tgt_b
            t_eq = (tgt_b - a * t_b) / (1.0 - a)
            u_need = (t_eq - self.t_out - self.ks_sun - self.k_0) / self.k_h
            if u_need > 0.0:
                q_b = min(cap - q_w, u_need * self.q_nom * dt)
        if tank == 2:
            t_eq = TANK_AMBIENT + (q_w / dt - self.draw_w) / self.ua_w
            t_w1 = t_eq + (t_w - t_eq) * self.a_w
        elif tank == 1:
            t_w1 = t_w + (q_w / dt - self.draw_w) * dt / self.c_w
        else:
            t_w1 = t_w
        u = q_b / (self.q_nom * dt)
        u_f1 = u if self.a_f < 0 else u + (u_f - u) * self.a_f
        t_eq = self.t_out + self.ks_sun + self.k_0 + self.k_h * u_f1
        t_b1 = t_eq + (t_b - t_eq) * self.a_b

        # electric energy: heater first covers what the compressor cannot (force only)
        cap_hp = self.cap_hp
        q_hp = q_w + q_b
        q_heater = q_hp - cap_hp if q_hp > cap_hp else 0.0
        q_comp = q_hp - q_heater
        if q_comp > 0:
            share_w = q_w / q_hp
            if share_w > 0:
                cop_w = self._cop_w((t_w if t_w > t_w1 else t_w1) + _DHW_APPROACH_K)
                e = q_comp * (share_w / cop_w + (1.0 - share_w) / self.cop_b)
            else:
                e = q_comp * ((1.0 - share_w) / self.cop_b)
        else:
            e = 0.0
        run = min(q_comp / cap_hp, 1.0) if cap_hp > 0 else 0.0
        e += q_heater + self.p_aux * dt * run + self.p_standby * dt * (1.0 - run)
        return t_b1, u_f1, t_w1, e, q_b, q_w


def prepare_slot(m: Model, action: int, d: Drive, released: bool = False) -> Slot:
    """The state-independent part of ``slot_step`` for one slot and SG ``action``.

    ``released``: the previous slot was a lock (see ``HeatPump.lock_catchup``)."""
    b, hp = m.b, m.hp
    dt = d.dt_h
    draw_w = d.draw_wh / dt if dt > 0 else 0.0
    lock = action == LOCK
    raised = action in (BOOST, FORCE)
    if action == NORMAL:
        tgt_w, tgt_b = hp.dhw_set - hp.dhw_hyst, d.t_set
    else:
        tgt_w = hp.dhw_set + (hp.force_dhw_k if action == FORCE else hp.boost_dhw_k)
        tgt_b = d.t_set + hp.room_ofs_k
    heater = hp.force_heater_w if action == FORCE else 0.0
    after = released and action != LOCK
    if after and hp.lock_catchup == "aux_after_lock":
        heater = hp.force_heater_w
    cap_hp = q_max(hp, d.t_out) * dt  # Wh of the compressor
    c_w, ua_w = hp.c_dhw_wh_k, hp.dhw_loss_wk
    defrost = defrost_factor(hp, d.t_out)
    curve = hp.cop_mode == "curve" and bool(hp.cop_w35)
    cop_w: tuple[float, ...]
    if curve:
        c35 = _interp(hp.cop_w35, d.t_out)
        cop_w = (c35, _interp(hp.cop_w55 or hp.cop_w35, d.t_out), hp.cop_max, defrost)
    else:
        cop_w = (hp.eta, hp.cop_max, defrost, d.t_out)
    return Slot(
        lock=lock,
        dt=dt,
        t_out=d.t_out,
        ks_sun=b.k_s * d.sun,
        k_0=b.k_0,
        k_h=b.k_h,
        q_nom=b.q_nom_w,
        a_b=math.exp(-dt / b.tau_h),
        a_f=math.exp(-dt / b.tau_floor_h) if b.tau_floor_h > 0 else -1.0,
        tank=0 if c_w <= 0 else 1 if ua_w <= 0 else 2,
        c_w=c_w,
        ua_w=ua_w,
        a_w=math.exp(-dt * ua_w / c_w) if c_w > 0 and ua_w > 0 else 0.0,
        draw_w=draw_w,
        w_free=(
            0.0
            if c_w <= 0
            else (0.0 - draw_w) * dt / c_w
            if ua_w <= 0
            else TANK_AMBIENT + (0.0 - draw_w) / ua_w
        ),
        tgt_w=tgt_w,
        tgt_b=tgt_b,
        cap_hp=cap_hp,
        cap=cap_hp + heater * dt,
        cop_b=1.0 if lock else cop(hp, d.t_out, flow_temp(hp, d.t_out, boost=raised)),
        cop_w=cop_w,
        curve=curve,
        p_aux=hp.p_aux_w,
        p_standby=hp.p_standby_w,
        hold_b=after and hp.lock_catchup == "reset",
    )
