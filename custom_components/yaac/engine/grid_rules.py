"""Grid rules of one site for the energy planners (pure, no Home Assistant): the §14a minimum
power (``engine.p14a``) as a floor for the curtailment cap, and the feed-in rules of the PV
installation (``engine.feedin``) as an export limit and zero feed-in at negative spot prices.

Built from the settings of kind ``grid``. Nothing set = ``NO_RULES`` (the planners behave as
before).
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date
from typing import Any

from . import feedin, p14a


@dataclass(frozen=True)
class GridRules:
    #: minimum power (W) the controllable devices keep during a §14a reduction (0 = not set)
    floor_w: float = 0.0
    #: export limit in W (None = none)
    export_max_w: float | None = None
    #: feed-in value 0 in stages with a negative spot price
    zero_on_negative: bool = False

    def limit_w(self, limit_w: float) -> float:
        """The cap during a reduction: the grid operator's value, but not below the floor."""
        return max(limit_w, self.floor_w)

    def export_cap(self, own: float | None) -> float | None:
        """The tighter of the own export limit and the legal one (None = none)."""
        caps = [x for x in (own, self.export_max_w) if x is not None]
        return min(caps) if caps else None


NO_RULES = GridRules()


def _w(v: Any) -> float:
    return float(v) if isinstance(v, int | float) and not isinstance(v, bool) and v > 0 else 0.0


def devices(cfg: Mapping[str, Any]) -> list[p14a.Device]:
    """The controllable devices of the settings."""
    out: list[p14a.Device] = []
    if (hp := _w(cfg.get("p14a_hp_w"))) > 0:
        out.append(p14a.Device("heat_pump", hp))
    if (ac := _w(cfg.get("p14a_ac_w"))) > 0:
        out.append(p14a.Device("ac", ac))
    for kind, key in (
        ("wallbox", "p14a_wallboxes"),
        ("battery", "p14a_batteries"),
        ("other", "p14a_other"),
    ):
        out += [p14a.Device(kind, p14a.BASE_W)] * int(_w(cfg.get(key)))
    return out


def parse_date(text: Any) -> date | None:
    try:
        return date.fromisoformat(str(text).strip()) if text else None
    except ValueError:
        return None


def from_cfg(cfg: Mapping[str, Any] | None, today: date) -> GridRules:
    """Rules of the ``grid`` settings ``cfg`` on ``today``. Feed-in rules need ``pv_kwp`` and
    ``commissioned``; ``zero_negative`` always / never overrides the legal zero feed-in."""
    if not cfg:
        return NO_RULES
    floor = p14a.p14a_min_w(devices(cfg), bool(cfg.get("p14a_ems", True)))
    cap: float | None = None
    zero = False
    kwp, comm = _w(cfg.get("pv_kwp")), parse_date(cfg.get("commissioned"))
    if kwp > 0 and comm is not None:
        year = _w(cfg.get("imsys_year"))
        rules = feedin.feed_in_rules(
            kwp,
            comm,
            today,
            imsys=bool(cfg.get("imsys")),
            imsys_year=int(year) if year > 0 else None,
            control_tested=bool(cfg.get("control_tested")),
            feed_in_tariff=bool(cfg.get("feed_in_tariff", True)),
            plug_in=bool(cfg.get("plug_in")),
        )
        cap, zero = rules.export_max_w, rules.zero_on_negative
    mode = cfg.get("zero_negative", "auto")
    if mode == "always":
        zero = True
    elif mode == "never":
        zero = False
    return GridRules(floor, cap, zero)
