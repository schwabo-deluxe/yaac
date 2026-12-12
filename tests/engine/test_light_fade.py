"""LIGHT_CTRL fading: per-direction times, steps mode (own brightness ramp), no false hand
detection during and after a ramp (FakeClock)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.light import LightCtrl
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

T0 = 100000.0
SCENES = [
    {"id": 1, "name": "Warm", "l": [{"bri": 60, "ct": 2700}]},
    {"id": 2, "name": "Low", "l": [{"bri": 10, "hs": [30, 100]}]},
    {"id": 3, "name": "Dim", "l": [{"bri": 30}]},
]
STEPS = {"fade_mode": "steps", "fade_up_s": 15, "fade_down_s": 6, "fade_step_s": 0.5}
ORANGE = {"on": True, "bri": 10.0, "mode": "hs", "ct": None, "hs": [30.0, 100.0], "rgb": None}
WARM = {"on": True, "bri": 60.0, "mode": "ct", "ct": 2700, "hs": None, "rgb": None}


def rig(params: dict[str, Any] | None = None, acts: bool = False) -> Rig:
    blocks: list[Any] = [
        ("scn", "IN_REAL"),
        ("act1", "IN_REAL"),
        (
            "l",
            "LIGHT_CTRL",
            {"circuits": 1, "scenes": SCENES, "fade_s": 2, "hand_settle_s": 10, **(params or {})},
        ),
    ]
    wires = ["scn.OUT>l.SCENE"]
    if acts:
        wires.append("act1.OUT>l.ACT1")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p, start=T0)
    r.set(scn=0)
    r.clock.advance(1)
    return r


def ovr_rig(params: dict[str, Any]) -> Rig:
    p = plan(
        [
            ("mot", "IN_BOOL"),
            ("st1", "IN_LIGHT"),
            (
                "l",
                "LIGHT_CTRL",
                {
                    "circuits": 1,
                    "scenes": SCENES,
                    "fade_s": 2,
                    "t_run_on_s": 60,
                    "pres_mode": "override",
                    "lux_on": 30,
                    **params,
                },
            ),
        ],
        ["mot.OUT>l.MOT", "st1.OUT>l.STATE1"],
    )
    r = Rig(p, start=T0)
    r.set(mot=False, st1=ORANGE)
    return r


def o(r: Rig, port: str) -> Any:
    return r.out("l", port)


def run(r: Rig, seconds: float, dt: float = 0.1) -> list[tuple[float, dict[str, Any]]]:
    """Advance in small steps; the distinct L1 values with the time since the call."""
    seen: list[tuple[float, dict[str, Any]]] = []
    t = 0.0
    while t < seconds - 1e-9:
        r.clock.advance(dt)
        t += dt
        d = o(r, "L1")
        if not seen or seen[-1][1] != d:
            seen.append((round(t, 2), d))
    return seen


def ramp(r: Rig, n: float, seconds: float = 30) -> list[tuple[float, dict[str, Any]]]:
    """Command scene ``n``; the data from that moment (time 0) on."""
    r.set(scn=n)
    first = (0.0, o(r, "L1"))
    return [first, *[x for x in run(r, seconds) if x[1] != first[1]]]


def ramp_from_now(r: Rig, seconds: float) -> list[tuple[float, dict[str, Any]]]:
    first = (0.0, o(r, "L1"))
    return [first, *[x for x in run(r, seconds) if x[1] != first[1]]]


def test_validation() -> None:
    assert LightCtrl.check_params({"fade_up_s": -1, "fade_down_s": 0, "fade_step_s": 0.2}) == []
    assert LightCtrl.check_params({"fade_mode": "steps", "fade_step_s": 5}) == []
    bad = LightCtrl.check_params(
        {"fade_mode": "x", "fade_up_s": -2, "fade_down_s": "a", "fade_step_s": 0.1}
    )
    assert len(bad) == 4
    assert LightCtrl.check_params({"fade_step_s": 6}) != []


def test_transition_mode_per_direction() -> None:
    r = rig({"fade_up_s": 20, "fade_down_s": 4})
    r.set(scn=1)
    assert o(r, "L1") == {"brightness_pct": 60, "color_temp_kelvin": 2700, "transition": 20}
    r.clock.advance(60)
    r.set(scn=3)  # 60 -> 30: down
    assert o(r, "L1") == {"brightness_pct": 30, "transition": 4}
    r.clock.advance(60)
    r.set(scn=0)
    assert o(r, "L1") == {"brightness_pct": 0, "transition": 4}
    r.clock.advance(60)
    r.set(scn=1)
    assert o(r, "L1")["transition"] == 20


def test_transition_mode_default_is_unchanged() -> None:
    r = rig()
    r.set(scn=1)
    assert o(r, "L1") == {"brightness_pct": 60, "color_temp_kelvin": 2700, "transition": 2}
    assert "fading" not in o(r, "STATUS")


def test_up_ramp_10_to_60_over_15s() -> None:
    r = rig(STEPS)
    r.set(scn=2)
    run(r, 20)
    assert o(r, "L1") == {"brightness_pct": 10, "hs_color": [30.0, 100.0]}
    seq = ramp(r, 1)
    assert "transition" not in str(seq)
    assert seq[0][1]["brightness_pct"] == 12  # 10 + 50/30, rounded, at the command
    assert "rgb_color" in seq[0][1]  # orange -> warm white: blended from the first step
    assert all({"brightness_pct", "rgb_color"} == set(d) for _, d in seq[:-1])
    vals = [d["brightness_pct"] for _, d in seq]
    assert vals == sorted(vals) and len(seq) == 30
    times = [t for t, _ in seq]
    assert all(abs((b - a) - 0.5) < 0.11 for a, b in zip(times, times[1:], strict=False))
    assert seq[-1][1] == {"brightness_pct": 60, "color_temp_kelvin": 2700}
    assert 14.0 <= seq[-1][0] <= 15.0
    assert "fading" not in o(r, "STATUS")


def test_status_fading_while_ramping() -> None:
    r = rig(STEPS)
    r.set(scn=1)
    r.clock.advance(3)
    assert o(r, "STATUS")["fading"] is True
    r.clock.advance(20)
    assert "fading" not in o(r, "STATUS")


def test_down_ramp_uses_down_time_and_off_at_end() -> None:
    r = rig(STEPS)
    r.set(scn=1)
    run(r, 30)
    seq = ramp(r, 0)
    assert all("color_temp_kelvin" not in d for _, d in seq)  # colour kept, not resent
    assert seq[-1][1] == {"brightness_pct": 0}
    assert all(d["brightness_pct"] > 0 for _, d in seq[:-1])
    assert 5.0 <= seq[-1][0] <= 6.0  # 6 s, not the 15 s of fading up
    vals = [d["brightness_pct"] for _, d in seq]
    assert vals == sorted(vals, reverse=True)


def test_bigger_steps_when_the_time_is_short() -> None:
    r = rig({**STEPS, "fade_up_s": 3})
    seq = ramp(r, 1, 10)
    assert len(seq) == 6  # 3 s / 0.5 s
    assert seq[-1][1]["brightness_pct"] == 60
    assert seq[1][1]["brightness_pct"] - seq[0][1]["brightness_pct"] == pytest.approx(10, abs=1)


def test_retarget_mid_ramp_continues_from_the_intermediate_value() -> None:
    r = rig(STEPS)
    r.set(scn=1)
    run(r, 7.5)
    mid = o(r, "L1")["brightness_pct"]
    assert 20 < mid < 45
    seq = ramp(r, 3)  # target 30
    vals = [d["brightness_pct"] for _, d in seq]
    assert abs(vals[0] - mid) <= 6
    assert vals[-1] == 30
    assert o(r, "L1") == {"brightness_pct": 30}


def test_no_false_hand_during_and_after_ramp_with_lagging_act() -> None:
    r = rig(STEPS, acts=True)
    r.set(act1=0.0)
    r.set(scn=1)
    hist: list[tuple[float, float]] = []
    t = 0.0
    while t < 45:  # ACT lags 3 s behind the commanded value
        r.clock.advance(0.5)
        t += 0.5
        hist.append((t, float(o(r, "L1")["brightness_pct"])))
        lagged = [b for tt, b in hist if tt <= t - 3]
        r.set(act1=lagged[-1] if lagged else 0.0)
        assert o(r, "SCENE") == 1.0, t
    assert o(r, "SCENE") == 1.0 and o(r, "L1")["brightness_pct"] == 60


def test_real_hand_change_after_ramp_is_still_detected() -> None:
    r = rig(STEPS, acts=True)
    r.set(act1=0.0)
    r.set(scn=1)
    run(r, 20)
    r.set(act1=60.0)
    r.clock.advance(30)
    assert o(r, "SCENE") == 1.0
    r.set(act1=25.0)
    r.clock.advance(20)
    assert o(r, "SCENE") == -1.0
    assert o(r, "L1") == {"brightness_pct": 25}


def test_start_value_from_act() -> None:
    r = rig(STEPS, acts=True)
    r.set(act1=40.0)
    r.clock.advance(30)
    r.set(scn=1)  # the lamp is at 40 %: ramp 40 -> 60
    assert 40 < o(r, "L1")["brightness_pct"] <= 42


def test_restore_after_override_uses_fade_down() -> None:
    r = ovr_rig({"fade_up_s": 15, "fade_down_s": 6})
    r.set(mot=True)
    assert o(r, "L1")["transition"] == 15 and o(r, "SCENE") == 1.0
    r.set(st1=WARM)
    r.clock.advance(120)
    r.set(mot=False)
    r.clock.advance(61)
    assert o(r, "SCENE") == -1.0
    assert o(r, "L1") == {"brightness_pct": 10, "hs_color": [30.0, 100.0], "transition": 6}


def test_restore_in_steps_mode_ramps_down_with_snapshot_colour() -> None:
    r = ovr_rig(STEPS)
    r.set(mot=True)
    run(r, 20)
    assert o(r, "L1")["brightness_pct"] == 60
    r.set(st1=WARM)
    r.set(mot=False)
    r.clock.advance(60)
    seq = ramp_from_now(r, 10)
    assert "rgb_color" in seq[0][1] and "hs_color" not in seq[0][1]  # blended WARM -> orange
    assert seq[-1][1] == {"brightness_pct": 10, "hs_color": [30.0, 100.0]}
    assert o(r, "SCENE") == -1.0


# -- colour blend ---------------------------------------------------------------------------
def st_rig(extra: list[dict[str, Any]], state: dict[str, Any], params: dict[str, Any]) -> Rig:
    scenes = [*extra, *[x for x in SCENES if x["id"] > len(extra)]]
    p = plan(
        [
            ("scn", "IN_REAL"),
            ("st1", "IN_LIGHT"),
            ("l", "LIGHT_CTRL", {"circuits": 1, "scenes": scenes, "hand_settle_s": 10, **params}),
        ],
        ["scn.OUT>l.SCENE", "st1.OUT>l.STATE1"],
    )
    assert validate(p) == []
    r = Rig(p, start=T0)
    r.set(scn=0, st1={"on": False, "bri": 0.0})
    r.clock.advance(60)
    r.state = state  # type: ignore[attr-defined]
    return r


def ct_state(k: int, bri: float = 60.0) -> dict[str, Any]:
    return {"on": True, "bri": bri, "mode": "ct", "ct": k, "hs": None, "rgb": None}


def hs_state(h: float, s: float, bri: float = 60.0) -> dict[str, Any]:
    return {"on": True, "bri": bri, "mode": "hs", "ct": None, "hs": [h, s], "rgb": None}


def test_ct_to_ct_blends_kelvin_every_step() -> None:
    sc = [{"id": 1, "name": "Cool", "l": [{"bri": 60, "ct": 5000}]}]
    r = st_rig(sc, ct_state(2000, 30), {**STEPS, "fade_up_s": 4})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 10)
    assert len(seq) == 8  # 4 s / 0.5 s
    ks = [d["color_temp_kelvin"] for _, d in seq]
    assert all("brightness_pct" in d for _, d in seq)
    assert ks[0] == 2375 and ks[-1] == 5000
    assert ks == sorted(ks) and len(set(ks)) == len(ks)
    assert ks[3] == 3500  # half way


def test_hs_to_hs_takes_the_shortest_hue_way() -> None:
    sc = [{"id": 1, "name": "A", "l": [{"bri": 60, "hs": [10, 100]}]}]
    r = st_rig(sc, hs_state(350, 100, 30), {**STEPS, "fade_up_s": 4})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 10)
    hues = [d["hs_color"][0] for _, d in seq]
    assert hues[3] == pytest.approx(0, abs=0.01) or hues[3] == pytest.approx(360, abs=0.01)
    assert hues[0] > 350 and hues[-1] == 10  # through 0, not through 180
    assert all(h >= 350 or h <= 10 for h in hues)
    assert seq[-1][1]["hs_color"] == [10.0, 100.0]


def test_ct_to_hs_uses_rgb_in_the_middle_and_exact_hs_at_the_end() -> None:
    r = st_rig(SCENES, ct_state(2700, 10), {**STEPS, "fade_up_s": 4})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 2, 10)
    mid = [d for _, d in seq[:-1]]
    assert mid and all("rgb_color" in d and len(d["rgb_color"]) == 3 for d in mid)
    assert all("hs_color" not in d and "color_temp_kelvin" not in d for d in mid)
    assert seq[-1][1] == {"brightness_pct": 10, "hs_color": [30.0, 100.0]}


def test_same_colour_keeps_the_old_behaviour() -> None:
    r = st_rig(SCENES, ct_state(2700, 10), {**STEPS, "fade_up_s": 4})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 10)  # colour unchanged: the colour goes with the first step only
    assert seq[0][1]["color_temp_kelvin"] == 2700
    assert all("color_temp_kelvin" not in d for _, d in seq[1:-1])


def test_retarget_mid_blend_continues_from_the_intermediate_colour() -> None:
    sc = [
        {"id": 1, "name": "Cool", "l": [{"bri": 60, "ct": 5000}]},
        {"id": 2, "name": "Warm", "l": [{"bri": 60, "ct": 2000}]},
    ]
    r = st_rig(sc, ct_state(2000, 30), STEPS)
    r.set(st1=r.state)  # type: ignore[attr-defined]
    r.set(scn=1)
    run(r, 7.5)
    mid = o(r, "L1")["color_temp_kelvin"]
    assert 2500 < mid < 4500
    seq = ramp(r, 2, 30)
    ks = [d["color_temp_kelvin"] for _, d in seq]
    assert abs(ks[0] - mid) <= 300
    assert ks == sorted(ks, reverse=True) and ks[-1] == 2000


def test_no_false_hand_during_a_colour_blend() -> None:
    r = st_rig(SCENES, hs_state(30, 100, 10), {**STEPS, "fade_up_s": 6})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    r.set(scn=1)
    t = 0.0
    while t < 30:
        r.clock.advance(0.5)
        t += 0.5
        assert o(r, "SCENE") == 1.0, t
    assert o(r, "L1") == {"brightness_pct": 60, "color_temp_kelvin": 2700}


def test_purple_to_2700k_finishes_within_fade_up() -> None:
    """The configured fade time wins: big colour distance, 0.5 s steps, 5 s up."""
    r = st_rig(SCENES, hs_state(272, 78, 20), {**STEPS, "fade_up_s": 5, "fade_down_s": 30})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 40)
    assert len(seq) <= 11, seq
    assert seq[-1][0] <= 5.0 + 1e-6
    assert seq[-1][1] == {"brightness_pct": 60, "color_temp_kelvin": 2700}


def test_purple_to_2700k_bright_start_uses_fade_down() -> None:
    r = st_rig(SCENES, hs_state(272, 78, 100), {**STEPS, "fade_up_s": 5, "fade_down_s": 30})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 60)
    assert len(seq) <= 61, seq
    assert seq[-1][0] <= 30.0 + 1e-6
    assert seq[-1][1] == {"brightness_pct": 60, "color_temp_kelvin": 2700}


def test_slow_fade_of_a_short_colour_distance_keeps_one_unit_steps() -> None:
    """Colour 20 RGB units apart, 30 s at 0.5 s: 1-unit steps fit, so no repeated values."""
    from custom_components.yaac.blocks.light_colour import rgb_distance

    sc = [{"id": 1, "name": "Cool", "l": [{"bri": 60, "ct": 2700}]}]
    r = st_rig(sc, ct_state(2600, 60), {**STEPS, "fade_up_s": 30, "fade_down_s": 30})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    dist = rgb_distance(("ct", 2600), ("ct", 2700))
    assert 0 < dist < 60
    seq = ramp(r, 1, 40)
    assert len(seq) <= dist + 1
    ks = [d["color_temp_kelvin"] for _, d in seq if "color_temp_kelvin" in d]
    assert ks == sorted(set(ks))
    assert seq[-1][1] == {"brightness_pct": 60, "color_temp_kelvin": 2700}


def test_equal_brightness_colour_change_on_presence_uses_fade_up() -> None:
    """Lamp 60 % purple, scene 60 % 2700 K: the session start fades with fade_up_s."""
    r = st_rig(SCENES, hs_state(272, 78, 60), {**STEPS, "fade_up_s": 5, "fade_down_s": 30})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    seq = ramp(r, 1, 40)
    assert seq[-1][0] <= 5.0 + 1e-6 and 2 < len(seq) <= 11, seq
    assert seq[-1][1] == {"brightness_pct": 60, "color_temp_kelvin": 2700}


def test_equal_brightness_colour_change_in_transition_mode_uses_fade_up() -> None:
    r = st_rig(SCENES, hs_state(272, 78, 60), {"fade_up_s": 5, "fade_down_s": 30})
    r.set(st1=r.state)  # type: ignore[attr-defined]
    r.set(scn=1)
    assert o(r, "L1")["transition"] == 5


def test_in_session_equal_brightness_colour_change_uses_fade_up() -> None:
    sc = [
        {"id": 1, "name": "Warm", "l": [{"bri": 60, "ct": 2700}]},
        {"id": 2, "name": "Cool", "l": [{"bri": 60, "ct": 5000}]},
    ]
    r = st_rig(sc, WARM, {"fade_up_s": 5, "fade_down_s": 30})
    r.set(st1=WARM)
    r.set(scn=1)
    r.clock.advance(60)
    r.set(scn=2)
    assert o(r, "L1")["transition"] == 5


def test_restore_with_equal_brightness_uses_fade_down() -> None:
    r = ovr_rig({"fade_up_s": 15, "fade_down_s": 6})
    r.set(st1=hs_state(272, 78, 60))
    r.set(mot=True)
    r.set(st1=WARM)
    r.clock.advance(120)
    r.set(mot=False)
    r.clock.advance(61)
    assert o(r, "SCENE") == -1.0
    assert o(r, "L1")["brightness_pct"] == 60 and o(r, "L1")["transition"] == 6
