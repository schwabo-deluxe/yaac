"""Dynamic electricity prices: ``PRICES`` (price source) and ``PRICE_WINDOW`` (cheapest hours).
Must not import homeassistant; the maths is in ``engine.prices``."""

from __future__ import annotations

import math
from collections.abc import Mapping
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import prices as pr
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .daytime import _Daytime
from .inout import _Fetched

R = PortType.REAL
B = PortType.BOOL
D = PortType.DATA


@register("PRICES", "energy", "€")
class Prices(_Fetched, _Daytime):
    """Dynamic electricity prices of today and tomorrow as a compact series (ct/kWh).

    The manager fetches every ``refresh_min`` minutes (on the clock) and delivers
    ``(points, unit)`` (``None`` = failed: the series is kept). Also accepted: a compact
    series dict (taken as all-in and spot price), ``(series, spot series)``, a raw entry list,
    or a number (a flat price, simulation). The block reads the current slot by the wall clock
    and wakes at every slot
    boundary. ``(points, unit, True)`` (backtest from the recorded sensor) ignores ``factor``.
    """

    outputs = {
        "NOW": R,
        "SPOT": R,
        "SERIES": D,
        "MIN": R,
        "MAX": R,
        "AVG": R,
        "TOMORROW": B,
        "NEGATIVE": B,
        "VALID": B,
    }
    params: ClassVar[dict[str, Any]] = {
        "entity_id": "",
        "source": "auto",
        "attribute": "",
        "select": "",
        "factor": None,
        "adder": 0.0,
        "adder_program": "",
        "vat_pct": 0.0,
        "refresh_min": 15.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "entity_id": {"kind": "entity", "desc": "price sensor"},
        "source": {"options": list(pr.SOURCES), "desc": "where the series comes from"},
        "attribute": {
            "suggest": [",".join(g) for g in pr.PRICE_ATTRIBUTES],
            "desc": "attribute(s) with the series, empty = auto",
        },
        "select": {"desc": "Tibber home / Nord Pool area, empty = first"},
        "factor": {"min": 0, "desc": "raw value -> ct/kWh, empty = from the unit"},
        "adder": {"unit": "ct/kWh", "desc": "added before VAT (grid fee, levies)"},
        "adder_program": {"desc": "time-dependent adder, SCHEDULE syntax"},
        "vat_pct": {"unit": "%", "min": 0, "max": 100, "desc": "VAT on price + adders"},
        "refresh_min": {"unit": "min", "min": 1, "desc": "fetch interval, on the clock"},
    }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        errors: list[str] = []
        try:
            pr.program_points(str(params.get("adder_program") or ""))
        except ValueError as err:
            errors.append(f"adder_program: {err}")
        factor = params.get("factor")
        if factor is not None and (
            isinstance(factor, bool) or not isinstance(factor, int | float) or factor <= 0
        ):
            errors.append("factor: must be a number > 0 or empty")
        vat = params.get("vat_pct")
        if not isinstance(vat, int | float) or isinstance(vat, bool) or not 0 <= vat <= 100:
            errors.append("vat_pct: must be 0–100")
        return errors

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.series: pr.Series | None = None
        self.spot: pr.Series | None = None

    def sim_value(self, value: Any) -> Any:
        if value is None or isinstance(value, tuple | list | Mapping):
            return value
        if isinstance(value, int | float) and not isinstance(value, bool):
            return float(value)
        raise ValueError(f"bad value {value!r} for PRICES: a price or a series needed")

    def accept(self, value: Any) -> None:
        if value is None:
            return  # failed fetch: keep the series
        now = self.now()
        if isinstance(value, int | float) and not isinstance(value, bool):
            self.series = self.spot = pr.flat(float(value), now)
            return
        if isinstance(value, Mapping):
            self.series = self.spot = pr.normalize(value)
            return
        if isinstance(value, tuple) and value and isinstance(value[0], Mapping):
            # (series, spot series) of a running twin (simulation from now)
            self.series = pr.normalize(value[0])
            self.spot = pr.normalize(value[-1])
            return
        pts, unit, recorded = value, "", False
        if isinstance(value, tuple):
            pts, unit, *rest = value
            recorded = bool(rest and rest[0])
        factor = self.p.get("factor")
        if recorded or factor is None:
            factor = pr.auto_factor(str(unit))
        if not isinstance(pts, list):
            return
        pts = (
            [(float(t), float(v)) for t, v in pts]
            if pts and isinstance(pts[0], tuple | list)
            else pr.points(pts)
        )
        try:
            program = pr.program_points(str(self.p.get("adder_program") or ""))
        except ValueError:
            program = []
        series, spot = pr.build(
            pts,
            now,
            float(factor if factor is not None else 1.0),
            float(self.p.get("adder") or 0),
            float(self.p.get("vat_pct") or 0),
            program,
        )
        if series is not None:
            self.series, self.spot = series, spot

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.now()
        series = self.series
        nxt = None
        if series:
            k = math.floor((now - series["t0"]) / series["step"])
            if k < len(series["v"]):
                nxt = series["t0"] + (max(k, -1) + 1) * series["step"]
        self.wake_at(now, nxt if nxt is not None else now + cal.MAX_SLEEP)
        price = pr.at(series, now)
        spot = pr.at(self.spot, now)
        lo, hi, avg = pr.day_stats(series, now)
        return {
            "NOW": price,
            "SPOT": spot,
            "SERIES": series,
            "MIN": lo,
            "MAX": hi,
            "AVG": avg,
            "TOMORROW": pr.has_tomorrow(series, now),
            "NEGATIVE": spot is not None and spot < 0,
            "VALID": price is not None,
        }
