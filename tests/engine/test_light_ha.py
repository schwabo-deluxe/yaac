"""LIGHT_CTRL as Home Assistant entities: the scene select and the switch "light automatic"
(FakeClock, no Home Assistant)."""

from __future__ import annotations

from custom_components.yaac.blocks.light import LightCtrl
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig
from .test_light_ctrl import SCENES, bri, idle, o, rig
from .test_manager import setup


def pick(r: Rig, option: str, n: int = 1) -> None:
    b = r.rt.blocks["l"]
    b.select_apply("scene", option)  # type: ignore[attr-defined]
    r.rt.set_hidden("l", "_select", n)


def test_select_specs_scenes_and_off() -> None:
    (sel,) = LightCtrl.select_specs({"scenes": SCENES})
    assert (sel.key, sel.name) == ("scene", "Light scene")
    assert sel.options == ("Off", "Bright", "Night", "Dim")
    (sel,) = LightCtrl.select_specs({"scenes": SCENES, "lang": "de", "title": "Küche"})
    assert sel.name == "Küche" and sel.options[0] == "Aus"
    twice = [{"id": 1, "name": "A", "l": []}, {"id": 2, "name": "A", "l": []}]
    assert LightCtrl.select_specs({"scenes": twice})[0].options == ("Off", "A (1)", "A (2)")


def test_select_chooses_a_scene_as_manual_command() -> None:
    r = idle(rig())
    b = r.rt.blocks["l"]
    assert b.select_current("scene") == "Off"  # type: ignore[attr-defined]
    pick(r, "Dim")
    assert o(r, "SCENE") == 3.0 and bri(r) == 30
    assert b.select_current("scene") == "Dim"  # type: ignore[attr-defined]
    assert b.select_attributes("scene") == {"scene": 3, "automatic": True}  # type: ignore[attr-defined]
    pick(r, "Off", 2)
    assert o(r, "SCENE") == 0.0 and bri(r) == 0
    assert b.select_current("scene") == "Off"  # type: ignore[attr-defined]
    pick(r, "nope", 3)
    assert o(r, "SCENE") == 0.0


def test_switch_light_automatic_maps_to_en() -> None:
    r = idle(rig())
    r.set(pres=True)
    assert o(r, "ON") is True
    r.set(pres=False)
    assert o(r, "ON") is False
    r.rt.set_hidden("l", "_ha", {"auto": False})
    r.set(pres=True)
    assert o(r, "ON") is False and "off" in o(r, "WHY").lower()
    r.rt.set_hidden("l", "_ha", {"auto": True})
    assert o(r, "ON") is True


def test_switch_state_is_retained() -> None:
    r = idle(rig())
    r.rt.set_hidden("l", "_ha", {"auto": False})
    state = r.rt.blocks["l"].get_state()  # type: ignore[attr-defined]
    assert state["ha_auto"] is False
    b = LightCtrl("l", {"scenes": SCENES})
    b.set_state(state)
    assert b.ha_auto is False
    assert "ha_auto" not in rig().rt.blocks["l"].get_state()  # type: ignore[attr-defined]


def _light_plan(**params: object) -> dict[str, object]:
    return {
        "id": "room",
        "name": "Living room",
        "enabled": True,
        "blocks": [
            {"id": "l", "type": "LIGHT_CTRL", "params": {"circuits": 2, "scenes": SCENES, **params}}
        ],
        "wires": [],
    }


def test_manager_entities_and_expose_off() -> None:
    mgr: Manager
    mgr, _, clock, _ = setup()
    clock.advance(1_000_000.0)
    mgr.load([_light_plan()])
    mgr.start()
    (sel,) = mgr.select_controls()
    assert sel["key"] == "room.l.select_scene" and sel["name"] == "Living room Light scene"
    assert sel["options"] == ["Off", "Bright", "Night", "Dim"]
    (sw,) = [c for c in mgr.central_controls() if c["port"] == "light_auto"]
    assert (sw["type"], sw["name"], sw["key"]) == (
        "SWITCH",
        "Living room",
        "room.l.central_light_auto",
    )
    assert mgr.central_state("room", "l", "light_auto") is True
    mgr.select_option("room", "l", "scene", "Dim")
    assert mgr.select_state("room", "l", "scene") == "Dim"
    mgr.central_set("room", "l", "light_auto", False)
    assert mgr.central_state("room", "l", "light_auto") is False
    assert mgr.select_attributes("room", "l", "scene")["automatic"] is False
    mgr.load([_light_plan(expose=False, title="Lamp")])
    mgr.start()
    assert mgr.select_controls() == []
    assert [c for c in mgr.central_controls() if c["port"] == "light_auto"] == []
    mgr.load([_light_plan(title="Lamp")])
    mgr.start()
    assert mgr.select_controls()[0]["name"] == "Lamp"
