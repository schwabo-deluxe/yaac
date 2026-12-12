"""SETPOINT_LEARN: manual changes, correction counter per AT segment, answers, limits, retain."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.climate import (
    bump,
    bump_local,
    curve_text,
    grid_points,
    warmer_side,
)
from custom_components.yaac.blocks.math_adv import interpolate, parse_points
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import Value

from .helpers import plan

BERLIN = ZoneInfo("Europe/Berlin")
H = 3600.0
DAY = 24 * H


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.8, 9.8)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def ts(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()


START = ts(2026, 12, 1, 8, 0)
# explicit grid for the tests below (the block default is -16..32 by 4)
OLD_GRID = {"at_min": -15.0, "at_max": 25.0, "at_step": 5.0}


class L:
    """Runtime with ACT/SP/COOL/EN/YES/NO inputs and the block ``sl``."""

    def __init__(
        self,
        params: dict[str, Any] | None = None,
        state: Any = None,
        start: float = START,
        at: float | None = None,
    ):
        """``at``: wire an outdoor temperature input ``at`` with this value (None: AT unwired)."""
        p = plan(
            [
                ("act", "IN_REAL"),
                *([("at", "IN_REAL")] if at is not None else []),
                ("sp", "IN_REAL"),
                ("cool", "IN_BOOL"),
                ("en", "IN_BOOL"),
                ("yes", "IN_BOOL"),
                ("no", "IN_BOOL"),
                ("snz1", "IN_BOOL"),
                ("snz2", "IN_BOOL"),
                ("snz3", "IN_BOOL"),
                ("sl", "SETPOINT_LEARN", {"room": "Wohnzimmer", **OLD_GRID, **(params or {})}),
            ],
            [
                "act.OUT>sl.ACT",
                "sp.OUT>sl.SP",
                "cool.OUT>sl.COOL",
                "en.OUT>sl.EN",
                "yes.OUT>sl.YES",
                "no.OUT>sl.NO",
                "snz1.OUT>sl.SNZ1",
                "snz2.OUT>sl.SNZ2",
                "snz3.OUT>sl.SNZ3",
                *(["at.OUT>sl.AT"] if at is not None else []),
            ],
        )
        assert validate(p) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(p, self.clock, lambda bid, v: None)
        if state is not None:
            self.rt.restore({"sl": state})
        self.rt.start()
        self.set(
            sp=21.0,
            act=21.0,
            cool=False,
            en=True,
            yes=False,
            no=False,
            snz1=False,
            snz2=False,
            snz3=False,
        )
        if at is not None:
            self.set(at=at)

    def set(self, **values: Any) -> None:
        for bid, value in values.items():
            self.rt.set_input(bid, value)

    def out(self, port: str) -> Value:
        return self.rt.get_output("sl", port)

    def state(self) -> Any:
        return self.rt.blocks["sl"].get_state()

    def to(self, when: float) -> None:
        assert when >= self.clock.now()
        self.clock.advance(when - self.clock.now())

    def day_at(self, day: int, hour: float) -> None:
        """Go to ``hour`` on day ``day`` (0 = the start day)."""
        self.to(ts(2026, 12, 1) + day * DAY + hour * H)

    def raise_by_hand(self, by: float = 0.5, keep: float = 700.0) -> None:
        """The user changes the thermostat; YAAC writes its value back after ``keep`` s."""
        sp = self.rt.get_output("sp", "OUT")
        assert isinstance(sp, float)
        self.set(act=sp + by)
        self.clock.advance(keep)
        self.set(act=sp)

    def answer(self, port: str) -> None:
        self.set(**{port: True})
        self.set(**{port: False})


def change_days(lr: L, days: list[int], by: float = 0.5) -> None:
    for d in days:
        lr.day_at(d, 18)
        lr.raise_by_hand(by)


def test_five_corrections_ask_once() -> None:
    lr = L({"question": "{room}: Sollwert dauerhaft {step} K?", "decimal": ","})
    assert lr.out("OFS") == 0.0 and lr.out("ASK_UP") is False and lr.out("QUESTION") == ""
    assert lr.out("COUNT") == 0.0 and lr.out("REMAIN") == 5.0
    change_days(lr, [0, 1, 3, 4])  # days between do not matter
    assert lr.out("COUNT") == 4.0 and lr.out("REMAIN") == 1.0 and lr.out("ASK_UP") is False
    change_days(lr, [6])
    assert lr.out("ASK_UP") is True and lr.out("REMAIN") == 0.0
    assert lr.out("QUESTION") == "Wohnzimmer: Sollwert dauerhaft +0,5 K?"
    # no timeout: still open days later
    lr.day_at(12, 9)
    assert lr.out("ASK_UP") is True
    assert "ASK_DOWN" not in lr.rt.blocks["sl"].out_ports  # only with lower


def test_counters_do_not_expire() -> None:
    lr = L()
    change_days(lr, [0, 1, 2, 3])
    assert lr.out("COUNT") == 4.0
    lr.day_at(200, 0.5)  # months later
    assert lr.out("COUNT") == 4.0 and lr.out("REMAIN") == 1.0
    change_days(lr, [200])
    assert lr.out("ASK_UP") is True


def test_default_question_text() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently +0.5 K?"


def test_every_held_change_counts() -> None:
    lr = L()
    lr.day_at(0, 9)
    lr.raise_by_hand()
    lr.day_at(0, 20)
    lr.raise_by_hand()
    assert lr.out("COUNT") == 2.0


def test_clicks_inside_one_held_change_count_once() -> None:
    lr = L()
    lr.day_at(0, 9)
    lr.set(act=21.5)
    lr.clock.advance(30)
    lr.set(act=22.0)  # more clicks while the first change waits for its hold time
    lr.clock.advance(30)
    lr.set(act=22.5)
    lr.clock.advance(700)
    assert lr.out("COUNT") == 1.0


def test_opposite_changes_cancel() -> None:
    lr = L({"lower": True})
    lr.day_at(0, 9)
    lr.raise_by_hand()  # +1
    lr.raise_by_hand()  # +2
    lr.raise_by_hand(by=-0.5)  # -1 cancels one
    assert lr.out("COUNT") == 1.0 and lr.out("REMAIN") == 4.0
    lr.raise_by_hand(by=-0.5)
    lr.raise_by_hand(by=-0.5)
    assert lr.out("COUNT") == -1.0
    assert "Cooler" in str(lr.out("INFO")) and lr.out("REMAIN") == 4.0


def test_without_lower_a_lowering_only_cancels() -> None:
    lr = L()
    lr.day_at(0, 9)
    lr.raise_by_hand(by=-0.5)
    assert lr.out("COUNT") == 0.0
    lr.raise_by_hand()
    lr.raise_by_hand(by=-0.5)
    assert lr.out("COUNT") == 0.0


def test_up_then_down_with_hand_pause_cancels() -> None:
    """With the room plan's hand pause SP follows ACT: lowering again is a manual change down."""
    lr = L({"lower": True})
    lr.day_at(0, 9)
    lr.set(act=21.5)
    lr.clock.advance(900)
    lr.set(sp=21.5)  # hand pause: YAAC commands the user's value
    lr.clock.advance(H)
    lr.set(act=21.0)
    lr.clock.advance(900)
    assert lr.out("COUNT") == 0.0


def test_mixed_directions_net_out() -> None:
    lr = L({"lower": True})
    change_days(lr, [0, 1, 2, 3])
    change_days(lr, [4, 5], by=-0.5)
    assert lr.out("COUNT") == 2.0 and lr.out("ASK_UP") is False
    change_days(lr, [6, 7, 8])
    assert lr.out("COUNT") == 5.0 and lr.out("ASK_UP") is True and lr.out("ASK_DOWN") is False


def test_own_writes_do_not_count() -> None:
    lr = L()
    lr.day_at(0, 10)
    # YAAC raises SP; the thermostat follows 10 min later (towards SP)
    lr.set(sp=21.5)
    lr.clock.advance(600)
    lr.set(act=21.5)
    lr.clock.advance(H)
    # the window setback: SP 15, ACT follows, back again
    lr.set(sp=15.0)
    lr.clock.advance(30)
    lr.set(act=15.0)
    lr.clock.advance(H)
    lr.set(sp=21.5)
    lr.clock.advance(900)
    lr.set(act=21.5)
    lr.clock.advance(H)
    assert lr.out("COUNT") == 0.0


def test_short_change_does_not_count_and_small_change_neither() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.raise_by_hand(keep=300)  # back after 5 min
    lr.raise_by_hand(by=0.2, keep=2000)  # below min_dev
    assert lr.out("COUNT") == 0.0


def test_hand_pause_taking_over_act_still_counts() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.set(act=22.0)
    lr.clock.advance(60)
    lr.set(sp=22.0)  # the room plan's hand pause now commands the user's value
    lr.clock.advance(600)
    assert lr.out("COUNT") == 1.0


def test_yes_adds_step_to_the_heating_offset() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    lr.answer("yes")
    assert lr.out("ASK_UP") is False and lr.out("QUESTION") == ""
    assert lr.out("OFS") == 0.5 and lr.out("OFS_HEAT") == 0.5 and lr.out("OFS_COOL") == 0.0
    assert lr.out("COUNT") == 0.0
    # a second YES pulse without a question changes nothing
    lr.answer("yes")
    assert lr.out("OFS") == 0.5


def test_no_resets_the_counter_and_snoozes() -> None:
    lr = L({"snooze_d": 10})
    change_days(lr, list(range(5)))
    lr.answer("no")
    assert lr.out("ASK_UP") is False and lr.out("OFS") == 0.0 and lr.out("COUNT") == 0.0
    change_days(lr, list(range(5, 14)))  # days 5..13 < day 4 + 10
    assert lr.out("COUNT") == 9.0 and lr.out("ASK_UP") is False
    lr.day_at(14, 9)  # snooze over: the days in the window still count
    lr.raise_by_hand()
    assert lr.out("ASK_UP") is True


@pytest.mark.parametrize(("port", "days"), [("snz1", 7), ("snz2", 14), ("snz3", 28)])
def test_snooze_answers(port: str, days: int) -> None:
    """SNZ1..3 forget the band like NO, keep the setpoint and snooze for their own days."""
    lr = L()
    change_days(lr, list(range(5)))
    assert lr.out("ASK_UP") is True
    lr.answer(port)
    assert lr.out("ASK_UP") is False and lr.out("OFS") == 0.0 and lr.out("COUNT") == 0.0
    last = days + 3  # snoozed on day 4: asks again from day 4 + days
    change_days(lr, list(range(5, last + 1)))
    assert lr.out("ASK_UP") is False
    lr.day_at(4 + days, 9)
    lr.raise_by_hand()
    assert lr.out("ASK_UP") is True


def test_snooze_days_are_params_and_no_stays() -> None:
    lr = L({"snooze2_d": 3, "snooze_d": 10, "n_corr": 3})
    change_days(lr, list(range(5)))
    lr.answer("snz2")
    change_days(lr, [5, 6])
    assert lr.out("ASK_UP") is False
    lr.day_at(7, 9)  # day 4 + 3
    lr.raise_by_hand()
    assert lr.out("ASK_UP") is True
    lr.answer("no")  # plain NO: snooze_d
    assert lr.out("ASK_UP") is False
    change_days(lr, list(range(8, 17)))
    assert lr.out("ASK_UP") is False


def test_snooze_answer_without_question_is_ignored() -> None:
    lr = L()
    lr.answer("snz3")  # nothing asked: no snooze
    change_days(lr, list(range(5)))
    assert lr.out("ASK_UP") is True


def test_snooze_survives_restart() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    lr.answer("snz1")
    lr2 = L(state=lr.state(), start=ts(2026, 12, 6, 9, 0))
    change_days(lr2, [5, 6, 7, 8, 9])
    assert lr2.out("ASK_UP") is False
    lr2.day_at(11, 9)  # day 4 + 7
    lr2.raise_by_hand()
    assert lr2.out("ASK_UP") is True


def test_seasons_are_separate() -> None:
    lr = L()
    change_days(lr, [0, 1, 2])
    lr.set(cool=True)
    assert lr.out("COUNT") == 0.0  # another season counts on its own
    change_days(lr, list(range(3, 8)))
    assert lr.out("ASK_UP") is True
    lr.set(cool=False)  # the open question still belongs to cooling
    lr.answer("yes")
    assert lr.out("OFS_COOL") == 0.5 and lr.out("OFS_HEAT") == 0.0 and lr.out("OFS") == 0.0
    lr.set(cool=True)
    assert lr.out("OFS") == 0.5


def test_limit_stops_questions() -> None:
    lr = L({"max_ofs": 0.5})
    change_days(lr, list(range(5)))
    lr.answer("yes")
    assert lr.out("OFS") == 0.5
    change_days(lr, list(range(5, 12)))
    assert lr.out("ASK_UP") is False and lr.out("OFS") == 0.5


def test_lowering_only_with_lower() -> None:
    lr = L()
    change_days(lr, list(range(5)), by=-0.5)
    assert lr.out("COUNT") == 0.0 and lr.out("ASK_UP") is False
    lr = L({"lower": True, "decimal": ","})
    change_days(lr, list(range(5)), by=-0.5)
    assert lr.out("COUNT") == -5.0 and lr.out("ASK_DOWN") is True and lr.out("ASK_UP") is False
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently −0,5 K?"
    lr.answer("yes")
    assert lr.out("OFS") == -0.5 and lr.out("ASK_DOWN") is False


def test_en_off_ignores_changes() -> None:
    lr = L()
    lr.set(en=False)
    change_days(lr, list(range(5)))
    assert lr.out("COUNT") == 0.0
    lr.day_at(5, 18)
    lr.set(en=True)
    lr.set(act=21.5)
    lr.clock.advance(60)
    lr.set(en=False)  # window opens while the change waits: dropped
    lr.clock.advance(H)
    assert lr.out("COUNT") == 0.0


def test_invalid_inputs_hold() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.set(act=None)
    lr.clock.advance(60)
    lr.set(act=21.0)  # back from unavailable with the old value: no change
    lr.clock.advance(H)
    assert lr.out("COUNT") == 0.0 and lr.out("OFS") == 0.0


def test_retain_keeps_offsets_counters_and_open_question() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    state = lr.state()
    assert state["pending"] == 1
    # restart a day later: the question is still open, YES works
    lr2 = L(state=state, start=ts(2026, 12, 8, 9, 0))
    assert lr2.out("ASK_UP") is True and lr2.out("COUNT") == 5.0  # no expiry
    lr2.answer("yes")
    assert lr2.out("OFS") == 0.5
    lr3 = L(state=lr2.state(), start=ts(2026, 12, 9, 9, 0))
    assert lr3.out("OFS") == 0.5 and lr3.out("ASK_UP") is False


def test_retain_counter_continues_after_restart() -> None:
    lr = L()
    change_days(lr, [0, 1])
    lr2 = L(state=lr.state(), start=ts(2026, 12, 3, 9, 0))
    assert lr2.out("COUNT") == 2.0
    lr2.day_at(3, 18)
    lr2.raise_by_hand()
    assert lr2.out("COUNT") == 3.0


def test_offset_param_is_taken_over_when_changed() -> None:
    lr = L({"ofs_heat": 1.0, "ofs_cool": -0.5})
    assert lr.out("OFS") == 1.0 and lr.out("OFS_COOL") == -0.5
    change_days(lr, list(range(5)))
    lr.answer("yes")
    assert lr.out("OFS") == 1.5
    state = lr.state()
    # restart with the same param: learned value stays; with a new one it is taken over
    assert L({"ofs_heat": 1.0}, state=state).out("OFS") == 1.5
    assert L({"ofs_heat": 0.0}, state=state).out("OFS") == 0.0
    assert L({"ofs_heat": 9.0}, state=state).out("OFS") == 2.0  # limited to max_ofs


def test_check_params() -> None:
    p = plan(
        [("sl", "SETPOINT_LEARN", {"n_corr": 25, "step": 0, "decimal": ";"})],
        [],
    )
    errors = " ".join(validate(p))
    assert "n_corr" in errors and "step" in errors and "decimal" in errors


# -- offset curve over the outdoor temperature AT ---------------------------------------

GRID = range(-15, 30, 5)


def flat(v: str) -> str:
    return "; ".join(f"{x}:{v}" for x in GRID)


def ordinal(y: int, m: int, d: int) -> int:
    return date(y, m, d).toordinal()


def at_days(lr: L, temps: dict[int, float], by: float = 0.5) -> None:
    """Raise by hand on the given days at the given outdoor temperatures."""
    for d, t_out in temps.items():
        lr.day_at(d, 18)
        lr.set(at=t_out)
        lr.raise_by_hand(by)


ZERO = [(float(x), 0.0) for x in GRID]


def changed(curve: list[tuple[float, float]]) -> dict[float, float]:
    return {x: y for x, y in curve if y}


def test_side_of_a_change() -> None:
    assert warmer_side("heat", 1) is False and warmer_side("heat", -1) is True
    assert warmer_side("cool", 1) is True and warmer_side("cool", -1) is False


def test_raise_goes_to_the_colder_points() -> None:
    # YES at 4 °C: 5 (the anchor, first point at or above 4) and every colder point +0.5;
    # warmer points stay, the curve blends from 5 to 10 linearly
    raised = bump(ZERO, 4.0, 0.5)
    assert changed(raised) == dict.fromkeys([-15.0, -10.0, -5.0, 0.0, 5.0], 0.5)
    assert interpolate(raised, 4.0) == 0.5 and interpolate(raised, 7.5) == 0.25
    # on a point: that point is the anchor
    assert max(changed(bump(ZERO, 10.0, 0.5))) == 10.0
    # outside the points: the nearest end point
    assert changed(bump(ZERO, -30.0, 1.0)) == {-15.0: 1.0}
    assert bump(ZERO, None, 0.5) == [(x, 0.5) for x, _ in ZERO]


def test_repeated_raises_stay_monotonic() -> None:
    curve = bump(ZERO, 4.0, 0.5)  # ≤ 5: 0.5
    curve = bump(curve, -8.0, 0.5)  # ≤ -5: 1.0
    assert changed(curve) == {-15.0: 1.0, -10.0: 1.0, -5.0: 1.0, 0.0: 0.5, 5.0: 0.5}
    curve = bump(curve, 14.0, 0.5)  # ≤ 15: +0.5
    assert [y for _, y in curve] == [1.5, 1.5, 1.5, 1.0, 1.0, 0.5, 0.5, 0.0, 0.0]
    # a hand-edited dip on the colder side is filled up to the anchor's level
    dip = [(-15.0, 0.0), (-5.0, 1.0), (5.0, 0.0)]
    assert bump(dip, 5.0, 0.5) == [(-15.0, 1.5), (-5.0, 1.5), (5.0, 0.5)]


def test_lowering_goes_to_the_warmer_points() -> None:
    curve = [(float(x), 1.0) for x in GRID]
    lowered = bump(curve, 4.0, -0.5, warmer=True)  # anchor 0 (last point at or below 4)
    assert [y for _, y in lowered] == [1.0, 1.0, 1.0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
    assert interpolate(lowered, 4.0) == 0.5
    # a bump on the warmer side is cut down to the anchor's level
    bumpy = [(0.0, 1.0), (10.0, 2.0), (20.0, 1.0)]
    assert bump(bumpy, 0.0, -0.5, warmer=True) == [(0.0, 0.5), (10.0, 0.5), (20.0, 0.5)]


def test_curve_text_and_grid() -> None:
    assert grid_points(-15, 25, 5) == list(GRID)
    assert grid_points(0, 7, 5) == [0, 5, 7]
    assert curve_text([(-15.0, 0.0), (2.5, -0.25)]) == "-15:0; 2.5:-0.25"


def test_band_learning_asks_with_the_outdoor_temperature() -> None:
    tpl = "{room}: Sollwert bei ca. {at} °C außen dauerhaft {step} K?"
    lr = L({"question_at": tpl, "decimal": ","}, at=3.0)
    at_days(lr, {0: 3.0, 1: 3.0, 2: 4.0, 3: 2.5, 4: 3.5})
    assert lr.out("ASK_UP") is True
    assert lr.out("QUESTION") == "Wohnzimmer: Sollwert bei ca. 5 °C außen dauerhaft +0,5 K?"
    lr.answer("yes")
    assert lr.out("CURVE_HEAT") == "-15:0.5; -10:0.5; -5:0.5; 0:0.5; 5:0.5; 10:0; 15:0; 20:0; 25:0"
    lr.set(at=3.0)
    assert lr.out("OFS") == 0.5 and lr.out("OFS_HEAT") == 0.5
    lr.set(at=-12.0)
    assert lr.out("OFS") == 0.5
    lr.set(at=20.0)
    assert lr.out("OFS") == 0.0
    lr.set(at=8.0)
    assert lr.out("OFS") == 0.2
    lr.set(at=None)  # forecast unavailable: the last AT holds
    assert lr.out("OFS") == 0.2
    assert lr.out("COUNT") == 0.0  # the segment was reset


def test_segments_count_separately() -> None:
    lr = L(at=-3.0)
    at_days(lr, {0: -3.0, 1: -3.5, 2: 12.0, 3: -4.0, 4: 12.4, 5: -3.2})
    assert lr.out("ASK_UP") is False
    lr.set(at=12.0)
    assert lr.out("COUNT") == 2.0 and lr.out("REMAIN") == 3.0
    lr.set(at=-3.0)
    assert lr.out("COUNT") == 4.0 and lr.out("REMAIN") == 1.0
    at_days(lr, {6: -4.5})
    # the point −5 (−7.5 … −2.5): five changes in one segment
    assert lr.out("ASK_UP") is True
    assert (
        lr.out("QUESTION")
        == "Wohnzimmer: setpoint permanently +0.5 K at around −5 °C outside and colder?"
    )
    lr.answer("yes")
    lr.set(at=-5.0)
    assert lr.out("OFS") == 0.5 and lr.out("COUNT") == 0.0
    lr.set(at=12.0)
    assert lr.out("OFS") == 0.0
    assert lr.out("COUNT") == 2.0  # the other segment keeps its counter


def test_segments_are_centred_on_the_curve_points_with_open_ends() -> None:
    lr = L({"band": 10.0}, at=0.0)  # band does not define segments
    lr.day_at(0, 18)
    lr.raise_by_hand()
    lr.set(at=2.4)  # the point 0 covers −2.5 … 2.5
    assert lr.out("COUNT") == 1.0
    lr.set(at=-2.4)
    assert lr.out("COUNT") == 1.0
    lr.set(at=2.5)  # starts the point 5
    assert lr.out("COUNT") == 0.0
    lr.set(at=-2.6)
    assert lr.out("COUNT") == 0.0
    # open ends: below the first and above the last point
    lr = L(at=-100.0)
    lr.day_at(0, 18)
    lr.raise_by_hand()
    lr.set(at=-15.0)
    assert lr.out("COUNT") == 1.0 and "around −15 °C" in str(lr.out("INFO"))
    lr = L(at=99.0)
    lr.day_at(0, 18)
    lr.raise_by_hand()
    lr.set(at=25.0)
    assert lr.out("COUNT") == 1.0 and "around 25 °C" in str(lr.out("INFO"))


def test_info_and_remain_in_both_languages() -> None:
    lr = L(at=2.0)
    assert lr.out("INFO") == "No corrections in this range yet (outside around 0 °C)"
    assert lr.out("REMAIN") == 5.0
    change_days(lr, [0, 1])
    assert lr.out("INFO") == "Warmer: 3 more corrections needed (outside around 0 °C)"
    change_days(lr, [2, 3])
    assert lr.out("INFO") == "Warmer: 1 more correction needed (outside around 0 °C)"
    lr.set(at=-7.0)
    assert lr.out("INFO") == "No corrections in this range yet (outside around −5 °C)"
    de = L({"lang": "de"}, at=2.0)
    assert de.out("INFO") == "Noch keine Korrekturen in diesem Bereich (außen um 0 °C)"
    change_days(de, [0, 1])
    assert de.out("INFO") == "Wärmer: noch 3 Korrekturen nötig (außen um 0 °C)"
    change_days(de, [2, 3])
    assert de.out("INFO") == "Wärmer: noch 1 Korrektur nötig (außen um 0 °C)"
    de.set(at=None)
    assert "Korrektur" in str(de.out("INFO"))  # the last AT holds
    no_at = L({"lang": "de"})
    assert no_at.out("INFO") == "Noch keine Korrekturen"
    change_days(no_at, [0])
    assert no_at.out("INFO") == "Wärmer: noch 4 Korrekturen nötig"
    lr.set(at=2.0)
    change_days(lr, [4])
    assert (
        lr.out("REMAIN") == 0.0
        and lr.out("INFO") == "Warmer: enough corrections (outside around 0 °C)"
    )


def test_cooling_info_and_n_corr() -> None:
    lr = L({"lower": True, "n_corr": 3}, at=25.0)
    lr.set(cool=True)
    at_days(lr, {0: 25.0}, by=-0.5)
    assert lr.out("INFO") == "Cooler: 2 more corrections needed (outside around 25 °C)"
    assert lr.out("COUNT") == -1.0 and lr.out("REMAIN") == 2.0


def test_no_snoozes_only_the_band() -> None:
    lr = L(at=0.0)
    at_days(lr, dict.fromkeys(range(5), 0.0))
    assert lr.out("ASK_UP") is True
    lr.answer("no")
    at_days(lr, dict.fromkeys(range(5, 10), 15.0))
    assert lr.out("ASK_UP") is True and "15 °C" in str(lr.out("QUESTION"))
    lr.answer("no")
    at_days(lr, dict.fromkeys(range(10, 15), 1.0))  # near the first NO: still snoozed
    assert lr.out("ASK_UP") is False
    at_days(lr, dict.fromkeys(range(15, 20), 1.0))  # 14 days after the first NO
    assert lr.out("ASK_UP") is True


def test_without_at_the_curve_stays_flat() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently +0.5 K?"
    lr.answer("yes")
    assert lr.out("CURVE_HEAT") == flat("0.5") and lr.out("OFS") == 0.5


def test_seasons_have_their_own_curves() -> None:
    lr = L({"lower": True}, at=25.0)
    lr.set(cool=True)
    at_days(lr, dict.fromkeys(range(5), 25.0), by=-0.5)
    assert lr.out("ASK_DOWN") is True and "−0.5 K at around 25 °C" in str(lr.out("QUESTION"))
    lr.answer("yes")
    assert lr.out("OFS") == -0.5 and lr.out("OFS_COOL") == -0.5 and lr.out("OFS_HEAT") == 0.0
    assert lr.out("CURVE_HEAT") == flat("0")
    lr.set(cool=False)
    assert lr.out("OFS") == 0.0


def test_limit_per_point() -> None:
    # a curve set by hand keeps its own points: here only -15 and 25
    lr = L({"curve_heat": "-15:0.4; 25:0", "max_ofs": 0.8}, at=0.0)
    at_days(lr, dict.fromkeys(range(5), 3.0))
    lr.answer("yes")  # anchor 25: both points +0.5, -15 limited (0.9 → 0.8)
    assert lr.out("CURVE_HEAT") == "-15:0.8; 25:0.5"
    at_days(lr, dict.fromkeys(range(5, 10), 3.0))
    assert lr.out("ASK_UP") is False  # 0.665 at 3 °C + 0.5 > 0.8


def test_lowering_in_heating_goes_warmer_cooling_raise_too() -> None:
    lr = L({"lower": True, "ofs_heat": 1.0}, at=0.0)
    at_days(lr, dict.fromkeys(range(5), 0.0), by=-0.5)
    assert lr.out("ASK_DOWN") is True
    lr.answer("yes")
    assert (
        lr.out("CURVE_HEAT") == "-15:1; -10:1; -5:1; 0:0.5; 5:0.5; 10:0.5; 15:0.5; 20:0.5; 25:0.5"
    )
    lr2 = L(at=21.0)
    lr2.set(cool=True)
    at_days(lr2, dict.fromkeys(range(5), 21.0))
    lr2.answer("yes")  # overcooled at 21 °C: 20 and every warmer point
    assert lr2.out("CURVE_COOL") == "-15:0; -10:0; -5:0; 0:0; 5:0; 10:0; 15:0; 20:0.5; 25:0.5"


def test_old_flat_offset_migrates_to_a_flat_curve() -> None:
    old = {
        "ofs_heat": 1.0,
        "ofs_cool": -0.5,
        "seen_heat": 0.0,
        "seen_cool": 0.0,
        "days": {str(ordinal(2026, 12, 1)): 0.5},
        "days_season": "heat",
        "pending": 0,
        "pending_season": "heat",
        "snooze": {"heat_up": ordinal(2026, 12, 20)},
    }
    lr = L(state=old, at=-10.0)
    assert lr.out("OFS") == 1.0 and lr.out("OFS_COOL") == -0.5
    assert lr.out("CURVE_HEAT") == flat("1") and lr.out("COUNT") == 0.0  # old days dropped
    state = lr.state()
    assert state["snooze"] == {"heat_up": [[ordinal(2026, 12, 20), None]]}
    assert L(state=state, at=20.0).out("OFS") == 1.0


def test_curve_param_is_taken_over_when_changed() -> None:
    lr = L({"curve_heat": "-10:1; 20:0"}, at=5.0)
    assert lr.out("OFS") == 0.5
    at_days(lr, dict.fromkeys(range(5), 5.0))
    lr.answer("yes")
    assert lr.out("OFS") == 1.0
    state = lr.state()
    assert L({"curve_heat": "-10:1; 20:0"}, state=state, at=5.0).out("OFS") == 1.0
    assert L({"curve_heat": "-10:2; 20:2"}, state=state, at=5.0).out("OFS") == 2.0
    assert L({"curve_heat": "-10:9; 20:9"}, state=state, at=5.0).out("OFS") == 2.0  # max_ofs


def test_curve_param_live_in_the_running_plan() -> None:
    lr = L(at=0.0)
    lr.rt.set_params("sl", {"room": "Wohnzimmer", "curve_heat": "-15:0; 0:1; 25:0"})
    assert lr.out("OFS") == 1.0 and lr.out("CURVE_HEAT") == "-15:0; 0:1; 25:0"


def test_grid_change_moves_the_curve() -> None:
    lr = L({"curve_heat": "-15:0; 25:2"}, at=0.0)
    grid = {"at_min": -10.0, "at_max": 20.0, "at_step": 10.0}
    lr2 = L({"curve_heat": "-15:0; 25:2", **grid}, state=lr.state(), at=0.0)
    assert lr2.out("CURVE_HEAT") == "-10:0.25; 0:0.75; 10:1.25; 20:1.75"


def test_grid_change_remaps_the_counters() -> None:
    lr = L(at=-3.0)  # nearest point -5 (index 2)
    at_days(lr, {0: -3.0, 1: -4.0})
    assert lr.out("COUNT") == 2.0
    lr.set(at=14.0)
    assert lr.out("COUNT") == 0.0
    lr.rt.set_params("sl", {"room": "Wohnzimmer", "at_min": -16.0, "at_max": 32.0, "at_step": 8.0})
    lr.set(at=-2.5)  # new nearest point 0: the corrections moved with their AT
    assert lr.out("COUNT") == 2.0
    lr.set(at=14.0)
    assert lr.out("COUNT") == 0.0
    at_days(lr, {2: -2.0, 3: -3.0, 4: -4.0})  # the old and new corrections add up
    assert lr.out("ASK_UP") is True
    assert " 0 °C" in str(lr.out("QUESTION"))  # the question names the new point


def test_grid_change_keeps_an_open_question_at_its_at() -> None:
    lr = L(at=-3.0)
    at_days(lr, dict.fromkeys(range(5), -3.0))
    assert lr.out("ASK_UP") is True
    old_seg = lr.state()["pending_seg"]
    lr.rt.set_params("sl", {"room": "Wohnzimmer", "at_min": -16.0, "at_max": 32.0, "at_step": 4.0})
    lr.set(at=0.0)
    st = lr.state()
    assert st["pending_at"] == -5.0 and st["pending_seg"] != old_seg
    assert st["pending_seg"] == "3"  # points -16, -12, -8, -4: -5 is nearest to -4
    assert lr.out("ASK_UP") is True
    lr.answer("yes")
    assert lr.out("COUNT") == 0.0
    assert lr.state()["counts"].get("heat", {}) == {}
    lr.set(at=-3.0)
    assert lr.out("OFS") > 0


def test_retain_keeps_curve_band_and_open_question() -> None:
    lr = L(at=-2.0)
    at_days(lr, dict.fromkeys(range(5), -2.0))
    state = lr.state()
    assert state["pending_at"] == 0.0 and state["last_at"] == -2.0  # the point of the segment
    lr2 = L(state=state, start=ts(2026, 12, 6, 9, 0), at=10.0)
    assert lr2.out("ASK_UP") is True and "um 0 °C" not in str(lr2.out("QUESTION"))
    assert "around 0 °C" in str(lr2.out("QUESTION"))
    lr2.answer("yes")
    lr3 = L(state=lr2.state(), start=ts(2026, 12, 7, 9, 0), at=-2.0)
    assert lr3.out("OFS") == 0.5 and lr3.out("ASK_UP") is False


def test_check_params_curve_and_grid() -> None:
    bad = {"curve_heat": "1:2", "at_min": 0.0, "at_max": 100.0, "at_step": 1.0}
    errors = " ".join(validate(plan([("sl", "SETPOINT_LEARN", bad)], [])))
    assert "curve_heat" in errors and "curve points" in errors


def test_question_names_direction_step_and_the_side_of_the_curve_in_both_languages() -> None:
    lr = L({"lower": True, "lang": "de", "decimal": ","}, at=3.0)
    at_days(lr, dict.fromkeys(range(5), 3.0))
    # heating raise: the change applies at 3 degrees and at every colder point
    assert lr.out("QUESTION") == "Wohnzimmer: Sollwert dauerhaft +0,5 K, außen um 5 °C und kälter?"
    lr2 = L({"lower": True, "lang": "de"}, at=3.0)
    at_days(lr2, dict.fromkeys(range(5), 3.0), by=-0.5)
    assert lr2.out("QUESTION") == "Wohnzimmer: Sollwert dauerhaft −0.5 K, außen um 5 °C und wärmer?"
    lr3 = L({"lower": True}, at=3.0)
    at_days(lr3, dict.fromkeys(range(5), 3.0), by=-0.5)
    assert (
        lr3.out("QUESTION")
        == "Wohnzimmer: setpoint permanently −0.5 K at around 5 °C outside and warmer?"
    )
    lr4 = L({"question_at": "{dir} {step} K, {range}", "lang": "de"}, at=3.0)
    at_days(lr4, dict.fromkeys(range(5), 3.0))
    assert lr4.out("QUESTION") == "anheben +0.5 K, außen um 5 °C und kälter"


# -- apply: local (shading: curve over the sun elevation, offset in %) ----------------------
SHADING = {
    "apply": "local",
    "unit": "%",
    "at_unit": "°",
    "at_min": 0.0,
    "at_max": 60.0,
    "at_step": 5.0,
    "band": 5.0,
    "step": 10.0,
    "min_dev": 5.0,
    "max_ofs": 40.0,
}


def test_bump_local_shares_the_step_between_the_bracketing_points() -> None:
    flat = [(0.0, 0.0), (5.0, 0.0), (10.0, 0.0), (15.0, 0.0)]
    assert bump_local(flat, 5.0, 10.0) == [(0.0, 0.0), (5.0, 10.0), (10.0, 0.0), (15.0, 0.0)]
    mid = bump_local(flat, 7.5, 10.0)  # halfway: both points take the full step
    assert [y for _, y in mid] == [0.0, 10.0, 10.0, 0.0]
    quarter = bump_local(flat, 6.25, 10.0)
    assert interpolate(quarter, 6.25) == pytest.approx(10.0)  # exactly the step at AT
    assert quarter[1][1] > quarter[2][1] > 0
    assert bump_local(flat, -3.0, 10.0)[0] == (0.0, 10.0)  # outside: the end point
    assert bump_local(flat, 99.0, -10.0)[-1] == (15.0, -10.0)
    assert [y for _, y in bump_local(flat, None, 2.0)] == [2.0] * 4


def test_local_apply_changes_only_around_the_elevation() -> None:
    lr = L(SHADING, at=32.0)
    for d in range(5):
        lr.day_at(d, 12)
        lr.raise_by_hand(by=10.0)
    assert lr.out("ASK_UP") is True
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently +10 % at around 30 °?"
    lr.answer("yes")
    curve = dict(parse_points(str(lr.out("CURVE_HEAT"))))
    assert curve[30.0] == 10.0  # the anchor is the point of the segment
    assert all(v == 0 for x, v in curve.items() if x != 30.0)
    assert interpolate(sorted(curve.items()), 30.0) == pytest.approx(10.0, abs=0.01)
    lr.set(at=30.0)
    assert lr.out("OFS") == pytest.approx(10.0)
    lr.set(at=10.0)
    assert lr.out("OFS") == 0.0


def test_local_apply_german_question_and_limit() -> None:
    lr = L({**SHADING, "lang": "de", "max_ofs": 10.0}, at=30.0)
    for d in range(5):
        lr.day_at(d, 12)
        lr.raise_by_hand(by=10.0)
    assert lr.out("QUESTION") == "Wohnzimmer: Sollwert dauerhaft +10 %, um 30 °?"
    lr.answer("yes")
    assert lr.out("OFS") == 10.0
    for d in range(5, 10):
        lr.day_at(d, 12)
        lr.raise_by_hand(by=10.0)
    assert lr.out("ASK_UP") is False  # at the limit: no question


def test_check_params_apply_and_n_corr() -> None:
    from custom_components.yaac.blocks.climate import SetpointLearn

    assert SetpointLearn.check_params(SHADING) == []
    assert SetpointLearn.check_params({"apply": "x"})
    assert SetpointLearn.check_params({"n_corr": 0})
    assert SetpointLearn.check_params({"n_corr": 21})
    assert SetpointLearn.check_params({"n_corr": 2.5})
    assert SetpointLearn.check_params({"n_corr": 20}) == []


def test_old_params_are_ignored_and_validate() -> None:
    old = {"n_days": 3, "window_days": 4, "day_min": 0.2, "window_en_days": True}
    p = plan([("sl", "SETPOINT_LEARN", old)], [])
    assert validate(p) == []
    lr = L(old)
    change_days(lr, [0, 1, 2])  # n_days 3 would ask: only n_corr (5) counts
    assert lr.out("ASK_UP") is False and lr.out("COUNT") == 3.0
    change_days(lr, [3, 4])
    assert lr.out("ASK_UP") is True


def test_old_state_with_days_loads_and_drops_them() -> None:
    lr = L()
    change_days(lr, [0, 1])
    state = lr.state()
    state["days"] = {str(ordinal(2026, 12, 1)): [0.5, 3.0, 1]}
    state["days_season"] = "heat"
    state["elig"] = [ordinal(2026, 12, 1)]
    lr2 = L(state=state, start=lr.clock.now())
    assert lr2.out("COUNT") == 2.0  # the counters of the new format stay
    old = {"curves": state["curves"], "days": state["days"], "pending": 0}
    lr3 = L(state=old, start=lr.clock.now())
    assert lr3.out("COUNT") == 0.0 and "days" not in lr3.state()


def test_retain_keeps_counters_per_segment() -> None:
    lr = L(at=2.0)
    change_days(lr, [0, 1])
    lr.set(at=-12.0)
    change_days(lr, [2])
    state = lr.state()
    # segment = index of the curve point (-15 + 5 i): 0 °C is 3, -10 °C is 1
    assert state["counts"]["heat"]["3"][0] == 2 and state["counts"]["heat"]["1"][0] == 1
    lr2 = L(state=state, at=2.0, start=ts(2026, 12, 20, 9, 0))
    assert lr2.out("COUNT") == 2.0
    lr2.set(at=-12.0)
    assert lr2.out("COUNT") == 1.0


def test_counters_of_the_old_bin_scheme_are_dropped() -> None:
    old = {
        "counts": {"heat": {"3": [4.0, 40.0, 4], "x": [2.0, 0.0, 0]}},
        "pending": 1,
        "pending_season": "heat",
        "pending_at": 2.0,
        "pending_seg": "3",
    }
    lr = L(state=old, at=2.0)  # no crash; counters gone, the open question stays
    assert lr.out("COUNT") == 0.0 and lr.out("ASK_UP") is True
    assert lr.state()["seg_v"] == 2 and lr.state()["pending_seg"] == "3"
    lr.answer("yes")
    assert lr.out("ASK_UP") is False


def test_reset_after_yes_no_and_snooze_only_for_the_asked_segment() -> None:
    lr = L(at=2.0)
    change_days(lr, range(5))
    lr.set(at=12.0)
    change_days(lr, [5, 6])
    lr.answer("yes")
    assert lr.out("COUNT") == 2.0  # the 10 ... 15 segment was not asked
    lr.set(at=2.0)
    assert lr.out("COUNT") == 0.0 and lr.out("REMAIN") == 5.0


def test_expose_remain_is_possible() -> None:
    p = plan([("sl", "SETPOINT_LEARN", {})], [])
    p.blocks[0].expose = {"REMAIN": {}}
    assert validate(p) == []


def test_default_grid_is_16_to_32_by_4() -> None:
    from custom_components.yaac.blocks.climate import SetpointLearn

    d = SetpointLearn.params
    assert (d["at_min"], d["at_max"], d["at_step"], d["band"]) == (-16.0, 32.0, 4.0, 5.0)
