"""Dynamic electricity prices: ``PRICES`` (price source) and ``PRICE_WINDOW`` (cheapest hours).
Must not import homeassistant; the maths is in ``engine.prices``."""

from __future__ import annotations

import math
from collections.abc import Mapping
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import prices as pr
from ..engine import slots as sl
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_schemas import PRICE_WINDOW
from .daytime import _Daytime
from .energy_base import CfgBlock, cfg_meta, cfg_params, num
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
        "SPOT_SERIES": D,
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
            "SPOT_SERIES": self.spot,
            "MIN": lo,
            "MAX": hi,
            "AVG": avg,
            "TOMORROW": pr.has_tomorrow(series, now),
            "NEGATIVE": spot is not None and spot < 0,
            "VALID": price is not None,
        }


@register("PRICE_WINDOW", "energy", "€↓")
class PriceWindow(_Daytime, CfgBlock):
    """Runs a load for ``DURATION`` hours in the cheapest chunks of a daily window.

    The period is the window occurrence that contains now (outside: the next one; a new period
    starts from scratch). Time already run in the period counts (``done_s``); the rest is
    spread over the cheapest remaining chunks (``engine.slots.cheapest``), contiguous runs are
    kept once started. Wakes at every chunk boundary."""

    cfg_kind = PRICE_WINDOW.kind
    retain = True
    inputs = {"SERIES": D, "DURATION": R, "EN": B, "CFG": D}
    outputs = {
        "ACTIVE": B,
        "RANK": R,
        "PRICE": R,
        "START": R,
        "REMAIN": R,
        "PLAN": D,
        "VALID": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {"DURATION": 2.0, "EN": True}
    params: ClassVar[dict[str, Any]] = cfg_params(PRICE_WINDOW.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(PRICE_WINDOW.kind),
        "DURATION": {"unit": "h"},
        "REMAIN": {"unit": "h"},
        "START": {"unit": "h"},
        "PRICE": {"unit": "ct/kWh"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: start of the current period, time run in it (s), end of a started contiguous run
        self.period = 0.0
        self.done_s = 0.0
        self.run_until = 0.0
        #: active at the last execution, and the chunk it was active in
        self.q = False
        self.chunk = 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        now = self.now()
        series = pr.normalize(inp.get("SERIES"))
        ps, pe, inside = sl.period(now, c["from"], c["until"])
        if ps != self.period:
            self.period, self.done_s, self.run_until, self.chunk = ps, 0.0, 0.0, 0.0
        elif self.q and inside:
            self.done_s += max(dt, 0.0)
        dur = num(inp, "DURATION", 0.0) or 0.0
        en = inp.get("EN") is not False
        size = sl.slot_size(c["slot_min"], series["step"] if series else None)
        chunks = pr.chunks(series, size, max(now, ps), pe)
        cur = chunks[0] if chunks and inside else None
        left_s = max(dur * 3600 - self.done_s, 0.0)
        need = math.ceil(left_s / size - 1e-9) if dur > 0 else 0
        if dur * 3600 >= pe - ps - 1e-6 and dur > 0:
            sel = list(range(len(chunks)))  # the whole window
        elif c["contiguous"] and now < self.run_until:
            sel = [i for i, ch in enumerate(chunks) if ch[0] < self.run_until]
        else:
            # the chunk running now stays selected until its end
            keep = self.q and cur is not None and cur[0] == self.chunk
            rest = chunks[1:] if keep else chunks
            pick = sl.cheapest(
                rest,
                need - 1 if keep else need,
                bool(c["contiguous"]),
                c["max_price"],
                bool(c["ensure"]),
            )
            sel = ([0] if keep else []) + [i + 1 if keep else i for i in pick]
            if keep and c["contiguous"] and pick and pick[0] != 0:
                sel = [0]  # a started run is not split
        price = cur[2] if cur else None
        chosen = cur is not None and 0 in sel
        free = c["free_below"]
        active = bool(
            en and inside and (chosen or (free is not None and price is not None and price <= free))
        )
        if active and not self.q:
            self.chunk = cur[0] if cur else 0.0
            if c["contiguous"] and chosen and need > 0:
                self.run_until = (cur[0] if cur else now) + need * size
        elif active and cur is not None:
            self.chunk = cur[0]
        self.q = active
        priced = sorted((p, ch[0]) for ch in chunks if (p := ch[2]) is not None)
        rank = None
        if price is not None and cur is not None:
            rank = float(1 + [s for _, s in priced].index(cur[0]))
        first = next((chunks[i][0] for i in sel if chunks[i][0] + size > now), None)
        start = None
        if first is not None:
            t = cal.local(first)
            start = round(t.hour + t.minute / 60, 3)
        nxt = chunks[0][1] if chunks and inside else ps
        self.wake_at(now, min(nxt, pe) if inside else ps)
        return {
            "ACTIVE": active,
            "RANK": rank,
            "PRICE": None if price is None else round(price, 3),
            "START": start,
            "REMAIN": round(left_s / 3600, 3),
            "PLAN": {
                "t0": chunks[0][0] if chunks else ps,
                "step": size,
                "p": [None if ch[2] is None else round(ch[2], 3) for ch in chunks],
                "sel": [i in sel for i in range(len(chunks))],
                "now": now,
            },
            "VALID": price is not None,
        }


# debug recording (engine/trace.py)
Prices.debug_data = {"*": "summary"}
