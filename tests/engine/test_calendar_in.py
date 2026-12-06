"""CALENDAR (FakeClock): event start/end, title filter, offsets before and after, invalid, retain,
and the reading of a calendar entity through the manager (state + attributes)."""

from __future__ import annotations

from datetime import date
from typing import Any

from custom_components.yaac.blocks import REGISTRY
from custom_components.yaac.blocks.calendar_in import CalendarIn, parse_time
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig, plan
from .test_event_input import StateIO

MIN, HOUR = 60.0, 3600.0
T0 = cal.at(date(2026, 12, 7), (12, 0))
ENT = "calendar.yaac_test_home"


def snap(
    state: str,
    title: str = "Vacation",
    start: str | None = None,
    end: str | None = None,
    all_day: bool = False,
) -> dict[str, Any]:
    return {"state": state, "title": title, "start": start, "end": end, "all_day": all_day}


def rig(params: dict[str, Any] | None = None, restore: dict[str, Any] | None = None) -> Rig:
    p = plan([("c", "CALENDAR", params or {})], [])
    assert validate(p) == []
    return Rig(p, T0, restore=restore)


def show(r: Rig, s: dict[str, Any] | None) -> None:
    r.rt.deliver("c", s)


def o(r: Rig, port: str = "ACTIVE") -> Any:
    return r.out("c", port)


def test_registered_and_params() -> None:
    assert REGISTRY["CALENDAR"] is CalendarIn
    assert CalendarIn.check_params({}) == []
    assert CalendarIn.check_params({"match": "("})
    assert CalendarIn.check_params({"offset_after_min": -1})
    assert CalendarIn.meta["entity_id"]["domains"] == ["calendar"]


def test_parse_time() -> None:
    assert parse_time("2026-12-07 12:00:00") == T0
    assert parse_time("2026-12-07T12:00:00") == T0
    assert parse_time("") is None and parse_time(None) is None and parse_time("x") is None


def test_invalid_without_a_snapshot_and_when_unavailable() -> None:
    r = rig({"entity_id": ENT})
    assert [o(r, k) for k in ("ACTIVE", "TITLE", "START", "END")] == [None] * 4
    assert o(r, "STATUS") == "invalid"
    show(r, snap("off"))
    assert o(r) is False
    show(r, None)
    assert o(r) is None and o(r, "STATUS") == "invalid"


def test_event_runs_and_ends() -> None:
    r = rig()
    start, end = "2026-12-07 11:00:00", "2026-12-07 13:00:00"
    show(r, snap("on", "Summer vacation", start, end))
    assert (o(r), o(r, "TITLE"), o(r, "ALL_DAY"), o(r, "STATUS")) == (
        True,
        "Summer vacation",
        False,
        "active",
    )
    assert o(r, "START") == parse_time(start) and o(r, "END") == parse_time(end)
    r.clock.advance(HOUR + 1)
    show(r, snap("off"))
    assert (o(r), o(r, "TITLE"), o(r, "END"), o(r, "STATUS")) == (False, "", 0.0, "idle")


def test_wakes_at_the_end_without_a_new_snapshot() -> None:
    r = rig()
    show(r, snap("on", "x", "2026-12-07 11:00:00", "2026-12-07 13:00:00"))
    r.clock.advance(HOUR + 2)
    assert o(r) is False


def test_next_event_is_not_active_until_it_starts() -> None:
    r = rig()
    show(r, snap("off", "Trip", "2026-12-08 08:00:00", "2026-12-09 08:00:00"))
    assert (o(r), o(r, "TITLE")) == (False, "")
    r.clock.advance(20 * HOUR + 1)
    assert o(r) is True


def test_filter_is_case_insensitive_and_non_matching_is_no_event() -> None:
    r = rig({"match": "urlaub|vacation"})
    show(r, snap("on", "Dentist", "2026-12-07 11:00:00", "2026-12-07 13:00:00"))
    assert (o(r), o(r, "TITLE")) == (False, "")
    show(r, snap("on", "Family VACATION", "2026-12-07 11:00:00", "2026-12-07 13:00:00"))
    assert (o(r), o(r, "TITLE")) == (True, "Family VACATION")


def test_offset_before() -> None:
    r = rig({"offset_before_min": 30})
    show(r, snap("off", "Trip", "2026-12-07 12:45:00", "2026-12-07 14:00:00"))
    assert o(r) is False
    r.clock.advance(15 * MIN + 1)
    assert (o(r), o(r, "STATUS")) == (True, "before")
    assert o(r, "START") == parse_time("2026-12-07 12:15:00")
    r.clock.advance(30 * MIN)
    assert o(r, "STATUS") == "active"


def test_offset_after_outlives_the_entity_state() -> None:
    r = rig({"offset_after_min": 60})
    show(r, snap("on", "Trip", "2026-12-07 11:00:00", "2026-12-07 12:30:00"))
    r.clock.advance(31 * MIN)
    show(r, snap("off", "Next", "2026-12-20 08:00:00", "2026-12-20 09:00:00"))
    assert (o(r), o(r, "TITLE"), o(r, "STATUS")) == (True, "Trip", "after")
    assert o(r, "END") == parse_time("2026-12-07 13:30:00")
    r.clock.advance(59 * MIN + 1)
    assert o(r) is False


def test_event_deleted_while_running_is_dropped() -> None:
    r = rig({"offset_after_min": 60})
    show(r, snap("on", "Trip", "2026-12-07 11:00:00", "2026-12-07 15:00:00"))
    show(r, snap("off"))
    assert o(r) is False


def test_on_without_times_is_active() -> None:
    r = rig()
    show(r, snap("on", "Guests"))
    assert (o(r), o(r, "TITLE"), o(r, "END")) == (True, "Guests", 0.0)


def test_german_why() -> None:
    r = rig({"lang": "de"})
    show(r, snap("off"))
    assert o(r, "WHY") == "kein passender Termin läuft"


def test_retain_keeps_the_follow_up_over_a_restart() -> None:
    r = rig({"offset_after_min": 60})
    show(r, snap("on", "Trip", "2026-12-07 11:00:00", "2026-12-07 12:30:00"))
    saved = r.rt.retained_states()
    r2 = rig({"offset_after_min": 60}, restore=saved)
    r2.clock.advance(40 * MIN)
    show(r2, snap("off"))
    assert (o(r2), o(r2, "STATUS")) == (True, "after")


# -- reading the entity through the manager -------------------------------------------------
def started(params: dict[str, Any] | None = None) -> tuple[StateIO, FakeClock, Any]:
    clock, io = FakeClock(T0), StateIO()
    io.states[ENT] = "off"
    io.attrs[ENT] = {
        "message": "Vacation",
        "start_time": "2026-12-07 14:00:00",
        "end_time": "2026-12-07 16:00:00",
        "all_day": False,
    }
    mgr = Manager(clock, io)
    mgr.start()
    mgr.save(
        {
            "id": "p",
            "name": "P",
            "blocks": [
                {"id": "c", "type": "CALENDAR", "params": {"entity_id": ENT, **(params or {})}},
                {"id": "h", "type": "HOUSE_MODE", "params": {}},
            ],
            "wires": [
                {"from": ["c", "TITLE"], "to": ["h", "CAL"], "delay": False},
                {"from": ["c", "END"], "to": ["h", "CAL_END"], "delay": False},
            ],
        }
    )
    mgr.set_enabled("p", True)
    rt = mgr.get("p").runtime
    assert rt is not None
    return io, clock, rt


def test_manager_reads_state_and_attributes() -> None:
    io, clock, rt = started()
    assert rt.get_output("c", "ACTIVE") is False
    clock.advance(2 * HOUR + 1)
    assert rt.get_output("c", "ACTIVE") is True
    io.attrs[ENT]["end_time"] = "2026-12-07 17:00:00"
    io.set(ENT, "on")
    assert rt.get_output("c", "END") == parse_time("2026-12-07 17:00:00")
    io.set(ENT, "unavailable")
    assert rt.get_output("c", "ACTIVE") is None
    io.attrs[ENT] = {}  # the event is over: nothing runs, nothing is next
    io.set(ENT, "off")
    assert rt.get_output("c", "ACTIVE") is False


def test_title_wires_to_house_mode_cal() -> None:
    io, clock, rt = started()
    clock.advance(2 * HOUR + 1)
    assert rt.get_output("h", "SOURCE") == "calendar"


def test_missing_entity_is_invalid() -> None:
    io, clock, rt = started({"entity_id": "calendar.nope"})
    assert rt.get_output("c", "ACTIVE") is None


def test_filter_through_the_manager() -> None:
    io, clock, rt = started({"match": "xyz"})
    clock.advance(2 * HOUR + 1)
    assert rt.get_output("c", "ACTIVE") is False
