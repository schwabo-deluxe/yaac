"""The PV surplus example through a synthetic day (FakeClock): priority order, minimum times,
export near the reserve at noon, plausible counters."""

from __future__ import annotations

import json
import math
from datetime import datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, migrate, validate
from custom_components.yaac.engine.runtime import Runtime

BERLIN = ZoneInfo("Europe/Berlin")
EXAMPLE = Path(__file__).parents[2] / "examples" / "energy_surplus.json"
LOADS = {"boiler": 2000.0, "hp": 1500.0, "plug": 800.0}
STEP = 2.0
MIN_ON = MIN_OFF = 300.0  # defaults of the kind load (cfg_load sets nothing)


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def pv(hour: float, peak: float, clouds: bool) -> float:
    """Bell curve 06:00-20:00 with its peak at 13:00; optional clouds 10:00-12:00."""
    if not 6 <= hour <= 20:
        return 0.0
    p = peak * math.exp(-(((hour - 13) / 3.0) ** 2))
    if clouds and 10 <= hour < 12 and int(hour * 6) % 2 == 0:
        p *= 0.3  # a cloud every other 10 minutes
    return p


def house(hour: float) -> float:
    return 400.0 + (1500.0 if 18 <= hour < 19 else 0.0)  # cooking


def run_day(peak: float, clouds: bool = False) -> dict[str, Any]:
    raw = json.loads(EXAMPLE.read_text(encoding="utf-8"))["plan"]
    plan = Plan.from_dict(migrate(dict(raw)))
    assert validate(plan) == []
    t0 = datetime(2026, 6, 21, 0, 0, tzinfo=BERLIN).timestamp()
    clock = FakeClock(t0)
    rt = Runtime(plan, clock)
    rt.start()
    rt.set_input("box", False)
    switches: dict[str, list[tuple[float, bool]]] = {k: [] for k in LOADS}
    last = dict.fromkeys(LOADS, False)
    grid_at: dict[float, float] = {}
    e_import = 0.0
    grid = 0.0
    while clock.now() < t0 + 86400 - STEP:
        hour = (clock.now() - t0) / 3600
        drawn = sum(p for k, p in LOADS.items() if last[k])
        grid = house(hour) - pv(hour, peak, clouds) + drawn
        rt.set_input("grid", grid)
        e_import += max(grid, 0.0) * STEP / 3.6e6
        grid_at[round(hour, 4)] = grid
        clock.advance(STEP)
        for k in LOADS:
            q = bool(rt.get_output(k, "Q"))
            if q != last[k]:
                switches[k].append((clock.now() - t0, q))
                last[k] = q
    rt.set_input("grid", grid + 0.5)  # one more execution of the counters
    return {
        "switches": switches,
        "grid": grid_at,
        "e_import": e_import,
        "cost_e": rt.get_output("cost", "E"),
        "cost": rt.get_output("cost", "COST"),
        "feed_e": rt.get_output("feed", "E"),
    }


def check_min_times(switches: dict[str, list[tuple[float, bool]]]) -> None:
    for k, events in switches.items():
        for (t1, q1), (t2, _q2) in zip(events, events[1:], strict=False):
            assert t2 - t1 >= (MIN_ON if q1 else MIN_OFF) - STEP, (k, events)


def test_sunny_day_priority_order_and_reserve() -> None:
    r = run_day(5200.0)
    sw = r["switches"]
    check_min_times(sw)

    def on_at(k: str, hour: float) -> bool:
        state = False
        for t, q in sw[k]:
            if t <= hour * 3600:
                state = q
        return state

    # while the surplus is small the lower loads use it; as soon as the boiler fits it takes
    # its share and keeps it for the whole day (one on period), the others make room
    assert sw["plug"][0][0] < sw["boiler"][0][0]
    assert [q for _t, q in sw["boiler"]] == [True, False]
    t_boiler = sw["boiler"][0][0]
    assert not on_at("hp", t_boiler / 3600 + 0.1) or not on_at("plug", t_boiler / 3600 + 0.1)
    assert all(on_at(k, 13.0) for k in LOADS)  # noon: everything runs
    noon = r["grid"][13.0]
    assert -noon < 800 + 100 + 1  # export near the reserve: not even the smallest load fits
    assert noon < 0  # but still exporting (RESERVE 100 W)
    assert r["cost_e"] == pytest.approx(r["e_import"], abs=0.02)
    assert r["cost"] == pytest.approx(r["cost_e"] * 0.30, abs=0.01)
    assert r["feed_e"] > 0


def test_cloudy_morning_respects_the_minimum_times() -> None:
    r = run_day(6000.0, clouds=True)
    check_min_times(r["switches"])
    assert all(len(ev) <= 12 for ev in r["switches"].values())  # no fast cycling
