"""Data check of input blocks (``stale_min`` -> VALID) and the forecast age limit."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.replay import replay
from custom_components.yaac.engine.series import HOUR

from .helpers import plan as helper_plan
from .test_forecast import ForecastIO, forecast_plan
from .test_manager import FakeIO

SRC = "sensor.yaac_test_gust"
MIN = 60.0


class StaleIO(FakeIO):
    """FakeIO with reports (unchanged values) and the age of each entity."""

    def __init__(self, clock: FakeClock) -> None:
        super().__init__()
        self.clock = clock
        self.reported: dict[str, float] = {}
        self.report_subs: dict[str, list[Callable[[], None]]] = {}

    def subscribe(
        self, entity_id: str, callback: Callable[[], None], reports: bool = False
    ) -> Callable[[], None]:
        unsub = super().subscribe(entity_id, callback)
        if reports:
            self.report_subs.setdefault(entity_id, []).append(callback)
        return unsub

    def set(self, entity_id: str, raw: Any) -> None:
        self.reported[entity_id] = self.clock.now()
        super().set(entity_id, raw)

    def report(self, entity_id: str) -> None:
        """The entity writes its unchanged value again (``last_reported``)."""
        self.reported[entity_id] = self.clock.now()
        for cb in list(self.report_subs.get(entity_id, [])):
            cb()

    def age(self, entity_id: str) -> float | None:
        t = self.reported.get(entity_id)
        return None if t is None else self.clock.now() - t


def plan(stale_min: float, block: str = "IN_REAL") -> dict[str, Any]:
    return {
        "id": "s",
        "enabled": True,
        "blocks": [
            {"id": "i", "type": block, "params": {"entity_id": SRC, "stale_min": stale_min}},
        ],
        "wires": [],
    }


def start(stale_min: float, block: str = "IN_REAL", age: float = 0.0) -> tuple[Any, ...]:
    clock = FakeClock(1000.0)
    io = StaleIO(clock)
    io.states[SRC] = "30" if block == "IN_REAL" else "on"
    io.reported[SRC] = clock.now() - age
    mgr = Manager(clock, io)
    mgr.load([plan(stale_min, block)])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("s").runtime
    assert rt is not None
    return clock, io, mgr, rt


def test_valid_output_only_with_stale_min() -> None:
    cls = get_block_class("IN_REAL")
    assert cls is not None
    assert list(cls.output_ports({})) == ["OUT"]
    assert list(cls.output_ports({"stale_min": 0})) == ["OUT"]
    assert list(cls.output_ports({"stale_min": 30})) == ["OUT", "VALID"]
    entry = cls.catalog()
    assert entry["outputs"] == {"OUT": "REAL", "VALID": "BOOL"}
    assert entry["optional_outputs"] == {"VALID": "stale_min"}


def test_stale_after_minutes_without_report() -> None:
    clock, io, _, rt = start(30)
    assert (rt.get_output("i"), rt.get_output("i", "VALID")) == (30.0, True)
    clock.advance(29 * MIN)
    assert rt.get_output("i", "VALID") is True
    clock.advance(1 * MIN + 1)
    # no report for 30 min: VALID false, OUT keeps the last value
    assert (rt.get_output("i"), rt.get_output("i", "VALID")) == (30.0, False)
    io.set(SRC, "42")
    assert (rt.get_output("i"), rt.get_output("i", "VALID")) == (42.0, True)


def test_unchanged_reports_keep_it_valid() -> None:
    clock, io, _, rt = start(30)
    for _ in range(4):
        clock.advance(20 * MIN)
        io.report(SRC)  # same value written again
    assert rt.get_output("i", "VALID") is True
    clock.advance(31 * MIN)
    assert rt.get_output("i", "VALID") is False
    io.report(SRC)
    assert rt.get_output("i", "VALID") is True


def test_unavailable_is_invalid_at_once() -> None:
    _, io, _, rt = start(30, "IN_BOOL")
    assert rt.get_output("i", "VALID") is True
    io.set(SRC, "unavailable")
    assert (rt.get_output("i"), rt.get_output("i", "VALID")) == (None, False)


def test_age_at_start_counts() -> None:
    clock, _, _, rt = start(30, age=25 * MIN)
    assert rt.get_output("i", "VALID") is True
    clock.advance(5 * MIN + 1)
    assert rt.get_output("i", "VALID") is False


def test_without_stale_min_no_report_subscription() -> None:
    _, io, _, rt = start(0)
    assert io.report_subs == {}
    assert rt.get_output("i", "VALID") is None


def test_simulation_checks_only_unavailable() -> None:
    # the history has no unchanged reports: a quiet sensor must not count as stale
    p = helper_plan([("i", "IN_REAL", {"stale_min": 30})], [])
    r = replay(p, {"i": [(0, 30.0), (2 * HOUR, None)]}, 0, 3 * HOUR)
    assert r.error is None
    assert r.series["i.VALID"] == [(0, True), (2 * HOUR, False)]


class AgedForecastIO(ForecastIO):
    def __init__(self, clock: FakeClock) -> None:
        super().__init__()
        self.clock = clock
        self.reported = clock.now()

    def age(self, entity_id: str) -> float | None:
        return self.clock.now() - self.reported if entity_id == "weather.dwd" else None


def test_forecast_max_age() -> None:
    clock = FakeClock(1000.0)
    io = AgedForecastIO(clock)
    io.reply = [10.0, 20.0]
    mgr = Manager(clock, io)
    mgr.load([forecast_plan(hours_ahead=2, refresh_min=60, max_age_min=90)])
    mgr.start()
    clock.advance(0)
    rt = mgr.get("f").runtime
    assert rt is not None
    assert (rt.get_output("fc"), rt.get_output("fc", "VALID")) == (15.0, True)
    clock.advance(2 * HOUR)  # the weather entity stopped reporting 2 h ago: old forecast
    assert (rt.get_output("fc"), rt.get_output("fc", "VALID")) == (15.0, False)
    io.reported = clock.now()
    clock.advance(HOUR)
    assert rt.get_output("fc", "VALID") is True
