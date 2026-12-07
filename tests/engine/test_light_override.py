"""LIGHT_CTRL presence override / restore / idle scene, SCENES input, LIGHT_SCENES, IN_LIGHT
(FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import light_core as core
from custom_components.yaac.blocks.light_scenes import merge_scenes
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.io import entity_value, light_data
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, plan

T0 = 100000.0
SCENES = [
    {"id": 1, "name": "Kitchen", "l": [{"bri": 60, "ct": 2700}]},
    {"id": 2, "name": "Idle", "l": [{"bri": 5, "ct": 2200}]},
    {"id": 3, "name": "Dim", "l": [{"bri": 30}]},
]
ORANGE = {"on": True, "bri": 10.0, "mode": "hs", "ct": None, "hs": [30.0, 100.0], "rgb": None}
WARM = {"on": True, "bri": 60.0, "mode": "ct", "ct": 2700, "hs": None, "rgb": None}
OFF = {"on": False, "bri": 0.0, "mode": None, "ct": None, "hs": None, "rgb": None}
ORANGE_DATA = {"brightness_pct": 10, "hs_color": [30.0, 100.0], "transition": 15}
AUTO_DATA = {"brightness_pct": 60, "color_temp_kelvin": 2700, "transition": 15}


def rig(
    params: dict[str, Any] | None = None,
    extra: tuple[str, ...] = (),
    restore: dict[str, Any] | None = None,
) -> Rig:
    blocks: list[Any] = [
        ("mot", "IN_BOOL"),
        ("lux", "IN_REAL"),
        ("st1", "IN_LIGHT"),
        (
            "l",
            "LIGHT_CTRL",
            {
                "circuits": 1,
                "scenes": SCENES,
                "fade_s": 15,
                "t_run_on_s": 60,
                "lux_on": 30,
                "pres_mode": "override",
                **(params or {}),
            },
        ),
    ]
    wires = ["mot.OUT>l.MOT", "lux.OUT>l.LUX", "st1.OUT>l.STATE1"]
    for name, typ, port in (
        ("tap", "IN_BOOL", "TAP"),
        ("act1", "IN_REAL", "ACT1"),
        ("scn", "IN_LIGHT", "SCENES"),
    ):
        if name in extra:
            blocks.append((name, typ))
            wires.append(f"{name}.OUT>l.{port}")
    p = plan(blocks, wires)
    assert validate(p) == []
    return Rig(p, start=T0, restore=restore)


def o(r: Rig, port: str) -> Any:
    return r.out("l", port)


def quiet(r: Rig, state: dict[str, Any] | None, lux: float = 10.0) -> Rig:
    r.set(mot=False, lux=lux, st1=state, **({"tap": False} if "tap" in r.rt.blocks else {}))
    return r


def leave(r: Rig, after: float = 61.0) -> None:
    r.set(mot=False)
    r.clock.advance(after)


# -- override and restore -----------------------------------------------------------------------
def test_override_from_orange_and_exact_restore() -> None:
    r = quiet(rig(), ORANGE, lux=500.0)  # bright room, light already on: no lux check
    assert o(r, "SCENE") == 0.0
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0 and o(r, "L1") == AUTO_DATA
    assert "over the light that was on" in o(r, "WHY") and o(r, "STATUS")["override"] is True
    r.set(st1=WARM)  # the lamp follows
    r.clock.advance(120)
    assert o(r, "L1") == AUTO_DATA and o(r, "SCENE") == 1.0
    leave(r)
    assert o(r, "SCENE") == -1.0 and o(r, "L1") == ORANGE_DATA
    assert "back as it was" in o(r, "WHY") and o(r, "STATUS")["override"] is False
    r.set(st1=ORANGE)
    r.clock.advance(3600 * 5)  # stays: the restored state is no manual pause that ends
    assert o(r, "SCENE") == -1.0 and o(r, "L1") == ORANGE_DATA


def test_restore_and_override_are_no_hand_change() -> None:
    r = quiet(rig(extra=("act1",)), ORANGE, lux=500.0)
    r.set(act1=10.0)
    r.clock.advance(60)  # the block holds the orange light as a change at the lamp
    assert o(r, "SCENE") == -1.0
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0
    r.clock.advance(3)  # the lamp still shows 10 % while it fades up
    r.clock.advance(20)
    r.set(act1=60.0)
    r.clock.advance(60)
    assert o(r, "HAND") is False and o(r, "SCENE") == 1.0
    leave(r)
    assert o(r, "SCENE") == -1.0 and o(r, "L1")["brightness_pct"] == 10
    r.clock.advance(5)  # the lamp is still at 60 % for a moment: not a manual change
    r.clock.advance(8)
    r.set(act1=10.0)
    r.clock.advance(120)
    assert o(r, "SCENE") == -1.0 and o(r, "L1") == ORANGE_DATA | {"transition": 15}


def test_light_off_before_is_off_after_and_lux_applies_then() -> None:
    r = quiet(rig(), OFF, lux=500.0)
    r.set(mot=True)
    assert o(r, "ON") is False and "bright enough" in o(r, "WHY")
    r.set(lux=10.0)
    assert o(r, "SCENE") == 1.0 and o(r, "L1") == AUTO_DATA
    r.set(st1=WARM)
    leave(r)
    assert o(r, "SCENE") == 0.0 and o(r, "L1")["brightness_pct"] == 0
    assert "nobody" in o(r, "WHY")


def test_idle_scene_wins_over_the_snapshot() -> None:
    r = quiet(rig({"idle_scene": {"present": 2}}), ORANGE)
    r.set(mot=True)
    leave(r)
    assert o(r, "SCENE") == 2.0 and o(r, "L1") == {
        "brightness_pct": 5,
        "color_temp_kelvin": 2200,
        "transition": 15,
    }
    assert "idle scene 2" in o(r, "WHY") and o(r, "STATUS")["idle"] is True
    r.clock.advance(3600)
    assert o(r, "SCENE") == 2.0
    r.set(mot=True)  # presence again: override over the idle scene
    assert o(r, "SCENE") == 1.0 and o(r, "STATUS")["idle"] is False
    leave(r)
    assert o(r, "SCENE") == 2.0
    # also when the light was off before
    r2 = quiet(rig({"idle_scene": {"present": 2}}), OFF)
    r2.set(mot=True)
    leave(r2)
    assert o(r2, "SCENE") == 2.0


def test_manual_change_during_presence_cancels_the_restore() -> None:
    r = quiet(rig({"idle_scene": {"present": 2}, "t_hand_min": 10}, extra=("tap",)), ORANGE)
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0
    r.set(tap=True)  # the user picks the next scene: it becomes the new state
    r.set(tap=False)
    assert o(r, "SCENE") == 2.0 and o(r, "HAND") is True
    assert o(r, "STATUS")["override"] is False
    leave(r)
    assert o(r, "SCENE") == 2.0 and "back as it was" not in o(r, "WHY")
    r.clock.advance(10 * 60 + 1)  # the usual manual pause ends (room empty): off
    assert o(r, "SCENE") == 0.0


def test_hand_change_during_presence_cancels_the_restore() -> None:
    r = quiet(rig(extra=("act1",)), ORANGE)
    r.set(act1=0.0)
    r.set(mot=True)
    r.set(act1=60.0)
    r.clock.advance(60)
    r.set(act1=20.0)  # dimmed at the lamp
    r.clock.advance(6)
    assert o(r, "SCENE") == -1.0 and o(r, "STATUS")["override"] is False
    leave(r)
    assert o(r, "SCENE") == -1.0 and o(r, "L1") == {"brightness_pct": 20}


def test_without_state_wiring_only_the_brightness_comes_back() -> None:
    r = quiet(rig(extra=("act1",)), None)
    r.set(act1=10.0)
    r.clock.advance(60)  # the lamp was set to 10 % by hand: HAND, 10 %
    assert o(r, "SCENE") == -1.0
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0
    r.set(act1=60.0)
    r.clock.advance(60)
    leave(r)
    assert o(r, "SCENE") == -1.0 and o(r, "L1") == {"brightness_pct": 10, "transition": 15}


def test_lamp_on_elsewhere_without_hand_detection_is_overridden() -> None:
    r = quiet(rig(), WARM | {"bri": 25.0}, lux=500.0)
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0
    r.set(mot=False, st1=WARM)
    r.clock.advance(61)
    assert o(r, "L1")["brightness_pct"] == 25  # (colour ct 2700 of the snapshot)
    assert o(r, "L1")["color_temp_kelvin"] == 2700


# -- regression: off_only is the old behaviour ----------------------------------------------------
def test_off_only_does_not_touch_a_light_that_is_on() -> None:
    r = quiet(rig({"pres_mode": "off_only"}, extra=("tap",)), ORANGE, lux=500.0)
    r.set(mot=True)
    assert o(r, "SCENE") == 0.0 and "bright enough" in o(r, "WHY")
    r.set(lux=10.0)
    assert o(r, "SCENE") == 1.0 and o(r, "STATUS")["override"] is False
    leave(r)
    assert o(r, "SCENE") == 0.0 and "nobody" in o(r, "WHY")
    r.set(tap=True)  # a manual scene in the room: presence does not replace it
    r.set(tap=False)
    scene = o(r, "SCENE")
    assert scene == 1.0 and o(r, "HAND") is True
    leave(r)
    r.set(mot=True)
    assert o(r, "SCENE") == 1.0 and o(r, "STATUS")["override"] is False


def test_default_params_are_unchanged() -> None:
    from custom_components.yaac.blocks.light import LightCtrl

    assert LightCtrl.params["pres_mode"] == "off_only" and LightCtrl.params["idle_scene"] == {}
    assert LightCtrl.check_params({"pres_mode": "x"}) != []
    assert LightCtrl.check_params({"idle_scene": {"present": 77}}) != []
    assert LightCtrl.check_params({"pres_mode": "override", "idle_scene": {"present": 2}}) == []


# -- retain -------------------------------------------------------------------------------------
def test_override_session_survives_a_restart() -> None:
    r = quiet(rig({"idle_scene": {"sleep": 2}}), ORANGE)
    r.set(mot=True)
    r.set(st1=WARM)
    kept = r.rt.retained_states(every=True)
    assert kept
    r2 = rig({"idle_scene": {"sleep": 2}}, restore=kept)
    r2.set(mot=True, lux=10.0, st1=WARM)
    assert o(r2, "SCENE") == 1.0 and o(r2, "STATUS")["override"] is True
    leave(r2)
    assert o(r2, "SCENE") == -1.0 and o(r2, "L1") == ORANGE_DATA
    st = core.LightLogic(core.Cfg(circuits=1, scenes=core.parse_scenes(SCENES)))
    st.ovr, st.snap = True, [{"on": True, "bri": 10.0, "hs": [30.0, 100.0]}, None, None, None]
    st.scene = 1
    st2 = core.LightLogic(core.Cfg(circuits=1, scenes=core.parse_scenes(SCENES)))
    st2.set_state(st.get_state())
    assert st2.ovr is True and st2.snap == st.snap


def test_restored_state_survives_a_restart() -> None:
    r = quiet(rig(), ORANGE)
    r.set(mot=True)
    leave(r)
    assert o(r, "L1") == ORANGE_DATA
    r2 = rig(restore=r.rt.retained_states(every=True))
    r2.set(mot=False, lux=10.0, st1=ORANGE)
    assert o(r2, "SCENE") == -1.0 and o(r2, "L1") == ORANGE_DATA


# -- SCENES input ---------------------------------------------------------------------------------
def test_scenes_input_replaces_the_param_and_invalid_keeps_the_last() -> None:
    r = quiet(rig({"auto_scene": {"present": 1}}, extra=("scn",)), OFF)
    new = [{"id": 1, "name": "X", "l": [{"bri": 40, "hs": [200, 50]}]}]
    r.set(scn=new)
    r.set(mot=True)
    assert o(r, "L1") == {"brightness_pct": 40, "hs_color": [200.0, 50.0], "transition": 15}
    assert o(r, "STATUS")["scenes"] == "input"
    r.set(scn=[{"id": 1, "name": "bad", "l": [{"bri": 400}]}])
    assert o(r, "L1")["brightness_pct"] == 40 and "SCENES input invalid" in o(r, "WHY")
    assert o(r, "STATUS")["scenes"] == "input_invalid"
    r.set(scn=[{"id": 1, "name": "Y", "l": [{"bri": 20, "ct": 3000}]}])
    assert o(r, "L1")["brightness_pct"] == 20 and "invalid" not in o(r, "WHY")


def test_unwired_scenes_input_uses_the_param() -> None:
    r = quiet(rig(), OFF)
    r.set(mot=True)
    assert o(r, "STATUS")["scenes"] == "param" and o(r, "L1") == AUTO_DATA


# -- LIGHT_SCENES ---------------------------------------------------------------------------------
def test_light_scenes_merge_with_s_input() -> None:
    p = plan(
        [
            ("s1", "IN_LIGHT"),
            ("s2", "IN_LIGHT"),
            ("ls", "LIGHT_SCENES", {"circuits": 2, "scenes": SCENES}),
        ],
        ["s1.OUT>ls.S1", "s2.OUT>ls.S2"],
    )
    assert validate(p) == []
    r = Rig(p)
    base = r.out("ls", "SCENES")
    assert base == SCENES
    r.set(s1={"brightness_pct": 70, "rgbww_color": [255, 0, 0, 0, 0]})
    out = r.out("ls", "SCENES")
    assert out[0]["l"] == [{"bri": 70.0, "rgbww": [255, 0, 0, 0, 0]}]
    assert out[1] == SCENES[1]
    r.set(s2=[None, {"on": True, "bri": 50, "mode": "hs", "hs": [10, 20]}])
    out = r.out("ls", "SCENES")
    assert out[1]["l"] == [{"bri": 5, "ct": 2200}, {"bri": 50.0, "hs": [10.0, 20.0]}]
    assert core.check_scenes(out, 2) == []
    assert SCENES[0]["l"] == [{"bri": 60, "ct": 2700}]  # the param is not changed


def test_merge_keeps_old_brightness_and_adds_missing_scene() -> None:
    out = merge_scenes(SCENES, {1: {"color_temp_kelvin": 3300}, 5: {"brightness_pct": 40}}, 1)
    assert out[0]["l"] == [{"bri": 60, "ct": 3300}]
    assert out[-1] == {"id": 5, "name": "Scene 5", "l": [{"bri": 40.0}]}
    assert merge_scenes(SCENES, {1: "junk"}, 1) == SCENES


def test_light_scenes_feed_light_ctrl_end_to_end() -> None:
    p = plan(
        [
            ("s1", "IN_LIGHT"),
            ("mot", "IN_BOOL"),
            ("ls", "LIGHT_SCENES", {"circuits": 1, "scenes": SCENES}),
            (
                "l",
                "LIGHT_CTRL",
                {
                    "circuits": 1,
                    "scenes": [{"id": 1, "l": [{"bri": 1}]}],
                    "auto_scene": {"present": 1},
                    "night_scene": 0,
                    "fade_s": 0,
                },
            ),
        ],
        ["s1.OUT>ls.S1", "ls.SCENES>l.SCENES", "mot.OUT>l.MOT"],
    )
    assert validate(p) == []
    r = Rig(p, start=T0)
    r.set(mot=True, s1={"bri": 35, "ct": 4000, "mode": "ct"})
    assert o(r, "L1") == {"brightness_pct": 35, "color_temp_kelvin": 4000}


def test_light_scenes_check_params() -> None:
    from custom_components.yaac.blocks.light_scenes import LightScenes

    assert LightScenes.check_params({}) == []
    assert LightScenes.check_params({"scenes": []}) != []
    assert LightScenes.check_params({"circuits": 9}) != []
    assert LightScenes.check_params({"scenes": [{"id": 1, "l": [{"bri": 5, "hs": [400, 5]}]}]})


# -- IN_LIGHT -------------------------------------------------------------------------------------
def test_in_light_bundle_shape() -> None:
    attrs = {
        "brightness": 26,
        "color_mode": "hs",
        "hs_color": [30.04, 99.96],
        "rgb_color": [255, 128, 0],
    }
    d = entity_value("light.k", "on", attrs, "", PortType.DATA)
    assert d == {
        "on": True,
        "bri": 10.2,
        "mode": "hs",
        "ct": None,
        "hs": [30.0, 100.0],
        "rgb": None,
    }
    ct = entity_value(
        "light.k",
        "on",
        {"brightness": 255, "color_mode": "color_temp", "color_temp_kelvin": 2700.4},
        "",
        PortType.DATA,
    )
    assert ct == {"on": True, "bri": 100.0, "mode": "ct", "ct": 2700, "hs": None, "rgb": None}
    mired = light_data("on", {"brightness": 128, "color_temp": 370})
    assert mired and mired["mode"] == "ct" and mired["ct"] == 2703
    rgb = light_data("on", {"brightness": 255, "color_mode": "rgbw", "rgb_color": [1, 2, 3]})
    assert rgb and rgb["mode"] == "rgb" and rgb["rgb"] == [1, 2, 3]
    plain = light_data("on", {"brightness": 255, "color_mode": "brightness"})
    assert plain and plain["mode"] == "bri" and plain["ct"] is None
    off = entity_value("light.k", "off", {"color_mode": "hs"}, "", PortType.DATA)
    assert off == OFF
    assert entity_value("light.k", "unavailable", {}, "", PortType.DATA) is None
    assert entity_value("switch.k", "on", {}, "", PortType.DATA) is None
    assert entity_value("light.k", "on", {"brightness": 128}, "", PortType.REAL) == 50.2


def test_in_light_block_delivers_the_bundle() -> None:
    p = plan([("s", "IN_LIGHT", {"entity_id": "light.k"})], [])
    r = Rig(p)
    r.set(s=ORANGE)
    assert r.out("s", "OUT") == ORANGE
    r.set(s=None)
    assert r.out("s", "OUT") is None


def test_clean_state_and_levels() -> None:
    assert core.clean_state(ORANGE) == {"on": True, "bri": 10.0, "hs": [30.0, 100.0]}
    assert core.clean_state(OFF) == {"on": False, "bri": 0.0}
    assert core.clean_state({"bri": 3}) is None and core.clean_state(None) is None
    assert core.level_from_data({"brightness": 255, "hs_color": [1, 2]}) == {
        "bri": 100.0,
        "hs": [1.0, 2.0],
    }
    assert core.check_scenes([{"id": 1, "l": [{"bri": 5, "ct": 2700, "hs": [1, 2]}]}], 1) != []
    assert core.circuit_data({"bri": 5, "hs": [10, 20]}, 0) == {
        "brightness_pct": 5,
        "hs_color": [10.0, 20.0],
    }


def test_reentry_right_after_a_restore_keeps_the_colour() -> None:
    """Live 2026-12-07: motion again 3 s after the restore (lamp state not settled yet): the
    snapshot is the restored state with its colour, the next restore brings the colour back."""
    r = quiet(rig({"t_run_on_s": 0}), ORANGE, lux=500.0)
    r.set(mot=True)
    r.set(st1=WARM)
    r.clock.advance(60)
    r.set(mot=False)
    assert o(r, "L1") == ORANGE_DATA
    r.clock.advance(3)  # the lamp still reports the old state
    r.set(mot=True)
    assert o(r, "L1") == AUTO_DATA
    r.clock.advance(60)
    r.set(mot=False)
    assert o(r, "L1") == ORANGE_DATA
