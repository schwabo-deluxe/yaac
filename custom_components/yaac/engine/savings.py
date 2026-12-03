"""Fair comparison of a planned heat-pump run with plain operation (``scripts/energy_savings.py``,
docs/energy-planner.md "How much does it save?"). Pure Python, must not import homeassistant.

Energy cost alone flatters a planner: a run that ends with a colder room, screed or tank, or
that kept the room cooler on average, has bought less heat, not cheaper heat. The helpers value
those differences as electricity at a mean price, so the planned and the plain run are compared
at the same delivered comfort and the same end state."""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass

from . import thermal as th


@dataclass(frozen=True)
class EndState:
    """Plant state at the end of a run: room °C, floor lag (0..1), tank °C."""

    t_room: float
    u_f: float
    t_dhw: float


def stored_heat_wh(b: th.Building, hp: th.HeatPump, s: EndState) -> tuple[float, float]:
    """(space heat, tank heat) in Wh relative to 0 °C room / 0 floor lag / 0 °C tank. Only
    differences between two states are meaningful. Space heat = room capacity · T + heat still
    in the screed (``u_f · q_nom · tau_floor``); ``b`` should include the buffer
    (``thermal.with_buffer``)."""
    room = b.c_wh_k * s.t_room + b.q_nom_w * b.tau_floor_h * s.u_f
    return room, hp.c_dhw_wh_k * s.t_dhw


def mean_cop(hp: th.HeatPump, t_out: Sequence[float], dhw: bool = False) -> float:
    """Mean COP over the outdoor temperatures (normal heating curve, or the tank setpoint + 5 K
    for hot water)."""
    if not t_out:
        return 3.0
    vals = [th.cop(hp, t, hp.dhw_set + 5.0 if dhw else th.flow_temp(hp, t, False)) for t in t_out]
    return math.fsum(vals) / len(vals)


def end_state_ct(
    b: th.Building,
    hp: th.HeatPump,
    planned: EndState,
    plain: EndState,
    price_ct: float,
    t_out: Sequence[float],
) -> float:
    """Value in ct of the heat the plain run holds more at its end than the planned one
    (positive = the planned run ended with less stored heat, add it to its cost). Heat is
    bought back at ``price_ct`` with the mean COP of ``t_out``."""
    r_plan, w_plan = stored_heat_wh(b, hp, planned)
    r_base, w_base = stored_heat_wh(b, hp, plain)
    el_wh = (r_base - r_plan) / mean_cop(hp, t_out) + (w_base - w_plan) / mean_cop(hp, t_out, True)
    return el_wh / 1000.0 * price_ct


def comfort_ct(
    b: th.Building,
    hp: th.HeatPump,
    mean_room_planned: float,
    mean_room_plain: float,
    hours: float,
    price_ct: float,
    t_out: Sequence[float],
) -> float:
    """Value in ct of the heat loss the planned run saved by keeping the room cooler on average
    (``UA · ΔT · hours``; positive = the planned run was cooler, add it to its cost; negative =
    warmer, e.g. a room raise in boost)."""
    loss_wh = b.ua_w_k * (mean_room_plain - mean_room_planned) * hours
    return loss_wh / mean_cop(hp, t_out) / 1000.0 * price_ct


def saving_pct(base_ct: float, plan_ct: float) -> float:
    """Saving of ``plan_ct`` against ``base_ct`` in % (positive = cheaper)."""
    return 100.0 * (base_ct - plan_ct) / base_ct if base_ct > 0 else 0.0
