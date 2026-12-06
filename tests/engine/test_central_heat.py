"""CENTRAL_HEAT and the heating domain of the central bus: a central plan and room plans
(SETPOINT_MODE + HAND_OVERRIDE) in the manager with a FakeClock. States (offset, force) are
re-delivered on a target start, RESET runs once and is never replayed, a stopped central releases
at once, several centrals merge (offsets add up, the strongest force wins)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.base import REGISTRY
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig, plan
from .test_manager import FakeIO, setup

NUM = "input_number.yaac_test_"
BOOL = "input_boolean.yaac_test_"
H = 3600.0


def room(pid: str = "r1", enabled: bool = True, **sp: Any) -> dict[str, Any]:
    return {
        "id": pid,
        "name": f"Room {pid}",
        "enabled": enabled,
        "blocks": [
            {"id": "s", "type": "SETPOINT_MODE", "params": {"SP": 21.0, **sp}},
            {"id": "h", "type": "HAND_OVERRIDE", "params": {}},
            {"id": "act", "type": "IN_REAL", "params": {"entity_id": NUM + pid + "_act"}},
        ],
        "wires": [
            {"from": ["s", "OUT"], "to": ["h", "AUTO"]},
            {"from": ["act", "OUT"], "to": ["h", "ACT"]},
        ],
    }


def central(
    pid: str = "c",
    targets: list[tuple[str, str]] | None = None,
    prefix: str = "",
    enabled: bool = True,
    **params: Any,
) -> dict[str, Any]:
    default = [("r1", "s"), ("r1", "h")]
    tl = [{"plan": a, "block": b} for a, b in (targets if targets is not None else default)]
    inputs = {"OFS": (NUM, "IN_REAL"), "FORCE_H": (NUM, "IN_REAL"), "RESET": (BOOL, "IN_BOOL")}
    blocks: list[dict[str, Any]] = [
        {"id": "z", "type": "CENTRAL_HEAT", "params": {"targets": tl, **params}}
    ]
    wires = []
    for port, (ent, typ) in inputs.items():
        bid = "i_" + port.lower()
        blocks.append(
            {"id": bid, "type": typ, "params": {"entity_id": ent + prefix + port.lower()}}
        )
        wires.append({"from": [bid, "OUT"], "to": ["z", port]})
    return {
        "id": pid,
        "name": f"Central {pid}",
        "enabled": enabled,
        "blocks": blocks,
        "wires": wires,
    }


def start(plans: list[dict[str, Any]], **states: Any) -> tuple[Manager, FakeIO, FakeClock]:
    mgr, io, clock, _ = setup()
    for k, v in states.items():
        io.set(k.replace("__", "."), v)
    mgr.load(plans)
    mgr.start()
    return mgr, io, clock


def out(mgr: Manager, pid: str, bid: str, port: str) -> Any:
    rt = mgr.plans[pid].runtime
    assert rt is not None
    return rt.get_output(bid, port)


def sp(mgr: Manager, pid: str = "r1", port: str = "OUT") -> Any:
    return out(mgr, pid, "s", port)


def set_force(mgr: Manager, force: str, pid: str = "c") -> None:
    """The mode select of the central block in Home Assistant (English options)."""
    mgr.select_option(pid, "z", "force", force)


def pulse(io: FakeIO, key: str, clock: FakeClock) -> None:
    io.set(BOOL + key, True)
    clock.advance(1)
    io.set(BOOL + key, False)
    clock.advance(1)


def pause(mgr: Manager, io: FakeIO, clock: FakeClock, pid: str = "r1") -> None:
    """A manual change at the thermostat: ACT stays away from the setpoint for t_stable_s."""
    io.set(NUM + pid + "_act", 25.0)
    clock.advance(1000)
    assert out(mgr, pid, "h", "HAND") is True


def test_registered() -> None:
    cls = REGISTRY["CENTRAL_HEAT"]
    assert cls.bus_domain == "heating" and cls.retain
    assert set(cls.outputs) == {
        "N", "N_ON", "N_HAND", "N_ECO", "N_PROTECT", "SP_MIN", "SP_MAX", "FAULT", "WHY", "STATUS",
    }  # fmt: skip
    hand = REGISTRY["HAND_OVERRIDE"]
    assert hand.central is not None and hand.central.domain == "heating"
    assert hand.central.features == {"reset"}


def test_offset_is_added_and_limited_by_the_room() -> None:
    mgr, io, clock = start([room(), central()], **{NUM + "ofs": 1.5})
    assert sp(mgr) == 22.5 and sp(mgr, port="OFS_C") == 1.5
    assert "+1.5" in out(mgr, "c", "z", "WHY")
    io.set(NUM + "ofs", 5.0)  # max_ofs_k of the radiator preset: 2 K
    assert sp(mgr) == 23.0 and sp(mgr, port="OFS_C") == 2.0
    io.set(NUM + "ofs", 0.0)
    assert sp(mgr) == 21.0


def test_offset_of_the_home_assistant_number_adds_to_the_input() -> None:
    mgr, io, clock = start([room(), central()], **{NUM + "ofs": 0.5})
    mgr.central_press("c", "z", "ofs", 1.0)
    assert sp(mgr) == 22.5
    assert mgr.central_state("c", "z", "ofs") == 1.0
    mgr.central_press("c", "z", "ofs", -9.0)  # the number is limited to +-3 K
    assert mgr.central_state("c", "z", "ofs") == -3.0
    assert sp(mgr) == 19.0  # -2.5 limited to -2 K by the room


@pytest.mark.parametrize(
    ("force", "os", "value"), [("eco", "eco", 19.0), ("protect", "protect", 16.0)]
)
def test_force_eco_and_protect(force: str, os: str, value: float) -> None:
    mgr, io, clock = start([room(), central()])
    assert sp(mgr, port="OS") == "comfort"
    set_force(mgr, force)
    assert sp(mgr, port="OS") == os and sp(mgr) == value
    assert out(mgr, "c", "z", "N_ECO") == (1.0 if force == "eco" else 0.0)
    assert out(mgr, "c", "z", "N_PROTECT") == (1.0 if force == "protect" else 0.0)
    assert out(mgr, "c", "z", "SP_MIN") == value == out(mgr, "c", "z", "SP_MAX")
    set_force(mgr, "none")
    assert sp(mgr, port="OS") == "comfort" and sp(mgr) == 21.0


def test_force_as_input_constant_and_offset_not_on_protection() -> None:
    mgr, io, clock = start([room(), central(FORCE="protect")], **{NUM + "ofs": 1.0})
    assert sp(mgr, port="OS") == "protect" and sp(mgr) == 16.0 and sp(mgr, port="OFS_C") == 0.0


def test_force_h_ends_the_mode() -> None:
    mgr, io, clock = start([room(), central()], **{NUM + "force_h": 2.0})
    set_force(mgr, "eco")
    assert sp(mgr, port="OS") == "eco"
    assert "left" in out(mgr, "c", "z", "WHY")
    clock.advance(1.9 * H)
    assert sp(mgr, port="OS") == "eco"
    clock.advance(0.2 * H)
    assert sp(mgr, port="OS") == "comfort"
    assert mgr.select_state("c", "z", "force") == "none"  # the select went back
    set_force(mgr, "protect")  # a new request starts a new timer
    assert sp(mgr, port="OS") == "protect"
    clock.advance(2.1 * H)
    assert sp(mgr, port="OS") == "comfort"


def test_force_h_zero_stays_until_taken_back() -> None:
    mgr, io, clock = start([room(), central()])
    set_force(mgr, "eco")
    clock.advance(48 * H)
    assert sp(mgr, port="OS") == "eco"


def test_force_from_the_input_runs_out_and_waits_for_a_change() -> None:
    mgr, io, clock = start([room(), central(FORCE="eco")], **{NUM + "force_h": 1.0})
    assert sp(mgr, port="OS") == "eco"
    clock.advance(1.1 * H)
    assert sp(mgr, port="OS") == "comfort"
    clock.advance(5 * H)
    assert sp(mgr, port="OS") == "comfort"  # not again while the input stays eco


def test_reset_ends_the_manual_pause_once() -> None:
    mgr, io, clock = start([room(), central()], **{BOOL + "reset": False})
    pause(mgr, io, clock)
    assert out(mgr, "c", "z", "N_HAND") == 1.0
    pulse(io, "reset", clock)
    assert out(mgr, "r1", "h", "HAND") is False
    assert out(mgr, "c", "z", "N_HAND") == 0.0


def test_reset_button_of_home_assistant() -> None:
    mgr, io, clock = start([room(), central()])
    pause(mgr, io, clock)
    mgr.central_press("c", "z", "reset")
    assert out(mgr, "r1", "h", "HAND") is False


def test_reset_is_not_replayed_when_the_target_restarts() -> None:
    mgr, io, clock = start([room(), central()], **{BOOL + "reset": False})
    pulse(io, "reset", clock)
    pause(mgr, io, clock)
    mgr.save(room(), rev=mgr.plans["r1"].plan.rev)  # restart of the room plan
    clock.advance(1000)
    io.set(NUM + "r1_act", 25.0)
    clock.advance(1000)
    assert out(mgr, "r1", "h", "HAND") is True  # the old reset did not run again


def test_reset_for_a_stopped_target_is_lost() -> None:
    mgr, io, clock = start([room(enabled=False), central()], **{BOOL + "reset": False})
    pulse(io, "reset", clock)
    mgr.set_enabled("r1", True)
    clock.advance(1)
    io.set(NUM + "r1_act", 25.0)
    clock.advance(1000)
    assert out(mgr, "r1", "h", "HAND") is True


def test_plan_stop_releases_offset_and_force_at_once() -> None:
    mgr, io, clock = start([room(), central()], **{NUM + "ofs": 1.0})
    set_force(mgr, "eco")
    assert sp(mgr) == 20.0  # eco 19 + 1
    mgr.set_enabled("c", False)
    clock.advance(0.5)
    assert sp(mgr, port="OS") == "comfort" and sp(mgr) == 21.0 and sp(mgr, port="OFS_C") == 0.0


def test_save_of_the_central_plan_keeps_the_state() -> None:
    mgr, io, clock = start([room(), central()], **{NUM + "ofs": 1.0})
    mgr.save(central(), rev=mgr.plans["c"].plan.rev)
    clock.advance(0.5)
    assert sp(mgr) == 22.0


@pytest.mark.parametrize("central_first", [True, False])
def test_start_order_and_a_target_that_starts_later(central_first: bool) -> None:
    plans = [room(), central()]
    mgr, io, clock = start(plans if not central_first else plans[::-1], **{NUM + "ofs": 1.0})
    assert sp(mgr) == 22.0
    mgr.set_enabled("r1", False)
    mgr.set_enabled("r1", True)  # starts later: gets the state at once
    assert sp(mgr) == 22.0


def test_central_off_at_start_then_on() -> None:
    mgr, io, clock = start([room(), central(enabled=False)], **{NUM + "ofs": 1.0})
    assert sp(mgr) == 21.0
    mgr.set_enabled("c", True)
    assert sp(mgr) == 22.0


def test_two_centrals_add_offsets_and_the_strongest_force_wins() -> None:
    mgr, io, clock = start(
        [room(), central("c1"), central("c2", prefix="b_")],
        **{NUM + "ofs": 0.5, NUM + "b_ofs": 1.0},
    )
    assert sp(mgr) == 22.5
    mgr.central_press("c2", "z", "ofs", 3.0)  # 0.5 + 4.0 limited to 2 K by the room
    assert sp(mgr) == 23.0
    mgr.central_press("c2", "z", "ofs", 0.0)
    set_force(mgr, "eco", "c1")
    assert sp(mgr, port="OS") == "eco"
    set_force(mgr, "protect", "c2")
    assert sp(mgr, port="OS") == "protect"
    set_force(mgr, "comfort", "c1")  # protect still wins
    assert sp(mgr, port="OS") == "protect"
    set_force(mgr, "none", "c2")
    assert sp(mgr, port="OS") == "comfort"  # comfort of c1 over the house default
    mgr.set_enabled("c1", False)
    clock.advance(0.5)
    assert sp(mgr, port="OS") == "comfort" and sp(mgr) == 22.0  # the input offset of c2 stays


def test_two_centrals_last_reset_wins_and_one_per_target() -> None:
    mgr, io, clock = start([room(), central("c1"), central("c2", prefix="b_")])
    pause(mgr, io, clock)
    mgr.central_press("c2", "z", "reset")
    assert out(mgr, "r1", "h", "HAND") is False


def test_feedback_counts_the_targets() -> None:
    mgr, io, clock = start(
        [room(), room("r2", SP=18.0), central(targets=[("r1", "s"), ("r2", "s"), ("x", "y")])]
    )
    assert out(mgr, "c", "z", "N") == 3.0 and out(mgr, "c", "z", "N_ON") == 2.0
    assert out(mgr, "c", "z", "FAULT") is True  # x/y is missing
    assert out(mgr, "c", "z", "SP_MIN") == 18.0 and out(mgr, "c", "z", "SP_MAX") == 21.0
    set_force(mgr, "eco")
    assert out(mgr, "c", "z", "N_ECO") == 2.0
    assert out(mgr, "c", "z", "SP_MAX") == 19.0


def test_feedback_offline_target_and_missing_target_problem() -> None:
    mgr, io, clock = start([room(enabled=False), central(targets=[("r1", "s"), ("r1", "gone")])])
    assert out(mgr, "c", "z", "N_ON") == 0.0
    assert "offline" in str(out(mgr, "c", "z", "WHY"))
    probs = mgr.central_problems()
    assert [(p.reason, p.detail) for p in probs] == [("missing_target", "r1/gone")]
    mgr.set_enabled("c", False)
    assert [p.reason for p in mgr.central_problems()] == ["missing_target"]


def test_hand_override_is_not_a_target_of_the_other_domain() -> None:
    mgr, io, clock = start([room(), central()])
    assert [c["block"] for c in mgr.central_hub.candidates("shading")] == []
    cands = {c["block"]: c for c in mgr.central_hub.candidates("heating")}
    assert set(cands) == {"s", "h"}
    assert set(cands["s"]["features"]) == {"offset", "force"}
    assert cands["h"]["features"] == ["reset"]
    assert cands["s"]["also_in"] == [{"plan": "c", "block": "z", "name": "Central c / z"}]
    links = mgr.central_hub.links("heating")
    assert set(links) == {"r1/s", "r1/h"} and links["r1/s"][0]["domain"] == "heating"
    assert mgr.central_hub.links() == {}  # (the default domain is shading)


def test_home_assistant_entities() -> None:
    mgr, io, clock = start([room(), central(title="House")])
    ents = {e["key"]: e for e in mgr.central_controls() if e["block_id"] == "z"}
    assert set(ents) == {"c.z.central_ofs", "c.z.central_reset"}
    assert (
        ents["c.z.central_ofs"]["type"] == "OFFSET" and ents["c.z.central_ofs"]["name"] == "House"
    )
    sel = [s for s in mgr.select_controls() if s["block_id"] == "z"]
    assert len(sel) == 1 and sel[0]["options"] == ["none", "comfort", "eco", "protect"]
    assert sel[0]["name"] == "House heating mode"
    off = central(title="House", expose=False)
    mgr2, _, _ = start([room(), off])
    assert [e for e in mgr2.central_controls() if e["block_id"] == "z"] == []
    assert [s for s in mgr2.select_controls() if s["block_id"] == "z"] == []


def test_entities_of_a_stopped_central_are_unavailable() -> None:
    mgr, io, clock = start([room(), central(enabled=False)])
    assert mgr.central_state("c", "z", "ofs") is None
    assert mgr.select_state("c", "z", "force") is None


# -- the block alone ----------------------------------------------------------------------


def alone(params: dict[str, Any] | None = None, start: float = 0.0, restore: Any = None) -> Rig:
    return Rig(plan([("z", "CENTRAL_HEAT", params or {})], []), start=start, restore=restore)


def test_why_in_german_and_idle() -> None:
    r = alone({"lang": "de", "OFS": 1.5, "FORCE": "eco"})
    why = str(r.out("z", "WHY"))
    assert "Offset +1.5 K" in why and "Modus Eco" in why and "Keine Ziele" in why
    assert alone().out("z", "WHY") == "No central command, No targets linked"


def test_unknown_force_is_none_and_invalid_inputs_count_as_off() -> None:
    r = alone({"FORCE": "turbo"})
    assert r.rt.blocks["z"].bus_states() == {"ofs": 0.0, "force": ""}


def test_retain_keeps_the_home_assistant_values_and_the_remaining_time() -> None:
    p = plan([("z", "CENTRAL_HEAT", {"FORCE": "eco", "FORCE_H": 2.0, "OFS": 0.5})], [])
    r = Rig(p)
    r.rt.set_hidden("z", "_ha", {"ofs": 1.0, "cmd": None})
    r.clock.advance(1 * H)
    saved = r.rt.retained_states()
    assert (
        saved["z"]["__state"]["ha_ofs"] == 1.0 and 3000 < saved["z"]["__state"]["force_left"] < 3700
    )
    r2 = Rig(p, start=50_000.0, restore=saved)  # the downtime does not count
    assert r2.rt.blocks["z"].bus_states() == {"ofs": 1.5, "force": "eco"}
    r2.clock.advance(0.9 * H)
    assert r2.rt.blocks["z"].bus_states()["force"] == "eco"
    r2.clock.advance(0.2 * H)
    assert r2.rt.blocks["z"].bus_states()["force"] == ""


def test_reset_edge_is_no_command_at_the_start() -> None:
    r = alone({"RESET": True})
    assert r.rt.blocks["z"].take_cmds() == []


def test_check_params() -> None:
    cls = REGISTRY["CENTRAL_HEAT"]
    assert cls.check_params({"targets": [{"plan": "a", "block": "b"}], "lang": "de"}) == []
    assert cls.check_params({"targets": "x", "lang": "fr"}) != []
