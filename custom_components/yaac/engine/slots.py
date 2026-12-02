"""Planning slots: time windows, cheapest-chunk selection and (for the planner blocks) the
slot grid. Pure Python, must not import homeassistant.

A *chunk* is ``(start, stop, mean price | None)`` as ``engine.prices.chunks`` returns it."""

from __future__ import annotations

import math
from datetime import timedelta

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
