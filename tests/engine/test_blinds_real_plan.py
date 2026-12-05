"""The blinds demo on a real room plan (sanitized: ``frontend/test/fixtures/blinds-real-plan.json``): the
BLINDS block, its environment bundle and the covers sit on different sheets behind jump marks. With the
inputs the demo feeds (sun, weather, room, presence, positions) a sunny afternoon shades
and the wind guard stays off; the engine runs a whole day at 720x with a large reserve."""

from __future__ import annotations

import calendar
import json
import time
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, migrate
from custom_components.yaac.engine.jumps import local_refs
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.sim import SimSession
from custom_components.yaac.engine.sim_live import LiveSim

FIXTURE = Path(__file__).parents[2] / "frontend" / "test" / "fixtures" / "blinds-real-plan.json"
DAY = {
    "jal_tmax": 27.0,
    "jal_sonne": 800.0,
    "jal_boe": 12.0,
    "jal_traum": 24.0,
    "jal_anwesend": True,
    "jal_zuhause": 1,
    "jal_heizung": 0,
    "jal_balkon": False,
    "jal_pos_l": 100,
    "jal_pos_r": 100,
    "prv_jemand": True,
    "prv_ankunft": False,
}


@pytest.fixture
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(lat=48.14, lon=11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def rig(series: dict[str, Any], day: tuple[int, int] = (6, 21)) -> tuple[LiveSim, float]:
    mgr = Manager(FakeClock(1_000_000.0), None)
    flat = mgr.expand(Plan.from_dict(migrate(json.loads(FIXTURE.read_text(encoding="utf8")))))
    plan = local_refs(flat.flat)
    types = {b.id: b.type for b in plan.blocks}
    t0 = float(calendar.timegm((2026, *day, 0, 0, 0)))
    inputs = {k: [(t0, [float(v)] if types[k] == "FORECAST" else v)] for k, v in series.items()}
    sim = SimSession(plan, inputs, t0, t0 + 31 * 86400, mgr.policy, keys=[], write_back=False)
    return LiveSim(sim, flat, 720, True, budget=10.0), t0


def status(live: LiveSim) -> dict[str, Any]:
    return live.sim.values()["jal_blinds.status"]


def test_sunny_afternoon_shades_and_the_wind_guard_stays_off(site: Any) -> None:
    # Sep 22, 14:00 UTC: sun az 232, elev 29, on the facade (az 216). Around June 21 the deep balcony
    # (overhang 2.62 m, walls) keeps the window out of the sun the whole day: "window hardly in the sun"
    live, t0 = rig(DAY, (9, 22))
    live.control("jump", seconds=14 * 3600)
    while live.jumping:
        live.run_chunk()
    st = status(live)
    assert st["shade_links"] is True and st["shade_rechts"] is True
    assert st["wind_links"] is False and st["wind_rechts"] is False
    assert "ind" not in str(st["why_links"])  # no wind text ("Windwächter ...")


def test_without_weather_inputs_the_wind_guard_trips(site: Any) -> None:
    live, _ = rig({})  # what the demo did before it found the PACK block behind the jump marks
    live.control("jump", seconds=10 * 3600)
    while live.jumping:
        live.run_chunk()
    assert status(live)["wind_links"] is True


def test_a_day_at_720x_needs_a_small_part_of_the_time(site: Any) -> None:
    live, t0 = rig(DAY)
    start = time.perf_counter()
    ticks = 0
    while live.sim.now - t0 < 86400 and ticks < 2000:
        live.tick(0.1)
        ticks += 1
    assert not live.slow and live.sim.now - t0 >= 86400
    # a day takes 120 s at 720x; a tenth of that as computing time leaves room for a slow host
    assert time.perf_counter() - start < 12.0
