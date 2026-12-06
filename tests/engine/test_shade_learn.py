"""SHADE_LEARN: field mapping, signed counter rule, steps, clamp, interpolation, retain, ASK, invalid sun."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.shade_learn import Grid, ShadeLearn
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


START = ts(2026, 6, 15, 12, 0)
SUN = (35.0, 170.0)  # field (3, 8): elevation 30-40, azimuth 160-180; both centres


class S:
    """Runtime with ACT/ELEV/AZ/EN/YES/NO/SNZ inputs and the block ``sl``."""

    def __init__(
        self,
        params: dict[str, Any] | None = None,
        state: Any = None,
        start: float = START,
        sun: tuple[float, float] | None = SUN,
    ):
        p = plan(
            [
                ("act", "IN_REAL"),
                ("elev", "IN_REAL"),
                ("az", "IN_REAL"),
                ("en", "IN_BOOL"),
                ("yes", "IN_BOOL"),
                ("no", "IN_BOOL"),
                ("snz1", "IN_BOOL"),
                ("sl", "SHADE_LEARN", {"room": "Living room", **(params or {})}),
            ],
            [
                "act.OUT>sl.ACT",
                "elev.OUT>sl.ELEV",
                "az.OUT>sl.AZ",
                "en.OUT>sl.EN",
                "yes.OUT>sl.YES",
                "no.OUT>sl.NO",
                "snz1.OUT>sl.SNZ1",
            ],
        )
        assert validate(p) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(p, self.clock, lambda bid, v: None)
        if state is not None:
            self.rt.restore({"sl": state})
        self.rt.start()
        self.set(act=0.0, en=True, yes=False, no=False, snz1=False)
        if sun is not None:
            self.set(elev=sun[0], az=sun[1])
        self.value = 0.0  # today's correction (the helper)

    def set(self, **values: Any) -> None:
        for bid, value in values.items():
            self.rt.set_input(bid, value)

    def out(self, port: str) -> Value:
        return self.rt.get_output("sl", port)

    def block(self) -> ShadeLearn:
        b = self.rt.blocks["sl"]
        assert isinstance(b, ShadeLearn)
        return b

    def cnt(self, field: tuple[int, int] = (3, 8)) -> int:
        return self.block().cnt.get(field, 0)

    def ofs(self, field: tuple[int, int] = (3, 8)) -> float:
        return self.block().ofs.get(field, 0.0)

    def wait(self, seconds: float) -> None:
        self.clock.advance(seconds)

    def correct(self, by: float, keep: float = 700.0, gap: float = 2 * H) -> None:
        """The user changes the helper by ``by`` and leaves it; ``gap`` later the next one."""
        self.value += by
        self.set(act=self.value)
        self.wait(keep)
        self.wait(gap)

    def answer(self, port: str) -> None:
        self.set(**{port: True})
        self.set(**{port: False})


# -- field mapping ---------------------------------------------------------------------------
def test_field_mapping_boundaries() -> None:
    g = Grid(10.0, 70.0, 20.0, 0.0)
    assert (g.n_e, g.n_a, g.e_last) == (8, 18, 7)
    assert g.field(0.0, 0.0) == (0, 0)
    assert g.field(9.99, 19.99) == (0, 0)
    assert g.field(10.0, 20.0) == (1, 1)
    assert g.field(69.99, 359.99) == (6, 17)
    assert g.field(70.0, 360.0) == (7, 0)  # the last row starts at elev_max, 360 = 0
    assert g.field(89.0, 180.0) == (7, 9)  # open-ended
    assert g.field(30.0, -10.0) == (3, 17)  # negative azimuth wraps


def test_field_mapping_with_az_offset_and_labels() -> None:
    g = Grid(10.0, 70.0, 20.0, 10.0)  # sector edges at 10, 30, ...
    assert g.field(5.0, 5.0) == (0, 17)
    assert g.field(5.0, 10.0) == (0, 0)
    assert g.az_range(0) == "10–30°"
    assert g.az_range(17) == "350–10°"
    assert g.elev_range(3) == "30–40°"
    assert g.elev_range(7) == "70°+"


def test_other_grid_sizes() -> None:
    g = Grid(15.0, 60.0, 45.0, 0.0)
    assert (g.n_e, g.n_a) == (5, 8)
    assert g.field(60.0, 44.9) == (4, 0)
    assert g.field(59.9, 45.0) == (3, 1)


# -- the counter rule ----------------------------------------------------------------------------
def test_five_corrections_ask_one_step() -> None:
    s = S()
    for i in range(4):
        s.correct(5)
        assert s.cnt() == i + 1 and s.out("ASK_UP") is False
    assert s.out("REMAIN") == 1.0
    s.correct(5)
    assert s.out("ASK_UP") is True and s.out("ASK_DOWN") is False
    assert s.out("QUESTION") == (
        "Living room: shading at sun elevation 30–40°, azimuth 160–180° permanently +5 %?"
    )
    assert s.out("STATUS") == "ask" and s.ofs() == 0.0
    s.answer("yes")
    assert s.ofs() == 5.0 and s.cnt() == 0 and s.out("ASK_UP") is False
    assert s.out("OFS") == 5.0  # at the centre of the field


def test_opposite_corrections_cancel_one() -> None:
    s = S()
    for by in (5, 5, 5, -5, 5, -5, -5):  # 2 h apart, so nothing is taken back
        s.correct(by)
    assert s.cnt() == 1
    for _ in range(3):
        s.correct(5)
    assert s.cnt() == 4 and s.out("ASK_UP") is False
    s.correct(5)
    assert s.out("ASK_UP") is True


def test_n_corr_param() -> None:
    s = S({"n_corr": 2, "confirm": False})
    s.correct(5)
    assert s.ofs() == 0.0
    s.correct(5)
    assert s.ofs() == 5.0 and s.cnt() == 0
    s3 = S({"n_corr": 1, "confirm": False})
    s3.correct(-5)
    assert s3.ofs() == -5.0


def test_old_params_n_obs_n_same_are_ignored() -> None:
    old = {"n_obs": 7, "n_same": 4}
    p = plan([("sl", "SHADE_LEARN", old)], [])
    assert validate(p) == []
    s = S({**old, "n_corr": 3, "confirm": False})
    for _ in range(3):
        s.correct(5)
    assert s.ofs() == 5.0


def test_counter_never_leaves_the_limit() -> None:
    s = S({"max_ofs": 5.0})
    for _ in range(8):
        s.correct(5)
    assert s.cnt() == 5  # asked once pending, counter stays at n_corr


def test_down_direction_asks_down() -> None:
    s = S()
    for _ in range(5):
        s.correct(-5)
    assert s.out("ASK_DOWN") is True and s.out("ASK_UP") is False
    assert "−5 %" in str(s.out("QUESTION"))
    s.answer("yes")
    assert s.ofs() == -5.0


def test_one_step_per_decision() -> None:
    s = S({"confirm": False})
    for _ in range(4):
        s.correct(5)
    assert s.ofs() == 0.0
    s.correct(5)
    assert s.ofs() == 5.0 and s.cnt() == 0  # applied at once, counter starts again
    for _ in range(4):
        s.correct(5)
    assert s.ofs() == 5.0
    s.correct(5)
    assert s.ofs() == 10.0
    assert s.out("ASK_UP") is False and s.out("QUESTION") == ""


def test_confirm_one_step_per_yes() -> None:
    s = S()
    for _ in range(5):
        s.correct(5)
    s.answer("yes")
    assert s.ofs() == 5.0
    for _ in range(4):
        s.correct(5)
    assert s.out("ASK_UP") is False  # needs 5 new corrections
    s.correct(5)
    assert s.out("ASK_UP") is True
    s.answer("yes")
    assert s.ofs() == 10.0


def test_clamp_to_max_ofs() -> None:
    s = S({"confirm": False, "max_ofs": 8.0})
    for _ in range(10):
        s.correct(5)
    assert s.ofs() == 8.0  # 5, then clamped 10 -> 8
    for _ in range(5):
        s.correct(5)
    assert s.ofs() == 8.0 and s.cnt() == 0
    for _ in range(5):  # the other way moves down from the limit
        s.correct(-5)
    assert s.ofs() == 3.0


def test_no_question_at_the_limit() -> None:
    s = S({"max_ofs": 5.0})
    for _ in range(5):
        s.correct(5)
    s.answer("yes")
    assert s.ofs() == 5.0
    for _ in range(5):
        s.correct(5)
    assert s.out("ASK_UP") is False and s.out("QUESTION") == ""
    for _ in range(10):
        s.correct(-5)
    assert s.out("ASK_DOWN") is True


def test_separate_fields_do_not_mix() -> None:
    s = S({"confirm": False})
    s.correct(5)
    s.correct(5)
    s.set(elev=55.0)  # field (5, 8)
    s.correct(5)
    assert s.cnt((3, 8)) == 2 and s.cnt((5, 8)) == 1 and s.ofs() == 0.0
    s.set(elev=35.0)
    for _ in range(3):
        s.correct(5)
    assert s.ofs((3, 8)) == 5.0 and s.ofs((5, 8)) == 0.0


# -- what counts as a correction ----------------------------------------------------------------
def test_a_trial_that_is_taken_back_is_no_observation() -> None:
    s = S()
    s.correct(5, gap=600)
    assert s.cnt() == 1
    s.correct(-5, gap=600)  # back to the value before, within undo_s
    assert s.cnt() == 0
    s.correct(5, gap=600)
    s.correct(-5, gap=3 * H)  # undo_s 1 h: taken back after it is... still undone
    assert s.cnt() == 0


def test_taking_back_after_undo_s_is_an_opposite_observation() -> None:
    s = S()
    s.correct(5, gap=2 * H)
    s.correct(-5, gap=600)
    assert s.cnt() == 0  # an opposite correction cancels one
    s2 = S({"undo_s": 0.0})
    s2.correct(5, gap=600)
    s2.correct(5, gap=600)
    s2.correct(-5, gap=600)
    assert s2.cnt() == 1


def test_clicks_in_a_row_are_one_correction() -> None:
    s = S()
    for _ in range(3):
        s.value += 5
        s.set(act=s.value)
        s.wait(20)
    s.wait(700)
    assert s.cnt() == 1


def test_change_back_before_the_hold_time_counts_nothing() -> None:
    s = S()
    s.set(act=5.0)
    s.wait(300)
    s.set(act=0.0)
    s.wait(2 * H)
    assert s.cnt() == 0 and s.out("STATUS") == "ok"


def test_small_change_below_min_dev_counts_nothing() -> None:
    s = S()
    s.set(act=3.0)
    s.wait(2 * H)
    assert s.cnt() == 0
    s.set(act=5.0)  # 5 against the baseline 0
    s.wait(700)
    assert s.cnt() == 1


def test_waiting_status_and_field_text() -> None:
    s = S()
    s.set(act=5.0)
    assert s.out("STATUS") == "wait"
    assert s.out("FIELD") == "sun elevation 30–40°, azimuth 160–180°"
    s.wait(700)
    assert s.out("STATUS") == "ok"


def test_field_is_the_one_when_the_change_was_made() -> None:
    s = S({"confirm": False})
    s.set(act=5.0)
    s.wait(300)
    s.set(elev=45.0)  # the sun moves on during the hold time
    s.wait(400)
    assert s.cnt((3, 8)) == 1 and s.cnt((4, 8)) == 0


def test_en_off_learns_nothing_but_moves_the_baseline() -> None:
    s = S()
    s.set(en=False)
    s.correct(5)
    assert s.cnt() == 0 and s.out("STATUS") == "off"
    s.set(en=True)
    s.wait(10)
    s.correct(5)  # the baseline is 5: one correction of +5
    assert s.cnt() == 1


def test_night_learns_nothing() -> None:
    s = S(sun=(-5.0, 20.0))
    assert s.out("STATUS") == "night"
    s.correct(-5)
    assert s.cnt((0, 1)) == 0 and s.block().cnt == {}
    s.set(elev=0.0, az=10.0)  # the horizon itself counts
    s.correct(5)
    assert s.cnt((0, 0)) == 1


def test_daily_reset_of_the_helper_at_night_is_no_correction() -> None:
    s = S({"confirm": False})
    s.correct(10)
    assert s.cnt() == 1
    s.set(elev=-20.0, az=5.0)
    s.set(act=0.0)  # the reset at midnight
    s.wait(2 * H)
    assert s.block().cnt == {(3, 8): 1}
    s.set(elev=35.0, az=170.0)
    s.correct(5)  # next day: relative to 0
    assert s.cnt() == 2


def test_invalid_sun_learns_nothing_and_the_output_holds() -> None:
    s = S()
    s.block().ofs[(3, 8)] = 10.0
    s.set(act=0.1)
    assert s.out("OFS") == 10.0
    s.set(elev=None)
    assert s.out("STATUS") == "no_sun" and s.out("FIELD") == ""
    s.set(az=100.0)  # would be another value
    s.correct(5)
    assert s.block().cnt == {} and s.out("OFS") == 10.0
    s.set(elev=35.0)  # valid again: the value for the new position (az 100: no data there)
    assert s.out("OFS") == 0.0 and s.out("STATUS") == "ok"


def test_unwired_sun_is_invalid() -> None:
    p = plan(
        [("act", "IN_REAL"), ("sl", "SHADE_LEARN", {})],
        ["act.OUT>sl.ACT"],
    )
    clock = FakeClock(START)
    rt = Runtime(p, clock, lambda b, v: None)
    rt.start()
    rt.set_input("act", 0.0)
    rt.set_input("act", 10.0)
    clock.advance(700)
    assert rt.get_output("sl", "STATUS") == "no_sun" and rt.blocks["sl"].cnt == {}


# -- the output ------------------------------------------------------------------------------------
def state_with(ofs: dict[str, float]) -> dict[str, Any]:
    return {"v": 1, "grid": [10.0, 70.0, 20.0, 0.0], "ofs": ofs}


def test_bilinear_interpolation_between_field_centres() -> None:
    s = S(state=state_with({"3,8": 10.0}))
    assert s.out("OFS") == 10.0  # centre (35, 170)
    s.set(az=180.0)  # halfway to sector 9's centre (190)
    assert s.out("OFS") == 5.0
    s.set(az=170.0, elev=40.0)  # halfway to row 4's centre (45)
    assert s.out("OFS") == 5.0
    s.set(az=180.0)
    assert s.out("OFS") == 2.5
    s.set(elev=35.0, az=160.0)  # the edge between sectors 7 and 8: half of the way to 150
    assert s.out("OFS") == 5.0
    s.set(az=150.0)  # the centre of the empty sector 7
    assert s.out("OFS") == 0.0
    s.set(az=100.0)
    assert s.out("OFS") == 0.0


def test_four_fields_blend() -> None:
    ofs = {"3,8": 10.0, "3,9": 20.0, "4,8": 30.0, "4,9": 40.0}
    s = S(state=state_with(ofs), sun=(35.0, 170.0))
    assert s.out("OFS") == 10.0
    s.set(elev=45.0, az=190.0)
    assert s.out("OFS") == 40.0
    s.set(elev=40.0, az=180.0)  # the middle of all four
    assert s.out("OFS") == 25.0
    s.set(elev=40.0, az=170.0)
    assert s.out("OFS") == 20.0


def test_elevation_is_held_beyond_the_outer_centres() -> None:
    s = S(state=state_with({"0,8": 6.0, "7,8": 9.0}), sun=(1.0, 170.0))
    assert s.out("OFS") == 6.0  # below the first centre (5°)
    s.set(elev=0.0)
    assert s.out("OFS") == 6.0
    s.set(elev=80.0)
    assert s.out("OFS") == 9.0  # above the last centre (75°)
    s.set(elev=89.0)
    assert s.out("OFS") == 9.0


def test_azimuth_wraps_around_north() -> None:
    s = S(state=state_with({"3,17": 10.0}), sun=(35.0, 350.0))  # centre of sector 17
    assert s.out("OFS") == 10.0
    s.set(az=0.0)  # between 17 (350) and 0 (10)
    assert s.out("OFS") == 5.0
    s.set(az=10.0)
    assert s.out("OFS") == 0.0


def test_empty_fields_count_as_zero() -> None:
    s = S()
    assert s.out("OFS") == 0.0
    table = s.out("TABLE")
    assert isinstance(table, dict) and table["fields"] == {} and table["cur"] == [3, 8]


def test_learned_value_does_not_spread_into_unlearned_positions() -> None:
    s = S(state=state_with({"3,8": 10.0}), sun=(35.0, 150.0))
    assert s.out("OFS") == 0.0  # the next sector's centre
    s.set(az=190.0)
    assert s.out("OFS") == 0.0


def test_table_output() -> None:
    s = S()
    s.correct(5)
    s.correct(5)
    t = s.out("TABLE")
    assert isinstance(t, dict)
    assert t["fields"]["3,8"] == {"ofs": 0.0, "cnt": 2}
    assert (t["n_elev"], t["n_az"], t["ask"]) == (8, 18, None)
    for _ in range(3):
        s.correct(5)
    t = s.out("TABLE")
    assert isinstance(t, dict) and t["ask"] == [3, 8, 1]
    json.dumps(t)


# -- retain and migration ---------------------------------------------------------------------------
def test_retain_round_trip() -> None:
    s = S()
    for _ in range(5):
        s.correct(5)
    s.answer("yes")
    s.correct(-5)
    s.set(elev=55.0, az=250.0)
    s.correct(5)
    state = s.block().get_state()
    json.dumps(state)
    assert state["v"] == 2
    assert state["ofs"] == {"3,8": 5.0} and state["cnt"] == {"3,8": -1, "5,12": 1}
    s.rt.stop()
    s2 = S(state=state, start=s.clock.now() + 60)
    assert {**s2.block().get_state(), "out": 0.0} == {**state, "out": 0.0}
    assert s2.out("OFS") == 5.0  # at (35, 170) again
    assert s2.cnt() == -1


def test_retain_keeps_open_question_and_snooze() -> None:
    s = S()
    for _ in range(5):
        s.correct(5)
    assert s.block().pending == ((3, 8), 1)
    s.answer("no")
    s.set(no=False)
    assert s.block().pending is None and s.cnt() == 0
    state = s.block().get_state()
    assert state["snz"] and state["snz"][0][:3] == [3, 8, 1]
    s.rt.stop()
    s2 = S(state=state, start=s.clock.now() + 60)
    for _ in range(5):
        s2.correct(5)
    assert s2.out("ASK_UP") is False  # snoozed for 14 days
    s3 = S({"confirm": True}, state=s2.block().get_state(), start=s.clock.now() + 15 * DAY)
    s3.wait(10)
    assert s3.out("ASK_UP") is True  # the counter is still at n_corr


def test_pending_question_survives_a_restart() -> None:
    s = S()
    for _ in range(5):
        s.correct(5)
    state = s.block().get_state()
    assert state["pend"] == [3, 8, 1]
    s.rt.stop()
    s2 = S(state=state, start=s.clock.now() + 60)
    assert s2.out("ASK_UP") is True and "+5 %" in str(s2.out("QUESTION"))
    s2.answer("yes")
    assert s2.ofs() == 5.0


def test_bad_state_is_ignored() -> None:
    for state in (
        None,
        5,
        [],
        {},
        {"ofs": 3, "obs": "x", "pend": "a", "snz": 1, "grid": [1]},
        {"v": 2, "cnt": {"3,8": "x", "a": 2}},
    ):
        s = S(state=state)
        assert s.out("OFS") == 0.0


def test_migration_from_setpoint_learn_state() -> None:
    old = {
        "curves": {
            "heat": [[0.0, 0.0], [5.0, 0.0], [15.0, 10.0], [25.0, 20.0], [60.0, 20.0]],
            "cool": [[0.0, 3.0], [60.0, 3.0]],
        },
        "days": {"1": [5.0, 30.0, 1]},
        "pending": 1,
    }
    s = S(state=old)
    assert s.block().cnt == {} and s.block().pending is None  # days and questions are dropped
    # every azimuth of a row starts with the old curve at the row's centre elevation
    assert s.ofs((1, 0)) == 10.0 and s.ofs((1, 17)) == 10.0  # 15 deg
    assert s.ofs((2, 5)) == 20.0  # 25 deg
    assert s.ofs((0, 3)) == 0.0
    assert s.ofs((7, 9)) == 20.0  # 75 deg held
    assert s.out("OFS") == 20.0  # (35, 170): the centre of row 3 (35 deg), curve 15 -> 20 at 25+
    assert len(s.block().ofs) == 8 * 18


def test_start_curve_param_fills_only_empty_fields() -> None:
    s = S({"start_curve": "0:0; 40:8; 90:8"}, state=state_with({"3,8": 2.0}))
    assert s.ofs((3, 8)) == 2.0  # learned, kept
    assert s.ofs((3, 9)) == 7.0 and s.ofs((0, 0)) == pytest.approx(1.0)  # curve at 35° and 5°
    assert s.out("OFS") == 2.0
    state = s.block().get_state()
    s.rt.stop()
    s2 = S({"start_curve": "0:0; 40:8; 90:8"}, state=state, start=s.clock.now() + 60)
    s2.block().ofs[(3, 9)] = 1.0  # learned since; the same text is not applied again
    s2.wait(10)
    s2.set(act=0.0)
    assert s2.ofs((3, 9)) == 1.0


def test_grid_change_moves_the_offsets() -> None:
    s = S(state=state_with({"3,8": 10.0, "3,9": 10.0, "4,8": 10.0, "4,9": 10.0}), sun=(40.0, 180.0))
    assert s.out("OFS") == 10.0
    state = s.block().get_state()
    s.rt.stop()
    s2 = S({"elev_step": 5.0, "elev_max": 60.0, "az_step": 10.0}, state=state, sun=(40.0, 180.0))
    s2.wait(1)
    assert s2.out("OFS") == 10.0  # the same position, other fields
    assert s2.block().seen_grid == [5.0, 60.0, 10.0, 0.0] and s2.block().cnt == {}


# -- parameters ---------------------------------------------------------------------------------------
@pytest.mark.parametrize(
    "params",
    [
        {"elev_step": 0.0},
        {"elev_max": 95.0},
        {"az_step": 25.0},
        {"az_step": 1.0, "elev_step": 1.0, "elev_max": 90.0},
        {"n_corr": 0},
        {"n_corr": 21},
        {"n_corr": 2.5},
        {"step": 0.0},
        {"min_dev": 0.0},
        {"max_ofs": -1.0},
        {"confirm": "yes"},
        {"start_curve": "1:2"},
        {"decimal": ";"},
    ],
)
def test_bad_params_are_reported(params: dict[str, Any]) -> None:
    assert ShadeLearn.check_params(params) != []


def test_defaults_are_valid() -> None:
    assert ShadeLearn.check_params({}) == []
    assert ShadeLearn.check_params({"n_obs": 7, "n_same": 4, "n_corr": 8, "az_step": 15.0}) == []


def test_question_text_in_german_and_custom() -> None:
    s = S({"lang": "de", "decimal": ",", "step": 2.5, "room": "Wohnzimmer"})
    for _ in range(5):
        s.correct(5)
    assert s.out("QUESTION") == (
        "Wohnzimmer: Beschattung bei Sonnenhöhe 30–40°, Azimut 160–180° dauerhaft +2,5 %?"
    )
    s2 = S({"question": "{room}: {dir} {elev} / {az} {step}{unit}"})
    for _ in range(5):
        s2.correct(5)
    assert s2.out("QUESTION") == "Living room: raise 30–40° / 160–180° +5 %"


# -- ASK ----------------------------------------------------------------------------------------------
def build_ask(
    params: dict[str, Any] | None = None, state: Any = None, start: float = START
) -> tuple[Runtime, FakeClock]:
    """The wiring of a learner with ASK: ASK_UP/ASK_DOWN -> OR -> ASK, answers back (delayed)."""
    p = plan(
        [
            ("act", "IN_REAL"),
            ("elev", "IN_REAL"),
            ("az", "IN_REAL"),
            ("sl", "SHADE_LEARN", params or {}),
            ("orq", "OR", {"n_inputs": 2}),
            ("ask", "ASK", {"channel": "repair", "timeout_s": 0, "alt_label": "a"}),
            ("no", "OR", {"n_inputs": 2}),
        ],
        [
            "act.OUT>sl.ACT",
            "elev.OUT>sl.ELEV",
            "az.OUT>sl.AZ",
            "sl.ASK_UP>orq.IN1",
            "sl.ASK_DOWN>orq.IN2",
            "orq.OUT>ask.TRIG",
            "sl.QUESTION>ask.MSG",
            "ask.YES>sl.YES~",
            "ask.NO>no.IN1",
            "ask.TIMEOUT>no.IN2",
            "no.OUT>sl.NO~",
            "ask.ALT>sl.SNZ1~",
        ],
    )
    assert validate(p) == []
    clock = FakeClock(start)
    rt = Runtime(p, clock, lambda b, v: None)
    if state:
        rt.restore(state)
    rt.start()
    rt.set_input("act", 0.0)
    rt.set_input("elev", 35.0)
    rt.set_input("az", 170.0)
    return rt, clock


def ask_answer(rt: Runtime, button: str) -> None:
    ask = rt.blocks["ask"]
    rt.deliver("ask", {"answer": {"nonce": ask.nonce, "button": button}})


def correct_at(rt: Runtime, clock: FakeClock, value: float, elev: float, az: float) -> None:
    rt.set_input("elev", elev)
    rt.set_input("az", az)
    rt.set_input("act", value)
    clock.advance(700)
    clock.advance(2 * H)


def test_ask_flow_with_the_ask_block_and_second_field() -> None:
    rt, clock = build_ask()
    v = 0.0
    for _ in range(5):  # field (3, 8)
        v += 5
        correct_at(rt, clock, v, 35.0, 170.0)
    ask = rt.blocks["ask"]
    assert ask.asked == 1 and rt.get_output("ask", "OPEN") is True
    for _ in range(5):  # field (5, 12) is ready while the first question is open
        v += 5
        correct_at(rt, clock, v, 55.0, 250.0)
    assert ask.asked == 1
    ask_answer(rt, "yes")
    clock.advance(5)
    assert rt.blocks["sl"].ofs[(3, 8)] == 5.0
    assert ask.asked == 2 and rt.get_output("ask", "OPEN") is True  # the second one follows
    assert rt.get_output("sl", "ASK_UP") is True
    assert "55" not in str(rt.get_output("sl", "QUESTION"))
    assert "50–60°" in str(rt.get_output("sl", "QUESTION"))
    ask_answer(rt, "no")
    clock.advance(5)
    assert rt.get_output("ask", "OPEN") is False and rt.get_output("sl", "ASK_UP") is False
    assert (5, 12) not in rt.blocks["sl"].cnt


def test_snooze_answer_keeps_a_field_quiet_for_its_days() -> None:
    rt, clock = build_ask()
    v = 0.0
    for _ in range(5):
        v += 5
        correct_at(rt, clock, v, 35.0, 170.0)
    ask_answer(rt, "alt")  # SNZ1: 7 days
    clock.advance(5)
    assert rt.get_output("ask", "OPEN") is False
    for _ in range(5):
        v += 5
        correct_at(rt, clock, v, 35.0, 170.0)
    assert rt.get_output("sl", "ASK_UP") is False
    clock.advance(8 * DAY)
    assert rt.get_output("sl", "ASK_UP") is True  # a midnight wake-up ends the snooze
    assert rt.blocks["ask"].asked == 2


def test_answers_alone_do_nothing_without_a_question() -> None:
    s = S()
    s.answer("yes")
    s.answer("no")
    assert s.ofs() == 0.0 and s.block().snooze == {}
    s.correct(5)
    assert s.cnt() == 1


# -- migration of the old observation strings and the feedback ----------------------------------------
def test_migration_from_observation_strings() -> None:
    old = {
        "v": 1,
        "grid": [10.0, 70.0, 20.0, 0.0],
        "ofs": {},
        "obs": {"0,11": "-", "1,10": "-", "3,8": "++-+", "4,8": "+-"},
    }
    s = S(state=old)
    assert s.block().cnt == {(0, 11): -1, (1, 10): -1, (3, 8): 2}  # "+-" is 0: not stored
    assert s.block().get_state()["v"] == 2 and "obs" not in s.block().get_state()


def test_remain_and_info_follow_the_sun_position() -> None:
    s = S()
    assert s.out("REMAIN") == 5.0 and s.out("COUNT") == 0.0
    assert s.out("INFO") == "No corrections in this field yet (sun 30–40°, 160–180°)"
    s.correct(-5)
    s.correct(-5)
    assert s.out("REMAIN") == 3.0 and s.out("COUNT") == -2.0
    assert s.out("INFO") == "More open: 3 more corrections needed (sun 30–40°, 160–180°)"
    s.correct(-5)
    s.correct(-5)
    assert s.out("INFO") == "More open: 1 more correction needed (sun 30–40°, 160–180°)"
    s.set(elev=55.0)  # another field
    assert s.out("REMAIN") == 5.0 and s.out("INFO").startswith("No corrections")
    s.set(elev=35.0)
    s.correct(-5)
    assert (
        s.out("REMAIN") == 0.0 and s.out("INFO") == "More open: step is due (sun 30–40°, 160–180°)"
    )
    s.set(elev=None)
    assert s.out("INFO") == "" and s.out("REMAIN") == 5.0


def test_info_in_german_and_more_shading() -> None:
    s = S({"lang": "de"})
    s.correct(5)
    assert s.out("INFO") == "Mehr beschatten: noch 4 Korrekturen nötig (Sonne 30–40°, 160–180°)"
    for _ in range(3):
        s.correct(5)
    assert s.out("INFO") == "Mehr beschatten: noch 1 Korrektur nötig (Sonne 30–40°, 160–180°)"


def test_no_answer_resets_the_counter() -> None:
    s = S()
    for _ in range(5):
        s.correct(5)
    s.answer("no")
    assert s.cnt() == 0 and s.out("REMAIN") == 5.0
