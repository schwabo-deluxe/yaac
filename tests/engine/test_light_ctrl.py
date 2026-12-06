"""LIGHT_CTRL: presence, lux, run-on, hand, re-arm, night, constant light, house away (FakeClock)."""

from __future__ import annotations

from datetime import date
from typing import Any

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

T0 = 100000.0
INPUTS = {
    "pres": "IN_BOOL",
    "mot": "IN_BOOL",
    "lux": "IN_REAL",
    "tap": "IN_BOOL",
    "sc": "IN_REAL",
    "off": "IN_BOOL",
    "act1": "IN_REAL",
    "act2": "IN_REAL",
    "en": "IN_BOOL",
}
WIRES = {
    "pres": "PRES",
    "mot": "MOT",
    "lux": "LUX",
    "tap": "TAP",
    "sc": "SCENE",
    "off": "OFF",
    "act1": "ACT1",
    "act2": "ACT2",
    "en": "EN",
}
SCENES = [
    {"id": 1, "name": "Bright", "l": [{"bri": 80, "ct": 3000}, {"bri": 50}]},
    {"id": 2, "name": "Night", "l": [{"bri": 5, "ct": 2200}, {"bri": 0}]},
    {"id": 3, "name": "Dim", "l": [{"bri": 30}, {"bri": 30}]},
]


def rig(
    params: dict[str, Any] | None = None,
    skip: tuple[str, ...] = (),
    restore: dict[str, Any] | None = None,
    start: float = T0,
) -> Rig:
    use = [k for k in INPUTS if k not in skip]
    p = plan(
        [(k, INPUTS[k]) for k in use]
        + [("l", "LIGHT_CTRL", {"circuits": 2, "scenes": SCENES, "fade_s": 0, **(params or {})})],
        [f"{k}.OUT>l.{WIRES[k]}" for k in use],
    )
    assert validate(p) == []
    r = Rig(p, start=start, restore=restore)
    return r


def house(r: Rig, mode: str, cls: str | None = None) -> None:
    r.rt.set_hidden(
        "l", "_house", {"mode": mode, "class": cls or mode, "flags": {cls or mode: True}}
    )


def cen(r: Rig, **kw: Any) -> None:
    r.rt.set_hidden("l", "_central", {"sources": [{}], "seen": 0, **kw})


def o(r: Rig, port: str) -> Any:
    return r.out("l", port)


def bri(r: Rig, n: int = 1) -> int | None:
    d = o(r, f"L{n}")
    return None if d is None else d["brightness_pct"]


def idle(r: Rig, **kw: Any) -> Rig:
    """Presence inputs that are valid and quiet, light off."""
    vals = dict(pres=False, mot=False, lux=10.0, tap=False, off=False, en=True, **kw)
    r.set(**{k: v for k, v in vals.items() if k in r.rt.blocks})
    return r


# -- presence, lux ----------------------------------------------------------------------
def test_starts_off_with_off_data() -> None:
    r = idle(rig())
    assert o(r, "SCENE") == 0.0 and o(r, "ON") is False
    assert o(r, "L1") == {"brightness_pct": 0} and bri(r, 2) == 0
    assert o(r, "L3") is None and o(r, "L4") is None


def test_presence_switches_scene_on_and_off() -> None:
    r = idle(rig())
    r.set(pres=True)
    assert o(r, "SCENE") == 1.0 and o(r, "ON") is True
    assert o(r, "L1") == {"brightness_pct": 80, "color_temp_kelvin": 3000}
    assert bri(r, 2) == 50 and o(r, "BRI") == 80.0
    assert o(r, "HAND") is False and "presence" in o(r, "WHY")
    r.set(pres=False)
    assert o(r, "SCENE") == 0.0 and bri(r) == 0 and "nobody" in o(r, "WHY")


def test_lux_is_checked_only_while_off() -> None:
    r = idle(rig({"lux_on": 30}))
    r.set(lux=100.0, pres=True)
    assert o(r, "ON") is False and "bright enough" in o(r, "WHY")
    r.set(lux=20.0)
    assert o(r, "ON") is True
    r.set(lux=900.0)  # the light itself brightens the room: stays on
    assert o(r, "ON") is True
    r.set(pres=False)
    assert o(r, "ON") is False
    r.set(lux=100.0, pres=True)
    assert o(r, "ON") is False
    r.set(lux=30.0)  # at the threshold: dark enough
    assert o(r, "ON") is True


def test_without_lux_wire_the_check_is_skipped() -> None:
    r = idle(rig(skip=("lux",)))
    r.set(pres=True)
    assert o(r, "ON") is True


def test_without_presence_nothing_happens_by_itself() -> None:
    r = rig(skip=("pres", "mot"))
    r.set(lux=5.0, tap=False)
    assert o(r, "ON") is False
    r.set(tap=True)
    assert o(r, "SCENE") == 1.0
    r.clock.advance(100000)
    assert o(r, "ON") is True  # unknown presence is not absence


def test_motion_run_on_and_night_run_on() -> None:
    r = idle(rig({"t_run_on_s": 600, "t_run_on_night_s": 100}))
    r.set(mot=True)
    assert o(r, "ON") is True
    r.set(mot=False)
    r.clock.advance(599)
    assert o(r, "ON") is True
    r.clock.advance(2)
    assert o(r, "ON") is False
    # night: short run-on
    house(r, "sleep")
    r.set(mot=True)
    assert o(r, "NIGHT") is True and o(r, "SCENE") == 2.0
    r.set(mot=False)
    r.clock.advance(99)
    assert o(r, "ON") is True
    r.clock.advance(2)
    assert o(r, "ON") is False


def test_motion_again_restarts_the_run_on() -> None:
    r = idle(rig({"t_run_on_s": 600}))
    r.set(mot=True)
    r.set(mot=False)
    r.clock.advance(500)
    r.set(mot=True)
    r.set(mot=False)
    r.clock.advance(500)
    assert o(r, "ON") is True
    r.clock.advance(101)
    assert o(r, "ON") is False


def test_presence_level_has_no_run_on_but_motion_run_on_holds_it() -> None:
    r = idle(rig({"t_run_on_s": 600}))
    r.set(pres=True, mot=True)
    r.set(mot=False)
    r.set(pres=False)
    assert o(r, "ON") is True  # run-on of the motion still counts
    r.clock.advance(601)
    assert o(r, "ON") is False


def test_disabled_automatic() -> None:
    r = idle(rig())
    r.set(en=False, pres=True)
    assert o(r, "ON") is False and "off" in o(r, "WHY")
    r.set(tap=True)  # the button still works
    assert o(r, "ON") is True
    r.set(en=True)


# -- manual, hand pause, re-arm ----------------------------------------------------------------
def test_tap_cycles_scenes_and_pause_ends_when_room_empty_after_t_hand() -> None:
    r = idle(rig({"t_hand_min": 10}))
    r.set(pres=True)
    r.set(tap=True)
    assert o(r, "SCENE") == 2.0 and o(r, "HAND") is True  # the automatic had scene 1
    r.set(tap=False)
    r.set(tap=True)
    assert o(r, "SCENE") == 3.0
    r.set(tap=False)
    r.set(pres=False)  # leaves at once: the manual scene holds until t_hand has passed
    r.clock.advance(599)
    assert o(r, "SCENE") == 3.0
    r.clock.advance(2)
    assert o(r, "SCENE") == 0.0 and o(r, "HAND") is False and "pause over" in o(r, "WHY")


def test_manual_scene_is_not_changed_by_the_automatic_while_present() -> None:
    r = idle(rig({"t_hand_min": 10}))
    r.set(pres=True, tap=True)
    r.set(tap=False)
    r.clock.advance(3 * 3600)
    assert o(r, "SCENE") == 2.0
    house(r, "present")
    assert o(r, "SCENE") == 2.0


def test_tap_to_off_rearms_after_room_was_empty() -> None:
    r = idle(rig({"t_rearm_s": 300}))
    r.set(pres=True)
    for _ in range(3):  # 1 -> 2 -> 3 -> off
        r.set(tap=True)
        r.set(tap=False)
    assert o(r, "SCENE") == 0.0
    r.clock.advance(3600)
    r.set(mot=False, lux=1.0)
    assert o(r, "ON") is False and "rests" in o(r, "WHY")
    r.set(pres=False)
    r.clock.advance(299)
    r.set(pres=True)  # back too early: still locked
    assert o(r, "ON") is False
    r.set(pres=False)
    r.clock.advance(301)
    r.set(pres=True)
    assert o(r, "ON") is True and o(r, "SCENE") == 1.0


def test_off_input_rests_until_room_is_empty() -> None:
    r = idle(rig({"t_rearm_s": 3600}))
    r.set(pres=True)
    assert o(r, "ON") is True
    r.set(off=True)
    assert o(r, "ON") is False
    r.set(off=False)
    assert o(r, "ON") is False
    r.set(pres=False)  # empty at once releases (OFF does not wait t_rearm_s)
    r.set(pres=True)
    assert o(r, "ON") is True


def test_scene_input_switches_and_zero_is_manual_off() -> None:
    r = idle(rig())
    r.set(sc=0.0)  # (first value: nothing happens)
    assert o(r, "ON") is False
    r.set(sc=3.0)
    assert o(r, "SCENE") == 3.0 and o(r, "HAND") is True
    r.set(sc=77.0)  # unknown scene: ignored
    assert o(r, "SCENE") == 3.0
    r.set(sc=99.0)
    assert o(r, "SCENE") == 99.0 and bri(r) == 100 and bri(r, 2) == 100
    r.set(sc=0.0)
    assert o(r, "SCENE") == 0.0


def test_change_at_the_lamp_pauses_the_automatic() -> None:
    r = idle(rig({"t_hand_min": 10}))
    r.set(act1=0.0, act2=0.0, pres=True)
    r.set(act1=80.0, act2=50.0)  # the lamps follow
    r.clock.advance(30)
    assert o(r, "HAND") is False
    r.set(act1=40.0)  # dimmed by hand
    r.clock.advance(4)
    assert o(r, "SCENE") == 1.0  # not yet: must stay 5 s
    r.clock.advance(2)
    assert o(r, "SCENE") == -1.0 and o(r, "HAND") is True
    assert o(r, "L1") == {"brightness_pct": 40} and bri(r, 2) == 50
    assert "lamp" in o(r, "WHY")
    r.set(pres=False)
    r.clock.advance(601)
    assert o(r, "SCENE") == 0.0 and bri(r) == 0


def test_own_writes_are_not_taken_for_hand() -> None:
    r = idle(rig({"hand_settle_s": 10}))
    r.set(act1=0.0, act2=0.0, pres=True)
    r.clock.advance(5)  # the lamp is slow: still 0 within the settling time
    r.clock.advance(4)
    assert o(r, "HAND") is False
    r.set(act1=80.0, act2=50.0)
    r.clock.advance(60)
    assert o(r, "HAND") is False


def test_all_lamps_off_at_the_device_is_a_manual_off() -> None:
    r = idle(rig({"t_rearm_s": 300}))
    r.set(act1=0.0, act2=0.0, pres=True)
    r.set(act1=80.0, act2=50.0)
    r.clock.advance(30)
    r.set(act1=0.0, act2=0.0)
    r.clock.advance(6)
    assert o(r, "SCENE") == 0.0 and o(r, "HAND") is False and bri(r) == 0
    assert "lamp" in o(r, "WHY")
    r.clock.advance(3600)
    assert o(r, "ON") is False  # presence goes on: the automatic stays off
    r.set(pres=False)
    r.clock.advance(301)
    r.set(pres=True)
    assert o(r, "ON") is True


# -- night, house -------------------------------------------------------------------------
def test_night_by_house_mode_uses_night_scene_and_ignores_lux() -> None:
    r = idle(rig({"night_max_pct": 3}))
    house(r, "sleep")
    r.set(lux=500.0, pres=True)
    assert o(r, "NIGHT") is True and o(r, "SCENE") == 2.0
    assert bri(r) == 3 and o(r, "L1")["color_temp_kelvin"] == 2200  # type: ignore[index]


def test_night_starting_while_on_switches_to_the_night_scene() -> None:
    r = idle(rig())
    r.set(pres=True)
    assert o(r, "SCENE") == 1.0
    house(r, "sleep")
    assert o(r, "SCENE") == 2.0 and "Night" in o(r, "WHY")
    house(r, "present")
    assert o(r, "SCENE") == 1.0 and o(r, "NIGHT") is False


def test_night_off_ignores_the_house_sleep_class() -> None:
    r = idle(rig({"night": "off"}))
    house(r, "sleep")
    r.set(pres=True)
    assert o(r, "NIGHT") is False and o(r, "SCENE") == 2.0  # auto_scene sleep = 2 anyway


def test_house_away_switches_off_and_automatic_stays_off() -> None:
    r = idle(rig())
    r.set(pres=True)
    assert o(r, "ON") is True
    house(r, "away")
    assert o(r, "ON") is False and "House left" in o(r, "WHY")
    r.set(mot=True)  # somebody moves around: no automatic scene in this mode
    assert o(r, "ON") is False
    house(r, "present")
    assert o(r, "ON") is True


def test_house_leave_keep() -> None:
    r = idle(rig({"on_leave": "keep"}))
    r.set(pres=True)
    house(r, "vacation")
    assert o(r, "ON") is True
    r.set(pres=False)
    assert o(r, "ON") is False


def test_house_leave_ends_a_manual_scene() -> None:
    r = idle(rig())
    r.set(pres=True, tap=True)
    assert o(r, "HAND") is True
    house(r, "away")
    assert o(r, "ON") is False and o(r, "HAND") is False


def test_night_program_by_clock() -> None:
    day = date(2026, 12, 7)
    params = {"night": "program", "night_program": "22:00=1; 06:00=0"}
    r = idle(rig(params, start=cal.at(day, (21, 59))))
    r.set(pres=True)
    assert o(r, "NIGHT") is False and o(r, "SCENE") == 1.0
    r.clock.advance(120)  # 22:01: the program switches, the block wakes by itself
    assert o(r, "NIGHT") is True and o(r, "SCENE") == 2.0
    r.clock.advance(8 * 3600)
    assert o(r, "NIGHT") is False and o(r, "SCENE") == 1.0


# -- constant light -----------------------------------------------------------------------------
def test_constant_light_follows_the_lux_sensor() -> None:
    r = idle(rig({"const_lux": 300, "const_kp": 0.05, "const_ti_s": 60, "const_step_s": 10}))
    r.set(lux=20.0, pres=True)
    assert bri(r) == 80  # starts at the scene
    r.set(lux=250.0)
    r.clock.advance(300)
    up = bri(r)
    assert up is not None and up > 80
    r.set(lux=350.0)  # too bright now
    r.clock.advance(600)
    down = bri(r)
    assert down is not None and down < up
    assert "constant light" in o(r, "WHY") or "Constant" in o(r, "WHY")
    assert bri(r, 2) == 50  # the other circuit follows the scene


def test_constant_light_not_for_manual_scenes_or_night() -> None:
    r = idle(rig({"const_lux": 300, "const_ti_s": 60}))
    r.set(lux=20.0, pres=True, tap=True)  # manual scene 2
    r.set(tap=False)
    r.set(lux=10.0)
    r.clock.advance(600)
    assert bri(r) == 5
    r2 = idle(rig({"const_lux": 300}))
    house(r2, "sleep")
    r2.set(lux=1.0, pres=True)
    r2.clock.advance(600)
    assert bri(r2) == 5


def test_constant_light_stays_within_limits() -> None:
    r = idle(rig({"const_lux": 300, "const_min_pct": 10, "const_ti_s": 10, "const_step_s": 10}))
    r.set(lux=1.0, pres=True)
    r.clock.advance(3600)
    assert bri(r) == 100
    r.set(lux=2000.0)
    r.clock.advance(7200)
    assert bri(r) == 10


# -- central ---------------------------------------------------------------------------------------
def test_central_lock_freezes_the_light() -> None:
    r = idle(rig())
    r.set(pres=True)
    cen(r, lock=True)
    r.set(pres=False)
    assert o(r, "ON") is True and "lock" in o(r, "WHY")
    r.set(tap=True)
    assert o(r, "SCENE") == 1.0
    cen(r, lock=False)
    assert o(r, "ON") is False  # automatic follows again


def test_central_off_displaces_a_manual_pause_and_rests() -> None:
    r = idle(rig())
    r.set(pres=True, tap=True)
    assert o(r, "SCENE") == 2.0
    cen(r, cmd={"id": 5, "kind": "off", "value": None})
    assert o(r, "ON") is False and "Central" in o(r, "WHY")
    assert o(r, "HAND") is False
    # a replay of the same command id does nothing
    r.set(pres=False)
    r.set(pres=True)
    assert o(r, "ON") is True


def test_central_on_scene_and_auto() -> None:
    r = idle(rig())
    r.set(pres=False)
    cen(r, cmd={"id": 1, "kind": "on", "value": None})
    assert o(r, "SCENE") == 99.0 and bri(r) == 100
    cen(r, cmd={"id": 2, "kind": "scene", "value": 3})
    assert o(r, "SCENE") == 3.0
    cen(r, cmd={"id": 3, "kind": "auto", "value": None})
    assert o(r, "SCENE") == 0.0  # nobody there: back to the automatic = off
    r.set(pres=True)
    assert o(r, "SCENE") == 1.0


def test_central_night_forces_night() -> None:
    r = idle(rig())
    cen(r, night=True)
    r.set(pres=True)
    assert o(r, "NIGHT") is True and o(r, "SCENE") == 2.0


def test_central_status_for_the_central_block() -> None:
    r = idle(rig())
    r.set(pres=True)
    fb = r.rt.blocks["l"].central_status()  # type: ignore[attr-defined]
    assert fb["on"] is True and fb["hand"] is False and fb["scene"] == 1


def test_command_ids_already_seen_do_not_replay() -> None:
    r = idle(rig())
    cen(r, cmd={"id": 7, "kind": "on", "value": None}, seen=7)
    assert o(r, "ON") is False


# -- retain, texts, status ---------------------------------------------------------------------
def test_retained_scene_and_pause_survive_a_restart() -> None:
    r = idle(rig({"t_hand_min": 10}))
    r.set(pres=True, tap=True)
    r.set(tap=False)
    assert o(r, "SCENE") == 2.0
    kept = r.rt.retained_states(every=True)
    r2 = rig({"t_hand_min": 10}, restore=kept)
    assert o(r2, "SCENE") == 2.0 and o(r2, "HAND") is True
    idle(r2)  # presence valid and empty: the pause is over after t_hand
    r2.clock.advance(601)
    assert o(r2, "SCENE") == 0.0


def test_why_in_german_and_status_bundle() -> None:
    r = idle(rig({"lang": "de"}))
    r.set(pres=True)
    assert "Präsenz" in o(r, "WHY")
    st = o(r, "STATUS")
    assert st["scene"] == 1 and st["source"] == "auto" and st["present"] is True
    assert st["night"] is False and st["house"] == "present"


def test_unknown_house_state_means_present() -> None:
    r = idle(rig())
    r.set(pres=True)
    assert o(r, "STATUS")["house"] == "present" and o(r, "ON") is True


def test_validate_rejects_bad_params() -> None:
    p = plan([("l", "LIGHT_CTRL", {"circuits": 9})], [])
    assert validate(p) != []
