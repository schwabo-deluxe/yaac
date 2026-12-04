"""Planning slots: time windows, cheapest-chunk selection and (for the planner blocks) the
slot grid. Pure Python, must not import homeassistant.

A *chunk* is ``(start, stop, mean price | None)`` as ``engine.prices.chunks`` returns it."""

from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from . import calendar as cal

Chunk = tuple[float, float, float | None]

#: supported chunk lengths (s)
SLOT_SIZES = (900, 1800, 3600)


def slot_size(slot_min: float | None, series_step: float | None = None) -> int:
    """Chunk length in s: ``slot_min`` snapped down to 15/30/60 min (at least 15), at least
    the series step."""
    want = float(slot_min or 60) * 60
    size = max([s for s in SLOT_SIZES if s <= want + 1e-6] or [SLOT_SIZES[0]])
    if series_step and series_step > size:
        size = int(series_step)
    return size


def parse_hm(text: str | None) -> tuple[int, int] | None:
    """``"06:30"`` -> (6, 30); empty or invalid -> None."""
    if not text or not str(text).strip():
        return None
    try:
        return cal.parse_time(str(text))
    except ValueError:
        return None


def period(now: float, frm: str | None, until: str | None) -> tuple[float, float, bool]:
    """``(start, end, inside)`` of the daily window ``frm``-``until`` (local ``HH:MM``) that
    contains ``now``, else the next one (``inside`` false). Both empty = the calendar day;
    ``frm`` empty = from midnight; ``until`` empty or equal = 24 h; ``until`` before ``frm``
    = over midnight."""
    a = parse_hm(frm) or (0, 0)
    b = parse_hm(until) or a
    today = cal.local(now).date()
    nxt: tuple[float, float] | None = None
    for d in (-1, 0, 1):
        day = today + timedelta(days=d)
        start = cal.at(day, a)
        end = cal.at(day + timedelta(days=1 if b <= a else 0), b)
        if start <= now < end:
            return start, end, True
        if start > now and nxt is None:
            nxt = (start, end)
    assert nxt is not None  # the window of tomorrow starts after now
    return nxt[0], nxt[1], False


def cheapest(
    chunks: list[Chunk],
    need: int,
    contiguous: bool = False,
    max_price: float | None = None,
    ensure: bool = True,
) -> list[int]:
    """Indices (ascending) of the ``need`` chunks to run in.

    Candidates: chunks with a price <= ``max_price`` (no limit when None); chunks without a
    price only with ``ensure``, ranked after the priced ones, later ones first (their price
    may still come). Non-contiguous: the ``need`` cheapest (ties: earlier first).
    Contiguous: the ``need`` consecutive chunks with the lowest mean (a non-candidate counts
    as +inf; when every run has one, the last run, but only with ``ensure``; fewer chunks
    than ``need`` = all from now on)."""
    if need <= 0 or not chunks:
        return []

    def ok(p: float | None) -> bool:
        return p is not None and (max_price is None or p <= max_price)

    if not contiguous:
        priced = sorted((p, i) for i, (_, _, p) in enumerate(chunks) if ok(p))
        picked = [i for _, i in priced[:need]]
        if ensure and len(picked) < need:
            unknown = [i for i, (_, _, p) in enumerate(chunks) if p is None]
            picked += sorted(unknown, reverse=True)[: need - len(picked)]
        return sorted(picked)
    n = len(chunks)
    if n <= need:
        if ensure or all(ok(p) for _, _, p in chunks):
            return list(range(n))
        return []
    best, best_i = math.inf, -1
    for i in range(n - need + 1):
        run = [p for _, _, p in chunks[i : i + need]]
        mean = math.fsum(run) / need if all(ok(p) for p in run) else math.inf  # type: ignore[arg-type]
        if mean < best - 1e-12:
            best, best_i = mean, i
    if best_i < 0:
        if not ensure:
            return []
        best_i = n - need  # nothing fully known: as late as possible
    return list(range(best_i, best_i + need))


# --- the shared planner grid (docs/energy-planner.md) -----------------------------------------

FINE_S = 900
COARSE_S = 3600
#: compact series of USED / TAKEN: uniform 15-minute grid
EMIT_STEP = 900
#: default grid of all planners of a plan, so their series line up
FINE_H = 8.0
HORIZON_H = 36.0
#: price when no series is known at all (ct/kWh)
PRICE_FALLBACK_CT = 30.0
#: prices are extended by "same time yesterday" to at least this far ahead
REPEAT_MIN_H = 12.0


@dataclass(frozen=True)
class Stages:
    """Planning stages: ``t0`` (epoch s) and the stage lengths ``dts`` (s)."""

    t0: float
    dts: tuple[int, ...]

    def __len__(self) -> int:
        return len(self.dts)

    @property
    def starts(self) -> tuple[float, ...]:
        out, t = [], self.t0
        for dt in self.dts:
            out.append(t)
            t += dt
        return tuple(out)

    @property
    def end(self) -> float:
        return self.t0 + sum(self.dts)

    def hours(self, k: int) -> float:
        return self.dts[k] / 3600.0

    def index(self, t: float) -> int | None:
        """Stage containing ``t`` (None outside)."""
        for k, (s, dt) in enumerate(zip(self.starts, self.dts, strict=True)):
            if s <= t < s + dt:
                return k
        return None


def stages(now: float, fine_h: float = FINE_H, horizon_h: float = HORIZON_H) -> Stages:
    """15-minute stages from the quarter hour of ``now`` for ``fine_h``, then hourly ones up to
    ``horizon_h`` (both rounded up to the full hour; epoch-aligned, i.e. to the local clock for
    whole- and half-hour zones). Defaults: 32 + 28 = 60 stages from a full hour."""
    t0 = math.floor(now / FINE_S) * FINE_S
    fine_end = math.ceil((t0 + max(fine_h, 0.0) * 3600) / COARSE_S) * COARSE_S
    end = math.ceil((t0 + max(horizon_h, fine_h, 0.25) * 3600) / COARSE_S) * COARSE_S
    fine_end = min(fine_end, end)
    n_fine = int(round((fine_end - t0) / FINE_S))
    n_coarse = int(round((end - fine_end) / COARSE_S))
    return Stages(float(t0), (FINE_S,) * n_fine + (COARSE_S,) * n_coarse)


def _overlap_values(series: Mapping[str, Any], a: float, b: float) -> list[tuple[float, Any]]:
    """``(weight s, value)`` of the series slots overlapping ``[a, b)``."""
    t0, step, v = float(series["t0"]), float(series["step"]), series["v"]
    out: list[tuple[float, Any]] = []
    i = max(int(math.floor((a - t0) / step)), 0)
    while i < len(v):
        s = t0 + i * step
        if s >= b - 1e-6:
            break
        w = min(s + step, b) - max(s, a)
        if w > 1e-6:
            out.append((w, v[i]))
        i += 1
    return out


def resample(series: Mapping[str, Any] | None, st: Stages, how: str = "mean") -> list[float | None]:
    """One value per stage from a compact series: time-weighted ``mean`` (power, price),
    ``min`` or ``max``; None where a slot inside is missing or the series does not cover the
    stage fully."""
    out: list[float | None] = []
    if not series or not series.get("step"):
        return [None] * len(st)
    for s, dt in zip(st.starts, st.dts, strict=True):
        parts = _overlap_values(series, s, s + dt)
        covered = sum(w for w, _ in parts)
        if covered < dt - 1e-6 or any(not _num(x) for _, x in parts):
            out.append(None)
        elif how == "min":
            out.append(min(float(x) for _, x in parts))
        elif how == "max":
            out.append(max(float(x) for _, x in parts))
        else:
            out.append(math.fsum(w * float(x) for w, x in parts) / covered)
    return out


def emit(st: Stages, values: Sequence[float | None]) -> dict[str, Any]:
    """Per-stage values as a compact series on the uniform 15-minute grid (the USED / TAKEN
    format, 144 values for 36 h), rounded to 0.1."""
    v: list[float | None] = []
    for dt, x in zip(st.dts, values, strict=True):
        v += [None if x is None else round(float(x), 1)] * int(dt // EMIT_STEP)
    return {"t0": st.t0, "step": EMIT_STEP, "v": v}


def _num(x: Any) -> bool:
    return isinstance(x, int | float) and not isinstance(x, bool) and math.isfinite(x)


def _per_stage(x: float | Mapping[str, Any] | None, st: Stages, default: float) -> list[float]:
    """A number for every stage, or a series resampled (missing = ``default``)."""
    if isinstance(x, Mapping):
        return [default if v is None else v for v in resample(x, st)]
    return [default if x is None or not _num(x) else float(x)] * len(st)


@dataclass(frozen=True)
class Ledger:
    """What the planners see per stage (all tuples of the same length as ``stages``)."""

    stages: Stages
    #: ct/kWh import, all-in
    price: tuple[float, ...]
    #: ct/kWh earned for exported energy
    feed_in: tuple[float, ...]
    #: base load + TAKEN − PV (W; + = import, − = surplus)
    net_w: tuple[float, ...]
    #: allowed extra grid import for controllable loads (W; inf = no limit)
    cap_w: tuple[float, ...]
    #: power already committed by higher-priority planners (W)
    taken_w: tuple[float, ...]
    #: fallbacks used: prices_repeated, flat_price, no_pv, no_data
    assumed: tuple[str, ...]
    #: export limit (W; inf = none): exported energy beyond it earns nothing
    export_max_w: float = math.inf

    @property
    def valid(self) -> bool:
        return "no_data" not in self.assumed


def _repeat_prices(prices: list[float | None], st: Stages) -> tuple[list[float | None], bool]:
    """Fill unknown stages with the price of the same time of day one (or more) days before,
    taken from the known stages; True when anything was filled."""
    starts = st.starts
    known = {s: p for s, p in zip(starts, prices, strict=True) if p is not None}
    filled = False
    out = list(prices)
    for k, s in enumerate(starts):
        if out[k] is not None:
            continue
        for back in (1, 2):
            p = known.get(s - back * 86400)
            if p is not None:
                out[k], filled = p, True
                break
    return out, filled


def build(
    st: Stages,
    prices: Mapping[str, Any] | None,
    pv: Mapping[str, Any] | None = None,
    load: float | Mapping[str, Any] | None = None,
    taken: Mapping[str, Any] | None = None,
    feed_in: float | Mapping[str, Any] | None = 0.0,
    cap_w: float | Mapping[str, Any] | None = None,
    fallback: float = PRICE_FALLBACK_CT,
    export_max_w: float | None = None,
    spot: Mapping[str, Any] | None = None,
    zero_feed_in_on_negative: bool = False,
) -> Ledger:
    """The ledger of one planner. ``prices``: series ct/kWh (``PRICES.SERIES``); ``pv``: PV
    power forecast W; ``load``: base load W (number or series, missing = 0); ``taken``: TAKEN
    of the higher planners (W); ``feed_in`` ct/kWh; ``cap_w``: allowed extra import (None = no
    limit). Fallbacks (heat-pump plan 3.6): prices beyond the series repeat the same time of
    the day before (``prices_repeated``), the same day's earlier stages count as yesterday's
    for tomorrow; no price at all = ``fallback`` (``flat_price``); no PV = 0 (``no_pv``);
    neither = ``no_data`` (the planner stays neutral). With ``zero_feed_in_on_negative`` and the
    ``spot`` series (market price, ct/kWh, ``PRICES`` SPOT as a series) the feed-in is 0 in stages
    whose spot price is negative (EEG §51, see ``engine.feedin``)."""
    assumed: list[str] = []
    raw = resample(prices, st) if prices else [None] * len(st)
    if all(p is None for p in raw):
        price = [float(fallback)] * len(st)
        assumed.append("flat_price")
    else:
        # the known part of today is "yesterday" for the same hours of tomorrow
        ext = _known_day(prices, st)
        filled, rep = _repeat_prices(
            [ext.get(s) if p is None else p for s, p in zip(st.starts, raw, strict=True)], st
        )
        if rep or any(p is None for p in raw):
            assumed.append("prices_repeated")
        price = [float(fallback) if p is None else p for p in filled]
    pv_w = resample(pv, st) if pv else []
    if not pv or all(p is None for p in pv_w):
        pv_w = [0.0] * len(st)
        assumed.append("no_pv")
    if "flat_price" in assumed and "no_pv" in assumed:
        assumed.append("no_data")
    base = _per_stage(load, st, 0.0)
    tk = _per_stage(taken, st, 0.0)
    net = [b + t - (p or 0.0) for b, t, p in zip(base, tk, pv_w, strict=True)]
    fin = _per_stage(feed_in, st, 0.0)
    if zero_feed_in_on_negative and spot:
        sp = resample(spot, st)
        fin = [0.0 if s is not None and s < 0 else f for f, s in zip(fin, sp, strict=True)]
    return Ledger(
        st,
        tuple(price),
        tuple(fin),
        tuple(net),
        tuple(_per_stage(cap_w, st, math.inf)),
        tuple(tk),
        tuple(assumed),
        math.inf if export_max_w is None else float(export_max_w),
    )


def _known_day(prices: Mapping[str, Any] | None, st: Stages) -> dict[float, float]:
    """Price per start time of every 15-minute slot one day after a known slot (the repeat
    source for stages not covered by the series)."""
    out: dict[float, float] = {}
    if not prices or not prices.get("step"):
        return out
    t0, step = float(prices["t0"]), float(prices["step"])
    end = t0 + step * len(prices["v"])
    horizon = max(st.end, st.t0 + REPEAT_MIN_H * 3600)
    for s, dt in zip(st.starts, st.dts, strict=True):
        if s < end or s >= horizon + 86400:
            continue
        for back in (1, 2):
            parts = _overlap_values(prices, s - back * 86400, s - back * 86400 + dt)
            if parts and sum(w for w, _ in parts) >= dt - 1e-6 and all(_num(x) for _, x in parts):
                out[s] = math.fsum(w * float(x) for w, x in parts) / dt
                break
    return out


def _money(led: Ledger, k: int, net_w: float) -> float:
    """ct of the grid exchange ``net_w`` in stage ``k`` (import costs, export earns)."""
    kwh = led.stages.hours(k) / 1000.0
    if net_w >= 0:
        return led.price[k] * net_w * kwh
    return -led.feed_in[k] * min(-net_w, led.export_max_w) * kwh


def cost(led: Ledger, k: int, extra_w: float) -> float:
    """ct for drawing ``extra_w`` (W, negative = feeding in) in stage ``k`` on top of the
    ledger: surplus it uses costs the lost feed-in, grid energy costs the price, energy
    beyond the export limit earns nothing. ``inf`` when the extra import exceeds ``cap_w``."""
    net = led.net_w[k]
    if max(net + extra_w, 0.0) - max(net, 0.0) > led.cap_w[k] + 1e-9:
        return math.inf
    return _money(led, k, net + extra_w) - _money(led, k, net)


def commit(led: Ledger, own_w: Sequence[float]) -> dict[str, Any]:
    """USED = TAKEN + this planner's own power per stage, as a 15-minute compact series."""
    return emit(led.stages, [t + o for t, o in zip(led.taken_w, own_w, strict=True)])


def changed(
    old: Mapping[str, Any] | None,
    new: Mapping[str, Any] | None,
    now: float,
    hours: float = 6.0,
    frac: float = 0.1,
) -> bool:
    """Re-plan rule for TAKEN (and forecasts): the energy of the difference over the next
    ``hours`` exceeds ``frac`` of the energy of the larger of both (missing = 0)."""
    if old is None and new is None:
        return False
    grid = Stages(math.floor(now / FINE_S) * FINE_S, (FINE_S,) * int(hours * 4))
    a = [x or 0.0 for x in resample(old, grid)] if old else [0.0] * len(grid)
    b = [x or 0.0 for x in resample(new, grid)] if new else [0.0] * len(grid)
    diff = math.fsum(abs(x - y) for x, y in zip(a, b, strict=True))
    ref = max(math.fsum(abs(x) for x in a), math.fsum(abs(y) for y in b))
    return diff > frac * ref + 1e-9
