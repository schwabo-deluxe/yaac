"""LIGHT_SCENE_MGR automation lanes: a time lamp entry ``{"lanes": {"bri": [...], "colour": [...]}}``
with own points per parameter (own times, clock points, segment shapes), merged into one curve per
window. Old ``curve`` entries keep working next to it. Pure core with explicit times plus an
end-to-end run with FakeClock."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm

from .test_light_scene_mgr import SCENES, lamp, owner
from .test_light_scene_yield import LAMP, T0
from .test_light_time_ext import DAY0, M0, at_ts, boot_ext, mgr_of


def lscene(lanes: dict[str, Any], anchor: str = "clock", **kw: Any) -> dict[str, Any]:
    return {"id": 1, "name": "T", "kind": "time", "anchor": anchor,
            "lamps": {LAMP: {"lanes": lanes}}, **kw}  # fmt: skip


def claim(logic: sm.MgrLogic, now: float, **ev: Any) -> dict[str, Any] | None:
    out = logic.step(sm.Ev(now=now, **ev))
    return out.claims[0] if out.claims else None


def chk(lanes: Any, anchor: str = "clock") -> list[str]:
    return sm.check_scenes([lscene(lanes, anchor)])


# -- checks ---------------------------------------------------------------------------------
def test_checks_of_lanes() -> None:
    bri = [{"t": 0, "bri": 10}, {"t": 60, "bri": 50}]
    col = [{"t": 20, "ct": 2000}, {"t": 30, "hs": [30, 80], "shape": "smooth"}]
    assert chk({"bri": bri}) == []
    assert chk({"bri": bri, "colour": col}) == []
    assert chk({"colour": col}) == []  # colour only: the lamp keeps its brightness
    assert chk({"bri": bri, "colour": [{"t": 0, "ct": 2700}]}) == []  # one point = constant
    assert chk({"bri": [{"t": 0, "bri": None}, {"t": 60, "bri": 50}]}) == []
    assert chk({"bri": [{"t": 0, "bri": 10}, {"at": "22:00", "bri": 5}]}, "sunset") == []
    assert chk({}) != []
    assert chk([]) != []
    assert chk({"bri": bri, "hue": col}) != []
    assert chk({"bri": [{"t": 0, "bri": 10}], "colour": [{"t": 0, "ct": 2700}]}) != []  # no span
    assert chk({"bri": [{"t": 60, "bri": 10}, {"t": 0, "bri": 50}]}) != []  # unsorted
    assert chk({"bri": [{"t": 0, "bri": 10, "shape": "wave"}, {"t": 60, "bri": 50}]}) != []
    assert chk({"bri": [{"t": 0, "bri": 10, "ct": 2000}, {"t": 60, "bri": 50}]}) != []
    assert chk({"bri": bri, "colour": [{"t": 0, "bri": 5, "ct": 2000}]}) != []
    assert chk({"bri": bri, "colour": [{"t": 0}]}) != []
    assert chk({"bri": bri, "colour": [{"t": 0, "ct": 5}]}) != []
    assert chk({"bri": [{"t": 0, "bri": 10}, {"t": 60, "bri": None}]}) != []  # null not first
    assert chk({"bri": [{"t": 0, "bri": "keep"}, {"t": 60, "bri": 50}]}) != []  # keep needs colour
    assert chk({"bri": [{"t": 0, "bri": 1}, {"at": "20:00", "bri": 1}]}, "trigger") != []
    assert chk({"bri": [{"t": 0, "bri": 120}, {"t": 60, "bri": 50}]}) != []


def test_a_bad_lanes_entry_is_not_parsed_and_old_curves_stay() -> None:
    sc = {"id": 1, "kind": "time", "lamps": {
        "old": {"curve": [{"t": 0, "bri": 10}, {"t": 60, "bri": 50}]},
        "short": {"from": {"bri": 10}, "to": {"bri": 50}, "duration": 60},
        "new": {"lanes": {"bri": [{"t": 0, "bri": 10}, {"t": 60, "bri": 50}]}},
        "bad": {"lanes": {"bri": [{"t": 0, "bri": 10}]}},
    }}  # fmt: skip
    got = sm.parse_scenes([sc])[1].lamps
    assert sorted(got) == ["new", "old", "short"]
    assert "lanes" not in got["old"] and "lanes" in got["new"]
    # the same brightness points give the same curve in both forms
    strip = [{k: v for k, v in p.items()} for p in got["new"]["curve"]]
    assert strip == got["old"]["curve"]


# -- merge ----------------------------------------------------------------------------------
def test_lanes_have_their_own_point_times() -> None:
    lanes = {
        "bri": [{"t": M0 - 60, "bri": 20}, {"t": M0 + 60, "bri": 60}],
        "colour": [{"t": M0 - 10, "ct": 2000}, {"t": M0 + 10, "ct": 3000}],
    }
    lg = mgr_of([lscene(lanes)])
    c = claim(lg, T0)
    assert c is not None and c["level"] == {"bri": 40.0, "ct": 2500}
    # before the first colour point the colour lane holds its first value, after the last its last
    assert claim(lg, T0 - 30 * 60)["level"] == {"bri": 30.0, "ct": 2000}  # type: ignore[index]
    assert claim(lg, T0 + 30 * 60)["level"] == {"bri": 50.0, "ct": 3000}  # type: ignore[index]
    assert claim(lg, T0 + 61 * 60) is None  # the last point of all lanes ends the window


def test_the_window_spans_the_earliest_to_the_latest_point_of_both_lanes() -> None:
    lanes = {
        "bri": [{"t": M0 - 10, "bri": 20}, {"t": M0 + 10, "bri": 60}],
        "colour": [{"t": M0 - 60, "ct": 2000}, {"t": M0 + 60, "ct": 3000}],
    }
    lg = mgr_of([lscene(lanes)])
    assert claim(lg, T0 - 61 * 60) is None
    assert claim(lg, T0 - 30 * 60)["level"] == {"bri": 20.0, "ct": 2240}  # type: ignore[index]
    assert claim(lg, T0 + 30 * 60)["level"] == {"bri": 60.0, "ct": 2760}  # type: ignore[index]


def test_colour_lane_alone_is_colour_only() -> None:
    lanes = {"colour": [{"t": M0 - 30, "rgb": [255, 100, 0]}, {"t": M0 + 30, "rgb": [255, 0, 0]}]}
    lg = mgr_of([lscene(lanes)])
    c = claim(lg, T0)
    assert c is not None and c["keep_bri"] is True
    assert "bri" not in c["level"] and c["level"]["rgb"] == [255, 50, 0]


def test_keep_points_in_the_brightness_lane_make_colour_only_segments() -> None:
    lanes = {
        "bri": [
            {"t": M0 - 30, "bri": "keep"},
            {"t": M0 + 30, "bri": 40},
            {"t": M0 + 90, "bri": 10},
        ],
        "colour": [{"t": M0, "ct": 2700}],
    }
    lg = mgr_of([lscene(lanes)])
    c = claim(lg, T0)
    assert c is not None and c["keep_bri"] is True and c["level"] == {"ct": 2700}
    c = claim(lg, T0 + 60 * 60)
    assert c is not None and "keep_bri" not in c and c["level"] == {"bri": 25.0, "ct": 2700}


def test_hold_shape_stays_and_jumps_at_the_next_point() -> None:
    lanes = {"bri": [{"t": M0 - 30, "bri": 20, "shape": "hold"}, {"t": M0 + 30, "bri": 60},
                     {"t": M0 + 90, "bri": 60}]}  # fmt: skip
    lg = mgr_of([lscene(lanes)])
    assert claim(lg, T0)["level"]["bri"] == 20.0  # type: ignore[index]
    assert claim(lg, T0 + 29 * 60 + 59)["level"]["bri"] == 20.0  # type: ignore[index]
    assert claim(lg, T0 + 30 * 60)["level"]["bri"] == 60.0  # type: ignore[index]
    pts = sm.parse_scenes([lscene(lanes)])[1].lamps[LAMP]["curve"]
    assert [(p["t"] - M0, p["level"]["bri"]) for p in pts] == [
        (-30, 20.0), (30, 20.0), (30, 60.0), (90, 60.0)]  # fmt: skip


def test_shaped_segments_follow_their_shape() -> None:
    def mid(shape: str, at_min: float) -> float:
        lanes = {"bri": [{"t": M0 - 40, "bri": 0, "shape": shape}, {"t": M0 + 40, "bri": 100}]}
        return claim(mgr_of([lscene(lanes)]), T0 + at_min * 60)["level"]["bri"]  # type: ignore[index]

    assert mid("linear", -20) == 25.0
    assert mid("ease_in", -20) == 6.0  # 0.25 ** 2 = 6.25 %
    assert mid("ease_out", -20) == 44.0  # 1 - 0.75 ** 2 = 43.75 %
    assert mid("smooth", -20) == 16.0  # 0.25 ** 2 * (3 - 0.5) = 15.6 %
    assert mid("smooth", 0) == 50.0
    assert sm.shape_f("hold", 0.4) == 0.4 and sm.shape_f(None, 0.4) == 0.4
    # between the 8 linear pieces the curve stays close to the shape
    assert abs(mid("ease_in", -15) - 100 * (25 / 80) ** 2) <= 1.0


def test_colour_lane_shape_and_blend_between_modes() -> None:
    lanes = {
        "bri": [{"t": M0 - 30, "bri": 50}, {"t": M0 + 30, "bri": 50}],
        "colour": [{"t": M0 - 30, "ct": 2000, "shape": "hold"}, {"t": M0 + 10, "hs": [0, 100]},
                   {"t": M0 + 30, "hs": [60, 100]}],
    }  # fmt: skip
    lg = mgr_of([lscene(lanes)])
    assert claim(lg, T0)["level"] == {"bri": 50.0, "ct": 2000}  # type: ignore[index]
    assert claim(lg, T0 + 20 * 60)["level"] == {"bri": 50.0, "hs": [30.0, 100.0]}  # type: ignore[index]


def test_start_from_current_in_the_brightness_lane() -> None:
    lanes = {
        "bri": [{"t": M0 - 10, "bri": None}, {"t": M0 + 20, "bri": 5}, {"t": M0 + 60, "bri": 0}],
        "colour": [{"t": M0 - 5, "ct": 2000}, {"t": M0 + 20, "ct": 2400}],
    }
    lg = mgr_of([lscene(lanes)])
    c = claim(lg, T0)
    # one claim with the level of the next brightness point and a fade over the segment
    assert c is not None and c["level"] == {"bri": 5.0, "ct": 2400} and c["up_s"] == 30 * 60.0
    pts = sm.parse_scenes([lscene(lanes)])[1].lamps[LAMP]["curve"]
    assert pts[0] == {"t": M0 - 10, "level": {}, "cur": True} and pts[1]["t"] == M0 + 20


def test_clock_point_in_one_lane_is_resolved_per_day() -> None:
    lanes = {
        "bri": [{"t": 0, "bri": 10}, {"at": "22:00", "bri": 50}],
        "colour": [{"t": 0, "ct": 2000}, {"t": 120, "ct": 3000}],
    }
    lg = mgr_of([lscene(lanes, "sunset")])
    # sunset 18:00: at 19:00 the brightness is 60 of 240 min in, the colour 60 of 120
    assert claim(lg, at_ts(19), sunset=18.0)["level"] == {"bri": 20.0, "ct": 2500}  # type: ignore[index]
    # sunset 20:00: at 21:00 the brightness is 60 of 120 min in
    assert claim(lg, at_ts(21), sunset=20.0)["level"] == {"bri": 30.0, "ct": 2500}  # type: ignore[index]
    assert claim(lg, at_ts(22), sunset=20.0) is None  # both lanes end at 22:00
    merged = sm.merge_lanes(sm.parse_scenes([lscene(lanes, "sunset")])[1].lamps[LAMP]["lanes"],
                            DAY0, at_ts(18))  # fmt: skip
    assert [p["t"] for p in merged] == [0.0, 120.0, 240.0]


def test_hand_change_is_learned_into_a_lanes_entry_and_bound_to_it() -> None:
    lanes = {"bri": [{"t": M0 - 60, "bri": 40}, {"t": M0 + 60, "bri": 40}],
             "colour": [{"t": M0, "ct": 2700}]}  # fmt: skip
    lg = mgr_of([lscene(lanes)], learn=True)
    assert claim(lg, T0)["level"] == {"bri": 40.0, "ct": 2700}  # type: ignore[index]
    learn = {"lamp": LAMP, "scene": 1, "level": {"bri": 20.0, "ct": 3000}, "kind": "time"}
    out = lg.step(sm.Ev(now=T0 + 60, learn=[learn]))
    assert out.claims[0]["level"] == {"bri": 20.0, "ct": 3000} and out.claims[0]["follow"] is True
    st = lg.get_state()
    changed = {**lanes, "colour": [{"t": M0, "ct": 2600}]}
    lg2 = mgr_of([lscene(changed)], learn=True)
    lg2.set_state(st)
    assert claim(lg2, T0 + 24 * 3600)["level"] == {"bri": 40.0, "ct": 2600}  # type: ignore[index]


# -- end to end -----------------------------------------------------------------------------
def test_lanes_scene_end_to_end_next_to_an_old_curve() -> None:
    sc = [*SCENES, {"id": 4, "name": "E", "kind": "time", "lamps": {
        "a": {"lanes": {"bri": [{"t": M0, "bri": 20, "shape": "hold"}, {"t": M0 + 30, "bri": 60},
                                {"t": M0 + 90, "bri": 60}],
                        "colour": [{"t": M0 + 10, "ct": 2000}, {"t": M0 + 50, "ct": 3000}]}},
        "c": {"curve": [{"t": M0, "bri": 10, "ct": 2200}, {"t": M0 + 90, "bri": 10, "ct": 2200}]},
    }}]  # fmt: skip
    mgr, io, clock = boot_ext(sc)
    clock.advance(5 * 60)
    a = lamp(mgr, "a")
    assert a["brightness_pct"] == 20 and a["color_temp_kelvin"] == 2000
    assert lamp(mgr, "c")["brightness_pct"] == 10 and owner(mgr, "a") == "room/m:4"
    clock.advance(26 * 60)  # past the jump, 21 of 40 minutes into the colour segment
    a = lamp(mgr, "a")
    assert a["brightness_pct"] == 60 and 2480 <= a["color_temp_kelvin"] <= 2560
    clock.advance(40 * 60)
    assert lamp(mgr, "a")["color_temp_kelvin"] == 3000
    clock.advance(30 * 60)  # the window is over
    assert owner(mgr, "a") == ""
