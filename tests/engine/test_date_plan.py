"""DATE_PLAN: recurrence maths (engine/dateplan.py) and the block with a FakeClock."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine import dateplan as dp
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


def ev(day: str = "2026-12-24", **kw: Any) -> dict[str, Any]:
    return {"title": "Test", "date": day, "from": "00:00", "to": "03:00", **kw}


def one(raw: dict[str, Any]) -> dp.Event:
    events, errors = dp.parse_events([raw])
    assert errors == []
    return events[0]


def dates(raw: dict[str, Any], lo: str, hi: str) -> list[str]:
    return [
        d.isoformat() for d in dp.starts(one(raw), date.fromisoformat(lo), date.fromisoformat(hi))
    ]


def run(params: dict[str, Any], start: float) -> tuple[Runtime, FakeClock]:
    plan = Plan.from_dict(
        {"id": "p", "blocks": [{"id": "b", "type": "DATE_PLAN", "params": params}]}
    )
    assert validate(plan) == []
    clock = FakeClock(start)
    rt = Runtime(plan, clock)
    rt.start()
    return rt, clock


def out(rt: Runtime) -> dict[str, Any]:
    return {k: rt.get_output("b", k) for k in ("Q", "TITLE", "START", "END", "NEXT")}


# -- validation -----------------------------------------------------------------------------


def test_valid_event_and_defaults() -> None:
    e = one({"title": " Night ", "date": "2026-12-24", "from": "22:00", "to": "6:30"})
    assert (e.title, e.start, e.end, e.repeat, e.enabled, e.all_day) == (
        "Night",
        (22, 0),
        (6, 30),
        "none",
        True,
        False,
    )


@pytest.mark.parametrize(
    ("raw", "text"),
    [
        ({"title": "", "date": "2026-12-24", "from": "1:00", "to": "2:00"}, "title is empty"),
        (ev("2026-02-30"), "real date"),
        (ev("24.12.2026"), "real date"),
        (ev(**{"from": "25:00"}), "from must be a time"),
        (ev(**{"to": ""}), "to must be a time"),
        (ev(repeat="hourly"), "repeat must be one of"),
        (ev(repeat="daily", until="2026-12-01"), "until is before"),
        (ev(repeat="daily", until="x"), "until must be"),
        (ev(enabled="yes"), "enabled must be true or false"),
        ("text", "is not an event"),
    ],
)
def test_readable_errors(raw: Any, text: str) -> None:
    events, errors = dp.parse_events([raw])
    assert events == [] and len(errors) == 1
    assert errors[0].startswith("event 1") and text in errors[0]


def test_all_day_needs_no_times_and_limit() -> None:
    assert one({"title": "x", "date": "2026-12-24", "all_day": True}).all_day
    events, errors = dp.parse_events([ev()] * 201)
    assert len(events) == 200 and "at most 200" in errors[0]
    assert dp.parse_events([ev()] * 200)[1] == []
    assert dp.parse_events("x")[1] and dp.parse_events(None) == ([], [])


def test_check_params_through_the_block() -> None:
    plan = Plan.from_dict(
        {
            "id": "p",
            "blocks": [{"id": "b", "type": "DATE_PLAN", "params": {"EVENTS": [ev("nope")]}}],
        }
    )
    assert any("real date" in e for e in validate(plan))
    plan = Plan.from_dict(
        {"id": "p", "blocks": [{"id": "b", "type": "DATE_PLAN", "params": {"match": "("}}]}
    )
    assert any("match" in e for e in validate(plan))


# -- recurrence -----------------------------------------------------------------------------


def test_none_daily_weekly() -> None:
    assert dates(ev(), "2026-12-01", "2027-01-31") == ["2026-12-24"]
    assert dates(ev(), "2026-12-25", "2027-01-31") == []
    assert dates(ev(repeat="daily"), "2026-12-20", "2026-12-26") == [
        "2026-12-24",
        "2026-12-25",
        "2026-12-26",
    ]
    assert dates(ev(repeat="daily", until="2026-12-25"), "2026-12-20", "2026-12-31") == [
        "2026-12-24",
        "2026-12-25",
    ]
    assert dates(ev(repeat="weekly"), "2026-12-25", "2027-01-15") == [
        "2026-12-31",
        "2027-01-07",
        "2027-01-14",
    ]
    assert dates(ev(repeat="weekly"), "2026-12-17", "2026-12-24") == ["2026-12-24"]


def test_monthly_skips_months_without_the_day() -> None:
    got = dates(ev("2026-01-31", repeat="monthly"), "2026-01-01", "2026-12-31")
    assert got == [
        "2026-01-31",
        "2026-03-31",
        "2026-05-31",
        "2026-07-31",
        "2026-08-31",
        "2026-10-31",
        "2026-12-31",
    ]
    assert dates(ev("2026-11-15", repeat="monthly"), "2026-12-01", "2027-02-28") == [
        "2026-12-15",
        "2027-01-15",
        "2027-02-15",
    ]


def test_yearly_and_feb_29() -> None:
    assert dates(ev("2026-12-24", repeat="yearly"), "2026-01-01", "2028-12-31") == [
        "2026-12-24",
        "2027-12-24",
        "2028-12-24",
    ]
    assert dates(ev("2024-02-29", repeat="yearly"), "2024-01-01", "2033-01-01") == [
        "2024-02-29",
        "2028-02-29",
        "2032-02-29",
    ]


def test_span_overnight_and_equal_times() -> None:
    s, e = dp.span(one(ev(**{"from": "22:00", "to": "06:00"})), date(2026, 12, 24))
    assert (s, e) == (ts(2026, 12, 24, 22), ts(2026, 12, 25, 6))
    s, e = dp.span(one(ev(**{"from": "08:00", "to": "08:00"})), date(2026, 12, 24))
    assert e - s == 24 * H
    s, e = dp.span(one({"title": "x", "date": "2026-12-24", "all_day": True}), date(2026, 12, 24))
    assert (s, e) == (ts(2026, 12, 24), ts(2026, 12, 25))


def test_dst_lengths() -> None:
    # spring forward 2026-03-29 (23 h day), fall back 2026-10-25 (25 h day)
    night = one(ev("2026-03-28", **{"from": "00:00", "to": "06:00"}, repeat="daily"))
    assert dp.span(night, date(2026, 3, 29)) == (ts(2026, 3, 29, 0), ts(2026, 3, 29, 6))
    s, e = dp.span(night, date(2026, 3, 29))
    assert e - s == 5 * H  # one hour skipped
    s, e = dp.span(night, date(2026, 10, 25))
    assert e - s == 7 * H  # one hour twice
    day = one({"title": "x", "date": "2026-10-25", "all_day": True})
    s, e = dp.span(day, date(2026, 10, 25))
    assert e - s == 25 * H


# -- evaluate -------------------------------------------------------------------------------


def test_evaluate_running_next_and_valid_until() -> None:
    events = [one(ev())]
    s = dp.evaluate(events, ts(2026, 12, 23, 12))
    assert (
        s.running == [] and s.next_start == ts(2026, 12, 24) and s.valid_until == ts(2026, 12, 24)
    )
    s = dp.evaluate(events, ts(2026, 12, 24, 1))
    assert s.current() == (ts(2026, 12, 24), ts(2026, 12, 24, 3), "Test")
    assert s.next_start is None and s.valid_until == ts(2026, 12, 24, 3)
    s = dp.evaluate(events, ts(2026, 12, 24, 3))
    assert s.running == [] and s.next_start is None and s.valid_until == dp.INF


def test_disabled_and_match() -> None:
    events = [one(ev(enabled=False)), one(ev(title="Heizung")), one(ev(title="Other"))]
    now = ts(2026, 12, 24, 1)
    assert [r[2] for r in dp.evaluate(events, now).running] == ["Heizung", "Other"]
    import re

    pat = re.compile("heiz", re.IGNORECASE)
    assert [r[2] for r in dp.evaluate(events, now, pat).running] == ["Heizung"]


def test_overlap_latest_start_wins_and_back_to_back() -> None:
    a = one({"title": "A", "date": "2026-12-24", "from": "10:00", "to": "11:00"})
    b = one({"title": "B", "date": "2026-12-24", "from": "11:00", "to": "12:00"})
    c = one({"title": "C", "date": "2026-12-24", "from": "10:30", "to": "13:00"})
    assert dp.evaluate([a, c], ts(2026, 12, 24, 10, 45)).current()[2] == "C"
    assert dp.evaluate([a, c], ts(2026, 12, 24, 10, 15)).current()[2] == "A"
    s_a = dp.evaluate([a, b], ts(2026, 12, 24, 10, 59, 59)).current()
    s_b = dp.evaluate([a, b], ts(2026, 12, 24, 11)).current()
    assert s_a[2] == "A" and s_b[2] == "B" and s_a[0] != s_b[0]


def test_upcoming() -> None:
    e = one(ev(repeat="weekly"))
    got = dp.upcoming(e, ts(2026, 12, 25), 3)
    assert [cal.local(s).date().isoformat() for s, _ in got] == [
        "2026-12-31",
        "2027-01-07",
        "2027-01-14",
    ]
    assert dp.upcoming(one(ev()), ts(2026, 12, 25)) == []
    assert len(dp.upcoming(one(ev()), ts(2026, 12, 24, 1))) == 1  # running counts


# -- block ----------------------------------------------------------------------------------


def test_block_outputs_over_time() -> None:
    rt, clock = run({"EVENTS": [ev(title="Step test")]}, ts(2026, 12, 23, 20))
    assert out(rt) == {"Q": False, "TITLE": "", "START": 0.0, "END": 0.0, "NEXT": ts(2026, 12, 24)}
    clock.advance(ts(2026, 12, 24, 0, 0, 1) - clock.now())
    assert out(rt) == {
        "Q": True,
        "TITLE": "Step test",
        "START": ts(2026, 12, 24),
        "END": ts(2026, 12, 24, 3),
        "NEXT": 0.0,
    }
    clock.advance(ts(2026, 12, 24, 3, 0, 1) - clock.now())
    assert out(rt)["Q"] is False and out(rt)["NEXT"] == 0.0


def test_block_back_to_back_q_stays_true_start_changes() -> None:
    events = [
        {"title": "A", "date": "2026-12-24", "from": "10:00", "to": "11:00"},
        {"title": "B", "date": "2026-12-24", "from": "11:00", "to": "12:00"},
    ]
    rt, clock = run({"EVENTS": events}, ts(2026, 12, 24, 10, 30))
    first = out(rt)
    seen = [first["Q"]]
    clock.advance(ts(2026, 12, 24, 11, 0, 1) - clock.now())
    second = out(rt)
    seen.append(second["Q"])
    assert seen == [True, True]
    assert (first["TITLE"], second["TITLE"]) == ("A", "B") and first["START"] != second["START"]


def test_block_daily_repeat_and_match() -> None:
    events = [ev("2026-12-01", repeat="daily", title="Night"), ev("2026-12-24", title="Other")]
    rt, clock = run({"EVENTS": events, "match": "night"}, ts(2026, 12, 24, 12))
    assert out(rt)["Q"] is False and out(rt)["NEXT"] == ts(2026, 12, 25)
    clock.advance(ts(2026, 12, 25, 1) - clock.now())
    assert out(rt)["Q"] is True and out(rt)["TITLE"] == "Night"


def test_block_over_dst_change() -> None:
    # all-day event on 2026-03-29 (23 h); Q must follow local midnight, not 24 h of seconds
    events = [{"title": "Day", "date": "2026-03-29", "all_day": True}]
    rt, clock = run({"EVENTS": events}, ts(2026, 3, 28, 23, 30))
    assert out(rt)["Q"] is False
    clock.advance(ts(2026, 3, 29, 0, 0, 1) - clock.now())
    assert out(rt)["Q"] is True
    clock.advance(ts(2026, 3, 29, 23, 59) - clock.now())
    assert out(rt)["Q"] is True
    clock.advance(ts(2026, 3, 30, 0, 0, 1) - clock.now())
    assert out(rt)["Q"] is False


def test_block_cache_is_reused_until_the_edge(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = []
    real = dp.evaluate
    monkeypatch.setattr(dp, "evaluate", lambda *a, **k: calls.append(1) or real(*a, **k))
    rt, clock = run({"EVENTS": [ev(repeat="daily")]}, ts(2026, 12, 24, 5))
    n = len(calls)
    for _ in range(5):
        clock.advance(600)
        out(rt)
    # wake-ups every 10 minutes do not re-evaluate before the next start (24:00 = 19 h away)
    assert len(calls) - n <= 1


def test_block_no_events_and_edit() -> None:
    rt, clock = run({"EVENTS": []}, ts(2026, 12, 24, 5))
    assert out(rt) == {"Q": False, "TITLE": "", "START": 0.0, "END": 0.0, "NEXT": 0.0}
    assert clock.pending <= 1


# -- persistence through the manager and the store -------------------------------------------


def test_saved_events_survive_a_restart_with_the_same_output() -> None:
    import json

    from custom_components.yaac.engine.manager import Manager

    from .test_manager import FakeIO

    events = [
        ev(title="Step test", **{"from": "23:00", "to": "03:00"}),
        ev("2026-12-29", title="Bins", repeat="weekly", until="2027-03-31"),
        ev("2026-01-31", title="Meter", all_day=True, repeat="monthly", enabled=False),
    ]
    plan = {
        "id": "dp",
        "name": "Cal",
        "blocks": [{"id": "cal", "type": "DATE_PLAN", "params": {"EVENTS": events}}],
        "wires": [],
    }
    now = ts(2026, 12, 24, 1)
    first = Manager(FakeClock(now), FakeIO())
    saved = first.save(plan)
    # the edit of an event is a second save with the next rev, like the editor does
    edited = json.loads(json.dumps(saved.data))
    edited["blocks"][0]["params"]["EVENTS"][0]["title"] = "Step test 2"
    first.save(edited, rev=saved.data["rev"])
    first.start()
    stored = json.loads(json.dumps(first.dump()))  # what HA's Store writes and reads back

    second = Manager(FakeClock(now), FakeIO())
    second.load(stored)
    second.start()
    got = second.get("dp").data["blocks"][0]["params"]["EVENTS"]
    assert got == first.get("dp").data["blocks"][0]["params"]["EVENTS"]
    assert got[0]["title"] == "Step test 2" and len(got) == 3
    assert second.get("dp").data["rev"] == 2
    for port in ("Q", "TITLE", "START", "END", "NEXT"):
        assert second.value("dp", "cal", port) == first.value("dp", "cal", port)
