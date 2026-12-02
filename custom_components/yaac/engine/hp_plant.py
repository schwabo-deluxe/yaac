"""Heat pump plant for simulations (HA-free): building, DHW tank and a heat pump with real
two-point and modulating controllers, minimum run / off times and SG Ready states.

Same primitives as the planning slot model (``thermal.slot_step``): ``building_step``,
``dhw_step``, ``cop``, ``flow_temp``, ``q_max``. The planner averages the controllers over a slot;
the plant runs them explicitly in small steps (``HP_SIM`` uses 60 s).

Controllers (per step, decided at its start):

- DHW two-point with priority: charging starts below ``hi - dhw_hyst`` (normal) or ``hi - 1 K``
  (boost / force, i.e. charge now) and stops at ``hi`` = ``dhw_set`` (+ ``boost_dhw_k`` /
  ``force_dhw_k``); while charging the compressor runs at ``q_max`` and the rooms get nothing.
- Rooms: heat demand ``u = u_hold + gain * (target - T_room)`` in units of ``q_nom``, with
  ``u_hold`` the stationary demand of the building model (what a well-set heating curve gives)
  and ``target = T_set + ROOM_OFS (+ room_ofs_k in boost / force; HP_SIM sets it 0 and takes
  the raise on ROOM_OFS)``; limited to ``q_max``.
  Below ``mod_min_pct`` of ``q_max`` the compressor cycles: it starts when the demand reaches the
  minimum power, then runs at least at it until the demand is gone.
- Compressor: ``min_run_min`` / ``min_off_min``; lock stops it at once (and blocks a start).
- Force: the electric heater (``force_heater_w``) adds to the capacity, DHW first.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from . import thermal
from .thermal import BOOST, FORCE, LOCK, Building, HeatPump

#: room controller gain in units of q_nom per K
ROOM_GAIN = 2.0
#: boost / force: DHW charging starts this far below the raised setpoint
RAISED_DHW_START_K = 1.0

# operating modes (output MODE)
OFF, HEATING, DHW, HEATER = 0, 1, 2, 3


@dataclass(frozen=True)
class PlantDrive:
    """Inputs held over a step."""

    state: int  # SG state 1-4
    t_out: float
    sun: float = 0.0
    t_set: float = 21.0
    room_ofs: float = 0.0
    #: DHW draw in W; None = daily profile of the heat pump settings
    draw_w: float | None = None


@dataclass(frozen=True)
class Decision:
    run: bool  # compressor
    mode: int  # OFF / HEATING / DHW / HEATER
    q_room_w: float
    q_dhw_w: float
    q_heater_w: float  # part of q_room_w + q_dhw_w made by the electric heater
    p_el_w: float
    cop: float | None
    t_flow: float


class Plant:
    """State and controllers; ``run_for`` integrates, ``decide`` gives the current operation."""

    def __init__(
        self, b: Building, hp: HeatPump, t_room: float = 21.0, t_dhw: float = 48.0
    ) -> None:
        self.b = thermal.with_buffer(b, hp.buffer_l)
        self.hp = hp
        self.t_room = t_room
        self.u_f = 0.0
        self.t_dhw = t_dhw
        self.run = False
        #: seconds since the last compressor start / stop (long ago: minimum times met)
        self.t_state = 1e9
        self.dhw_on = False
        # energy totals (Wh) for balances and tests
        self.e_el_wh = 0.0
        self.q_room_wh = 0.0
        self.q_dhw_wh = 0.0
        self.draw_wh = 0.0

    @property
    def has_tank(self) -> bool:
        return self.hp.c_dhw_wh_k > 0

    def targets(self, d: PlantDrive) -> tuple[float, float, float]:
        """(DHW start below, DHW stop at, room target)."""
        hp = self.hp
        raised = d.state in (BOOST, FORCE)
        hi = hp.dhw_set + (
            hp.force_dhw_k if d.state == FORCE else hp.boost_dhw_k if d.state == BOOST else 0.0
        )
        lo = hi - (RAISED_DHW_START_K if raised else hp.dhw_hyst)
        room = d.t_set + d.room_ofs + (hp.room_ofs_k if raised else 0.0)
        return lo, hi, room

    def room_demand_w(self, d: PlantDrive, target: float) -> float:
        b = self.b
        u_hold = (target - d.t_out - b.k_s * d.sun - b.k_0) / b.k_h
        u = u_hold + ROOM_GAIN * (target - self.t_room)
        return max(u, 0.0) * b.q_nom_w

    def decide(self, d: PlantDrive) -> Decision:
        """Controller decision at the current state (updates the compressor and DHW latches)."""
        hp = self.hp
        raised = d.state in (BOOST, FORCE)
        curve = thermal.flow_temp(hp, d.t_out, boost=raised)
        if d.state == LOCK:
            if self.run:
                self.run, self.t_state = False, 0.0
            return Decision(False, OFF, 0.0, 0.0, 0.0, hp.p_standby_w, None, curve)
        lo, hi, room = self.targets(d)
        if self.has_tank:
            if self.t_dhw < lo:
                self.dhw_on = True
            elif self.t_dhw >= hi:
                self.dhw_on = False
        else:
            self.dhw_on = False
        cap = thermal.q_max(hp, d.t_out)
        q_min = hp.mod_min_pct / 100.0 * cap
        heater = hp.force_heater_w if d.state == FORCE else 0.0
        demand = 0.0 if self.dhw_on else self.room_demand_w(d, room)
        if self.run:
            want = self.dhw_on or demand > 0
            if not want and self.t_state >= hp.min_run_min * 60:
                self.run, self.t_state = False, 0.0
        else:
            want = self.dhw_on or demand >= q_min
            if want and self.t_state >= hp.min_off_min * 60:
                self.run, self.t_state = True, 0.0
        if not self.run:
            return Decision(False, OFF, 0.0, 0.0, 0.0, hp.p_standby_w, None, curve)
        if self.dhw_on:
            q_comp, q_heat = cap, heater
            t_flow = self.t_dhw + thermal._DHW_APPROACH_K
            q_room, q_dhw, mode = 0.0, cap + heater, DHW
        else:
            # running on its minimum time without demand: minimum power
            q_comp = min(max(demand, q_min), cap)
            q_heat = min(max(demand - cap, 0.0), heater)
            t_flow = curve
            q_room, q_dhw, mode = q_comp + q_heat, 0.0, HEATING
        c = thermal.cop(hp, d.t_out, t_flow)
        p_el = q_comp / c + hp.p_aux_w + q_heat
        if q_heat > 0 and q_heat >= q_comp:
            mode = HEATER
        return Decision(True, mode, q_room, q_dhw, q_heat, p_el, c, t_flow)

    def advance(self, dec: Decision, d: PlantDrive, dt_s: float, hour: int) -> None:
        """Integrate ``dt_s`` seconds with the decision held."""
        h = dt_s / 3600.0
        draw = d.draw_w if d.draw_w is not None else thermal.draw_wh(self.hp, hour, 1.0)
        draw = max(draw, 0.0) if self.has_tank else 0.0
        self.t_room, self.u_f = thermal.building_step(
            self.b, self.t_room, self.u_f, d.t_out, d.sun, dec.q_room_w / self.b.q_nom_w, h
        )
        if self.has_tank:
            self.t_dhw = thermal.dhw_step(self.hp, self.t_dhw, dec.q_dhw_w, draw, h)
        self.t_state = min(self.t_state + dt_s, 1e9)
        self.e_el_wh += dec.p_el_w * h
        self.q_room_wh += dec.q_room_w * h
        self.q_dhw_wh += dec.q_dhw_w * h
        self.draw_wh += draw * h

    def run_for(
        self,
        d: PlantDrive,
        dt_s: float,
        step_s: float,
        hour_at: Callable[[float], int],
        t0: float = 0.0,
    ) -> int:
        """Advance ``dt_s`` with the inputs held, in steps of at most ``step_s``; returns the
        number of steps. ``hour_at(ts)`` gives the local hour for the draw profile."""
        n = 0
        done = 0.0
        while dt_s - done > 1e-9:
            h = min(step_s, dt_s - done)
            dec = self.decide(d)
            self.advance(dec, d, h, hour_at(t0 + done))
            done += h
            n += 1
        return n
