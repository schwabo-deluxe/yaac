"""Optimum start: engine lead time, program edges, ETA and PREHEAT blocks (FakeClock)."""

from __future__ import annotations

import json
import math
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.blocks.preheat import Eta, Preheat
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine import preheat as ph
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.thermal import Building, building_step
from custom_components.yaac.engine.types import Value

from .helpers import plan

BERLIN = ZoneInfo("Europe/Berlin")
MIN = 60.0
H = 3600.0
#: Monday 2026-12-07 00:00 local
MON = datetime(2026, 12, 7, 0, 0, tzinfo=BERLIN).timestamp()
assert datetime.fromtimestamp(MON, BERLIN).weekday() == 0


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.8, 9.8)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


# ------------------------------------------------------------------------------------ engine


def room(
    tau: float = 4.0, k_h: float = 20.0, k_0: float = 2.0, k_s: float = 0.0, tf: float = 0.0
) -> Building:
    return Building(tau_h=tau, k_h=k_h, k_s=k_s, k_0=k_0, q_nom_w=1.0, tau_floor_h=tf)


def test_closed_form_without_lag() -> None:
    b = room()
    lead = ph.lead_hours(b, 18.0, 21.0, 5.0, max_h=6.0)
    t_eq = 5.0 + 2.0 + 20.0
    assert lead.reachable and lead.t_eq == t_eq
    assert lead.hours * 60 == pytest.approx(
        4.0 * math.log((t_eq - 18.0) / (t_eq - 21.0)) * 60, abs=0.1
    )


def test_simulation_with_lag_is_between_formula_and_twice_the_formula() -> None:
    plain = ph.lead_hours(room(), 18.0, 21.0, 5.0, max_h=6.0).hours
    lagged = ph.lead_hours(room(tf=0.3), 18.0, 21.0, 5.0, max_h=6.0, step_min=1.0).hours
    assert plain < lagged < 2 * plain
    # tau_floor 0 with the simulation path (a regulator) equals the formula for a huge gain
    sim = ph.lead_hours(room(), 18.0, 21.0, 5.0, kp_pct_k=1e6, step_min=0.5, max_h=6.0).hours
    assert sim == pytest.approx(plain, abs=0.02)


def test_not_reachable_gives_max_lead() -> None:
    lead = ph.lead_hours(room(k_h=10.0), 18.0, 21.0, -5.0, max_h=3.0)  # T_eq 7 < 21
    assert not lead.reachable and lead.hours == 3.0


def test_outdoor_sun_regulator_and_u_max() -> None:
    b = room(k_s=0.01, tf=0.2)

    def lead(**kw: Any) -> float:
        return ph.lead_hours(b, 18.0, 21.0, kw.pop("t_out", 5.0), max_h=12.0, **kw).hours

    base = lead()
    assert lead(t_out=-5.0) > base
    assert lead(sun=300.0) < base
    assert lead(kp_pct_k=30.0) > base
    assert lead(u_max=0.9) > base


def test_warm_room_needs_no_lead_and_tolerance_shortens() -> None:
    assert ph.lead_hours(room(), 21.0, 21.0, 5.0).hours == 0.0
    assert ph.lead_hours(room(), 20.9, 21.0, 5.0, tol_k=0.2).hours == 0.0
    a = ph.lead_hours(room(), 18.0, 21.0, 5.0).hours
    c = ph.lead_hours(room(), 18.0, 21.0, 5.0, tol_k=0.5).hours
    assert c < a


def test_simulated_lead_reaches_the_target() -> None:
    b = room(tf=0.25)
    lead = ph.lead_hours(b, 18.0, 21.0, 5.0, step_min=1.0, max_h=6.0)
    t, uf = 18.0, 0.0
    for _ in range(round(lead.hours * 60)):
        t, uf = building_step(b, t, uf, 5.0, 0.0, 1.0, 1 / 60)
    assert t == pytest.approx(21.0, abs=0.05)


def test_fallback_rate() -> None:
    assert ph.lead_from_rate(20.0, 3.0) == 1.0
    assert ph.lead_from_rate(20.0, -1.0) == 0.0


def test_model_building_needs_ok_and_valid_numbers() -> None:
    good = {"tau": 10.0, "tau_floor": 0.3, "k_h": 8.0, "k_s": 0.01, "k_0": 2.0, "ok": True}
    b = ph.model_building(good)
    assert b is not None and b.tau_floor_h == 0.3 and b.k_h == 8.0
    for bad in (
        {**good, "ok": False}, {**good, "k_h": None}, {**good, "k_0": None},
        {**good, "tau": 0.0}, {**good, "k_h": -1.0}, {}, None, "x",
    ):  # fmt: skip
        assert ph.model_building(bad) is None
    nosun = ph.model_building({**good, "k_s": None})
    assert nosun is not None and nosun.k_s == 0.0


def at_(day: int, h: float, m: float = 0.0) -> float:
    return MON + day * 24 * H + h * H + m * MIN


def test_program_value_and_next_rising_edge_over_the_week() -> None:
    pts = cal.parse_program("Mo-Fr 06:30=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0")
    # Sunday evening 23:30: off, the next rise is Monday 06:30
    value, rise = ph.program_state(pts, at_(-1, 23, 30))
    assert value == 0.0 and rise == at_(0, 6, 30)
    # Friday 22:30 -> Saturday 08:00
    value, rise = ph.program_state(pts, at_(4, 22, 30))
    assert value == 0.0 and rise == at_(5, 8)
    # on: the next rise comes after the next fall
    value, rise = ph.program_state(pts, at_(1, 12))
    assert value == 1.0 and rise == at_(2, 6, 30)


def test_program_edge_over_midnight_and_only_real_rises() -> None:
    pts = cal.parse_program("Mo-Fr 06:30=21; Mo-Fr 22:00=0; Mo-Fr 23:00=19")
    value, rise = ph.program_state(pts, at_(0, 22, 30))  # 0 until 23:00, then 19 is a rise
    assert value == 0.0 and rise == at_(0, 23)
    pts2 = cal.parse_program("Mo-Fr 06:30=1; Mo-Fr 12:00=2; Mo-Fr 22:00=0")
    value, rise = ph.program_state(pts2, at_(0, 7))
    assert value == 1.0 and rise == at_(1, 6, 30)  # 1 -> 2 is no edge
    assert ph.program_state([], 0.0) == (None, None)
    assert ph.next_change(pts2, at_(0, 7)) == at_(0, 12)
    assert ph.next_change([], 0.0) is None


# ------------------------------------------------------------------------------------- blocks


def room_model(**kw: Any) -> dict[str, Any]:
    return {"tau": 4.0, "tau_floor": 0.0, "k_h": 20.0, "k_s": 0.0, "k_0": 2.0, "ok": True, **kw}


class Rig:
    """PREHEAT with the inputs t (T_ROOM), sp, o (T_OUT), eta, tw (TOWARDS), home, hol, win, hand,
    lock, en, with ``wire_gain`` g (GAIN), and the model as a constant (``model`` dict; ``wire_model`` False: MODEL unwired)."""

    def __init__(
        self,
        params: dict[str, Any] | None = None,
        start: float = MON,
        model: dict[str, Any] | None = None,
        state: Any = None,
        wire_model: bool = True,
        wire_gain: bool = False,
    ) -> None:
        blocks: list[Any] = [
            ("t", "IN_REAL"), ("sp", "IN_REAL"), ("o", "IN_REAL"), ("eta", "IN_REAL"),
            ("tw", "IN_BOOL"), ("home", "IN_BOOL"), ("hol", "IN_BOOL"), ("win", "IN_BOOL"),
            ("hand", "IN_BOOL"), ("lock", "IN_BOOL"), ("en", "IN_BOOL"),
            ("ph", "PREHEAT", params or {}),
        ]  # fmt: skip
        wires = [
            "t.OUT>ph.T_ROOM", "sp.OUT>ph.COMFORT_SP", "o.OUT>ph.T_OUT", "eta.OUT>ph.ETA_MIN",
            "tw.OUT>ph.TOWARDS", "home.OUT>ph.HOME", "hol.OUT>ph.HOLIDAY", "win.OUT>ph.WINDOW",
            "hand.OUT>ph.HAND", "lock.OUT>ph.LOCK", "en.OUT>ph.EN",
        ]  # fmt: skip
        if wire_model:
            value = model if model is not None else room_model()
            blocks.append(("m", "CONST_DATA", {"value": value}))
            wires.append("m.OUT>ph.MODEL")
        if wire_gain:
            blocks.append(("g", "IN_REAL"))
            wires.append("g.OUT>ph.GAIN")
        p = plan(blocks, wires)
        assert validate(p) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(p, self.clock, lambda bid, v: None)
        if state is not None:
            self.rt.restore({"ph": state})
        self.rt.start()
        self.set(t=18.0, sp=21.0, o=5.0, home=True, en=True, tw=False, hol=False)
        self.set(win=False, hand=False, lock=False, eta=60.0)

    def set(self, **values: Any) -> None:
        for bid, value in values.items():
            self.rt.set_input(bid, value)

    def out(self, port: str) -> Value:
        return self.rt.get_output("ph", port)

    @property
    def block(self) -> Preheat:
        b = self.rt.blocks["ph"]
        assert isinstance(b, Preheat)
        return b

    def to(self, when: float) -> None:
        assert when >= self.clock.now() - 1e-9, (when, self.clock.now())
        self.clock.advance(when - self.clock.now())

    def run(self, until: float, step: float = MIN) -> list[tuple[float, bool, bool]]:
        """Advance in ``step``s, return the series (time, Q, PRE)."""
        log = []
        while self.clock.now() < until - 1e-6:
            self.to(min(self.clock.now() + step, until))
            log.append((self.clock.now(), bool(self.out("Q")), bool(self.out("PRE"))))
        return log


def lead_min(**kw: Any) -> float:
    """Effective lead of the standard rig (model tau 4 h, 18 -> 21 K at 5 °C outside), minutes."""
    b = ph.model_building(room_model(**kw))
    assert b is not None
    raw = ph.lead_hours(b, 18.0, 21.0, 5.0, tol_k=0.2, max_h=2.0).hours * 60.0
    return raw * 1.15 + 5.0


def test_starts_at_the_computed_time_and_q_has_one_rising_edge() -> None:
    r = Rig(start=at_(0, 4, 0))
    lead = lead_min()
    assert 60 < lead < 120
    start = at_(0, 6, 30) - lead * MIN
    log = r.run(at_(0, 22, 30))
    first_pre = next(t for t, _q, pre in log if pre)
    assert 0 <= first_pre - start <= MIN + 1
    assert r.out("OK") is True
    edges = [(t, q) for (t, q, _), (_, q0, _) in zip(log[1:], log, strict=False) if q != q0]
    assert [q for _t, q in edges] == [True, False]  # on at the start, off at 22:00, nothing between
    assert edges[0][0] == first_pre
    assert at_(0, 22) <= edges[1][0] <= at_(0, 22) + MIN
    pre_off = next(t for t, _q, pre in log if t > first_pre and not pre)
    assert at_(0, 6, 30) <= pre_off <= at_(0, 6, 30) + MIN  # PRE ends at the program edge


def test_before_the_start_q_and_pre_are_false_and_start_in_counts_down() -> None:
    r = Rig(start=at_(0, 3, 0))
    assert r.out("Q") is False and r.out("PRE") is False
    start_in = r.out("START_IN_MIN")
    assert isinstance(start_in, float)
    assert start_in == pytest.approx(3.5 * 60 - lead_min(), abs=1.0)
    why = r.out("WHY")
    assert isinstance(why, str) and why.startswith("Preheat from") and "model" in why
    assert r.out("LEAD_MIN") == pytest.approx(lead_min(), abs=0.2)


def test_latch_keeps_pre_when_the_forecast_improves() -> None:
    r = Rig(start=at_(0, 4, 0))
    r.run(at_(0, 5, 30))
    assert r.out("PRE") is True
    r.set(o=15.0)  # warmer outside: the lead would now be shorter, PRE stays
    r.run(at_(0, 5, 50))
    assert r.out("PRE") is True and r.out("Q") is True


def test_fallback_without_a_model() -> None:
    r = Rig(start=at_(0, 4, 0), wire_model=False)
    assert r.out("OK") is False
    assert r.out("LEAD_MIN") == pytest.approx(20.0 * 3 * 1.15 + 5, abs=0.2)
    assert "fallback 20" in str(r.out("WHY"))
    bad = Rig(start=at_(0, 4, 0), model=room_model(ok=False))
    assert bad.out("OK") is False and bad.out("LEAD_MIN") == pytest.approx(74.0, abs=0.2)


def test_model_turning_invalid_in_the_run_gives_no_jump() -> None:
    r = Rig(start=at_(0, 4, 0), model=room_model())
    r.run(at_(0, 5, 30))
    assert r.out("PRE") is True
    r.rt.blocks["m"].p["value"] = {"ok": False}
    r.set(o=5.1)
    assert r.out("PRE") is True and r.out("Q") is True


def test_unreachable_target_uses_max_lead() -> None:
    r = Rig(start=at_(0, 3, 0), model=room_model(k_h=10.0))  # T_eq = 17 < 21
    assert r.out("LEAD_MIN") == 120.0
    assert "not reachable" in str(r.out("WHY"))
    r.run(at_(0, 4, 40))
    assert r.out("PRE") is True


def test_room_already_warm_enough_no_preheat() -> None:
    r = Rig(start=at_(0, 3, 0))
    r.set(t=20.9)
    r.run(at_(0, 6, 0))
    assert r.out("PRE") is False and r.out("LEAD_MIN") == 0.0
    assert r.out("WHY") == "Room already warm enough"


def test_eta_source_starts_in_time() -> None:
    # tuesday noon: the program is far away, nobody is home, the phone is coming
    r = Rig(start=at_(1, 23, 0), wire_model=False)
    r.set(t=20.0, eta=100.0)  # 1 K -> lead 20 * 1.15 + 5 = 28 min
    r.set(tw=True, home=False)
    assert r.out("PRE") is False  # the ETA is beyond eta_max_h
    k = 0
    for k in range(40):
        r.set(eta=45.0 - k)
        if r.out("PRE") is True:
            break
        r.to(r.clock.now() + MIN)
    # arrival = ETA + 5 min buffer; started when the arrival is one lead away
    assert r.out("PRE") is True and 45.0 - k + 5.0 == pytest.approx(28.0, abs=1.5)
    assert r.out("Q") is True
    assert "ETA" in str(r.out("WHY"))


def test_tight_eta_starts_at_once_and_says_so() -> None:
    r = Rig(start=at_(1, 23, 0), wire_model=False)
    r.set(t=18.0, eta=20.0, tw=True)  # lead 74 min, ETA 20 + 5
    r.set(home=False)
    assert r.out("PRE") is True
    assert str(r.out("WHY")).startswith("Tight: ETA 20 min, lead 74 min")


def test_eta_ignored_when_someone_is_home_or_not_towards_or_invalid() -> None:
    r = Rig(start=at_(1, 23, 0), wire_model=False)
    r.set(tw=True, t=20.0, eta=10.0)  # home = true
    assert r.out("PRE") is False and r.out("Q") is False
    r.set(tw=False)
    r.set(home=False)
    assert r.out("PRE") is False
    r.set(eta=None)
    r.set(tw=True)
    assert r.out("PRE") is False
    r.set(eta=200.0)  # beyond eta_max_h
    assert r.out("PRE") is False
    r.set(eta=10.0)
    assert r.out("PRE") is True


def test_eta_run_ends_after_the_hold_and_does_not_restart() -> None:
    r = Rig({"eta_hold_min": 10.0}, start=at_(1, 23, 0), wire_model=False)
    r.set(t=20.0, eta=10.0, tw=True)
    r.set(home=False)
    assert r.out("PRE") is True
    r.to(at_(1, 23, 15) + 1)  # arrival 23:15 + hold 10 -> 23:25
    assert r.out("PRE") is True
    r.to(at_(1, 23, 26))
    assert r.out("PRE") is False and r.out("Q") is False
    r.set(eta=5.0)  # still "towards": no second run for the same trip
    assert r.out("PRE") is False
    r.set(tw=False)
    r.set(tw=True)  # a new trip
    assert r.out("PRE") is True


def test_sched_when_home_false_suppresses_the_program_preheat_while_home() -> None:
    r = Rig({"sched_when_home": False}, start=at_(0, 5, 0), wire_model=False)
    r.run(at_(0, 6, 29))
    assert r.out("PRE") is False and r.out("Q") is False
    r.to(at_(0, 6, 30) + 1)
    assert r.out("Q") is True  # the program itself is untouched
    r2 = Rig({"sched_when_home": False}, start=at_(0, 5, 0), wire_model=False)
    r2.set(home=False)
    r2.run(at_(0, 6, 0))
    assert r2.out("PRE") is True


def test_earlier_of_program_and_eta_wins() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)  # program 06:30, lead 74 -> 05:16: started
    assert r.out("PRE") is True and r.block.src == "prog"
    r2 = Rig(start=at_(0, 5, 0), wire_model=False)
    r2.set(t=20.0, home=False, tw=True, eta=3.0)  # lead 28: program 06:30 -> 06:02, ETA at once
    assert r2.out("PRE") is True and r2.block.src == "eta"
    assert r2.block.arrival < at_(0, 6, 30)


def test_holiday_suppresses_the_program_but_not_the_eta() -> None:
    r = Rig(start=at_(0, 5, 0), wire_model=False)
    r.set(hol=True)
    r.run(at_(0, 6, 29))
    assert r.out("PRE") is False
    assert "Holiday" in str(r.out("WHY"))
    r.set(home=False, tw=True, eta=10.0)
    assert r.out("PRE") is True and r.block.src == "eta"


def test_window_and_hand_pause_and_resume() -> None:
    for port, text in (("win", "Paused: window open"), ("hand", "Paused: manual change")):
        r = Rig(start=at_(0, 5, 20), wire_model=False)
        assert r.out("PRE") is True
        r.set(**{port: True})
        assert r.out("PRE") is False and r.out("WHY") == text
        r.run(at_(0, 6, 0))
        assert r.out("PRE") is False
        r.set(**{port: False})
        assert r.out("PRE") is True  # recalculated: the start is due
        assert r.block.factor == 1.0


def test_lock_pauses_like_the_step_test() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)
    r.set(lock=True)
    assert r.out("PRE") is False and r.out("WHY") == "Paused: step test"


def test_en_off_gives_the_plain_program_and_freezes() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)
    assert r.out("PRE") is True
    r.set(en=False)
    assert r.out("PRE") is False and r.out("Q") is False
    assert r.out("WHY") == "Preheat off (EN)"
    r.to(at_(0, 6, 31))
    assert r.out("Q") is True  # the program edge itself


def test_invalid_room_temperature_holds_the_run() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)
    assert r.out("PRE") is True
    r.set(t=None)
    assert r.out("PRE") is True and r.out("Q") is True
    assert r.out("WHY") == "Waiting for room temperature and setpoint"
    r.to(at_(0, 6, 31))
    assert r.out("PRE") is False and r.out("Q") is True
    r2 = Rig(start=at_(0, 3, 0), wire_model=False)
    r2.set(sp=None)
    r2.run(at_(0, 6, 0))
    assert r2.out("PRE") is False


def test_overshoot_ends_the_run_and_it_does_not_restart() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)
    assert r.out("PRE") is True
    r.set(t=21.4)
    assert r.out("PRE") is False and r.out("Q") is False
    r.set(t=18.0)
    r.run(at_(0, 6, 0))
    assert r.out("PRE") is False  # this arrival is done


def _learn_run(reach_after_min: float | None, window: bool = False, **params: Any) -> Rig:
    r = Rig(params, start=at_(0, 5, 0), wire_model=False)  # fallback lead 74, start 05:16
    r.run(at_(0, 5, 16) + 5)
    assert r.out("PRE") is True
    t_start = r.block.t_start
    if window:
        r.set(win=True)
        r.run(r.clock.now() + 2 * MIN)
        r.set(win=False)
    if reach_after_min is not None:
        r.to(t_start + reach_after_min * MIN)
        r.set(t=20.9)
    r.to(at_(0, 6, 31))
    return r


def test_learning_early_late_missed() -> None:
    early = _learn_run(37.0)  # reached after 37 of 60 predicted minutes
    assert early.block.factor == pytest.approx(0.7 + 0.3 * 37 / 60, abs=0.02)
    assert early.block.runs == 1 and early.out("FACTOR") == pytest.approx(early.block.factor)
    assert "early" in str(early.out("WHY"))
    late = _learn_run(65.0)
    assert late.block.factor > 1.0 and late.block.runs == 1
    missed = _learn_run(None)
    assert missed.block.factor == pytest.approx(1.1) and missed.block.runs == 0
    assert "increased" in str(missed.out("WHY"))


def test_learning_skips_dirty_runs_and_respects_limits_and_the_switch() -> None:
    dirty = _learn_run(30.0, window=True)  # a paused run is not learned from
    assert dirty.block.factor == 1.0 and dirty.block.runs == 0
    capped = _learn_run(None, factor_max=1.05)
    assert capped.block.factor == pytest.approx(1.05)
    floor = _learn_run(5.0, factor_min=0.9)
    assert floor.block.factor == pytest.approx(0.9)
    off = _learn_run(30.0, learn=False)
    assert off.block.factor == 1.0
    sp_change = Rig(start=at_(0, 5, 0), wire_model=False)
    sp_change.run(at_(0, 5, 21))
    sp_change.set(sp=22.0)
    sp_change.set(t=21.9)
    sp_change.to(at_(0, 6, 31))
    assert sp_change.block.factor == 1.0


def test_factor_scales_the_lead() -> None:
    r = Rig(start=at_(0, 3, 0), wire_model=False)
    base = r.out("LEAD_MIN")
    assert isinstance(base, float)
    state = r.block.get_state()
    state["factor"] = 1.5
    r2 = Rig(start=at_(0, 3, 0), wire_model=False, state=state)
    assert r2.out("LEAD_MIN") == pytest.approx((base - 5) / 1.15 * 1.5 * 1.15 + 5, abs=0.2)
    assert r2.out("FACTOR") == 1.5


def test_retain_keeps_the_run_and_the_factor() -> None:
    r = Rig(start=at_(0, 5, 20), wire_model=False)
    assert r.out("PRE") is True
    r.block.factor = 1.2
    state = json.loads(json.dumps(r.block.get_state()))
    r2 = Rig(start=at_(0, 5, 40), wire_model=False, state=state)
    assert r2.out("PRE") is True and r2.out("FACTOR") == 1.2
    assert r2.block.arrival == at_(0, 6, 30)
    r2.to(at_(0, 6, 31))
    assert r2.out("PRE") is False and r2.out("Q") is True
    Rig(state="junk", wire_model=False)
    Rig(state={"factor": "x", "pre": True, "src": "zz"}, wire_model=False)


def test_german_texts() -> None:
    r = Rig({"lang": "de"}, start=at_(0, 3, 0), wire_model=False)
    assert str(r.out("WHY")).startswith("Vorheizen ab")
    r.set(win=True)
    assert r.out("WHY") == "Pausiert: Fenster offen"


def test_status_bundle_and_wake_up() -> None:
    r = Rig(start=at_(0, 3, 0))
    st = r.out("STATUS")
    assert isinstance(st, dict) and st["state"] == "idle" and st["model"] is True
    assert st["factor"] == 1.0 and st["runs"] == 0 and st["why"] == r.out("WHY")
    r.to(at_(0, 6, 31))
    assert r.out("Q") is True  # woke by itself at the edges, no input changed


def test_check_params() -> None:
    assert Preheat.check_params({}) == []
    assert Preheat.check_params({"PROGRAM": "Mo 6"}) != []
    assert Preheat.check_params({"max_lead_h": 0}) != []
    assert Preheat.check_params({"factor_min": 1.0, "factor_max": 1.0}) == []
    assert Preheat.check_params({"factor_min": 0.9, "factor_max": 0.5}) != []
    assert Preheat.check_params({"lang": "fr"}) != []
    assert Preheat.check_params({"margin_pct": "x"}) != []


# ----------------------------------------------------------------------------------------- ETA


class EtaRig:
    def __init__(self, params: dict[str, Any] | None = None, app: bool = False) -> None:
        blocks: list[Any] = [("d", "IN_REAL"), ("a", "IN_BOOL"), ("e", "ETA", params or {})]
        wires = ["d.OUT>e.DIST"] + (["a.OUT>e.APPROACH"] if app else [])
        self.clock = FakeClock(MON)
        self.rt = Runtime(plan(blocks, wires), self.clock, lambda bid, v: None)
        self.rt.start()

    def dist(self, v: float | None) -> None:
        self.rt.set_input("d", v)

    def app(self, v: bool) -> None:
        self.rt.set_input("a", v)

    def out(self, port: str) -> Value:
        return self.rt.get_output("e", port)

    def wait(self, minutes: float) -> None:
        self.clock.advance(minutes * MIN)


def test_eta_default_speed_and_road_factor() -> None:
    r = EtaRig()
    r.dist(20.0)
    assert r.out("VALID") is True and r.out("TOWARDS") is False  # one report is no trend
    assert r.out("ETA_MIN") == pytest.approx(20 * 1.3 / 40 * 60, abs=0.1)  # 39 min
    assert r.out("SPEED") == 40.0


def test_eta_towards_after_two_falling_updates_and_measured_speed() -> None:
    r = EtaRig()
    r.dist(30.0)
    r.wait(2)
    r.dist(28.0)
    assert r.out("TOWARDS") is False
    r.wait(2)
    r.dist(26.0)
    assert r.out("TOWARDS") is True
    # 4 km in 4 min = 60 km/h of approach, ETA = 26 / 60 h
    assert r.out("SPEED") == pytest.approx(60.0, abs=0.5)
    assert r.out("ETA_MIN") == pytest.approx(26.0, abs=0.5)
    r.wait(2)
    r.dist(27.0)  # turned around
    assert r.out("TOWARDS") is False


def test_eta_speed_is_limited() -> None:
    r = EtaRig({"speed_max": 80.0, "speed_min": 30.0})
    r.dist(30.0)
    r.wait(1)
    r.dist(25.0)  # 300 km/h
    r.wait(1)
    r.dist(20.0)
    assert r.out("SPEED") == 80.0
    assert r.out("ETA_MIN") == pytest.approx(20 / 80 * 60, abs=0.1)


def test_eta_stale_data_is_invalid_and_wakes_by_itself() -> None:
    r = EtaRig({"stale_min": 10.0})
    r.dist(10.0)
    r.wait(2)
    r.dist(9.0)
    r.wait(2)
    r.dist(8.0)
    assert r.out("TOWARDS") is True and r.out("VALID") is True
    r.wait(9)
    assert r.out("VALID") is True
    r.wait(2)
    assert r.out("VALID") is False and r.out("ETA_MIN") is None and r.out("TOWARDS") is False
    r.dist(7.0)
    assert r.out("VALID") is True


def test_eta_units_and_arrival() -> None:
    r = EtaRig({"unit": "m"})
    r.dist(26000.0)
    assert r.out("ETA_MIN") == pytest.approx(26 * 1.3 / 40 * 60, abs=0.1)
    r.dist(100.0)  # 0.1 km: arrived
    assert r.out("ETA_MIN") == 0.0 and r.out("TOWARDS") is False
    m = EtaRig({"unit": "mi"})
    m.dist(10.0)
    assert m.out("ETA_MIN") == pytest.approx(16.09344 * 1.3 / 40 * 60, abs=0.1)


def test_eta_approach_input_overrides_the_trend() -> None:
    r = EtaRig(app=True)
    r.app(True)
    r.dist(10.0)
    r.wait(2)
    r.dist(9.0)
    r.wait(2)
    r.dist(8.0)
    assert r.out("TOWARDS") is True
    r.app(False)
    assert r.out("TOWARDS") is False
    r.dist(7.0)
    assert r.out("TOWARDS") is False  # the direction sensor says no
    r.app(True)
    r.dist(6.0)
    r.wait(1)
    r.dist(5.0)
    assert r.out("TOWARDS") is True


def test_eta_invalid_distance_and_params() -> None:
    r = EtaRig()
    r.dist(None)
    assert r.out("VALID") is False and r.out("ETA_MIN") is None
    assert Eta.check_params({}) == []
    assert Eta.check_params({"unit": "yd"}) != []
    assert Eta.check_params({"speed_min": 60.0, "speed_max": 40.0}) != []
    assert Eta.check_params({"stale_min": 0}) != []


def _edit_program(r: Rig, program: str) -> None:
    r.block.p["PROGRAM"] = program
    r.set(t=18.01)  # any input change executes the block


def test_program_edit_mid_run_drops_the_latch_and_restarts_for_the_new_arrival() -> None:
    r = Rig(start=at_(0, 5, 50), wire_model=False)
    assert r.out("PRE") is True and r.block.arrival == at_(0, 6, 30)
    _edit_program(r, "Mo-Fr 08:00=1; Mo-Fr 22:00=0")
    assert r.out("PRE") is False and r.out("Q") is False
    assert r.block.factor == 1.0 and r.block.runs == 0  # nothing learned
    r.run(at_(0, 6, 40))
    assert r.out("PRE") is False  # 06:30 passes without Q
    r.run(at_(0, 7, 40))
    assert r.out("PRE") is True and r.block.arrival == at_(0, 8, 0)
    r.to(at_(0, 8, 1))
    assert r.out("PRE") is False and r.out("Q") is True


def test_emptied_program_ends_the_run() -> None:
    r = Rig(start=at_(0, 5, 50), wire_model=False)
    assert r.out("PRE") is True
    _edit_program(r, "")
    assert r.out("PRE") is False and r.out("Q") is False
    r.run(at_(0, 7, 0))
    assert r.out("PRE") is False


def test_stale_program_run_ends_after_the_hold() -> None:
    r = Rig(start=at_(0, 5, 50), wire_model=False)
    r.block.arrival = at_(0, 6, 30)
    r.to(at_(0, 6, 30) - 1)
    r.block.p["PROGRAM"] = "Mo-Fr 06:30=0"  # the edge never comes on
    r.run(at_(0, 6, 30) + 6 * MIN)
    assert r.out("PRE") is False


def test_program_edge_ending_an_eta_run_does_not_learn_a_miss() -> None:
    r = Rig(start=at_(0, 5, 0), wire_model=False)
    r.set(home=False, tw=True, eta=40.0)
    r.run(at_(0, 5, 3))
    assert r.out("PRE") is True and r.block.src == "eta"
    r.block.arrival = at_(0, 9, 0)  # the phone would arrive later than the program edge
    r.to(at_(0, 6, 31))
    assert r.out("PRE") is False
    assert r.block.factor == 1.0 and r.block.runs == 0
    assert "increased" not in str(r.out("WHY"))


def test_note_key_follows_the_timing_and_never_says_zero_minutes() -> None:
    early = _learn_run(37.0)  # reached 74-37... well before 06:30
    assert "early" in str(early.out("WHY"))
    on_time = Rig(start=at_(0, 5, 0), wire_model=False)
    on_time.run(at_(0, 5, 16) + 5)
    on_time.to(at_(0, 6, 29) + 40)
    on_time.set(t=20.9)
    on_time.to(at_(0, 6, 31))
    why = str(on_time.out("WHY"))
    assert why == "Reached on time" and "0 min" not in why
    de = _learn_run(37.0, lang="de")
    assert "min zu früh erreicht" in str(de.out("WHY")) and " 0 min" not in str(de.out("WHY"))
    late = _learn_run(None)
    assert str(late.out("WHY")) == "Not reached in time, lead increased"


# ------------------------------------------------------------------------- internal heat gain


def test_engine_gain_shortens_the_lead_and_zero_is_identical() -> None:
    plain, lagged = room(), room(tf=0.3)
    for b0 in (plain, lagged):
        bg = Building(b0.tau_h, b0.k_h, b0.k_s, b0.k_0, 1.0, b0.tau_floor_h, k_g=5.0)
        base = ph.lead_hours(b0, 18.0, 21.0, 5.0, max_h=6.0)
        # no gain, a gain without k_g and a negative gain: bit-identical to the model without
        assert ph.lead_hours(bg, 18.0, 21.0, 5.0, max_h=6.0) == base
        assert ph.lead_hours(bg, 18.0, 21.0, 5.0, max_h=6.0, gain_kw=0.0) == base
        assert ph.lead_hours(bg, 18.0, 21.0, 5.0, max_h=6.0, gain_kw=-1.0) == base
        assert ph.lead_hours(b0, 18.0, 21.0, 5.0, max_h=6.0, gain_kw=0.4) == base
        warm = ph.lead_hours(bg, 18.0, 21.0, 5.0, max_h=6.0, gain_kw=0.4)
        assert warm.reachable and warm.t_eq == base.t_eq + 2.0 and warm.hours < base.hours
    t_eq = 5.0 + 2.0 + 20.0 + 5.0 * 0.4
    bg = Building(4.0, 20.0, 0.0, 2.0, 1.0, 0.0, k_g=5.0)
    assert ph.lead_hours(bg, 18.0, 21.0, 5.0, max_h=6.0, gain_kw=0.4).hours == pytest.approx(
        4.0 * math.log((t_eq - 18.0) / (t_eq - 21.0))
    )
    # the gain makes a target reachable that is not without it
    weak = Building(4.0, 14.0, 0.0, 2.0, 1.0, 0.0, k_g=5.0)
    assert not ph.lead_hours(weak, 18.0, 21.0, 5.0).reachable
    assert ph.lead_hours(weak, 18.0, 21.0, 5.0, gain_kw=0.4, max_h=24.0).reachable


def test_model_building_reads_k_g() -> None:
    good = room_model()
    old = ph.model_building(good)
    assert old is not None and old.k_g == 0.0  # a MODEL of an older version: no gain term
    new = ph.model_building({**good, "k_g": 4.5, "gain_used": True})
    assert new is not None and new.k_g == 4.5
    for bad in (None, -2.0, "x", True, float("nan")):
        b = ph.model_building({**good, "k_g": bad})
        assert b is not None and b.k_g == 0.0


def test_credit_gain_rises_slowly_and_drops_at_once() -> None:
    c = ph.credit_gain(0.0, 400.0, 0.0, 30.0)
    assert c == 0.0  # the first value counts for nothing yet
    c = ph.credit_gain(c, 400.0, 30 * MIN, 30.0)
    assert c == pytest.approx(400.0 * (1 - math.exp(-1)))
    # the step size does not matter
    d = 0.0
    for _ in range(30):
        d = ph.credit_gain(d, 400.0, MIN, 30.0)
    assert d == pytest.approx(c)
    assert ph.credit_gain(c, 400.0, 5 * H, 30.0) == pytest.approx(400.0, abs=0.1)
    assert ph.credit_gain(400.0, 150.0, 1.0, 30.0) == 150.0  # a dip: down at once
    assert ph.credit_gain(400.0, 0.0, 1.0, 30.0) == 0.0
    assert ph.credit_gain(400.0, None, 1.0, 30.0) == 0.0
    assert ph.credit_gain(400.0, -5.0, 1.0, 30.0) == 0.0
    assert ph.credit_gain(100.0, 400.0, 1.0, 0.0) == 400.0  # rise 0: no filter


def first_pre(r: Rig, until: float | None = None) -> float:
    """Advance in minutes until PRE turns true (stops there), return that time."""
    end = until if until is not None else at_(0, 7, 0)
    while r.clock.now() < end - 1e-6:
        r.to(r.clock.now() + MIN)
        if r.out("PRE") is True:
            return r.clock.now()
    raise AssertionError("no preheating")


def gain_lead_min(gain_kw: float, k_g: float = 5.0) -> float:
    b = ph.model_building(room_model(k_g=k_g))
    assert b is not None
    hours = ph.lead_hours(b, 18.0, 21.0, 5.0, tol_k=0.2, max_h=2.0, gain_kw=gain_kw).hours
    return hours * 60.0 * 1.15 + 5.0


def test_pc_on_delays_the_heating_start() -> None:
    base = first_pre(Rig(start=at_(0, 0, 0)))
    assert 0 <= base - (at_(0, 6, 30) - lead_min() * MIN) <= MIN + 1

    r = Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0, gain_used=True), wire_gain=True)
    r.set(g=400.0)  # the PC runs all night: 2 K at steady state
    lead = gain_lead_min(0.4)
    assert lead < lead_min() - 15
    start = first_pre(r)
    assert 0 <= start - (at_(0, 6, 30) - lead * MIN) <= MIN + 1
    assert start - base > 15 * MIN
    st = r.out("STATUS")
    assert isinstance(st, dict) and st["gain_w"] == 400 and r.out("OK") is True
    # Q still has its rising edge before the program and stays on
    assert r.out("Q") is True and r.out("PRE") is True
    r.to(at_(0, 6, 31))
    assert r.out("Q") is True and r.out("PRE") is False


def test_gain_unwired_k_g_zero_or_old_model_is_unchanged() -> None:
    def trace(r: Rig) -> list[Any]:
        log: list[Any] = []
        while r.clock.now() < at_(0, 7, 0) - 1e-6:
            r.to(r.clock.now() + MIN)
            log.append((r.out("Q"), r.out("PRE"), r.out("LEAD_MIN"), r.out("START_IN_MIN")))
        return log

    base = trace(Rig(start=at_(0, 0, 0)))  # an old MODEL without k_g, GAIN unwired
    # GAIN unwired although the model has k_g
    assert trace(Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0, gain_used=True))) == base
    for model in (room_model(), room_model(k_g=0.0, gain_used=False)):
        r = Rig(start=at_(0, 0, 0), model=model, wire_gain=True)
        r.set(g=400.0)
        assert trace(r) == base
        st = r.out("STATUS")
        assert isinstance(st, dict) and st["gain_w"] is None
    # GAIN wired but invalid (sensor unavailable)
    r = Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0), wire_gain=True)
    assert trace(r) == base


def test_pc_switched_on_shortly_before_gets_little_credit() -> None:
    base = first_pre(Rig(start=at_(0, 0, 0)))
    r = Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0), wire_gain=True)
    r.set(g=0.0)
    r.to(base - 6 * MIN)
    r.set(g=400.0)  # just switched on: the credit only grows with the time it stays on
    start = first_pre(r)
    assert 0 <= start - base <= 12 * MIN
    # without the filter the whole gain counts at once
    r = Rig({"gain_rise_min": 0}, start=at_(0, 0, 0), model=room_model(k_g=5.0), wire_gain=True)
    r.set(g=0.0)
    r.to(base - 6 * MIN)
    r.set(g=400.0)
    assert first_pre(r) - base > 15 * MIN


def test_pc_switched_off_before_the_start_heats_at_once_and_is_not_learned() -> None:
    base = first_pre(Rig(start=at_(0, 0, 0)))
    r = Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0), wire_gain=True)
    r.set(g=400.0)
    r.to(base + 10 * MIN)  # 10 min after the start without a gain, before the one with
    assert r.out("PRE") is False
    r.set(g=0.0)
    r.to(r.clock.now() + 1.0)
    assert r.out("PRE") is True and r.out("Q") is True
    assert r.block.dirty  # started late: this run does not teach the factor


def test_gain_change_in_the_run_is_not_learned() -> None:
    r = Rig(start=at_(0, 0, 0), model=room_model(k_g=5.0), wire_gain=True)
    r.set(g=400.0)
    first_pre(r)
    assert not r.block.dirty and r.block.gain0_k == pytest.approx(2.0, abs=0.01)
    r.set(g=0.0)
    r.to(r.clock.now() + MIN)
    assert r.block.dirty and r.out("PRE") is True
    # the run survives a restart with its gain reference
    state = r.block.get_state()
    assert json.loads(json.dumps(state))["gain0_k"] == pytest.approx(2.0, abs=0.01)
