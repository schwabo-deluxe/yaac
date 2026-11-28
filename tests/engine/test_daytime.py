from __future__ import annotations

from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import Runtime

BERLIN = ZoneInfo("Europe/Berlin")
H = 3600.0


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)  # Munich
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def ts(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()


def run(type_: str, params: dict[str, Any], start: float) -> tuple[Runtime, FakeClock]:
    plan = Plan.from_dict({"id": "p", "blocks": [{"id": "b", "type": type_, "params": params}]})
    assert validate(plan) == []
    clock = FakeClock(start)
    rt = Runtime(plan, clock)
    rt.start()
    return rt, clock


def test_parse() -> None:
    assert cal.parse_days("Mo-Fr") == frozenset(range(5))
    assert cal.parse_days("Fr-Mo") == frozenset({4, 5, 6, 0})
    assert cal.parse_days("sa, So") == frozenset({5, 6})
    assert cal.parse_days("") == cal.ALL_DAYS
    assert cal.parse_time("6:30") == (6, 30)
    with pytest.raises(ValueError):
        cal.parse_days("Xy")
    with pytest.raises(ValueError):
        cal.parse_time("25:00")
    assert cal.parse_program("Mo-Fr 06:30=21; 22:00=18,5") == [
        (frozenset(range(5)), (6, 30), 21.0),
        (cal.ALL_DAYS, (22, 0), 18.5),
    ]


def test_bad_params_are_validation_errors() -> None:
    plan = Plan.from_dict(
        {
            "id": "p",
            "blocks": [
                {"id": "w", "type": "TIME_WINDOW", "params": {"ON": "x"}},
                {"id": "s", "type": "SCHEDULE", "params": {"PROGRAM": "Mo 6:00"}},
            ],
        }
    )
    errs = validate(plan)
    assert any("'w'" in e for e in errs) and any("'s'" in e for e in errs)


def test_clock() -> None:
    rt, clock = run("CLOCK", {}, ts(2026, 11, 28, 6, 30))  # Saturday
    assert rt.get_output("b", "HOUR") == 6.5
    assert rt.get_output("b", "WDAY") == 6.0
    assert rt.get_output("b", "WEEKEND") is True
    clock.advance(60 * H + 1)  # Monday 18:30
    assert rt.get_output("b", "HOUR") == 18.5
    assert rt.get_output("b", "WEEKEND") is False


def test_time_window_over_midnight_and_days() -> None:
    # Friday 21:00; window 22:00-06:00 starting Mo-Fr
    rt, clock = run(
        "TIME_WINDOW", {"ON": "22:00", "OFF": "06:00", "DAYS": "Mo-Fr"}, ts(2026, 11, 27, 21)
    )
    assert rt.get_output("b", "Q") is False
    clock.advance(1 * H + 1)  # Fri 22:00
    assert rt.get_output("b", "Q") is True
    clock.advance(7.99 * H)  # Sat 05:59
    assert rt.get_output("b", "Q") is True
    clock.advance(0.02 * H)  # Sat 06:00+
    assert rt.get_output("b", "Q") is False
    clock.advance(17 * H)  # Sat 23:00: Saturday is not a start day
    assert rt.get_output("b", "Q") is False
    clock.advance(24 * H)  # Sun 23:00
    assert rt.get_output("b", "Q") is False  # Sunday is not a start day either


def test_time_window_dst() -> None:
    # 2026-03-29: clocks jump 02:00 -> 03:00 in Berlin
    rt, clock = run("TIME_WINDOW", {"ON": "07:00", "OFF": "08:00"}, ts(2026, 3, 28, 12))
    clock.advance(ts(2026, 3, 29, 7, 0, 30) - clock.now())
    assert rt.get_output("b", "Q") is True
    clock.advance(ts(2026, 3, 29, 8, 0, 30) - clock.now())
    assert rt.get_output("b", "Q") is False


def test_schedule() -> None:
    prog = "Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,So 08:00=21; Sa,So 23:00=18"
    rt, clock = run("SCHEDULE", {"PROGRAM": prog}, ts(2026, 11, 27, 12))  # Friday noon
    assert rt.get_output("b", "OUT") == 21.0
    clock.advance(10.5 * H)  # Fri 22:30
    assert rt.get_output("b", "OUT") == 18.0
    clock.advance(9 * H)  # Sat 07:30, weekend program not yet on
    assert rt.get_output("b", "OUT") == 18.0
    clock.advance(1 * H)  # Sat 08:30
    assert rt.get_output("b", "OUT") == 21.0
    assert rt.get_output("b", "Q") is True
    assert clock.pending == 1


def test_schedule_empty_is_invalid() -> None:
    rt, _ = run("SCHEDULE", {"PROGRAM": ""}, ts(2026, 11, 27, 12))
    assert rt.get_output("b", "OUT") is None


def test_sun_munich() -> None:
    rise, sett = cal.sun_events(datetime(2026, 6, 21).date(), 48.14, 11.58)
    assert rise is not None and sett is not None
    # Munich, 21 June: sunrise ~05:13, sunset ~21:17 CEST
    assert (
        abs(
            datetime.fromtimestamp(rise, BERLIN).hour * 60
            + datetime.fromtimestamp(rise, BERLIN).minute
            - 313
        )
        < 4
    )
    assert (
        abs(
            datetime.fromtimestamp(sett, BERLIN).hour * 60
            + datetime.fromtimestamp(sett, BERLIN).minute
            - 1277
        )
        < 4
    )
    rt, clock = run("SUN", {"SET_OFFSET_MIN": -30}, ts(2026, 6, 21, 12))
    assert rt.get_output("b", "DAY") is True
    assert rt.get_output("b", "ELEV") > 60
    clock.advance(ts(2026, 6, 21, 20, 50) - clock.now())  # after sunset - 30 min
    assert rt.get_output("b", "DAY") is False
    clock.advance(ts(2026, 6, 22, 5, 30) - clock.now())
    assert rt.get_output("b", "DAY") is True


def test_sun_polar_night() -> None:
    cal.configure(lat=78.2, lon=15.6)  # Svalbard
    rt, _ = run("SUN", {}, ts(2026, 12, 21, 12))
    assert rt.get_output("b", "DAY") is False
    assert rt.get_output("b", "RISE") is None


def test_sun_azimuth() -> None:
    def az(h: int, m: int) -> float:
        return cal.sun_position(ts(2026, 6, 21, h, m), 52.52, 13.40)[1]

    assert 175 < az(13, 8) < 185  # solar noon in Berlin (CEST) = south
    assert 70 < az(8, 0) < 110  # morning: east
    assert 250 < az(18, 0) < 290  # evening: west
    cal.configure(lat=52.52, lon=13.40)
    rt, _ = run("SUN", {}, ts(2026, 6, 21, 13, 8))
    assert 175 < rt.get_output("b", "AZ") < 185
