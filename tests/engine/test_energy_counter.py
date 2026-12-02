"""ENERGY_COUNTER: integration, prices, count modes, gaps, midnight, reset, retain (FakeClock)."""

from __future__ import annotations

from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.energy import EnergyCounter
from custom_components.yaac.engine import calendar as cal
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


class Counter:
    def __init__(self, start: float, params: dict[str, Any] | None = None) -> None:
        blocks = [
            {"id": "p", "type": "IN_REAL"},
            {"id": "price", "type": "IN_REAL"},
            {"id": "en", "type": "IN_BOOL"},
            {"id": "reset", "type": "IN_BOOL"},
            {"id": "c", "type": "ENERGY_COUNTER", "params": params or {}},
        ]
        wires = [
            {"from": [x, "OUT"], "to": ["c", port]}
            for x, port in (("p", "P"), ("price", "PRICE"), ("en", "EN"), ("reset", "RESET"))
        ]
        plan = Plan.from_dict({"id": "t", "blocks": blocks, "wires": wires})
        assert validate(plan) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(plan, self.clock)
        self.rt.start()
        self.rt.set_input("en", True)
        self.rt.set_input("reset", False)
        self.rt.set_input("price", 0.0)

    def set(self, **v: Any) -> None:
        for k, x in v.items():
            self.rt.set_input(k, x)

    def __getitem__(self, port: str) -> Any:
        return self.rt.get_output("c", port)


def test_one_kw_for_one_hour_is_one_kwh() -> None:
    c = Counter(ts(2026, 6, 1, 10, 0))
    c.set(p=1000.0, price=30.0)
    c.clock.advance(H + 0.01)
    assert c["E"] == pytest.approx(1.0)
    assert c["COST"] == pytest.approx(0.30)
    assert c["E_DAY"] == pytest.approx(1.0)
    assert c["E_PREV"] is None


def test_price_change_mid_hour_counts_the_previous_price() -> None:
    c = Counter(ts(2026, 6, 1, 10, 0))
    c.set(p=2000.0, price=20.0)
    c.clock.advance(H / 2 + 0.01)
    c.set(price=40.0)
    c.clock.advance(H / 2 + 0.01)
    assert c["E"] == pytest.approx(2.0)
    assert c["COST"] == pytest.approx(0.2 + 0.4)


@pytest.mark.parametrize(
    ("count", "e"),
    [("both", 1.0 - 0.5), ("positive", 1.0), ("negative", 0.5)],
)
def test_count_modes_with_a_sign_change(count: str, e: float) -> None:
    c = Counter(ts(2026, 6, 1, 10, 0), {"count": count})
    c.set(p=1000.0)
    c.clock.advance(H + 0.01)
    c.set(p=-500.0)
    c.clock.advance(H + 0.01)
    assert c["E"] == pytest.approx(e)


def test_invalid_power_and_en_false_are_gaps_invalid_price_counts_energy_only() -> None:
    c = Counter(ts(2026, 6, 1, 10, 0))
    c.set(p=1000.0, price=10.0)
    c.clock.advance(H + 0.01)
    c.set(p=None)
    c.clock.advance(H + 0.01)
    assert c["E"] == pytest.approx(1.0)
    c.set(p=1000.0, en=False)
    c.clock.advance(H + 0.01)
    assert c["E"] == pytest.approx(1.0)
    c.set(en=True, price=None)
    c.clock.advance(H + 0.01)
    assert c["E"] == pytest.approx(2.0)
    assert c["COST"] == pytest.approx(0.10)


def test_midnight_rollover_at_the_exact_time() -> None:
    c = Counter(ts(2026, 6, 1, 22, 0))
    c.set(p=1000.0, price=30.0)
    c.clock.advance(2 * H - 1)
    assert c["E_DAY"] == pytest.approx(2.0, abs=0.02)  # last update 23:59
    assert c["E_PREV"] is None
    c.clock.advance(1.01)  # woken at midnight
    assert c["E_PREV"] == pytest.approx(2.0, abs=1e-3)
    assert c["COST_PREV"] == pytest.approx(0.6, abs=1e-3)
    assert c["E_DAY"] == pytest.approx(0.0, abs=1e-3)
    c.clock.advance(H + 0.01)
    assert c["E_DAY"] == pytest.approx(1.0, abs=1e-3)
    assert c["E"] == pytest.approx(3.0, abs=1e-3)


def test_rollover_after_a_restart_on_the_next_day() -> None:
    c = Counter(ts(2026, 6, 1, 20, 0))
    c.set(p=1000.0)
    c.clock.advance(H + 0.01)
    state = c.rt.blocks["c"].get_state()
    c.rt.stop()
    fresh = EnergyCounter("c", {})
    fresh.set_state(state)
    clock = FakeClock(ts(2026, 6, 2, 8, 0))
    fresh.clock = clock
    out = fresh.execute({"P": 500.0, "PRICE": 0.0, "EN": True, "RESET": False}, 0.0)
    assert out["E_PREV"] == pytest.approx(1.0)
    assert out["E_DAY"] == 0.0
    assert out["E"] == pytest.approx(1.0)  # time while HA was down is not counted


def test_reset_edge_but_not_the_first_value() -> None:
    c2 = Counter(ts(2026, 6, 1, 10, 0))
    c2.set(reset=True)  # rising edge after the reference false: clears (nothing yet)
    c2.set(reset=False, p=1000.0)
    c2.clock.advance(H + 0.01)
    c2.set(reset=True)
    assert c2["E"] == 0.0 and c2["E_DAY"] == 0.0
    b = EnergyCounter("x", {})
    b.clock = FakeClock(ts(2026, 6, 1, 10, 0))
    b.e = 5.0
    b.execute({"P": 0.0, "PRICE": 0.0, "EN": True, "RESET": True}, 0.0)  # first value
    assert b.e == 5.0


def test_retain_round_trip() -> None:
    c = Counter(ts(2026, 6, 1, 10, 0))
    c.set(p=1000.0, price=25.0)
    c.clock.advance(H + 0.01)
    state = c.rt.blocks["c"].get_state()
    assert state["e"] == pytest.approx(1.0) and state["day"] is not None
    fresh = EnergyCounter("c", {})
    fresh.set_state(state)
    assert fresh.e == pytest.approx(1.0) and fresh.cost == pytest.approx(0.25)


@pytest.mark.parametrize(("day", "hours"), [((2026, 3, 29), 23), ((2026, 10, 25), 25)])
def test_dst_days(day: tuple[int, int, int], hours: int) -> None:
    c = Counter(ts(*day, 0, 0) - 60)
    c.set(p=1000.0)
    c.clock.advance(60.01)  # just after the midnight that starts the day
    end = ts(day[0], day[1], day[2] + 1, 0, 0)
    c.clock.advance(end - c.clock.now() + 0.01)
    assert c["E_PREV"] == pytest.approx(hours, abs=1e-3)


def test_bad_params() -> None:
    plan = Plan.from_dict(
        {
            "id": "t",
            "blocks": [
                {"id": "c", "type": "ENERGY_COUNTER", "params": {"count": "x", "step_s": 0}}
            ],
        }
    )
    errors = validate(plan)
    assert any("count" in e for e in errors) and any("step_s" in e for e in errors)
