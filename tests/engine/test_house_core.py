"""House mode core (``blocks/house_core``): modes with class fallback, the priority of the
sources, the end rules of a manual mode, periods, calendar text, sleep program."""

from __future__ import annotations

from datetime import date
from typing import Any

import pytest

from custom_components.yaac.blocks import house_core as core
from custom_components.yaac.blocks.house_core import Facts, Manual
from custom_components.yaac.engine import calendar as cal

MODES, PROBLEMS = core.parse_modes(core.DEFAULT_MODES)


def mid(**kw: Any) -> str:
    return core.resolve(MODES, Facts(**kw)).mode.id


def test_default_modes_are_fine() -> None:
    assert PROBLEMS == []
    assert [m.id for m in MODES] == ["present", "away", "away_far", "sleep", "vacation", "guests"]
    assert core.by_id(MODES, "away_far").cls == "away"  # same class as away, never picked by class
    assert core.for_class(MODES, "away").id == "away"
    assert core.by_id(MODES, "guests").guests is True  # type: ignore[union-attr]
    assert core.for_class(MODES, "present").id == "present"  # not the guests mode
    assert MODES[0].label("de") == "Zu Hause" and MODES[0].label("en") == "At home"


@pytest.mark.parametrize(
    ("raw", "fragment"),
    [
        ("x", "list"),
        ([], "list"),
        ([{"id": "Bad", "class": "present"}], "id of"),
        ([{"id": "a", "class": "nope"}], "class one of"),
        (core.DEFAULT_MODES + [{"id": "away", "class": "away"}], "twice"),
        ([{"id": "present", "class": "present"}], "no mode of class away"),
        (
            core.DEFAULT_MODES + [{"id": f"m{i}", "class": "present"} for i in range(13)],
            "at most",
        ),
        (
            core.DEFAULT_MODES + [{"id": "x", "class": "present", "label_en": "Away"}],
            "labels",
        ),
    ],
)
def test_mode_list_problems(raw: Any, fragment: str) -> None:
    _, problems = core.parse_modes(raw)
    assert any(fragment in p for p in problems), problems


def test_own_modes_and_labels() -> None:
    raw = core.DEFAULT_MODES + [
        {"id": "homeoffice", "class": "present", "label_de": "Homeoffice", "manual_only": True},
    ]
    modes, problems = core.parse_modes(raw)
    assert problems == []
    ho = core.by_id(modes, "homeoffice")
    assert ho is not None and ho.label("de") == "Homeoffice" and ho.label("en") == "Homeoffice"
    # the automatic never picks a manual-only mode
    assert core.for_class(modes, "present").id == "present"
    assert core.find(modes, " HOMEOFFICE ").id == "homeoffice"  # type: ignore[union-attr]
    assert core.find(modes, "zu hause").id == "present"  # type: ignore[union-attr]
    assert core.find(modes, "nope") is None and core.find(modes, "") is None


def test_class_fallback_of_an_own_mode() -> None:
    modes, _ = core.parse_modes(
        core.DEFAULT_MODES + [{"id": "party", "class": "present"}, {"id": "trip", "class": "away"}]
    )
    r = core.resolve(modes, Facts(manual="trip"))
    assert (r.mode.id, r.mode.cls, r.mode.flags()["away"]) == ("trip", "away", True)


@pytest.mark.parametrize(
    ("facts", "mode", "source"),
    [
        # automatic: present is the default, also with an unknown presence
        (dict(), "present", "default"),
        (dict(home=True), "present", "default"),
        (dict(home=None), "present", "default"),
        (dict(home=False), "away", "presence"),
        (dict(home=False, vacation_auto=True), "vacation", "presence"),
        (dict(home=True, vacation_auto=True), "vacation", "presence"),  # blips change nothing
        # sleeping counts only while somebody is home
        (dict(home=True, sleeping=True), "sleep", "sleep"),
        (dict(home=None, sleeping=True), "sleep", "sleep"),
        (dict(home=False, sleeping=True), "away", "presence"),
        # periods and calendar beat the automatic
        (dict(home=False, period="guests"), "guests", "period"),
        (dict(home=False, calendar="vacation"), "vacation", "calendar"),
        (dict(period="vacation", calendar="guests"), "guests", "calendar"),
        # manual beats everything
        (dict(manual="sleep", calendar="vacation", period="guests", home=False), "sleep", "manual"),
        (dict(manual="present", vacation_auto=True, home=False), "present", "manual"),
        # unknown ids are ignored
        (dict(manual="nope", home=False), "away", "presence"),
        (dict(calendar="nope", period="guests"), "guests", "period"),
    ],
)
def test_priority_table(facts: dict[str, Any], mode: str, source: str) -> None:
    r = core.resolve(MODES, Facts(**facts))
    assert (r.mode.id, r.source) == (mode, source)


def test_priority_pairs() -> None:
    order = ["manual", "calendar", "period"]
    for i, hi in enumerate(order):
        for lo in order[i + 1 :]:
            f = {hi: "away" if hi != "manual" else "sleep", lo: "guests"}
            if hi == "manual":
                assert core.resolve(MODES, Facts(**f)).source == "manual"
            else:
                assert core.resolve(MODES, Facts(**f)).source == hi


def test_released_skips_a_vacation_of_calendar_or_period_but_not_others() -> None:
    assert mid(calendar="vacation", released=True, home=False) == "away"
    assert mid(period="vacation", released=True) == "present"
    assert mid(calendar="vacation", period="guests", released=True) == "guests"
    assert mid(calendar="guests", released=True) == "guests"


def test_guests_suppress_away_for_the_auto_reference() -> None:
    r = core.resolve(MODES, Facts(manual="guests", home=False))
    assert r.mode.id == "guests" and r.auto.id == "present"  # nobody home is no reason for away
    r = core.resolve(MODES, Facts(manual="present", home=False))
    assert r.auto.id == "away"


def test_until_of_the_source_is_reported() -> None:
    r = core.resolve(MODES, Facts(manual="away", manual_until=100.0))
    assert r.until == 100.0
    r = core.resolve(MODES, Facts(calendar="guests", calendar_until=200.0))
    assert r.until == 200.0
    r = core.resolve(MODES, Facts(period="guests", period_until=300.0))
    assert r.until == 300.0
    assert core.resolve(MODES, Facts()).until == 0.0


# -- distance mode (AUTO_MODE) and stages ------------------------------------------------------
@pytest.mark.parametrize(
    ("facts", "mode", "source"),
    [
        (dict(dist_mode="away_far"), "away_far", "dist"),
        (dict(dist_mode="away_far", home=True), "away_far", "dist"),  # beats presence
        (dict(dist_mode="vacation", home=True, sleeping=True), "vacation", "dist"),
        (dict(dist_mode="away_far", period="guests"), "guests", "period"),  # period beats it
        (dict(dist_mode="away_far", calendar="sleep"), "sleep", "calendar"),
        (dict(dist_mode="away_far", manual="present"), "present", "manual"),
        (dict(dist_mode="nope", home=False), "away", "presence"),  # unknown id is ignored
        (dict(dist_mode=None, home=False), "away", "presence"),
    ],
)
def test_dist_mode_priority_table(facts: dict[str, Any], mode: str, source: str) -> None:
    r = core.resolve(MODES, Facts(**facts))
    assert (r.mode.id, r.source) == (mode, source)


def test_dist_mode_is_ignored_for_away_under_guests() -> None:
    r = core.resolve(MODES, Facts(manual="guests", dist_mode="away_far", home=True))
    assert r.mode.id == "guests" and r.auto.id == "present"
    r = core.resolve(MODES, Facts(manual="present", dist_mode="away_far"))
    assert r.auto.id == "away_far"


def stage(**kw: Any) -> core.Stage:
    return core.Stage(**{"mode": "v", "far_km": 100, "on_s": 60, "near_km": 100, "off_s": 30, **kw})


def test_parse_stages_default_and_units() -> None:
    stages, problems = core.parse_stages(core.DEFAULT_STAGES)
    assert problems == [] and [s.mode for s in stages] == ["vacation", "away_far"]
    assert (stages[0].on_s, stages[0].off_s, stages[1].on_s, stages[1].off_s) == (
        43200.0,
        3600.0,
        1800.0,
        300.0,
    )
    (s,), problems = core.parse_stages([{"mode": "x", "far_km": 5, "on_h": 2, "off_min": 3}])
    assert problems == [] and (s.near_km, s.on_s, s.off_s) == (5.0, 7200.0, 180.0)


@pytest.mark.parametrize(
    ("raw", "fragment"),
    [
        ("x", "list"),
        ([], "list"),
        ([{"mode": "a", "far_km": 1}] * 5, "list"),
        ([{"mode": "A", "far_km": 1}], "mode id"),
        ([{"mode": "a", "far_km": 1}, {"mode": "a", "far_km": 2}], "twice"),
        ([{"mode": "a", "far_km": "x"}], "far_km"),
        ([{"mode": "a", "far_km": 5, "near_km": 6}], "near_km"),
        ([{"mode": "a", "far_km": 5, "on_min": 1, "on_h": 1}], "not both"),
        ([{"mode": "a", "far_km": 5, "off_min": -1}], "duration"),
        ([{"mode": "a", "far_km": 5, "on_h": 500}], "duration"),
    ],
)
def test_parse_stages_problems(raw: Any, fragment: str) -> None:
    assert any(fragment in p for p in core.parse_stages(raw)[1])


def test_stage_step_table() -> None:
    s = stage()
    # off: farther starts the timer, on after on_s, a break restarts
    assert core.stage_step(s, False, None, 150, 0) == (False, 0, 60)
    assert core.stage_step(s, False, 0, 150, 59) == (False, 0, 60)
    assert core.stage_step(s, False, 0, 150, 60) == (True, None, None)
    assert core.stage_step(s, False, 0, 100, 30) == (False, None, None)  # not strictly farther
    # on: closer starts the off timer
    assert core.stage_step(s, True, None, 50, 0) == (True, 0, 30)
    assert core.stage_step(s, True, 0, 50, 30) == (False, None, None)
    assert core.stage_step(s, True, 0, 100, 10) == (True, None, None)  # not strictly closer
    # invalid: nothing changes (the block pauses the timer)
    assert core.stage_step(s, False, 0, None, 10) == (False, 0, None)
    assert core.stage_step(s, True, 0, None, 10) == (True, 0, None)


def test_stage_step_hysteresis_and_zero_time() -> None:
    s = stage(far_km=10, near_km=5, on_s=0, off_s=0)
    assert core.stage_step(s, False, None, 11, 5)[0] is True  # on at once
    assert core.stage_step(s, True, None, 7, 5) == (True, None, None)  # in between: stays on
    assert core.stage_step(s, True, None, 4, 5)[0] is False
    assert core.stage_step(s, False, None, 7, 5) == (False, None, None)  # in between: stays off


@pytest.mark.parametrize(
    ("mode", "rule", "now", "auto_now", "ends"),
    [
        ("away", "next_auto", 10, "present", None),  # auto unchanged
        ("away", "next_auto", 10, "away", "auto"),  # the automatic changed
        ("away", "until", 10, "away", None),  # only the duration counts
        ("away", "forever", 140, "sleep", None),
        ("away", "until", 150, "present", "until"),  # until = 100
        ("away", "forever", 150, "present", "until"),  # a set end holds for every rule
        ("vacation", "next_auto", 10, "away", None),  # a vacation is not ended by the automatic
        ("vacation", "until", 150, "present", "until"),
        ("gone", "forever", 10, "present", "mode"),
    ],
)
def test_manual_end_table(
    mode: str, rule: str, now: float, auto_now: str, ends: str | None
) -> None:
    m = Manual(
        mode, 0.0, 100.0 if now >= 150 else 0.0, "present"
    )  # an end only in the "until" rows
    assert core.manual_end(m, MODES, rule, now, auto_now) == ends


def test_manual_duration() -> None:
    assert core.manual_until("next_auto", 2, 1000) == 1000 + 7200
    assert core.manual_until("until", 0, 1000) == 0.0
    assert core.manual_until("forever", 5, 1000) == 0.0


def test_arrival_ends_only_a_plain_away() -> None:
    assert core.ends_on_arrival(core.by_id(MODES, "away")) is True
    assert core.ends_on_arrival(core.by_id(MODES, "vacation")) is False
    assert core.ends_on_arrival(core.by_id(MODES, "guests")) is False
    assert core.ends_on_arrival(None) is False


def test_calendar_text() -> None:
    assert core.match_calendar(MODES, "Vacation", None).id == "vacation"  # type: ignore[union-attr]
    assert core.match_calendar(MODES, "  URLAUB ", None).id == "vacation"  # type: ignore[union-attr]
    assert core.match_calendar(MODES, "Family guests at the weekend", None).id == "guests"  # type: ignore[union-attr]
    assert core.match_calendar(MODES, "Dentist", None) is None
    assert core.match_calendar(MODES, "", None) is None
    # cal_map first, then the mode names
    m = {"Tenerife": "vacation"}
    assert core.match_calendar(MODES, "Flight to tenerife", m).id == "vacation"  # type: ignore[union-attr]
    assert core.match_calendar(MODES, "Tenerife guests", m).id == "vacation"  # type: ignore[union-attr]
    # a map entry with an unknown mode falls through
    assert core.match_calendar(MODES, "guests", {"guests": "nope"}).id == "guests"  # type: ignore[union-attr]


def test_periods() -> None:
    periods, problems = core.parse_periods(
        [
            {"from": "2026-12-24", "to": "2026-12-27", "mode": "guests"},
            {"from": "2027-01-02", "to": "2027-01-02", "mode": "vacation"},
        ],
        MODES,
    )
    assert problems == [] and periods[0] == (date(2026, 12, 24), date(2026, 12, 27), "guests")
    t = lambda d, h=12: cal.at(date.fromisoformat(d), (h, 0))  # noqa: E731
    assert core.period_at(periods, t("2026-12-23"))[0] is None
    assert core.period_at(periods, t("2026-12-23"))[2] == cal.at(date(2026, 12, 24), (0, 0))
    mode, end, nxt = core.period_at(periods, t("2026-12-27"))  # the last day counts
    assert mode == "guests" and end == cal.at(date(2026, 12, 28), (0, 0)) and nxt == end
    assert core.period_at(periods, t("2026-12-28"))[0] is None
    assert core.period_at(periods, t("2027-01-02"))[0] == "vacation"
    assert core.period_at(periods, t("2027-01-03")) == (None, 0.0, None)


@pytest.mark.parametrize(
    "raw",
    [
        "x",
        [{"from": "2026-12-24", "to": "2026-12-23", "mode": "guests"}],
        [{"from": "2026-12-24", "mode": "guests"}],
        [{"from": "yesterday", "to": "2026-12-24", "mode": "guests"}],
        [{"from": "2026-12-24", "to": "2026-12-26", "mode": "nope"}],
    ],
)
def test_period_problems(raw: Any) -> None:
    assert core.parse_periods(raw, MODES)[1]


def test_sleep_program_over_midnight() -> None:
    points = cal.parse_program("22:30=1; 06:30=0")
    day = date(2026, 12, 6)
    for hm, sleeping in [((22, 0), False), ((22, 31), True), ((3, 0), True), ((6, 31), False)]:
        value, nxt = core.program_value(points, cal.at(day, hm))
        assert value is sleeping and nxt is not None
    assert core.program_value([], cal.at(day, (12, 0))) == (False, None)


def test_house_state_and_hvac() -> None:
    r = core.resolve(MODES, Facts(manual="guests"))
    st = core.house_state(r, 3, 50.0, {"heat": True})
    assert st["mode"] == "guests" and st["class"] == "present" and st["seq"] == 3
    assert st["flags"] == {
        "present": True,
        "away": False,
        "sleep": False,
        "vacation": False,
        "guests": True,
    }
    assert st["source"] == "manual" and st["hvac"] == {"heat": True} and st["since"] == 50.0
    assert core.clean_hvac(
        {"mode": 1, "heat": True, "cool": False, "t_avg": 3.14159, "x": [1]}
    ) == {
        "mode": 1,
        "heat": True,
        "cool": False,
        "t_avg": 3.1,
    }
    assert core.clean_hvac(None) == {} and core.clean_hvac("x") == {}
