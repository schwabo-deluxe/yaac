"""SETPOINT_LEARN: manual changes, streak over days, own writes, answers, seasons, limits, retain."""

from __future__ import annotations

from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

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


class L:
    """Runtime with ACT/SP/COOL/EN/YES/NO inputs and the block ``sl``."""

    def __init__(
        self, params: dict[str, Any] | None = None, state: Any = None, start: float = START
    ):
        p = plan(
            [
                ("act", "IN_REAL"),
                ("sp", "IN_REAL"),
                ("cool", "IN_BOOL"),
                ("en", "IN_BOOL"),
                ("yes", "IN_BOOL"),
                ("no", "IN_BOOL"),
                ("sl", "SETPOINT_LEARN", {"room": "Wohnzimmer", **(params or {})}),
            ],
            [
                "act.OUT>sl.ACT",
                "sp.OUT>sl.SP",
                "cool.OUT>sl.COOL",
                "en.OUT>sl.EN",
                "yes.OUT>sl.YES",
                "no.OUT>sl.NO",
            ],
        )
        assert validate(p) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(p, self.clock, lambda bid, v: None)
        if state is not None:
            self.rt.restore({"sl": state})
        self.rt.start()
        self.set(sp=21.0, act=21.0, cool=False, en=True, yes=False, no=False)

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
        self.to(ts(2026, 12, 1 + day) + hour * H)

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


def test_five_of_seven_days_ask_once() -> None:
    lr = L({"question": "{room}: Sollwert dauerhaft {step} K?", "decimal": ","})
    assert lr.out("OFS") == 0.0 and lr.out("ASK_UP") is False and lr.out("QUESTION") == ""
    change_days(lr, [0, 1, 3, 4])  # day 2 without a change is allowed
    assert lr.out("UP_DAYS") == 4.0 and lr.out("TODAY") == 0.5 and lr.out("ASK_UP") is False
    change_days(lr, [6])  # 5 of the 7 days 0..6
    assert lr.out("ASK_UP") is True
    assert lr.out("QUESTION") == "Wohnzimmer: Sollwert dauerhaft +0,5 K?"
    # no timeout: still open days later
    lr.day_at(12, 9)
    assert lr.out("ASK_UP") is True
    assert "ASK_DOWN" not in lr.rt.blocks["sl"].out_ports  # only with lower


def test_window_slides() -> None:
    lr = L()
    change_days(lr, [0, 1, 2, 3])
    assert lr.out("UP_DAYS") == 4.0
    lr.day_at(8, 0.5)  # days 0 and 1 left the window 2..8 at midnight (wake-up, no input)
    assert lr.out("UP_DAYS") == 2.0
    change_days(lr, [8, 9])  # window 3..9: days 3, 8, 9
    assert lr.out("UP_DAYS") == 3.0 and lr.out("ASK_UP") is False


def test_default_question_text() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently +0.5 K?"


def test_one_day_counts_once() -> None:
    lr = L()
    lr.day_at(0, 9)
    lr.raise_by_hand()
    lr.day_at(0, 20)
    lr.raise_by_hand()
    assert lr.out("UP_DAYS") == 1.0 and lr.out("TODAY") == 1.0


def test_up_down_up_in_one_day_is_up() -> None:
    lr = L({"lower": True})
    lr.day_at(0, 9)
    lr.raise_by_hand()  # +0.5
    lr.raise_by_hand(by=-0.5)  # −0.5
    lr.raise_by_hand()  # +0.5
    assert lr.out("TODAY") == 0.5 and lr.out("UP_DAYS") == 1.0 and lr.out("DOWN_DAYS") == 0.0


def test_up_then_down_with_hand_pause_is_no_change() -> None:
    """With the room plan's hand pause SP follows ACT: lowering again is a manual change down."""
    lr = L({"lower": True})
    lr.day_at(0, 9)
    lr.set(act=21.5)
    lr.clock.advance(900)
    lr.set(sp=21.5)  # hand pause: YAAC commands the user's value
    lr.clock.advance(H)
    lr.set(act=21.0)
    lr.clock.advance(900)
    assert lr.out("TODAY") == 0.0 and lr.out("UP_DAYS") == 0.0 and lr.out("DOWN_DAYS") == 0.0


def test_small_net_change_counts_as_none() -> None:
    lr = L({"lower": True, "min_dev": 0.3, "day_min": 0.2})
    lr.day_at(0, 9)
    lr.raise_by_hand(by=1.0)
    lr.raise_by_hand(by=-0.9)
    assert lr.out("TODAY") == pytest.approx(0.1) and lr.out("UP_DAYS") == 0.0


def test_mixed_days_in_the_window() -> None:
    lr = L({"lower": True})
    change_days(lr, [0, 1, 2, 3])
    change_days(lr, [4, 5], by=-0.5)  # down days count for down, not for up
    assert lr.out("UP_DAYS") == 4.0 and lr.out("DOWN_DAYS") == 2.0
    change_days(lr, [6])
    assert lr.out("UP_DAYS") == 5.0 and lr.out("ASK_UP") is True and lr.out("ASK_DOWN") is False


def test_day_boundary_is_local_midnight() -> None:
    lr = L()
    lr.day_at(0, 23.7)  # 23:42, confirmed 23:53
    lr.raise_by_hand()
    lr.day_at(1, 0.2)  # 00:12 the next day counts as a new day
    lr.raise_by_hand()
    assert lr.out("UP_DAYS") == 2.0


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
    assert lr.out("UP_DAYS") == 0.0 and lr.out("TODAY") == 0.0


def test_short_change_does_not_count_and_small_change_neither() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.raise_by_hand(keep=300)  # back after 5 min
    lr.raise_by_hand(by=0.2, keep=2000)  # below min_dev
    assert lr.out("UP_DAYS") == 0.0


def test_hand_pause_taking_over_act_still_counts() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.set(act=22.0)
    lr.clock.advance(60)
    lr.set(sp=22.0)  # the room plan's hand pause now commands the user's value
    lr.clock.advance(600)
    assert lr.out("UP_DAYS") == 1.0 and lr.out("TODAY") == 1.0


def test_yes_adds_step_to_the_heating_offset() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    lr.answer("yes")
    assert lr.out("ASK_UP") is False and lr.out("QUESTION") == ""
    assert lr.out("OFS") == 0.5 and lr.out("OFS_HEAT") == 0.5 and lr.out("OFS_COOL") == 0.0
    assert lr.out("UP_DAYS") == 0.0
    # a second YES pulse without a question changes nothing
    lr.answer("yes")
    assert lr.out("OFS") == 0.5


def test_no_forgets_and_snoozes() -> None:
    lr = L({"snooze_d": 10})
    change_days(lr, list(range(5)))
    lr.answer("no")
    assert lr.out("ASK_UP") is False and lr.out("OFS") == 0.0 and lr.out("UP_DAYS") == 0.0
    change_days(lr, list(range(5, 14)))  # days 5..13 < day 4 + 10
    assert lr.out("UP_DAYS") == 7.0 and lr.out("ASK_UP") is False
    lr.day_at(14, 9)  # snooze over: the days in the window still count
    lr.raise_by_hand()
    assert lr.out("ASK_UP") is True


def test_seasons_are_separate() -> None:
    lr = L()
    change_days(lr, [0, 1, 2])
    lr.set(cool=True)
    assert lr.out("UP_DAYS") == 0.0  # another season counts from the beginning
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
    assert lr.out("DOWN_DAYS") == 5.0 and lr.out("ASK_UP") is False
    lr = L({"lower": True, "decimal": ","})
    change_days(lr, list(range(5)), by=-0.5)
    assert lr.out("DOWN_DAYS") == 5.0 and lr.out("ASK_DOWN") is True and lr.out("ASK_UP") is False
    assert lr.out("QUESTION") == "Wohnzimmer: setpoint permanently −0,5 K?"
    lr.answer("yes")
    assert lr.out("OFS") == -0.5 and lr.out("ASK_DOWN") is False


def test_en_off_ignores_changes() -> None:
    lr = L()
    lr.set(en=False)
    change_days(lr, list(range(5)))
    assert lr.out("UP_DAYS") == 0.0
    lr.day_at(5, 18)
    lr.set(en=True)
    lr.set(act=21.5)
    lr.clock.advance(60)
    lr.set(en=False)  # window opens while the change waits: dropped
    lr.clock.advance(H)
    assert lr.out("UP_DAYS") == 0.0


def test_invalid_inputs_hold() -> None:
    lr = L()
    lr.day_at(0, 10)
    lr.set(act=None)
    lr.clock.advance(60)
    lr.set(act=21.0)  # back from unavailable with the old value: no change
    lr.clock.advance(H)
    assert lr.out("UP_DAYS") == 0.0 and lr.out("OFS") == 0.0


def test_retain_keeps_offsets_days_and_open_question() -> None:
    lr = L()
    change_days(lr, list(range(5)))
    state = lr.state()
    assert state["pending"] == 1
    # restart a day later: the question is still open, YES works
    lr2 = L(state=state, start=ts(2026, 12, 8, 9, 0))
    assert lr2.out("ASK_UP") is True and lr2.out("UP_DAYS") == 4.0  # day 0 left the window
    lr2.answer("yes")
    assert lr2.out("OFS") == 0.5
    lr3 = L(state=lr2.state(), start=ts(2026, 12, 9, 9, 0))
    assert lr3.out("OFS") == 0.5 and lr3.out("ASK_UP") is False


def test_retain_days_continue_after_restart() -> None:
    lr = L()
    change_days(lr, [0, 1])
    lr2 = L(state=lr.state(), start=ts(2026, 12, 3, 9, 0))
    assert lr2.out("UP_DAYS") == 2.0
    lr2.day_at(3, 18)
    lr2.raise_by_hand()
    assert lr2.out("UP_DAYS") == 3.0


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
        [("sl", "SETPOINT_LEARN", {"n_days": 8, "window_days": 7, "step": 0, "decimal": ";"})],
        [],
    )
    errors = " ".join(validate(p))
    assert "n_days" in errors and "step" in errors and "decimal" in errors
