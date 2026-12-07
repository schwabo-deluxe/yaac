"""LIGHT_SCENE_MGR: scenes, triggers and claims for LAMP blocks over the central bus domain
``lamp``, end to end with a LAMP in the same plan and one in a second plan (FakeClock, no Home
Assistant): automatic on presence, a manual scene over it and its four ends, lamps that are not
in the scene, lux, learning (stored, re-sent, restart, clear), select and switch."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import EngineError

from .test_manager import FakeIO, setup

START = 1_000_000.0
PRES = "input_boolean.yaac_test_pres"
LUX = "input_number.yaac_test_lux"
TAP = "input_boolean.yaac_test_tap"
END = "input_boolean.yaac_test_end"
SCN = "input_number.yaac_test_scene"
CLR = "input_boolean.yaac_test_clear"
ACT = "input_number.yaac_test_act"

SCENES = [
    {"id": 1, "name": "Motion", "kind": "auto",
     "lamps": {"a": {"bri": 60, "ct": 2700, "up_s": 5, "down_s": 30}, "b": {"bri": 40}}},
    {"id": 2, "name": "Cinema", "kind": "manual",
     "lamps": {"a": {"bri": 10, "hs": [30, 90], "up_s": 3}}},
    {"id": 3, "name": "Dinner", "kind": "manual",
     "lamps": {"a": {"bri": 45, "ct": 2400}, "b": {"bri": 45}}},
]  # fmt: skip
AUTO = {"present": 1, "sleep": 0, "guests": 1, "away": 0, "vacation": 0}


def mgr_params(**kw: Any) -> dict[str, Any]:
    return {
        "scenes": SCENES,
        "auto_scene": AUTO,
        "lux_on": 30,
        "t_run_on_s": 10,
        "manual_timeout_s": 0,
        "targets": [
            {"plan": "room", "block": "la"},
            {"plan": "room", "block": "lc"},
            {"plan": "other", "block": "lb"},
        ],
        **kw,
    }


def room(**kw: Any) -> dict[str, Any]:
    blocks: list[dict[str, Any]] = [
        {"id": "pres", "type": "IN_BOOL", "params": {"entity_id": PRES}},
        {"id": "lux", "type": "IN_REAL", "params": {"entity_id": LUX}},
        {"id": "tap", "type": "IN_BOOL", "params": {"entity_id": TAP}},
        {"id": "end", "type": "IN_BOOL", "params": {"entity_id": END}},
        {"id": "scn", "type": "IN_REAL", "params": {"entity_id": SCN}},
        {"id": "clr", "type": "IN_BOOL", "params": {"entity_id": CLR}},
        {"id": "act", "type": "IN_REAL", "params": {"entity_id": ACT}},
        {"id": "la", "type": "LAMP", "params": {"lamp": "a", "hand_settle_s": 10}},
        {"id": "lc", "type": "LAMP", "params": {"lamp": "c"}},
        {"id": "m", "type": "LIGHT_SCENE_MGR", "params": mgr_params(**kw)},
    ]
    wires = [
        ("pres", "PRES"), ("lux", "LUX"), ("tap", "TAP"), ("end", "END"), ("scn", "SCENE"),
        ("clr", "CLEAR_LEARN"),
    ]  # fmt: skip
    return {
        "id": "room",
        "name": "Room",
        "enabled": True,
        "blocks": blocks,
        "wires": [
            *({"from": [s, "OUT"], "to": ["m", p]} for s, p in wires),
            {"from": ["act", "OUT"], "to": ["la", "ACT"]},
            {"from": ["la", "LEARN"], "to": ["m", "LEARN"]},
        ],
    }


def other() -> dict[str, Any]:
    return {
        "id": "other",
        "name": "Other",
        "enabled": True,
        "blocks": [{"id": "lb", "type": "LAMP", "params": {"lamp": "b"}}],
        "wires": [],
    }


def boot(retained: dict[str, Any] | None = None, **kw: Any) -> tuple[Manager, FakeIO, Any]:
    mgr, io, clock, _ = setup()
    clock.advance(START)
    io.set(PRES, "off")
    io.set(LUX, "10")
    for e in (TAP, END, CLR):
        io.set(e, "off")
    io.set(SCN, "0")
    mgr.retained = retained or {}
    mgr.load([room(**kw), other()])
    mgr.start()
    return mgr, io, clock


def get(mgr: Manager, pid: str, bid: str, port: str) -> Any:
    rt = mgr.plans[pid].runtime
    assert rt is not None
    return rt.get_output(bid, port)


def lamp(mgr: Manager, which: str) -> Any:
    pid, bid = {"a": ("room", "la"), "b": ("other", "lb"), "c": ("room", "lc")}[which]
    return get(mgr, pid, bid, "OUT")


def owner(mgr: Manager, which: str) -> str:
    pid, bid = {"a": ("room", "la"), "b": ("other", "lb"), "c": ("room", "lc")}[which]
    return str(get(mgr, pid, bid, "OWNER"))


def mg(mgr: Manager, port: str) -> Any:
    return get(mgr, "room", "m", port)


def pulse(io: FakeIO, clock: Any, entity: str) -> None:
    io.set(entity, "on")
    clock.advance(1)
    io.set(entity, "off")
    clock.advance(1)


A_AUTO = {"brightness_pct": 60, "color_temp_kelvin": 2700, "transition": 5}


# -- automatic on presence ----------------------------------------------------------------
def test_auto_on_presence_in_both_plans_and_off_after_the_run_on() -> None:
    mgr, io, clock = boot()
    assert lamp(mgr, "a") is None and lamp(mgr, "b") is None
    io.set(PRES, "on")
    clock.advance(1)
    assert lamp(mgr, "a") == A_AUTO  # LAMP in the same plan
    assert lamp(mgr, "b") == {"brightness_pct": 40, "transition": 1}  # LAMP in the other plan
    assert owner(mgr, "a") == "room/m:1" and mg(mgr, "SCENE") == 1.0
    assert "Presence" in mg(mgr, "WHY")
    io.set(PRES, "off")
    clock.advance(5)
    assert lamp(mgr, "a") == A_AUTO  # run-on
    clock.advance(6)
    assert lamp(mgr, "a")["brightness_pct"] == 0 and lamp(mgr, "a")["transition"] == 30
    assert mg(mgr, "SCENE") == 0.0
    clock.advance(40)  # the room-empty claim is released
    assert owner(mgr, "a") == "" and owner(mgr, "b") == ""


def test_lamp_that_is_in_no_scene_is_untouched() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    assert lamp(mgr, "c") is None and owner(mgr, "c") == ""
    assert get(mgr, "room", "lc", "STATUS")["claims"] == 0


def test_claims_stay_identical_until_the_content_changes() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    b = mgr.plans["room"].runtime.blocks["m"]  # type: ignore[union-attr]
    first = b.bus_states()["claims"]
    clock.advance(30)
    assert b.bus_states()["claims"] is first
    assert {c["lamp"] for c in first} == {"a", "b"} and all(c["kind"] == "auto" for c in first)


def test_lux_gates_the_switch_on_only_while_off() -> None:
    mgr, io, clock = boot()
    io.set(LUX, "80")
    io.set(PRES, "on")
    clock.advance(1)
    assert lamp(mgr, "a") is None and "bright" in mg(mgr, "WHY")
    io.set(LUX, "10")
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:1"
    io.set(LUX, "500")  # on already: the lux is not checked any more
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:1"


def test_no_automatic_scene_in_this_house_mode() -> None:
    mgr, io, clock = boot(auto_scene={**AUTO, "present": 0})
    io.set(PRES, "on")
    clock.advance(1)
    assert lamp(mgr, "a") is None and "house mode" in mg(mgr, "WHY")


# -- manual scenes -------------------------------------------------------------------------
def start_cinema(mgr: Manager, io: FakeIO, clock: Any) -> None:
    io.set(PRES, "on")
    clock.advance(1)
    mgr.select_option("room", "m", "scene", "Cinema")
    clock.advance(1)


def test_manual_scene_wins_where_it_has_the_lamp_auto_keeps_the_rest() -> None:
    mgr, io, clock = boot()
    start_cinema(mgr, io, clock)
    assert owner(mgr, "a") == "room/m:2"
    assert lamp(mgr, "a")["brightness_pct"] == 10 and lamp(mgr, "a")["hs_color"] == [30.0, 90.0]
    assert owner(mgr, "b") == "room/m:1"  # not in Cinema: the automatic scene stays
    assert mg(mgr, "SCENE") == 2.0


@pytest.mark.parametrize("how", ["select", "tap", "end", "timer", "scene_input"])
def test_manual_scene_ends_and_automatic_takes_over(how: str) -> None:
    mgr, io, clock = boot(manual_timeout_s=100 if how == "timer" else 0)
    start_cinema(mgr, io, clock)
    assert owner(mgr, "a") == "room/m:2"
    if how == "select":
        mgr.select_option("room", "m", "scene", "Auto")
    elif how == "tap":
        pulse(io, clock, TAP)
    elif how == "end":
        pulse(io, clock, END)
    elif how == "scene_input":
        io.set(SCN, "2")  # (starts / keeps cinema), then 0 = automatic
        clock.advance(1)
        io.set(SCN, "0")
    else:
        clock.advance(100)
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:1"
    assert lamp(mgr, "a")["brightness_pct"] == 60  # automatic with its own fade
    assert mgr.select_state("room", "m", "scene") == "Auto"
    assert mg(mgr, "SCENE") == 1.0


def test_tap_toggles_the_last_manual_scene() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    pulse(io, clock, TAP)  # no manual scene yet: the first one
    assert mg(mgr, "SCENE") == 2.0
    pulse(io, clock, TAP)
    assert mg(mgr, "SCENE") == 1.0
    mgr.select_option("room", "m", "scene", "Dinner")
    pulse(io, clock, TAP)
    pulse(io, clock, TAP)
    assert mg(mgr, "SCENE") == 3.0  # the last one used


def test_select_off_is_a_manual_off_on_all_lamps() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    mgr.select_option("room", "m", "scene", "Off")
    clock.advance(1)
    assert lamp(mgr, "a")["brightness_pct"] == 0 and lamp(mgr, "b")["brightness_pct"] == 0
    assert lamp(mgr, "c") is None  # (no scene has the lamp)
    assert mgr.select_state("room", "m", "scene") == "Off" and mg(mgr, "SCENE") == 0.0


def test_manual_scene_survives_a_restart_with_the_same_claim() -> None:
    mgr, io, clock = boot()
    start_cinema(mgr, io, clock)
    kept = {pid: mgr.plans[pid].runtime.retained_states(every=True) for pid in ("room", "other")}  # type: ignore[union-attr]
    first = [c["ts"] for c in mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]]  # type: ignore[union-attr]
    mgr2, io2, clock2 = boot(retained=kept)
    io2.set(PRES, "on")
    clock2.advance(1)
    assert mgr2.select_state("room", "m", "scene") == "Cinema"
    assert [c["ts"] for c in mgr2.plans["room"].runtime.blocks["m"].bus_states()["claims"]] == first  # type: ignore[union-attr]


# -- learning ------------------------------------------------------------------------------
def hand_change(mgr: Manager, io: FakeIO, clock: Any, value: float) -> None:
    io.set(ACT, "60")
    clock.advance(20)  # settled
    io.set(ACT, str(value))
    clock.advance(6)  # stays


def test_hand_change_is_learned_into_the_scene_and_resent() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    st = mg(mgr, "STATUS")
    assert st["learned"] == {"1": {"a": {"bri": 50.0, "ct": 2700}}}
    assert "Learned" in mg(mgr, "WHY")
    # the claim carries the learned level (and keeps the fade times of the scene)
    claim = [
        c for c in mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"] if c["lamp"] == "a"
    ][0]  # type: ignore[union-attr]
    assert claim["level"] == {"bri": 50.0, "ct": 2700} and claim["down_s"] == 30.0
    assert get(mgr, "room", "la", "STATUS")["hand"] is True


def test_learned_level_survives_a_restart_and_is_dropped_when_the_param_changes() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    kept = {pid: mgr.plans[pid].runtime.retained_states(every=True) for pid in ("room", "other")}  # type: ignore[union-attr]
    mgr2, io2, clock2 = boot(retained=kept)
    io2.set(PRES, "on")
    clock2.advance(1)
    assert mg(mgr2, "STATUS")["learned"] == {"1": {"a": {"bri": 50.0, "ct": 2700}}}
    # the scene's own level was edited in the plan: the learned override is outdated
    changed = [
        {**SCENES[0], "lamps": {**SCENES[0]["lamps"], "a": {"bri": 70, "ct": 2700}}},
        *SCENES[1:],
    ]
    mgr3, io3, clock3 = boot(retained=kept, scenes=changed)
    io3.set(PRES, "on")
    clock3.advance(1)
    assert mg(mgr3, "STATUS")["learned"] == {}
    assert lamp(mgr3, "a")["brightness_pct"] == 70


def test_learn_off_stores_nothing_and_clear_learn_drops_everything() -> None:
    mgr, io, clock = boot(learn=False)
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    assert mg(mgr, "STATUS")["learned"] == {}
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    assert mg(mgr, "STATUS")["learned"] != {}
    io.set(CLR, "on")
    clock.advance(1)
    assert mg(mgr, "STATUS")["learned"] == {} and "cleared" in mg(mgr, "WHY")
    claim = [
        c for c in mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"] if c["lamp"] == "a"
    ][0]  # type: ignore[union-attr]
    assert claim["level"] == {"bri": 60.0, "ct": 2700}


# -- Home Assistant: select and switch ----------------------------------------------------
def test_select_specs_and_the_light_automation_switch() -> None:
    (sel,) = LightSceneMgr.select_specs({"scenes": SCENES})
    assert (sel.key, sel.name) == ("scene", "Light scene")
    assert sel.options == ("Auto", "Off", "Cinema", "Dinner")
    (sel,) = LightSceneMgr.select_specs({"scenes": SCENES, "lang": "de", "title": "Küche"})
    assert sel.name == "Küche" and sel.options[:2] == ("Auto", "Aus")
    mgr, io, clock = boot()
    names = [s["name"] for s in mgr.select_controls()]
    assert names == ["Room Light scene"]
    (sw,) = [c for c in mgr.central_controls() if c["port"] == "light_auto"]
    assert (sw["type"], sw["key"]) == ("SWITCH", "room.m.central_light_auto")
    io.set(PRES, "on")
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:1"
    mgr.central_set("room", "m", "light_auto", False)
    clock.advance(1)
    assert mgr.central_state("room", "m", "light_auto") is False
    assert owner(mgr, "a") == "" and "Switched off" in mg(mgr, "WHY")
    mgr.central_set("room", "m", "light_auto", True)
    clock.advance(1)
    assert owner(mgr, "a") == "room/m:1"


def test_expose_off_hides_the_entities() -> None:
    mgr, _, _ = boot(expose=False)
    assert mgr.select_controls() == []
    assert [c for c in mgr.central_controls() if c["port"] == "light_auto"] == []


# -- Home Assistant: scene entities (phase 7) ---------------------------------------------
def test_scene_entities_model_activate_rename_and_off_switches() -> None:
    mgr, io, clock = boot()
    ctl = mgr.scene_controls()
    assert [(c["key"], c["name"], c["type"]) for c in ctl] == [
        ("room.m.scene_2", "Room Cinema", "SCENE"),
        ("room.m.scene_3", "Room Dinner", "SCENE"),
    ]
    assert mgr.scene_running("room", "m")
    io.set(PRES, "on")
    clock.advance(1)
    mgr.scene_activate("room", "m", "3")
    clock.advance(1)
    assert mg(mgr, "SCENE") == 3.0 and owner(mgr, "a") == "room/m:3"
    with pytest.raises(EngineError):
        mgr.scene_activate("room", "m", "1")  # an auto scene is not offered
    with pytest.raises(EngineError):
        mgr.scene_activate("room", "nope", "2")
    # rename keeps the key, a new scene adds one, a deleted one disappears
    scenes = [dict(s) for s in SCENES]
    scenes[1]["name"] = "Movie"
    mgr.load([room(scenes=scenes, title="Lounge"), other()])
    assert [(c["key"], c["name"]) for c in mgr.scene_controls()] == [
        ("room.m.scene_2", "Lounge Movie"),
        ("room.m.scene_3", "Lounge Dinner"),
    ]
    mgr.load([room(scenes=[scenes[0], scenes[2]]), other()])
    assert [c["key"] for c in mgr.scene_controls()] == ["room.m.scene_3"]
    mgr.load([room(expose_scenes=False), other()])
    assert mgr.scene_controls() == [] and len(mgr.select_controls()) == 1
    mgr.load([room(expose=False), other()])
    assert mgr.scene_controls() == []


# -- params ----------------------------------------------------------------------------------
def test_check_params() -> None:
    assert LightSceneMgr.check_params(mgr_params()) == []
    assert LightSceneMgr.check_params({}) == []
    bad = LightSceneMgr.check_params(
        mgr_params(
            scenes=[{"id": 1, "kind": "auto", "lamps": {"a": {"bri": 120, "ct": 2700, "rgb": [1, 2, 3]}}},
                    {"id": 1, "kind": "x"}],
            auto_scene={"present": 9},
            t_run_on_s=-1,
            manual_timeout_s="x",
        )
    )  # fmt: skip
    assert len(bad) >= 6
    assert LightSceneMgr.check_params(mgr_params(targets="x")) != []
    assert LightSceneMgr.check_params(mgr_params(auto_scene={"present": 2})) != []  # (2 is manual)
    assert LightSceneMgr.check_params(mgr_params(lang="fr")) != []


# -- reset learned levels from the editor --------------------------------------------------
def test_clear_learned_one_lamp_one_scene_or_all() -> None:
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    assert mg(mgr, "STATUS")["learned"] == {"1": {"a": {"bri": 50.0, "ct": 2700}}}
    mgr.scene_clear_learned("room", "m", 2, "a")  # nothing learned there: no change
    mgr.scene_clear_learned("room", "m", 1, "b")
    assert mg(mgr, "STATUS")["learned"] != {}
    mgr.scene_clear_learned("room", "m", 1, "a")
    assert mg(mgr, "STATUS")["learned"] == {} and "cleared" in mg(mgr, "WHY")
    claim = [
        c for c in mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"] if c["lamp"] == "a"
    ][0]  # type: ignore[union-attr]
    assert claim["level"] == {"bri": 60.0, "ct": 2700}
    mgr, io, clock = boot()
    io.set(PRES, "on")
    clock.advance(1)
    hand_change(mgr, io, clock, 50)
    mgr.scene_clear_learned("room", "m")  # all
    assert mg(mgr, "STATUS")["learned"] == {}


def test_clear_learned_needs_a_running_manager() -> None:
    from custom_components.yaac.engine.runtime import EngineError

    mgr, io, clock = boot()
    with pytest.raises(EngineError):
        mgr.scene_clear_learned("room", "nope")
    with pytest.raises(EngineError):
        mgr.scene_clear_learned("gone", "m")
