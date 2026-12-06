"""HOUSE_MODE in one plan, HOUSE_IN in another (house domain of the central bus): start order,
restart keeps the vacation, a stopped source plan makes the mode stale, the Home Assistant select
and button."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.central_hub import HOUSE_MODE_STOPPED, HOUSE_MODE_TWICE
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .test_manager import FakeIO, setup

HOME = "input_boolean.yaac_test_home"
DIST = "input_number.yaac_test_dist"
MIN = 60.0
HOUR = 3600.0


def room(pid: str = "r") -> dict[str, Any]:
    return {
        "id": pid,
        "name": f"Room {pid}",
        "enabled": True,
        "blocks": [{"id": "u", "type": "HOUSE_IN", "params": {}}],
        "wires": [],
    }


def house(pid: str = "h", targets: list[tuple[str, str]] | None = None, **params: Any) -> dict:
    tl = [{"plan": a, "block": b} for a, b in (targets if targets is not None else [("r", "u")])]
    return {
        "id": pid,
        "name": f"House {pid}",
        "enabled": True,
        "blocks": [
            {"id": "home", "type": "IN_BOOL", "params": {"entity_id": HOME}},
            {"id": "dist", "type": "IN_REAL", "params": {"entity_id": DIST}},
            {"id": "m", "type": "HOUSE_MODE", "params": {"targets": tl, **params}},
        ],
        "wires": [
            {"from": ["home", "OUT"], "to": ["m", "HOME"]},
            {"from": ["dist", "OUT"], "to": ["m", "DIST"]},
        ],
    }


def boot(
    plans: list[dict[str, Any]],
    retained: dict[str, Any] | None = None,
    start: float = 1_000_000.0,
    **states: Any,
) -> tuple[Manager, FakeIO, FakeClock]:
    mgr, io, clock, _ = setup()
    clock.advance(start)
    for k, v in states.items():
        io.set(k, v)
    mgr.retained = retained or {}
    mgr.load(plans)
    mgr.start()
    return mgr, io, clock


def out(mgr: Manager, port: str, pid: str = "r", bid: str = "u") -> Any:
    rt = mgr.plans[pid].runtime
    assert rt is not None
    return rt.get_output(bid, port)


def test_the_mode_reaches_a_block_of_another_plan() -> None:
    mgr, io, clock = boot([room(), house()], **{HOME: "on", DIST: "0"})
    assert (out(mgr, "MODE"), out(mgr, "STALE"), out(mgr, "PRESENT")) == ("present", False, True)
    io.set(HOME, "off")
    clock.advance(9 * MIN)
    assert out(mgr, "MODE") == "present"
    clock.advance(MIN + 0.5)
    assert (out(mgr, "MODE"), out(mgr, "AWAY"), out(mgr, "CHANGED")) == ("away", True, True)
    io.set(HOME, "on")
    assert out(mgr, "MODE") == "present"


def test_start_order_and_late_plans() -> None:
    plans = [room(), house()]
    mgr, _, _ = boot(plans, **{HOME: "off"})
    assert out(mgr, "MODE") == "away"
    # the room starts after the house plan: it gets the state at once
    mgr2, _, clock2 = boot([house(), {**room(), "enabled": False}], **{HOME: "off"})
    mgr2.set_enabled("r", True)
    clock2.advance(1)
    assert (out(mgr2, "MODE"), out(mgr2, "STALE")) == ("away", False)
    # the house plan starts after its running room: present (no state) until it runs
    mgr3, _, clock3 = boot([{**house(), "enabled": False}, room()], **{HOME: "off"})
    assert (out(mgr3, "MODE"), out(mgr3, "STALE")) == ("present", False)
    mgr3.set_enabled("h", True)
    clock3.advance(1)
    assert out(mgr3, "MODE") == "away"


def test_only_listed_targets_get_the_mode() -> None:
    mgr, _, _ = boot([room(), room("r2"), house()], **{HOME: "off"})
    assert out(mgr, "MODE") == "away" and out(mgr, "MODE", "r2") == "present"


def test_restart_keeps_the_vacation_and_the_room_sees_it_at_once() -> None:
    params = {"manual_until": "forever"}
    mgr, io, clock = boot([room(), house(**params)], **{HOME: "off", DIST: "0"})
    clock.advance(11 * MIN)
    mgr.select_option("h", "m", "mode", "Vacation")
    io.set(DIST, "300")
    clock.advance(HOUR)
    assert out(mgr, "MODE") == "vacation"
    retained = {pid: dict(v) for pid, v in mgr.retained.items()}
    assert retained["h"]["m"]["manual"]["mode"] == "vacation"
    mgr.stop()  # a stop flushes the states wrapped (with their age): both forms must work
    retained = {pid: dict(v) for pid, v in mgr.retained.items()}
    assert retained["h"]["m"]["__state"]["manual"]["mode"] == "vacation"
    # restart: HOME is true for a while (plants), the distance is still far
    mgr2, io2, clock2 = boot(
        [room(), house(**params)], retained=retained, start=2_000_000.0, **{HOME: "on", DIST: "300"}
    )
    assert (out(mgr2, "MODE"), out(mgr2, "STALE")) == ("vacation", False)
    clock2.advance(HOUR)
    assert out(mgr2, "MODE") == "vacation"
    io2.set(HOME, "off")
    io2.set(DIST, "5")
    clock2.advance(3 * MIN)
    assert out(mgr2, "MODE") == "present"  # returned: the vacation is over, HOME left 3 min ago
    clock2.advance(10 * MIN)
    assert out(mgr2, "MODE") == "away"


def test_the_retained_mode_is_there_before_the_house_plan_runs() -> None:
    mgr, io, clock = boot([room(), house()], **{HOME: "off"})
    mgr.select_option("h", "m", "mode", "Vacation")
    retained = {pid: dict(v) for pid, v in mgr.retained.items()}
    plans = [room(), {**house(), "enabled": False}]  # the house plan does not start
    mgr2, _, _ = boot(plans, retained=retained, start=3_000_000.0)
    # a disabled source is not preloaded: the room sees present
    assert out(mgr2, "MODE") == "present"
    # an enabled one that starts later in the list: preloaded, then live
    mgr3, _, _ = boot([room(), house()], retained=retained, start=3_000_000.0, **{HOME: "off"})
    assert out(mgr3, "MODE") == "vacation" and out(mgr3, "STALE") is False


def test_stopped_house_plan_keeps_the_mode_stale_with_an_issue() -> None:
    mgr, io, clock = boot([room(), house()], **{HOME: "off"})
    clock.advance(11 * MIN)
    assert out(mgr, "MODE") == "away"
    assert not [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_STOPPED]
    mgr.set_enabled("h", False)
    clock.advance(1)
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("away", True)
    clock.advance(6 * HOUR)  # nothing falls back
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("away", True)
    assert [(p.plan_id, p.block_id) for p in mgr.central_problems()] == [("h", "m")]
    mgr.set_enabled("h", True)
    clock.advance(1)
    assert out(mgr, "STALE") is False and not mgr.central_problems()


def test_two_house_modes_are_an_issue() -> None:
    mgr, _, _ = boot([room(), house("h1"), house("h2")], **{HOME: "on"})
    twice = [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_TWICE]
    assert sorted(p.plan_id for p in twice) == ["h1", "h2"]


def test_unwired_inputs_do_not_freeze_or_send_everybody_away() -> None:
    plan = {
        "id": "h",
        "name": "House",
        "enabled": True,
        "blocks": [{"id": "m", "type": "HOUSE_MODE", "params": {"targets": [], "t_away_min": 1}}],
        "wires": [],
    }
    mgr, _, clock = boot([plan])
    clock.advance(10 * MIN)
    assert out(mgr, "MODE", "h", "m") == "present" and out(mgr, "WHY", "h", "m").startswith(
        "At home"
    )
    mgr.select_option("h", "m", "mode", "Away")
    assert out(mgr, "MODE", "h", "m") == "away"  # not frozen


def test_select_and_button_of_home_assistant() -> None:
    mgr, _, clock = boot([room(), house()], **{HOME: "on"})
    (ctl,) = mgr.select_controls()
    assert ctl["key"] == "h.m.select_mode" and ctl["name"] == "House mode"
    assert ctl["options"] == ["At home", "Away", "Away (far)", "Sleeping", "Vacation", "Guests"]
    assert mgr.select_state("h", "m", "mode") == "At home"
    mgr.select_option("h", "m", "mode", "Guests")
    assert mgr.select_state("h", "m", "mode") == "Guests"
    assert (out(mgr, "MODE"), out(mgr, "GUESTS")) == ("guests", True)
    buttons = [c for c in mgr.central_controls() if c["block_id"] == "m"]
    assert [(c["port"], c["type"], c["name"]) for c in buttons] == [
        ("auto", "BUTTON", "House mode")
    ]
    assert mgr.central_state("h", "m", "auto") is True
    mgr.central_press("h", "m", "auto")
    assert out(mgr, "MODE") == "present" and mgr.select_state("h", "m", "mode") == "At home"
    clock.advance(1)


def house_dist() -> dict[str, Any]:
    """The house plan with DIST_MODE: DIST -> DIST_MODE -> AUTO_MODE of HOUSE_MODE."""
    p = house()
    p["blocks"].append({"id": "dm", "type": "DIST_MODE", "params": {}})
    p["wires"] += [
        {"from": ["dist", "OUT"], "to": ["dm", "DIST"]},
        {"from": ["dm", "MODE"], "to": ["m", "AUTO_MODE"]},
    ]
    return p


def test_dist_mode_reaches_house_in_over_the_bus() -> None:
    mgr, io, clock = boot([room(), house_dist()], **{HOME: "on", DIST: "0"})
    assert (out(mgr, "MODE"), out(mgr, "CLASS")) == ("present", "present")
    io.set(DIST, "20")
    clock.advance(29 * MIN)
    assert out(mgr, "MODE") == "present"
    clock.advance(2 * MIN)
    # away_far has the class away: HOUSE_IN (and rooms) treat it like away
    assert (out(mgr, "MODE"), out(mgr, "CLASS"), out(mgr, "AWAY")) == ("away_far", "away", True)
    io.set(DIST, "150")
    clock.advance(12 * HOUR + MIN)
    assert (out(mgr, "MODE"), out(mgr, "VACATION")) == ("vacation", True)
    io.set(DIST, "3")  # the return: the vacation ends after 1 h, away_far after 5 min
    clock.advance(10 * MIN)
    assert out(mgr, "MODE") == "vacation"
    clock.advance(HOUR)
    assert (out(mgr, "MODE"), out(mgr, "CLASS")) == ("present", "present")  # HOME is on


def test_expose_off_hides_the_entities() -> None:
    mgr, _, _ = boot([room(), house(expose=False)], **{HOME: "on"})
    assert mgr.select_controls() == []
    assert [c for c in mgr.central_controls() if c["block_id"] == "m"] == []
