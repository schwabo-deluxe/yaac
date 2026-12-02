"""engine.prices (provider shapes -> compact series) and the PRICES block (FakeClock)."""

from __future__ import annotations

import json
from datetime import datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.prices import Prices
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine import prices as pr
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import Runtime

from .test_manager import FakeIO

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


def iso(t: float) -> str:
    return datetime.fromtimestamp(t, BERLIN).isoformat()


DAY0 = ts(2026, 12, 2)  # a Wednesday
NOW = DAY0 + 10 * H + 600  # 10:10


# -- provider shapes -> the same compact series -------------------------------------------


def hourly_prices(n: int = 48) -> list[float]:
    return [10.0 + (h % 24) for h in range(n)]


def test_provider_shapes_give_the_same_series() -> None:
    hours = [DAY0 + h * H for h in range(48)]
    eur_kwh = [v / 100 for v in hourly_prices()]
    tibber = [{"start_time": iso(t), "price": v} for t, v in zip(hours, eur_kwh, strict=True)]
    epex = [
        {"start_time": iso(t), "end_time": iso(t + H), "price_per_kwh": v}
        for t, v in zip(hours, eur_kwh, strict=True)
    ]
    nordpool = [
        {"start": iso(t), "end": iso(t + H), "price": v * 1000}
        for t, v in zip(hours, eur_kwh, strict=True)
    ]
    awattar = [
        {
            "start_timestamp": int(t * 1000),
            "end_timestamp": int((t + H) * 1000),
            "marketprice": v * 1000,
        }
        for t, v in zip(hours, eur_kwh, strict=True)
    ]
    entsoe = {
        "prices_today": [
            {"time": iso(t), "price": v} for t, v in zip(hours[:24], eur_kwh, strict=False)
        ],
        "prices_tomorrow": [
            {"time": iso(t), "price": v} for t, v in zip(hours[24:], eur_kwh[24:], strict=True)
        ],
    }
    raw = {
        "raw_today": [
            {"start": iso(t), "end": iso(t + H), "value": v}
            for t, v in zip(hours[:24], eur_kwh, strict=False)
        ],
        "raw_tomorrow": [
            {"start": iso(t), "end": iso(t + H), "value": v}
            for t, v in zip(hours[24:], eur_kwh[24:], strict=True)
        ],
        "today": eur_kwh[:24],
    }
    plain = {"today": eur_kwh[:24], "tomorrow": eur_kwh[24:]}
    expected = {"t0": DAY0, "step": 3600, "v": hourly_prices()}
    cases: list[tuple[list[tuple[float, float]], float]] = [
        (pr.points(tibber), 100),
        (pr.attribute_points({"data": epex}, "", NOW), pr.auto_factor("€/kWh") or 0),
        (pr.points(nordpool), pr.auto_factor("EUR/MWh") or 0),
        (pr.attribute_points({"data": awattar}, "", NOW), 0.1),
        (pr.attribute_points(entsoe, "", NOW), 100),
        (pr.attribute_points(raw, "", NOW), 100),
        (pr.attribute_points(plain, "", NOW), 100),
    ]
    for pts, factor in cases:
        series, spot = pr.build(pts, NOW, factor)
        assert series == expected and spot == expected


def test_auto_factor() -> None:
    assert pr.auto_factor("EUR/MWh") == 0.1
    assert pr.auto_factor("SEK/MWh") == 0.1
    assert pr.auto_factor("ct/kWh") == 1.0
    assert pr.auto_factor("öre/kWh") == 1.0
    assert pr.auto_factor("€/kWh") == 100.0
    assert pr.auto_factor("NOK / kWh") == 100.0
    assert pr.auto_factor("W") is None and pr.auto_factor("") is None


def test_mixed_resolution_holes_duplicates_and_maths() -> None:
    pts = [
        (DAY0, 10.0),  # hourly
        (DAY0 + H, 20.0),
        (DAY0 + H + 900, 21.0),
        (DAY0 + H + 1800, 22.0),
        (DAY0 + H + 2700, 23.0),
        (DAY0 + H + 2700, 24.0),  # duplicate: the last wins
        (DAY0 + 3 * H, 30.0),  # a hole from 02:00 to 03:00
    ]
    series, spot = pr.build(pts, NOW, 1.0, adder=10.0, vat_pct=20.0)
    assert series is not None and spot is not None
    assert series["step"] == 900
    assert spot["v"][:4] == [10.0] * 4  # the hourly point fills its quarter hours
    assert spot["v"][4:8] == [20.0, 21.0, 22.0, 24.0]
    assert spot["v"][8:12] == [None] * 4
    assert spot["v"][12:] == [30.0] * 4
    assert series["v"][0] == 24.0  # (10 + 10) * 1.2
    # adder program: +5 ct from 17:00 to 21:00
    prog = pr.program_points("Mo-So 00:00=0; Mo-So 17:00=5; Mo-So 21:00=0")
    s2, _ = pr.build([(DAY0 + h * H, 10.0) for h in range(24)], NOW, 1.0, program=prog)
    assert s2 is not None
    assert [s2["v"][h] for h in (16, 17, 20, 21)] == [10.0, 15.0, 15.0, 10.0]
    with pytest.raises(ValueError):
        pr.program_points("17:00")


def test_dst_days_and_size() -> None:
    spring = ts(2026, 3, 29)  # 23 h
    autumn = ts(2026, 10, 25)  # 25 h
    for day, slots in ((spring, 92), (autumn, 100)):
        pts = [(day + q * 900.0, 1.0) for q in range(slots)]
        series, _ = pr.build(pts, day + 5 * H, 1.0)
        assert series is not None and len(series["v"]) == slots
        assert pr.day_stats(series, day + H) == (1.0, 1.0, 1.0)
    # four days of quarter hours stay far below the DATA limit (16 KB)
    pts = [(DAY0 + q * 900.0, 12.345 + q / 1000) for q in range(6 * 96)]
    series, _ = pr.build(pts, NOW, 1.0)
    assert series is not None and len(series["v"]) == 4 * 96
    assert len(json.dumps(series)) < 16 * 1024


def test_at_chunks_stats_tomorrow_and_normalize() -> None:
    series, _ = pr.build([(DAY0 + h * H, float(h)) for h in range(30)], NOW, 1.0)
    assert pr.at(series, NOW) == 10.0
    assert pr.at(series, DAY0 - 1) is None and pr.at(series, DAY0 + 30 * H) is None
    assert pr.day_stats(series, NOW) == (0.0, 23.0, 11.5)
    assert pr.has_tomorrow(series, NOW) is False
    full, _ = pr.build([(DAY0 + h * H, 1.0) for h in range(48)], NOW, 1.0)
    assert pr.has_tomorrow(full, NOW) is True
    # chunks: two-hour means, the last one clipped
    assert pr.chunks(series, 7200, DAY0 + 600, DAY0 + 5 * H) == [
        (DAY0, DAY0 + 2 * H, 0.5),
        (DAY0 + 2 * H, DAY0 + 4 * H, 2.5),
        (DAY0 + 4 * H, DAY0 + 5 * H, 4.0),
    ]
    assert pr.chunks(series, 3600, DAY0 + 29 * H, DAY0 + 31 * H)[1][2] is None
    # normalize: compact dict or a raw evcc-like list
    assert pr.normalize(series) == series
    assert pr.normalize({"t0": 0, "step": 0, "v": []}) is None
    assert pr.normalize("x") is None
    rates = [
        {"start": iso(DAY0 + h * H), "end": iso(DAY0 + (h + 1) * H), "value": 0.2} for h in range(3)
    ]
    assert pr.normalize(rates, factor=100) == {"t0": DAY0, "step": 3600, "v": [20.0] * 3}
    assert pr.flat(25.0, NOW, hours=2)["v"] == [25.0] * 13  # midnight to 12:10


def test_replay_inputs_publish_tomorrow_at_13() -> None:
    samples = [(DAY0 - H + q * 900.0 + 5, float(q % 7)) for q in range(5 * 96)]
    feed = pr.replay_inputs(samples, DAY0 + 8 * H, DAY0 + 30 * H, "ct/kWh", DAY0 + 4 * 86400)
    times = [t for t, _ in feed]
    assert times == [DAY0 + 8 * H, DAY0 + 13 * H, DAY0 + 24 * H]
    pts0, unit = feed[0][1]
    assert unit == "ct/kWh" and pts0[0][0] == DAY0 and pts0[-1][0] < DAY0 + 24 * H
    pts1, _ = feed[1][1]
    assert pts1[-1][0] >= DAY0 + 47 * H  # tomorrow from 13:00
    assert pts0[4] == (DAY0 + H, float(8 % 7))  # the price of 01:00 (sensor switched at :00:05)
    assert pr.replay_inputs([], 0, 10, "", 10) == [(0, None)]


# -- the PRICES block ---------------------------------------------------------------------


class PricesIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.reply: Any = None
        self.requests: list[pr.PriceRequest] = []

    def fetch_prices(self, request: pr.PriceRequest, done: Any) -> None:
        self.requests.append(request)
        done(self.reply)


def price_plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "enabled": True,
        "blocks": [
            {"id": "pr", "type": "PRICES", "params": {"entity_id": "sensor.price", **params}},
        ],
        "wires": [],
    }


def test_prices_block_via_manager() -> None:
    clock, io = FakeClock(NOW), PricesIO()
    mgr = Manager(clock, io)
    pts = [(DAY0 + q * 900.0, (q - 40) * 1.0) for q in range(96)]  # EUR/MWh, negative at night
    io.reply = (pts, "EUR/MWh")
    mgr.load([price_plan(adder=20, vat_pct=10)])
    mgr.start()
    clock.advance(0)
    assert io.requests == [pr.PriceRequest("sensor.price")]
    rt = mgr.get("p").runtime
    assert rt is not None
    out = {k: rt.get_output("pr", k) for k in ("NOW", "SPOT", "NEGATIVE", "VALID", "TOMORROW")}
    # 10:10 -> quarter 40: spot 0 EUR/MWh -> 0 ct; all-in (0 + 20) * 1.1
    assert out == {"NOW": 22.0, "SPOT": 0.0, "NEGATIVE": False, "VALID": True, "TOMORROW": False}
    clock.advance(300)  # 10:15: next slot without a fetch
    assert rt.get_output("pr", "SPOT") == 0.1
    io.reply = None  # a failed fetch keeps the series
    clock.advance(15 * 60)
    assert rt.get_output("pr", "VALID") is True and rt.get_output("pr", "SERIES")["step"] == 900
    assert rt.get_output("pr", "MIN") == round((-4 + 20) * 1.1, 3)


def make(params: dict[str, Any] | None = None, start: float = NOW) -> tuple[Runtime, FakeClock]:
    plan = Plan.from_dict(
        {"id": "x", "blocks": [{"id": "pr", "type": "PRICES", "params": params or {}}], "wires": []}
    )
    validate(plan)
    clock = FakeClock(start)
    rt = Runtime(plan, clock)
    rt.start()
    return rt, clock


def test_prices_block_outputs_wake_and_end_of_data() -> None:
    rt, clock = make()
    pts = [(DAY0 + h * H, float(h - 2)) for h in range(24)]
    rt.set_input("pr", (pts, "ct/kWh"))
    assert rt.get_output("pr", "NOW") == 8.0
    assert (rt.get_output("pr", "MIN"), rt.get_output("pr", "MAX")) == (-2.0, 21.0)
    assert rt.get_output("pr", "AVG") == 9.5
    clock.advance(50 * 60 + 1)  # 11:00 by its own wake-up
    assert rt.get_output("pr", "NOW") == 9.0
    clock.advance(14 * H)  # past the end of the data: invalid, series kept
    assert rt.get_output("pr", "VALID") is False and rt.get_output("pr", "NOW") is None
    assert rt.get_output("pr", "SERIES") is not None
    # NEGATIVE uses the market price, not the all-in price
    rt2, _ = make({"adder": 30}, start=DAY0 + 600)
    rt2.set_input("pr", (pts, "ct/kWh"))
    assert rt2.get_output("pr", "NEGATIVE") is True and rt2.get_output("pr", "NOW") == 28.0
    # a hand-set number (simulation): flat price
    rt2.set_input("pr", 12.5)
    assert rt2.get_output("pr", "NOW") == 12.5 and rt2.get_output("pr", "VALID") is True


def test_prices_factor_param_and_recorded_feed() -> None:
    rt, _ = make({"factor": 0.5})
    rt.set_input("pr", ([(DAY0 + h * H, 10.0) for h in range(24)], "EUR/MWh"))
    assert rt.get_output("pr", "NOW") == 5.0
    # backtest feed from the recorded sensor: the factor from its unit, param ignored
    rt.set_input("pr", ([(DAY0 + h * H, 0.3) for h in range(24)], "EUR/kWh", True))
    assert rt.get_output("pr", "NOW") == 30.0


def test_prices_check_params() -> None:
    assert Prices.check_params({**Prices.params}) == []
    bad = {**Prices.params, "factor": 0, "vat_pct": 120, "adder_program": "x"}
    assert len(Prices.check_params(bad)) == 3


def test_prices_sim_value() -> None:
    b = Prices("p")
    assert b.sim_value(3) == 3.0 and b.sim_value(None) is None
    with pytest.raises(ValueError):
        b.sim_value("cheap")
    assert timedelta(hours=1).total_seconds() == H
