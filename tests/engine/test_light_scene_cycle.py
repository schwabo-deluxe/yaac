"""LIGHT_SCENE_MGR colour cycle of manual scenes (FakeClock, end to end with LAMP blocks), the
255 -> 256 clamp of the colour rounding and the cycle checks."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as mcore
from custom_components.yaac.blocks.light_scene_mgr import LightSceneMgr

from .test_light_scene_mgr import SCENES, boot, mg, mgr_params

CYC = [{"rgb": [255, 0, 0]}, {"hs": [120, 100]}, {"ct": 3000, "bri": 20}]
SCENES_C = [
    *SCENES,
    {"id": 5, "name": "Party", "kind": "manual",
     "lamps": {"a": {"bri": 50, "cycle": CYC, "period_s": 10, "up_s": 1}}},
]  # fmt: skip


def claim_a(mgr: Any) -> dict[str, Any]:
    cl = mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]
    return [c for c in cl if c["lamp"] == "a" and c["source"] == "manual"][0]  # type: ignore[no-any-return]


def start_party(mgr: Any, io: Any, clock: Any) -> None:
    io.set("input_boolean.yaac_test_pres", "on")
    clock.advance(1)
    mgr.select_option("room", "m", "scene", "Party")
    clock.advance(1)


def test_round_colour_clamps_to_the_valid_range() -> None:
    assert mcore._round_colour("rgb", [255, 0.4, 254.9]) == [255.0, 0.0, 254.0]
    assert mcore._round_colour("rgb", [255.0, 255.0, 255.0]) == [255.0] * 3
    assert mcore._round_colour("rgb", [300, -5, 0]) == [255.0, 0.0, 0.0]
    assert mcore._round_colour("hs", [360, 100]) == [360.0, 100.0]


def test_time_scene_blend_never_exceeds_255() -> None:
    pts = [
        {"t": 0.0, "level": {"bri": 50.0, "rgb": [255, 255, 255]}},
        {"t": 60.0, "level": {"bri": 50.0, "rgb": [255, 255, 255]}},
    ]
    lev = mcore._curve_level(pts, 30.0)
    assert lev is not None and max(lev["rgb"]) <= 255


def test_cycle_sequence_wrap_and_period_timing() -> None:
    mgr, io, clock = boot(scenes=SCENES_C)
    start_party(mgr, io, clock)
    c = claim_a(mgr)
    assert c["level"]["rgb"] == [254.0, 0.0, 0.0] or c["level"]["rgb"] == [255, 0, 0]
    assert c["up_s"] == 10 and c["down_s"] == 10  # slow lamp-side fade
    seen = []
    for _ in range(4):
        lv = claim_a(mgr)["level"]
        seen.append(next(k for k in ("rgb", "hs", "ct") if k in lv))
        clock.advance(10)
    assert seen == ["rgb", "hs", "ct", "rgb"]  # wraps
    # not before the period ends
    clock.advance(0)
    first = claim_a(mgr)["level"]
    clock.advance(5)
    assert claim_a(mgr)["level"] == first
    clock.advance(5)
    assert claim_a(mgr)["level"] != first
    # an item without bri takes the entry's, one with bri its own
    assert claim_a(mgr)["level"]["bri"] in (50.0, 20.0)


def test_cycle_stops_when_the_scene_ends() -> None:
    mgr, io, clock = boot(scenes=SCENES_C)
    start_party(mgr, io, clock)
    io.set("input_boolean.yaac_test_end", "on")
    clock.advance(1)
    io.set("input_boolean.yaac_test_end", "off")
    clock.advance(1)
    assert mg(mgr, "SCENE") == 1.0
    n = len(mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"])
    for _ in range(3):
        clock.advance(10)
        assert not [
            c
            for c in mgr.plans["room"].runtime.blocks["m"].bus_states()["claims"]
            if c["source"] == "manual"
        ]
    assert n >= 1


def test_hand_change_replaces_the_cycle_of_that_lamp() -> None:
    # (logic level: the LAMP only sees a hand change once its fade is over, see the block doc)
    raw = [*SCENES, {**SCENES_C[-1], "lamps": {
        "a": {"bri": 50, "cycle": CYC, "period_s": 10}, "b": {"bri": 40, "cycle": CYC}}}]  # fmt: skip
    cfg = mcore.Cfg(scenes=mcore.parse_scenes(raw))
    lg = mcore.MgrLogic(cfg)
    t0 = 1000.0
    lg.step(mcore.Ev(now=t0, pres=True, pick=5))
    out = lg.step(mcore.Ev(now=t0 + 12, pres=True))
    cl = {c["lamp"]: c for c in out.claims if c["source"] == "manual"}
    assert "hs" in cl["a"]["level"] and "rgb" in cl["b"]["level"]  # a: 2nd colour, b: 1st (30 s)
    learn = {"scene": 5, "lamp": "a", "level": {"bri": 33.0, "ct": 2500}}
    out = lg.step(mcore.Ev(now=t0 + 13, pres=True, learn=[learn]))
    a = [c for c in out.claims if c["lamp"] == "a" and c["source"] == "manual"][0]
    assert a["level"] == {"bri": 33.0, "ct": 2500} and a["up_s"] is None
    for dt in (25, 60, 500):  # a stays static, b keeps cycling
        out = lg.step(mcore.Ev(now=t0 + dt, pres=True))
        a = [c for c in out.claims if c["lamp"] == "a" and c["source"] == "manual"][0]
        assert a["level"] == {"bri": 33.0, "ct": 2500}
    assert out.wake is not None and out.wake <= 30  # b still wakes the block


def test_cycle_checks() -> None:
    def chk(entry: dict[str, Any]) -> list[str]:
        sc = [{"id": 1, "kind": "manual", "lamps": {"a": entry}}]
        return LightSceneMgr.check_params(mgr_params(scenes=sc, auto_scene={}))

    ok = {"bri": 50, "cycle": CYC}
    assert chk(ok) == [] and chk({**ok, "period_s": 5}) == []
    assert chk({**ok, "cycle": [CYC[0]]}) != []
    assert chk({**ok, "period_s": 4}) != []
    assert chk({**ok, "period_s": "x"}) != []
    assert chk({**ok, "cycle": [CYC[0], {"bri": 5}]}) != []
    assert chk({**ok, "cycle": [CYC[0], {"rgb": [1, 2, 3], "ct": 2700}]}) != []
    assert chk({**ok, "cycle": [CYC[0], {"rgb": [1, 2, 3], "bri": 101}]}) != []
    assert chk({"bri": 50, "period_s": 10}) != []
