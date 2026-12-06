"""HOUSE_MODE and HOUSE_IN as blocks (FakeClock): presence timing, manual choices and their end,
calendar, periods, sleep, the vacation (ends only by the return of the residents), freeze,
retain, the select and the bus state."""

from __future__ import annotations

from collections.abc import Iterator
from datetime import date
from typing import Any, ClassVar

import pytest

from custom_components.yaac.blocks import REGISTRY
from custom_components.yaac.blocks.base import register, unregister
from custom_components.yaac.blocks.house import HouseIn, HouseMode
from custom_components.yaac.blocks.inout import _In
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import STATE_KEY
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, plan

MIN, HOUR = 60.0, 3600.0
T0 = cal.at(date(2026, 12, 7), (12, 0))  # a Monday noon (UTC)


class _TextIn(_In):
    """Test-only text input."""

    outputs: ClassVar[dict[str, PortType]] = {"OUT": PortType.TEXT}


@pytest.fixture(autouse=True)
def _text_in() -> Iterator[None]:
    register("T_HOUSE_TEXT_IN", "io", "IN")(_TextIn)
    yield
    unregister("T_HOUSE_TEXT_IN")


INPUTS = {
    "home": ("IN_BOOL", "HOME"),
    "dist": ("IN_REAL", "DIST"),
    "set": ("T_HOUSE_TEXT_IN", "SET"),
    "cal": ("T_HOUSE_TEXT_IN", "CAL"),
    "cal_end": ("IN_REAL", "CAL_END"),
    "asleep": ("IN_BOOL", "ASLEEP"),
    "en": ("IN_BOOL", "EN"),
    "go": ("IN_BOOL", "GO_AWAY"),
    "night": ("IN_BOOL", "GOOD_NIGHT"),
    "auto": ("IN_BOOL", "AUTO"),
}


def rig(params: dict[str, Any] | None = None, start: float = T0, **init: Any) -> Rig:
    blocks: list[Any] = [(k, t) for k, (t, _) in INPUTS.items()]
    blocks.append(("h", "HOUSE_MODE", params or {}))
    wires = [f"{k}.OUT>h.{port}" for k, (_, port) in INPUTS.items()]
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p, start)
    r.set(**init)
    return r


def o(r: Rig, port: str = "MODE") -> Any:
    return r.out("h", port)


def block(r: Rig) -> HouseMode:
    b = r.rt.blocks["h"]
    assert isinstance(b, HouseMode)
    return b


def state(r: Rig) -> dict[str, Any]:
    return block(r).bus_states()


# -- presence ------------------------------------------------------------------------------
def test_start_present_and_outputs() -> None:
    r = rig(home=True)
    assert (o(r), o(r, "CLASS"), o(r, "SOURCE")) == ("present", "present", "default")
    assert (o(r, "PRESENT"), o(r, "AWAY"), o(r, "SLEEP"), o(r, "VACATION")) == (
        True,
        False,
        False,
        False,
    )
    assert (o(r, "MANUAL"), o(r, "UNTIL"), o(r, "CHANGED")) == (False, 0.0, False)
    st = state(r)
    assert st["mode"] == "present" and st["seq"] == 0 and st["since"] == T0
    assert o(r, "HOUSE") == st


def test_unknown_presence_means_present() -> None:
    r = rig()
    assert o(r) == "present"


def test_away_after_t_away_and_back() -> None:
    r = rig(home=True)
    r.set(home=False)
    r.clock.advance(9 * MIN + 59)
    assert o(r) == "present"
    r.clock.advance(2)
    assert (o(r), o(r, "CLASS"), o(r, "SOURCE"), o(r, "AWAY")) == ("away", "away", "presence", True)
    assert state(r)["seq"] == 1
    assert o(r, "CHANGED") is True
    r.clock.advance(2)
    assert o(r, "CHANGED") is False  # the pulse ended by itself
    r.set(home=True)
    assert o(r) == "present" and state(r)["seq"] == 2


def test_away_blip_resets_the_timer() -> None:
    r = rig(home=True)
    r.set(home=False)
    r.clock.advance(8 * MIN)
    r.set(home=True)
    r.clock.advance(MIN)
    r.set(home=False)
    r.clock.advance(9 * MIN)
    assert o(r) == "present"
    r.clock.advance(2 * MIN)
    assert o(r) == "away"


def test_present_after_t_home() -> None:
    r = rig({"t_home_s": 120}, home=False)
    assert o(r) == "away"  # the first value counts at once
    r.set(home=True)
    r.clock.advance(119)
    assert o(r) == "away"
    r.clock.advance(2)
    assert o(r) == "present"


def test_start_away_at_once() -> None:
    assert o(rig(home=False)) == "away"


# -- sleep -----------------------------------------------------------------------------------
def test_sleep_input_only_when_somebody_is_home() -> None:
    r = rig(home=True)
    r.set(asleep=True)
    assert (o(r), o(r, "SOURCE"), o(r, "SLEEP")) == ("sleep", "sleep", True)
    r.set(asleep=False)
    assert o(r) == "present"
    r.set(asleep=True)
    r.set(home=False)
    r.clock.advance(11 * MIN)
    assert o(r) == "away"  # nobody home: not sleeping


def test_sleep_program_over_midnight() -> None:
    start = cal.at(date(2026, 12, 7), (22, 0))
    r = rig({"sleep_program": "22:30=1; 06:30=0"}, start=start, home=True)
    assert o(r) == "present"
    r.clock.advance(31 * MIN)
    assert o(r) == "sleep"
    r.clock.advance(8 * HOUR + 1)  # 06:31
    assert o(r) == "present"


# -- manual ----------------------------------------------------------------------------------
def test_set_text_chooses_a_mode_and_clears_with_auto() -> None:
    r = rig(home=True, set="")
    r.set(set="Guests")
    assert (o(r), o(r, "SOURCE"), o(r, "MANUAL"), o(r, "GUESTS")) == (
        "guests",
        "manual",
        True,
        True,
    )
    assert o(r, "CLASS") == "present" and o(r, "PRESENT") is True
    r.set(auto=False)
    r.set(auto=True)
    assert (o(r), o(r, "MANUAL")) == ("present", False)
    r.set(set="nope")  # unknown text is no choice
    assert o(r) == "present"
    r.set(set="Urlaub")  # a label in the other language
    assert o(r) == "vacation"


def test_edges_at_the_start_are_no_choice() -> None:
    r = rig(home=True, go=True, night=True, auto=True)
    assert o(r) == "present" and o(r, "MANUAL") is False


def test_go_away_and_good_night_edges() -> None:
    r = rig(home=True, go=False, night=False)
    r.set(go=True)
    assert (o(r), o(r, "SOURCE")) == ("away", "manual")
    r.set(go=False)
    r.set(night=True)
    assert o(r) == "sleep"


def test_manual_next_auto_ends_when_the_automatic_changes() -> None:
    r = rig(home=True, set="")
    r.set(set="sleep")
    assert o(r) == "sleep"
    r.clock.advance(10 * HOUR)
    assert o(r) == "sleep"  # nothing changed
    r.set(home=False)
    r.clock.advance(11 * MIN)  # the automatic goes to away: the choice ends
    assert (o(r), o(r, "SOURCE"), o(r, "MANUAL")) == ("away", "presence", False)


def test_manual_until_and_forever() -> None:
    r = rig({"manual_until": "until"}, home=True, set="")
    r.set(set="sleep")
    r.set(home=False)
    r.clock.advance(HOUR)
    assert o(r) == "sleep"  # a change of the automatic does not end it
    r = rig({"manual_until": "forever", "manual_h": 1}, home=True, set="")
    r.set(set="sleep")
    r.clock.advance(5 * HOUR)
    assert o(r) == "sleep"


def test_manual_duration() -> None:
    r = rig({"manual_until": "until", "manual_h": 2}, home=True, set="")
    r.set(set="guests")
    assert o(r, "UNTIL") == T0 + 2 * HOUR
    r.clock.advance(2 * HOUR - 1)
    assert o(r) == "guests"
    r.clock.advance(2)
    assert (o(r), o(r, "MANUAL"), o(r, "UNTIL")) == ("present", False, 0.0)


def test_manual_away_ends_on_arrival_and_guests_keep_it() -> None:
    r = rig({"manual_until": "until"}, home=False, set="")
    r.set(set="away")  # manual away while nobody is home
    r.set(home=True)
    assert (o(r), o(r, "MANUAL")) == ("present", False)
    r = rig({"manual_until": "until"}, home=False, set="")
    r.set(set="guests")
    r.clock.advance(HOUR)
    r.set(home=True)
    assert o(r) == "guests"


def test_guests_suppress_the_automatic_away_under_next_auto() -> None:
    r = rig(home=True, set="")
    r.set(set="guests")
    r.set(home=False)
    r.clock.advance(HOUR)
    assert o(r) == "guests" and o(r, "GUESTS") is True  # the guests have no phone


# -- calendar and periods ---------------------------------------------------------------------
def test_calendar_entry_with_end() -> None:
    r = rig(home=True, cal="", cal_end=0.0)
    r.set(cal="Vacation Tenerife", cal_end=T0 + 2 * HOUR)
    assert (o(r), o(r, "SOURCE"), o(r, "UNTIL")) == ("vacation", "calendar", T0 + 2 * HOUR)
    assert "Vacation Tenerife" in o(r, "WHY")
    r.clock.advance(2 * HOUR + 1)  # the end passes even if the entity still says on
    assert (o(r), o(r, "SOURCE")) == ("present", "default")
    r.set(cal="")
    r.set(cal="Guests", cal_end=0.0)
    assert o(r) == "guests"
    r.set(cal="")
    assert o(r) == "present"


def test_calendar_beats_the_automatic_and_manual_beats_the_calendar() -> None:
    r = rig(home=False, cal="", set="")
    r.set(cal="guests")
    assert o(r) == "guests"
    r.set(set="sleep")
    assert (o(r), o(r, "SOURCE")) == ("sleep", "manual")


def test_cal_map() -> None:
    r = rig({"cal_map": {"Mallorca": "vacation"}}, home=True, cal="")
    r.set(cal="Flug nach Mallorca")
    assert o(r) == "vacation"


def test_periods_by_date() -> None:
    periods = [{"from": "2026-12-08", "to": "2026-12-09", "mode": "guests"}]
    r = rig({"periods": periods}, home=True)
    assert o(r) == "present"
    r.clock.advance(12 * HOUR + 1)  # the 8th, 00:00:01 UTC
    assert (o(r), o(r, "SOURCE")) == ("guests", "period")
    assert o(r, "UNTIL") == cal.at(date(2026, 12, 10), (0, 0))
    r.clock.advance(48 * HOUR)  # the 10th
    assert o(r) == "present"


# -- vacation --------------------------------------------------------------------------------
def test_manual_vacation_at_home_is_not_ended_by_the_automatic_or_by_presence() -> None:
    r = rig(home=True, dist=0.0, set="")
    r.set(set="vacation")
    assert (o(r), o(r, "CLASS"), o(r, "VACATION")) == ("vacation", "vacation", True)
    r.clock.advance(HOUR)
    assert o(r) == "vacation"  # at home with dist 0: the return detection is not armed yet
    r.set(home=False)
    r.clock.advance(HOUR)
    assert o(r) == "vacation"  # the automatic is away now, a manual vacation stays
    assert o(r, "MANUAL") is True


def test_vacation_ends_only_by_the_return_of_the_residents() -> None:
    r = rig(home=False, dist=0.0, set="")
    r.clock.advance(HOUR)
    r.set(set="vacation")
    r.set(dist=180.0)  # the residents are far away: armed
    assert "armed" in o(r, "WHY") or o(r) == "vacation"
    # a neighbour waters the plants: HOME is true for a while, nothing changes, no question
    r.set(home=True)
    r.clock.advance(20 * MIN)
    assert (o(r), o(r, "SOURCE")) == ("vacation", "manual")
    r.set(home=False)
    r.clock.advance(HOUR)
    assert o(r) == "vacation"
    # the residents come back: 2 minutes closer than 10 km
    r.set(dist=8.0)
    r.clock.advance(MIN)
    assert o(r) == "vacation"
    r.clock.advance(MIN + 1)
    assert (o(r), o(r, "MANUAL")) == ("away", False)  # nobody home yet
    r.set(home=True)
    assert o(r) == "present"


def test_return_needs_the_stay_close() -> None:
    r = rig(home=False, dist=100.0, set="")
    r.set(set="vacation")
    r.set(dist=5.0)
    r.clock.advance(MIN)
    r.set(dist=50.0)  # a GPS jump: the timer starts over
    r.clock.advance(5 * MIN)
    assert o(r) == "vacation"
    r.set(dist=5.0)
    r.clock.advance(2 * MIN + 1)
    assert o(r) == "away"


def test_automatic_vacation_after_long_absence_and_blips() -> None:
    r = rig({"vacation_after_h": 72}, home=True, dist=1.0)
    r.set(home=False)
    r.set(dist=300.0)
    r.clock.advance(11 * MIN)
    assert o(r) == "away"
    r.clock.advance(71 * HOUR)
    assert o(r) == "away"
    r.clock.advance(HOUR)
    assert (o(r), o(r, "SOURCE")) == ("vacation", "presence")
    assert "72" in o(r, "WHY")
    r.set(home=True)  # watering the plants
    r.clock.advance(30 * MIN)
    assert o(r) == "vacation"
    r.set(home=False)
    r.clock.advance(HOUR)
    assert o(r) == "vacation"
    r.set(dist=3.0)
    r.clock.advance(3 * MIN)
    assert o(r) == "away"  # returned, nobody home yet: the timer restarts, no new vacation
    r.clock.advance(24 * HOUR)
    assert o(r) == "away"
    r.set(home=True)
    assert o(r) == "present"


def test_calendar_vacation_ends_by_return_and_stays_off_until_the_entry_ends() -> None:
    r = rig(home=False, dist=200.0, cal="")
    r.set(cal="Vacation")
    assert o(r) == "vacation"
    r.set(dist=4.0)
    r.clock.advance(3 * MIN)
    assert o(r) == "away"  # the entry is still there, but the residents returned
    r.clock.advance(5 * HOUR)
    assert o(r) == "away"
    r.set(cal="")
    r.set(cal="Vacation")  # a new entry
    assert o(r) == "vacation"


def test_vacation_without_distance_ends_only_by_its_own_end() -> None:
    r = rig(home=True, set="", cal="")
    r.set(cal="vacation", cal_end=T0 + 5 * HOUR)
    r.set(home=False)
    r.clock.advance(4 * HOUR)
    assert o(r) == "vacation"
    r.clock.advance(HOUR + 1)
    assert o(r) == "away"


# -- freeze, retain, HVAC ---------------------------------------------------------------------
def test_frozen_keeps_the_mode() -> None:
    r = rig(home=True, en=True)
    r.set(home=False)
    r.clock.advance(11 * MIN)
    assert o(r) == "away"
    r.set(en=False)
    r.set(home=True)
    assert o(r) == "away" and "frozen" in o(r, "WHY")
    r.set(en=True)
    assert o(r) == "present"


def test_retain_roundtrip_keeps_the_vacation_and_the_timers() -> None:
    r = rig({"vacation_after_h": 72}, home=False, dist=0.0, set="")
    r.set(set="vacation")
    r.set(dist=250.0)
    r.clock.advance(HOUR)
    saved = r.rt.retained_states()
    r2 = Rig(r.rt.plan, T0 + 3 * HOUR, restore=saved)
    r2.set(home=False)  # the inputs arrive again after the restart
    assert (o(r2), o(r2, "SOURCE"), o(r2, "MANUAL")) == ("vacation", "manual", True)
    assert state(r2)["seq"] == state(r)["seq"] and state(r2)["since"] == state(r)["since"]
    r2.set(home=True)  # plants
    r2.clock.advance(HOUR)
    assert o(r2) == "vacation"
    r2.set(home=False)
    r2.clock.advance(11 * MIN)
    assert o(r2) == "vacation"
    r2.set(dist=5.0)
    r2.clock.advance(3 * MIN)
    assert o(r2) == "away"


def test_retain_keeps_a_manual_end_and_a_set_text_is_not_applied_twice() -> None:
    r = rig({"manual_until": "until", "manual_h": 4}, home=True, set="")
    r.set(set="guests")
    saved = r.rt.retained_states()
    r2 = Rig(r.rt.plan, T0 + HOUR, restore=saved)
    r2.set(home=True, set="guests")  # the same input_select value again
    assert o(r2) == "guests" and o(r2, "UNTIL") == T0 + 4 * HOUR  # not a new choice
    r2.clock.advance(3 * HOUR + 1)
    assert o(r2) == "present"


def test_hvac_goes_into_the_house_state() -> None:
    p = plan(
        [("t", "IN_REAL"), ("hv", "HVAC_MODE"), ("h", "HOUSE_MODE")],
        ["t.OUT>hv.T_OUT", "hv.HVAC>h.HVAC"],
    )
    assert validate(p) == []
    r = Rig(p, T0)
    r.set(t=2.0)
    src = r.out("hv", "HVAC")
    hv = state(r)["hvac"]
    assert hv["mode"] == src["mode"] and hv["heat"] is src["heat"] and hv["cool"] is src["cool"]
    assert "manual" in hv


# -- the select and the bus ---------------------------------------------------------------------
def test_select_specs_follow_the_language() -> None:
    (sel,) = HouseMode.select_specs({"lang": "de", "modes": HouseMode.params["modes"]})
    assert sel.key == "mode" and sel.name == "Hausmodus"
    assert sel.options == ("Zu Hause", "Abwesend", "Abwesend (weit)", "Schlafen", "Urlaub", "Gäste")
    (sel,) = HouseMode.select_specs({"title": "House"})
    assert sel.name == "House" and sel.options[0] == "At home"
    # an unusable modes list falls back to the default modes
    (sel,) = HouseMode.select_specs({"modes": "x"})
    assert len(sel.options) == 6


def test_select_write_back_and_button() -> None:
    r = rig(home=True)
    b = block(r)
    assert b.select_current("mode") == "At home"
    b.select_apply("mode", "Vacation")
    r.rt.set_hidden("h", "_select", 1)
    assert (o(r), o(r, "SOURCE")) == ("vacation", "manual")
    assert b.select_current("mode") == "Vacation"
    b.request_auto()
    r.rt.set_hidden("h", "_select", 2)
    assert (o(r), o(r, "MANUAL")) == ("present", False)
    b.select_apply("mode", "nope")
    r.rt.set_hidden("h", "_select", 3)
    assert o(r) == "present"


def test_bus_source_contract() -> None:
    r = rig(
        {"targets": [{"plan": "r", "block": "u"}, {"plan": "r", "block": "v"}]},
        home=True,
    )
    b = block(r)
    assert b.bus_domain == "house" and b.target_list() == [("r", "u"), ("r", "v")]
    assert b.take_cmds() == []
    st = b.bus_states()
    assert set(st) >= {"mode", "class", "flags", "source", "since", "until", "hvac", "seq"}


def test_bus_preload_from_retained_state() -> None:
    r = rig(home=False, dist=0.0, set="")
    r.set(set="vacation")
    kept = r.rt.retained_states()["h"][STATE_KEY]
    loaded = HouseMode.bus_preload(kept, {})
    assert loaded is not None
    assert (loaded["mode"], loaded["class"]) == ("vacation", "vacation")
    assert loaded["seq"] == state(r)["seq"] and loaded["source"] == "manual"
    assert HouseMode.bus_preload({"mode": "gone"}, {}) is None
    assert HouseMode.bus_preload(None, {}) is None and HouseMode.bus_preload("x", {}) is None


# -- texts -------------------------------------------------------------------------------------
def test_why_in_german() -> None:
    r = rig({"lang": "de"}, home=True, set="")
    assert "Automatik" in o(r, "WHY")
    r.set(set="gäste")
    assert "manuell" in o(r, "WHY") and "Gäste" in o(r, "WHY")
    r.set(set="urlaub")
    assert "Rückkehr" in o(r, "WHY")


# -- parameter checks ----------------------------------------------------------------------------
@pytest.mark.parametrize(
    ("params", "fragment"),
    [
        ({"modes": []}, "modes"),
        ({"t_away_min": -1}, "t_away_min"),
        ({"manual_until": "x"}, "manual_until"),
        ({"lang": "fr"}, "lang"),
        ({"sleep_program": "nonsense"}, "sleep_program"),
        ({"periods": [{"from": "a", "to": "b", "mode": "away"}]}, "periods"),
        ({"cal_map": {"x": "nope"}}, "cal_map"),
        ({"targets": "x"}, "targets"),
    ],
)
def test_check_params(params: dict[str, Any], fragment: str) -> None:
    assert any(fragment in e for e in HouseMode.check_params(params))


def test_check_params_defaults_are_fine() -> None:
    assert HouseMode.check_params(dict(HouseMode.params)) == []
    assert HouseIn.check_params({"fallback_mode": "x"})
    assert HouseIn.check_params({}) == []


def test_registered_types() -> None:
    assert REGISTRY["HOUSE_MODE"] is HouseMode and REGISTRY["HOUSE_IN"] is HouseIn
    assert HouseIn.house is not None and "hvac" in HouseIn.house.features


# -- HOUSE_IN ------------------------------------------------------------------------------------
def house_in(**params: Any) -> Rig:
    return Rig(plan([("u", "HOUSE_IN", params)], []), T0)


def deliver(r: Rig, mode: str, cls: str, seq: int, **extra: Any) -> None:
    value = {
        "mode": mode,
        "class": cls,
        "flags": {c: c == cls for c in ("present", "away", "sleep", "vacation")}
        | {"guests": mode == "guests"},
        "source": "manual",
        "since": 1.0,
        "until": 0.0,
        "hvac": {},
        "seq": seq,
        **extra,
    }
    r.rt.set_hidden("u", "_house", value)


def test_house_in_without_a_house_state_shows_the_fallback() -> None:
    r = house_in()
    assert (r.out("u", "MODE"), r.out("u", "CLASS"), r.out("u", "PRESENT")) == (
        "present",
        "present",
        True,
    )
    assert r.out("u", "STALE") is False and r.out("u", "HEAT") is None
    r = house_in(fallback_mode="away")
    assert (r.out("u", "MODE"), r.out("u", "AWAY"), r.out("u", "PRESENT")) == ("away", True, False)


def test_house_in_follows_the_delivered_state() -> None:
    r = house_in()
    deliver(r, "guests", "present", 1, hvac={"heat": True, "cool": False})
    assert r.out("u", "MODE") == "guests" and r.out("u", "GUESTS") is True
    assert (r.out("u", "HEAT"), r.out("u", "COOL")) == (True, False)
    assert r.out("u", "CHANGED") is True  # the first state after the start is a change
    r.clock.advance(2)
    deliver(r, "vacation", "vacation", 2, until=500.0)
    assert (r.out("u", "VACATION"), r.out("u", "UNTIL"), r.out("u", "CHANGED")) == (
        True,
        500.0,
        True,
    )
    r.clock.advance(2)
    assert r.out("u", "CHANGED") is False
    deliver(r, "vacation", "vacation", 2, stale=True)
    assert r.out("u", "STALE") is True and r.out("u", "MODE") == "vacation"
