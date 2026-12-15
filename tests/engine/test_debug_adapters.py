"""Debug adapters: ``debug_sample`` of LAMP, LIGHT_SCENE_MGR, BLINDS and HAND_OVERRIDE (shape,
fields ⊂ ``debug_fields``, events drained once), the BLINDS layer order and ``debug_render``
(same texts as the block's WHY output)."""

from __future__ import annotations

import json
from typing import Any

import pytest

from custom_components.yaac.blocks.blind import Blinds
from custom_components.yaac.blocks.climate import HandOverride
from custom_components.yaac.blocks.lamp import _WHY as LAMP_WHY
from custom_components.yaac.blocks.lamp import Lamp
from custom_components.yaac.blocks.light_scene_mgr import _WHY as LSM_WHY
from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr
from custom_components.yaac.engine.trace import _field_meta

from .helpers import Rig, plan
from .test_blinds import CFG, FACADE, TWO, blinds, env, run
from .test_hand_override import hand
from .test_hand_override import rig as ho_rig
from .test_lamp import bus, claim, light
from .test_lamp import rig as lamp_rig


def check_fields(cls: Any, sample: dict[str, Any]) -> None:
    """Every field of a sample has a meta, with a kind, a group and an English label."""
    assert set(sample) >= {"fields", "state", "events"}
    for name in sample["fields"]:
        fm = _field_meta(cls.debug_fields, name)
        assert fm.get("kind") in ("line", "lane", "colour", "marker"), name
        assert fm.get("group") and fm.get("label"), name
    json.dumps(sample["state"])  # plain JSON


def test_every_adapter_declares_kind_and_fields() -> None:
    for cls, kind in (
        (Lamp, "lamp"), (LightSceneMgr, "scene_mgr"), (Blinds, "blinds"),
        (HandOverride, "hand_override"),
    ):  # fmt: skip
        assert cls.debug_kind == kind and cls.debug_fields
        assert callable(cls.debug_render)


# -- LAMP --------------------------------------------------------------------------------------
def test_lamp_sample_fields_state_and_events() -> None:
    r = lamp_rig()
    blk = r.rt.blocks["l"]
    assert blk.debug_sample() is not None  # after the start run: nothing owned
    bus(r, claim(up_s=0, bri=60, ct=2700))
    s = blk.debug_sample()
    assert s is not None
    check_fields(Lamp, s)
    f = s["fields"]
    assert f["cmd_bri"] == 60 and f["cmd_col"] == ["ct", 2700] and f["owner"] == "p/m:1"
    assert f["act_bri"] == 40 and f["act_col"] == ["ct", 2400]  # the read-back (IN_LIGHT)
    assert f["hand"] is False and f["lock"] is False
    st = s["state"]
    assert st["owner"] == "p/m:1" and st["why"] == "claim" and st["owned"] is True
    assert st["claims"][0]["state"] == "win" and st["base"] is not None
    bus(r, claim(up_s=0, bri=60, ct=2700), lock=True)
    s = blk.debug_sample()
    assert s is not None and s["fields"]["lock"] is True and s["state"]["lock"] is True
    assert [c["state"] for c in s["state"]["claims"]] == ["win", "overridden"]


def test_lamp_learn_event_is_queued_and_drained_once() -> None:
    r = lamp_rig({"hand_settle_s": 1})
    blk = r.rt.blocks["l"]
    bus(r, claim(up_s=0, bri=60, ct=2700))
    r.clock.advance(15)
    r.set(st=light(20, ct=2700))  # a hand change at the lamp
    r.clock.advance(20)
    s = blk.debug_sample(drain=False)
    assert s is not None and s["fields"]["hand"] is True
    kinds = [e["kind"] for e in s["events"]]
    assert kinds == ["learn"] and s["events"][0]["scene"] == 1
    again = blk.debug_sample()  # drains
    assert again is not None and len(again["events"]) == 1
    final = blk.debug_sample()
    assert final is not None and final["events"] == []


def test_lamp_render_matches_the_why_texts() -> None:
    for lang in ("en", "de"):
        st = {"why": "claim", "args": {"claim": "p/m:1", "prio": 50.0}}
        want = LAMP_WHY[lang]["claim"].format(claim="p/m:1", prio=50.0)
        assert Lamp.debug_render(st, lang)["why_text"] == want
        assert (
            Lamp.debug_render({"why": "lock", "args": {}}, lang)["why_text"]
            == LAMP_WHY[lang]["lock"]
        )
    assert (
        Lamp.debug_render({"why": "hand", "args": {}}, "xx")["why_text"] == LAMP_WHY["en"]["hand"]
    )
    # the block's own WHY output uses the same table
    r = lamp_rig({"lang": "de"})
    bus(r, claim(up_s=0, bri=60))
    st = r.rt.blocks["l"].debug_sample()["state"]  # type: ignore[index]
    assert r.out("l", "WHY") == Lamp.debug_render(st, "de")["why_text"]


# -- LIGHT_SCENE_MGR ----------------------------------------------------------------------------
def lsm_rig() -> Rig:
    scenes = [
        {"id": 1, "name": "Motion", "kind": "auto", "lamps": {"a": {"bri": 60}}},
        {"id": 2, "name": "Cinema", "kind": "manual", "prio": 40, "lamps": {"a": {"bri": 10}}},
    ]
    p = plan(
        [
            ("pres", "IN_BOOL"),
            ("lux", "IN_REAL"),
            (
                "m",
                "LIGHT_SCENE_MGR",
                {
                    "scenes": scenes,
                    "targets": [],
                    "t_run_on_s": 5,
                    "auto_scene": {"present": 1, "sleep": 0, "guests": 1, "away": 0, "vacation": 0},
                },
            ),
        ],
        ["pres.OUT>m.PRES", "lux.OUT>m.LUX"],
    )
    r = Rig(p, start=1_000_000.0)
    r.set(pres=False, lux=12.0)
    return r


def test_scene_mgr_sample() -> None:
    r = lsm_rig()
    blk = r.rt.blocks["m"]
    r.set(pres=True)
    s = blk.debug_sample()
    assert s is not None
    check_fields(LightSceneMgr, s)
    f = s["fields"]
    assert f["pres"] is True and f["lux"] == 12.0 and f["scene"] == "Motion" and f["auto"] is True
    assert f["present"] is True and f["en"] is True and f["house"] is not None
    st = s["state"]
    assert st["scene"] == 1 and st["scene_name"] == "Motion" and st["auto"] == 1
    # the scene table and the time scenes only in ``current`` (not stored in every state row)
    assert "scenes" not in st and "time" not in st
    assert s["current"]["time"] == {}
    assert s["current"]["scenes"]["2"] == {"name": "Cinema", "kind": "manual", "prio": 40.0}
    for lang in ("en", "de"):
        assert LightSceneMgr.debug_render(st, lang)["why_text"] == LSM_WHY[lang]["auto_on"].format(
            scene="Motion"
        )


def test_scene_mgr_learn_cleared_event() -> None:
    r = lsm_rig()
    blk = r.rt.blocks["m"]
    blk.request_clear_learned()  # type: ignore[attr-defined]
    r.rt._run({"m"})
    assert blk.debug_sample(drain=False) is not None  # peeking leaves the queue
    s = blk.debug_sample()
    assert s is not None
    # nothing was learned yet, so nothing is reported as cleared
    assert [e["kind"] for e in s["events"]] == []


# -- BLINDS ---------------------------------------------------------------------------------------
def test_blinds_layer_order() -> None:
    layer = Blinds._layer
    base = {k: False for k in ("hand", "ice", "frost", "rain", "wind", "privacy_hand", "privacy",
                               "cinema", "shade", "lit")}  # fmt: skip
    assert layer(base) == "auto"
    chain = ["lit", "shade", "cinema", "privacy", "privacy_hand", "wind", "hand"]
    o = dict(base)
    seen = []
    for key in chain:
        o[key] = True
        seen.append(layer(o))
    assert seen == ["lit", "shade", "cinema", "privacy", "privacy_hand", "protect", "hand"]
    for key in ("ice", "frost", "rain", "wind"):
        assert layer({**base, key: True, "privacy": True, "shade": True}) == "protect"
    assert Blinds.LAYERS == ("hand", "protect", "privacy_hand", "privacy", "cinema", "shade",
                             "lit", "auto")  # fmt: skip


def test_blinds_sample_per_cover() -> None:
    from custom_components.yaac.engine.clock import FakeClock

    clock = FakeClock(1_800_000_000.0)
    blk = blinds(clock, blinds=TWO)
    assert blk.debug_sample() is None  # before the first run
    out = run(blk, env=env(), facade=FACADE, cfg=CFG)
    assert "why_links" in out["status"]
    s = blk.debug_sample()
    assert s is not None
    check_fields(Blinds, s)
    assert {"links.pos", "links.tilt", "links.layer", "rechts.layer", "profile"} <= set(s["fields"])
    cov = s["state"]["covers"]
    assert set(cov) == {"links", "rechts"}
    assert set(cov["links"]) == {"pos", "tilt", "layer", "why", "flags"}
    assert set(cov["links"]["flags"]) == {
        "shade", "privacy", "privacy_hand", "cinema", "wind", "rain", "frost", "ice", "hand",
        "lit", "push", "ask_auto", "tilted",
    }  # fmt: skip
    assert s["state"]["profile"] == 0 and s["events"] == []
    assert cov["links"]["layer"] == s["fields"]["links.layer"]
    assert cov["links"]["why"] == out["status"]["why_links"]


# -- HAND_OVERRIDE ----------------------------------------------------------------------------------
def test_hand_override_phases() -> None:
    r = ho_rig()
    blk = r.rt.blocks["ho"]
    s = blk.debug_sample()
    assert s is not None
    check_fields(HandOverride, s)
    assert s["state"]["phase"] == "auto" and s["fields"]["hand"] is False
    assert s["fields"]["auto"] == 21.0 and s["fields"]["out"] == 21.0 and s["fields"]["dev"] == 0.0
    r.set(act=23.0)
    r.clock.advance(300)
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] == "deviating" and s["state"]["since"] is not None
    assert s["fields"]["dev"] == pytest.approx(2.0)
    r.clock.advance(700)
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] == "paused" and s["fields"]["hand"] is True
    assert s["state"]["until"] == pytest.approx(s["state"]["since"] + 14400)
    r.set(fr=True)
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] == "frozen" and s["fields"]["frozen"] is True
    r.set(fr=False)
    r.set(en=False)
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] == "off"
    r2 = ho_rig()
    hand(r2)
    assert r2.rt.blocks["ho"].debug_sample()["state"]["phase"] == "paused"  # type: ignore[index]
    r2.set(rst=True, act=21.0)
    s = r2.rt.blocks["ho"].debug_sample()
    assert s is not None and s["state"]["phase"] == "auto" and s["state"]["reason"] == "reset"


def test_hand_override_reason_after_a_timeout() -> None:
    r = ho_rig({"t_pause_s": 600, "t_stable_s": 10})
    hand(r, 25.0)
    blk = r.rt.blocks["ho"]
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] == "paused"
    r.set(act=21.0)
    r.clock.advance(700)
    s = blk.debug_sample()
    assert s is not None and s["state"]["phase"] in ("auto", "deviating")
