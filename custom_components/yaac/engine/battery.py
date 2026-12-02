"""Home battery model (HA-free): operating modes, limits, efficiency, standby loss.

Shared by the simulated storage ``BAT_SIM`` and, later, the battery planner. Signs: battery power
``+`` = charging, ``-`` = discharging (AC side); residual ``r = LOAD - PV`` (``+`` = the house
needs power). ``η_c = η_d = sqrt(efficiency)`` (round trip ``efficiency``).

Modes (as the battery strategy outputs them):

| mode | battery power |
|---|---|
| 0 auto | ``r < 0``: charge ``min(-r, p_charge)``; ``r > 0``: discharge ``min(r, p_discharge)`` |
| 1 grid charge | charge ``p_charge`` (or ``P_SET``) up to the target SoC, regardless of ``r`` |
| 2 hold | charge from surplus as in auto, no discharge |
| 3 no charge | discharge as in auto, no charging |
| 4 export | discharge ``p_discharge`` (or ``P_SET``) regardless of ``r`` |

``P_SET`` is a magnitude in W: ``None`` or negative (the unwired ``-1``) = the maximum power
of the mode, ``0`` = 0 W. No mode charges faster than ``p_charge_w``.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

AUTO, GRID_CHARGE, HOLD, NO_CHARGE, EXPORT = 0, 1, 2, 3, 4
MODES = (AUTO, GRID_CHARGE, HOLD, NO_CHARGE, EXPORT)


@dataclass(frozen=True)
class Battery:
    capacity_kwh: float = 10.0
    soc_min: float = 10.0
    soc_max: float = 100.0
    soc_reserve: float = 0.0
    p_charge_w: float = 3000.0
    p_discharge_w: float = 3000.0
    efficiency: float = 0.9
    standby_w: float = 10.0

    @property
    def eta(self) -> float:
        """One-way efficiency (charge and discharge each)."""
        return math.sqrt(min(max(self.efficiency, 0.01), 1.0))

    @property
    def soc_floor(self) -> float:
        """Lowest SoC the battery discharges to (minimum or backup reserve)."""
        return max(self.soc_min, self.soc_reserve)

    @property
    def wh_per_pct(self) -> float:
        return self.capacity_kwh * 10.0


def battery_from(cfg: Mapping[str, Any]) -> Battery:
    """Battery from a settings dict (kind ``battery``); missing or invalid values = defaults."""
    kw: dict[str, float] = {}
    for k, d in Battery.__dataclass_fields__.items():
        raw = cfg.get(k)
        ok = isinstance(raw, int | float) and not isinstance(raw, bool) and math.isfinite(raw)
        kw[k] = float(raw) if ok else float(d.default)  # type: ignore[arg-type]
    if kw["capacity_kwh"] <= 0:
        kw["capacity_kwh"] = 10.0
    return Battery(**kw)


def target_power(
    bat: Battery,
    mode: int,
    residual_w: float,
    soc: float,
    p_set: float | None = None,
    target_soc: float | None = None,
) -> float:
    """Battery power (+ charge) the storage aims at in ``mode`` before the SoC limits of a step."""
    if mode == GRID_CHARGE:
        top = bat.soc_max if target_soc is None else min(target_soc, bat.soc_max)
        if soc >= top:
            # target reached: hold (surplus still charges, no discharge)
            return min(max(-residual_w, 0.0), bat.p_charge_w) if soc < bat.soc_max else 0.0
        p = bat.p_charge_w if p_set is None or p_set < 0 else min(p_set, bat.p_charge_w)
        return min(max(p, -residual_w), bat.p_charge_w)
    if mode == EXPORT:
        p = bat.p_discharge_w if p_set is None or p_set < 0 else min(p_set, bat.p_discharge_w)
        return -p
    p = -residual_w
    if p > 0:
        return 0.0 if mode == NO_CHARGE else min(p, bat.p_charge_w)
    return 0.0 if mode == HOLD else max(p, -bat.p_discharge_w)


def limit(bat: Battery, p_w: float, soc: float, dt_h: float) -> float:
    """``p_w`` limited so the SoC stays within soc_floor..soc_max over ``dt_h`` hours."""
    if dt_h <= 0:
        return (
            0.0 if (p_w > 0 and soc >= bat.soc_max) or (p_w < 0 and soc <= bat.soc_floor) else p_w
        )
    if p_w > 0:
        room_wh = max(bat.soc_max - soc, 0.0) * bat.wh_per_pct
        return min(p_w, room_wh / (bat.eta * dt_h))
    if p_w < 0:
        avail_wh = max(soc - bat.soc_floor, 0.0) * bat.wh_per_pct
        return max(p_w, -avail_wh * bat.eta / dt_h)
    return 0.0


def soc_step(bat: Battery, soc: float, p_w: float, dt_h: float) -> float:
    """SoC after ``dt_h`` hours at AC power ``p_w`` (already limited), standby loss included."""
    if p_w >= 0:
        de = p_w * bat.eta * dt_h
    else:
        de = p_w / bat.eta * dt_h
    de -= bat.standby_w * dt_h
    return min(max(soc + de / bat.wh_per_pct, 0.0), 100.0)
