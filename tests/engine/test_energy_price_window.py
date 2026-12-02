"""PRICE_WINDOW (cheapest hours) and engine.slots selection (FakeClock)."""

from __future__ import annotations

import itertools
import math
import random
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.prices import PriceWindow
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import Runtime

BERLIN = ZoneInfo("Europe/Berlin")
H = 3600.0


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def ts(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()


DAY0 = ts(2026, 12, 2)
#: hourly prices of two days: cheap at 03-04 and 13-14, expensive in the evening
PRICES = [
    30,
    25,
    20,
    10,
    12,
    20,
    30,
    35,
    32,
    28,
    26,
    24,
    22,
    15,
    16,
    22,
    28,
    38,
    40,
    36,
    32,
    30,
    28,
    27,
]


def series(values: list[float | None], t0: float = DAY0, step: int = 3600) -> dict[str, Any]:
    return {"t0": t0, "step": step, "v": values}


class Window:
    def __init__(
        self,
        start: float,
        cfg: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        duration: float = 2.0,
    ) -> None:
        blocks: list[dict[str, Any]] = [
            {"id": "pr", "type": "PRICES"},
            {"id": "dur", "type": "IN_REAL"},
            {"id": "en", "type": "IN_BOOL"},
            {"id": "w", "type": "PRICE_WINDOW", "params": params or {}},
        ]
        wires = [
            {"from": ["pr", "SERIES"], "to": ["w", "SERIES"]},
            {"from": ["dur", "OUT"], "to": ["w", "DURATION"]},
            {"from": ["en", "OUT"], "to": ["w", "EN"]},
        ]
        if cfg is not None:
            blocks.append({"id": "cfg", "type": "CFG", "params": {"kind": "price_window", **cfg}})
            wires.append({"from": ["cfg", "OUT"], "to": ["w", "CFG"]})
        plan = Plan.from_dict({"id": "t", "blocks": blocks, "wires": wires})
        assert validate(plan) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(plan, self.clock)
        self.rt.start()
        self.rt.set_input("en", True)
        self.rt.set_input("dur", duration)

    def prices(self, values: list[float | None], t0: float = DAY0, step: int = 3600) -> None:
        self.rt.set_input("pr", series(values, t0, step))

    def __getitem__(self, port: str) -> Any:
        return self.rt.get_output("w", port)

    def active_hours(self, until: float) -> list[int]:
        """Local hours (from DAY0) in which ACTIVE is true at the middle of the hour."""
        out = []
        while self.clock.now() < until - 1:
            self.clock.advance(H / 2)
            if self["ACTIVE"]:
                out.append(round((self.clock.now() - DAY0) // H))
            self.clock.advance(H / 2)
        return out


def test_two_cheapest_hours_of_the_day() -> None:
    w = Window(DAY0 + 600)
    w.prices(PRICES * 2)
    assert w["PLAN"]["sel"].count(True) == 2
    assert w.active_hours(DAY0 + 23 * H) == [3, 4]
    assert w["REMAIN"] == 0.0


def test_runtime_counts_and_a_new_period_starts_over() -> None:
    w = Window(DAY0 + 600, duration=3)
    w.prices(PRICES * 2)
    assert w.active_hours(DAY0 + 24 * H) == [3, 4, 13]
    assert w.active_hours(DAY0 + 48 * H) == [27, 28, 37]  # the next day again


def test_contiguous_run_and_commitment() -> None:
    w = Window(DAY0 + 600, cfg={"contiguous": True}, duration=3)
    w.prices(PRICES * 2)
    assert w["START"] == 2.0  # 02-05 and 03-06: mean 14 (tie: earlier) < 13-16: 17.7
    assert w.active_hours(DAY0 + 3 * H) == [2]
    # the rest of the run gets more expensive: the started run is kept
    w.prices([*PRICES[:3], 50, 50, *PRICES[5:]] * 2)
    assert w.active_hours(DAY0 + 23 * H) == [3, 4]


def test_window_over_midnight_and_outside() -> None:
    w = Window(DAY0 + 18 * H, cfg={"from": "22:00", "until": "06:00"}, duration=1)
    w.prices(PRICES * 2)
    assert w["ACTIVE"] is False and w["VALID"] is False  # outside: describes the next period
    plan = w["PLAN"]
    assert plan["t0"] == DAY0 + 22 * H and len(plan["p"]) == 8
    assert w["START"] == 3.0
    assert w.active_hours(DAY0 + 46 * H) == [27]


def test_max_price_ensure_and_unknown_tomorrow() -> None:
    # only today known; window until 06:00 tomorrow: unknown chunks last, later first
    w = Window(DAY0 + 20 * H, cfg={"from": "20:00", "until": "06:00", "max_price": 20}, duration=2)
    w.prices(PRICES)
    sel = w["PLAN"]["sel"]
    assert sel == [False] * 8 + [True, True]  # 04-06 tomorrow: no known price <= 20
    w2 = Window(
        DAY0 + 20 * H,
        cfg={"from": "20:00", "until": "06:00", "max_price": 20, "ensure": False},
        duration=2,
    )
    w2.prices(PRICES)
    assert not any(w2["PLAN"]["sel"])
    # once tomorrow is known, the cheap hours are taken
    w.prices(PRICES * 2)
    assert w.active_hours(DAY0 + 30 * H) == [27, 28]


def test_free_below_runs_extra() -> None:
    w = Window(DAY0 + 600, cfg={"free_below": 13}, duration=1)
    w.prices(PRICES)
    assert w.active_hours(DAY0 + 24 * H) == [3, 4]  # 3 selected, 4 at 12 ct is below 13


def test_duration_edges_and_enable() -> None:
    w = Window(DAY0 + 600, duration=0)
    w.prices(PRICES)
    assert w.active_hours(DAY0 + 24 * H) == []
    w = Window(DAY0 + 20 * H, cfg={"from": "20:00", "until": "22:00"}, duration=5)
    w.prices(PRICES)
    assert w.active_hours(DAY0 + 23 * H) == [20, 21]  # longer than the window: always on
    w = Window(DAY0 + 600, duration=1)
    w.prices(PRICES)
    w.rt.set_input("en", False)
    assert w.active_hours(DAY0 + 24 * H) == []


def test_quarter_hours_and_coarse_series() -> None:
    quarter = [float(20 - (q == 41) * 10) for q in range(96)]  # 10:15 cheap
    w = Window(DAY0 + 600, cfg={"slot_min": 15}, duration=0.25)
    w.prices(quarter, step=900)
    assert w["START"] == 10.25 and w["PLAN"]["step"] == 900
    # hourly prices with 15-minute slots: chunks are an hour
    w = Window(DAY0 + 600, cfg={"slot_min": 15}, duration=0.5)
    w.prices(PRICES)
    assert w["PLAN"]["step"] == 3600 and w["REMAIN"] == 0.5


def test_outputs_rank_price_and_no_series() -> None:
    w = Window(DAY0 + 3 * H + 60)
    w.prices(PRICES)
    assert w["ACTIVE"] is True and w["PRICE"] == 10 and w["RANK"] == 1.0
    w = Window(DAY0 + 600)
    assert w["ACTIVE"] is False and w["VALID"] is False and w["RANK"] is None


def test_own_param_beats_cfg_and_retain() -> None:
    w = Window(DAY0 + 600, cfg={"from": "12:00"}, params={"from": "00:00"}, duration=1)
    w.prices(PRICES)
    assert w["START"] == 3.0
    w.clock.advance(3 * H)
    assert w["ACTIVE"] is True
    w.clock.advance(H)  # 04:10: the hour is done
    assert w["ACTIVE"] is False
    state = w.rt.blocks["w"].get_state()
    fresh = PriceWindow("w", {})
    fresh.set_state(state)
    assert fresh.done_s == pytest.approx(H, abs=1)
    assert fresh.period == DAY0 and fresh.q is False


def test_period_dst_and_slot_size() -> None:
    spring = ts(2026, 3, 29)
    a, b, inside = sl.period(spring + 5 * H, "", "")
    assert (a, b, inside) == (spring, ts(2026, 3, 30), True) and b - a == 23 * H
    a, b, inside = sl.period(DAY0 + 7 * H, "22:00", "06:00")
    assert (a, b, inside) == (DAY0 + 22 * H, DAY0 + 30 * H, False)
    a, b, inside = sl.period(DAY0 + 2 * H, "22:00", "06:00")
    assert (a, b, inside) == (DAY0 - 2 * H, DAY0 + 6 * H, True)
    assert sl.period(DAY0 + 2 * H, "x", "")[:2] == (DAY0, DAY0 + 24 * H)
    assert sl.slot_size(15) == 900 and sl.slot_size(45) == 1800 and sl.slot_size(60, 3600) == 3600
    assert sl.slot_size(15, 3600) == 3600 and sl.slot_size(5) == 900


def _brute(chunks: list[sl.Chunk], need: int, contiguous: bool, max_price: float | None) -> float:
    """Lowest sum over valid selections of known, allowed chunks (inf: none)."""
    ok = [
        i
        for i, c in enumerate(chunks)
        if c[2] is not None and (max_price is None or c[2] <= max_price)
    ]
    best = math.inf
    if contiguous:
        for i in range(len(chunks) - need + 1):
            run = list(range(i, i + need))
            if all(j in ok for j in run):
                best = min(best, sum(chunks[j][2] for j in run))  # type: ignore[misc]
    else:
        for combo in itertools.combinations(ok, need):
            best = min(best, sum(chunks[j][2] for j in combo))  # type: ignore[misc]
    return best


def test_cheapest_matches_brute_force() -> None:
    rng = random.Random(7)
    for _ in range(300):
        n = rng.randint(1, 9)
        chunks: list[sl.Chunk] = [
            (i * H, (i + 1) * H, None if rng.random() < 0.15 else float(rng.randint(-5, 30)))
            for i in range(n)
        ]
        need = rng.randint(1, n)
        contiguous = rng.random() < 0.5
        max_price = None if rng.random() < 0.6 else float(rng.randint(0, 30))
        pick = sl.cheapest(chunks, need, contiguous, max_price, ensure=False)
        best = _brute(chunks, need, contiguous, max_price)
        if contiguous and n <= need:
            continue  # fewer chunks than need: all or nothing
        if math.isinf(best):
            if contiguous:
                assert pick == []
            continue
        if contiguous:
            assert len(pick) == need and pick == list(range(pick[0], pick[0] + need))
        got = sum(chunks[i][2] for i in pick if chunks[i][2] is not None)  # type: ignore[misc]
        if len(pick) == need:
            assert got == pytest.approx(best)


def test_cheapest_ties_and_ensure() -> None:
    chunks: list[sl.Chunk] = [(0, 1, 5.0), (1, 2, 5.0), (2, 3, None), (3, 4, None)]
    assert sl.cheapest(chunks, 1) == [0]
    assert sl.cheapest(chunks, 3) == [0, 1, 3]  # unknown last, the later one first
    assert sl.cheapest(chunks, 3, ensure=False) == [0, 1]
    assert sl.cheapest(chunks, 3, contiguous=True) == [1, 2, 3]  # none fully known: last run
    assert sl.cheapest(chunks, 0) == [] and sl.cheapest([], 2) == []
