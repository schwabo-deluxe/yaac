"""Minimum guaranteed power under §14a EnWG (pure, no Home Assistant).

Source: Bundesnetzagentur, BK6-22-300, Anlage 1 (Festlegung zur Integration von steuerbaren
Verbrauchseinrichtungen), Ziff. 4.5.

* 4.5.1 direct control: 4.2 kW per controllable device; for a heat pump or air conditioner with a
  grid connection power above 11 kW, 0.4 x connection power (presumption of appropriateness).
* 4.5.2 control via an energy management system (EMS), n = number of controllable devices:
  with any heat pump or air conditioner above 11 kW
  ``Pmin = max(0.4 x sum P_HP, 0.4 x sum P_AC) + (n - 1) x GZF x 4.2 kW``,
  otherwise ``Pmin = 4.2 kW + (n - 1) x GZF x 4.2 kW``.
  GZF (simultaneity factor): n=2 0.8, 3 0.75, 4 0.7, 5 0.65, 6 0.6, 7 0.55, 8 0.5, >= 9 0.45.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass

#: guaranteed power per device (W)
BASE_W = 4200.0
#: heat pump / air conditioner above this connection power (W) use the 0.4 rule
BIG_W = 11000.0
FACTOR = 0.4
#: simultaneity factor GZF by number of devices (n >= 9: 0.45)
GZF = {2: 0.8, 3: 0.75, 4: 0.7, 5: 0.65, 6: 0.6, 7: 0.55, 8: 0.5}
GZF_MANY = 0.45
KINDS = ("heat_pump", "ac", "wallbox", "battery", "other")


@dataclass(frozen=True)
class Device:
    """A controllable device: ``kind`` one of ``heat_pump``, ``ac`` (air conditioner), ``wallbox``,
    ``battery``, ``other``; ``power_w`` its grid connection power (W)."""

    kind: str
    power_w: float


def gzf(n: int) -> float:
    """Simultaneity factor for ``n`` devices (1 for n <= 1)."""
    if n <= 1:
        return 1.0
    return GZF.get(n, GZF_MANY)


def _big(d: Device) -> bool:
    return d.kind in ("heat_pump", "ac") and d.power_w > BIG_W


def p14a_min_w(devices: Iterable[Device], ems: bool = True) -> float:
    """Minimum power (W) the grid operator must leave to the controllable devices during a
    §14a reduction. ``ems`` False = direct control per device (4.5.1, sum over devices), True =
    via an EMS (4.5.2, one pooled value). No devices: 0."""
    devs = list(devices)
    n = len(devs)
    if n == 0:
        return 0.0
    if not ems:
        return sum(FACTOR * d.power_w if _big(d) else BASE_W for d in devs)
    if any(_big(d) for d in devs):
        hp = sum(d.power_w for d in devs if d.kind == "heat_pump")
        ac = sum(d.power_w for d in devs if d.kind == "ac")
        first = max(FACTOR * hp, FACTOR * ac)
    else:
        first = BASE_W
    return first + (n - 1) * gzf(n) * BASE_W
