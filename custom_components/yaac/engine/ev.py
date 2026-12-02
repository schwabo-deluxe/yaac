"""EV charging helpers (HA-free): power table of a wallbox and a simple car model.

Power = amps · volt · phases (1 phase 6-16 A = 1.38-3.68 kW, 3 phases 6-16 A = 4.14-11.0 kW at
230 V). The car model is used by ``EV_SIM`` (and later by the charging planner).
"""

from __future__ import annotations

import math

#: below this current (IEC 61851) a car does not charge
AMPS_MIN = 6.0


def power_w(amps: float, phases: int, volt: float = 230.0) -> float:
    return max(amps, 0.0) * volt * max(phases, 0)


def amps_for(p_w: float, phases: int, volt: float, step: float, lo: float, hi: float) -> float:
    """Current for power ``p_w`` on ``phases``: rounded down to ``step``, clamped to lo..hi."""
    raw = p_w / (max(phases, 1) * volt) if volt > 0 else 0.0
    if step > 0:
        raw = math.floor(raw / step + 1e-9) * step
    return min(max(raw, lo), hi)


def taper(soc: float, taper_soc: float) -> float:
    """Factor of the car's power: 1 below ``taper_soc``, falling linearly to 0.1 at 100 %."""
    if soc <= taper_soc or taper_soc >= 100:
        return 1.0 if soc < 100 else 0.0
    if soc >= 100:
        return 0.0
    return 1.0 - 0.9 * (soc - taper_soc) / (100.0 - taper_soc)


def car_power_w(
    amps: float,
    phases: int,
    volt: float,
    car_phases: int,
    car_amps_max: float,
    soc: float,
    taper_soc: float,
) -> float:
    """Power a car takes at the offered current and phases (0 below 6 A or when full)."""
    a = min(amps, car_amps_max)
    if a < AMPS_MIN - 1e-9 or soc >= 100:
        return 0.0
    return power_w(a, min(phases, car_phases), volt) * taper(soc, taper_soc)
