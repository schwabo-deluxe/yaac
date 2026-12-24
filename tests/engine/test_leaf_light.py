"""Leaf names of the light blocks (debug view) and the neutral reason of an unwired scene manager."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from custom_components.yaac.blocks.leaf_names import leaf_format, leaf_name, value_labels
from custom_components.yaac.blocks.light_scene_mgr import _WHY, LightSceneMgr

from .helpers import Rig, plan

FIX = json.loads(
    (Path(__file__).parent / "fixtures" / "debug_leaves.json").read_text(encoding="utf-8")
)
TYPES = ("LAMP", "LIGHT_SCENE_MGR", "IN_LIGHT")
COLOUR = re.compile(r"(^|\.)(rgb|hs|rgbww|rgb_color|hs_color)\.\d$")


def _fixture_leaves() -> list[tuple[str, str, str]]:
    out = []
    for typ in TYPES:
        for key in FIX[typ]["leaves"]:
            port, _, path = key.partition(".")
            if not COLOUR.search(path):  # colour channels are named by the frontend
                out.append((typ, port, path))
    return out


@pytest.mark.parametrize(("typ", "port", "path"), _fixture_leaves())
def test_fixture_leaves_named_in_both_languages(typ: str, port: str, path: str) -> None:
    for lang in ("en", "de"):
        name = leaf_name(typ, port, path, lang)
        assert name, (typ, port, path, lang)
        assert "_" not in name and name == name.strip()
        assert 1 <= len(name.split()) <= 5, name


def test_brightness_names_say_what_they_are() -> None:
    de = {
        leaf_name("LAMP", "OUT", "brightness_pct", "de"),
        leaf_name("LAMP", "STATE", "bri", "de"),
        leaf_name("LAMP", "STATUS", "base.bri", "de"),
        leaf_name("LAMP", "LEARN", "level.bri", "de"),
    }
    assert len(de) == 4 and None not in de
    assert leaf_name("LAMP", "STATE", "bri", "de") == "Helligkeit Rückmeldung"
    assert leaf_name("LAMP", "LEARN", "level.bri", "de") == "Gelernte Helligkeit"
    assert leaf_format("LAMP", "STATUS", "base.bri") == "%"
    assert leaf_format("LAMP", "LEARN", "ts") == "ts"


def test_mode_and_source_codes_are_labelled() -> None:
    assert value_labels("LAMP", "STATE", "mode", "de")["ct"] == "Farbtemperatur"
    assert value_labels("IN_LIGHT", "OUT", "mode", "en")["onoff"] == "On / off only"
    assert value_labels("LIGHT_CTRL", "STATUS", "source", "de")["manual"] == "Hand"
    assert value_labels("LAMP", "LEARN", "source", "de") is None  # an id, never translated


def _rig(wired: bool) -> Rig:
    scenes = [
        {"id": 2, "name": "Cinema", "kind": "manual", "prio": 40, "lamps": {"a": {"bri": 10}}}
    ]
    blocks: list = [("m", "LIGHT_SCENE_MGR", {"scenes": scenes, "targets": []})]
    wires: list[str] = []
    if wired:
        blocks.insert(0, ("pres", "IN_BOOL"))
        wires.append("pres.OUT>m.PRES")
    r = Rig(plan(blocks, wires), start=1_000_000.0)
    if wired:
        r.set(pres=False)
    return r


def test_unwired_presence_gets_a_neutral_reason() -> None:
    blk = _rig(False).rt.blocks["m"]
    s = blk.debug_sample()
    assert s is not None
    st = s["state"]
    assert st["why"] == "idle" and st["pres_wired"] is False  # the code stays stable
    for lang in ("en", "de"):
        assert LightSceneMgr.debug_render(st, lang)["why_text"] == _WHY[lang]["idle_unwired"]
    assert _WHY["de"]["idle_unwired"] == "Keine Szene aktiv"


def test_wired_presence_keeps_nobody_there() -> None:
    blk = _rig(True).rt.blocks["m"]
    s = blk.debug_sample()
    assert s is not None
    assert s["state"]["why"] == "idle" and s["state"]["pres_wired"] is True
    assert LightSceneMgr.debug_render(s["state"], "de")["why_text"] == "Keine Szene: niemand da"


def test_unwired_why_output_text() -> None:
    assert _rig(False).out("m", "WHY") == "No scene active"
    assert _rig(True).out("m", "WHY") == "No scene: nobody there"
