"""LAMP hand change in an empty room: the next presence applies the automatic scene again (the
learning route is unchanged). Pure cores (MgrLogic -> LampLogic), explicit times, no Home Assistant."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import LampLogic

from .test_light_scene_yield import LAMP, Rig

SCENES = [
    {"id": 1, "name": "Motion", "kind": "auto", "lamps": {LAMP: {"bri": 60, "ct": 2700}}},
    {"id": 2, "name": "Night", "kind": "auto", "lamps": {LAMP: {"bri": 10, "ct": 2200}}},
]
TIME = [
    {
        "id": 1,
        "name": "Evening",
        "kind": "time",
        "anchor": "clock",
        "lamps": {
            LAMP: {"curve": [{"t": 0, "bri": 30, "ct": 2700}, {"t": 2880, "bri": 30, "ct": 2700}]}
        },
    }
]
DAY = {"mode": "present", "class": "present"}


def rig() -> Rig:
    mgr = sm.MgrLogic(
        sm.Cfg(
            scenes=sm.parse_scenes(SCENES),
            auto_scene={**sm.DEFAULT_AUTO, "present": 1, "sleep": 2},
            t_run_on=0.0,
        )
    )
    tm = sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes(TIME), time_gate="always"))
    r = Rig(("kitchen", mgr), ("time", tm))
    r.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
    return r


def empty_room(r: Rig, house: dict[str, Any]) -> None:
    """Presence, then off: the lamp ends on the time curve (30 %)."""
    r.run(pres=False, house=house)
    out = r.run(pres=True, house=house)
    r.show(out.bri, 2700)
    r.run(dt=5.0, house=house)
    r.run(pres=False, house=house)
    out = r.run(dt=5.0, house=house)
    assert out.bri == 30 and out.args["claim"].startswith("time")
    r.show(30.0, 2700)
    r.run(dt=5.0, house=house)


def test_hand_change_in_empty_room_next_presence_applies() -> None:
    r = rig()
    empty_room(r, DAY)
    r.run(dt=40.0, house=DAY)  # the room-empty claim is long gone
    r.hand(80.0, 2700)
    r.run(dt=5.0, house=DAY)
    assert r.mgrs["kitchen"].learned == {}  # (learning goes to the time manager, scaled)
    out = r.run(dt=5.0, house=DAY)
    # held while nobody is there: the time curve follows the hand level (scaled 30 -> 80 %)
    assert out.bri == 80 and out.why in ("hand", "claim")
    out = r.run(pres=True, house=DAY)
    out = r.run(dt=5.0, house=DAY)
    assert out.args["prio"] == 20.0 and out.why == "claim"  # Motion applies, not the hand pause
    assert out.bri == 60
    assert not out.hand


def test_hand_change_during_presence_still_holds_until_room_empty() -> None:
    r = rig()
    out = r.run(pres=False, house=DAY)
    out = r.run(pres=True, house=DAY)
    r.show(60.0, 2700)
    r.run(dt=5.0, house=DAY)
    r.hand(90.0, 2700)
    out = r.run(dt=5.0, house=DAY)
    assert out.bri == 90 and out.why == "hand" and out.hand
    assert r.mgrs["kitchen"].learned["1"][LAMP]["level"]["bri"] == 90.0
    out = r.run(pres=True, house=DAY)
    out = r.run(dt=5.0, house=DAY)
    assert out.why == "hand"
    r.run(pres=False, house=DAY)
    out = r.run(dt=5.0, house=DAY)
    assert not out.hand  # the pause ended with the room-empty claim


def test_time_hand_change_without_empty_manager_is_unchanged() -> None:
    r = rig()
    r.run(pres=False, house=DAY)
    out = r.run(dt=5.0, house=DAY)
    assert out.args["claim"].startswith("time")
    r.show(30.0, 2700)
    r.run(dt=5.0, house=DAY)
    r.hand(50.0, 2700)
    assert r.mgrs["kitchen"].learned == {}
