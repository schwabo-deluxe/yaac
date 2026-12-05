"""BLINDS block: equivalence with the blind template (PY reference code), the group status, the
"shade now" latch, dark detection, push, per-blind sensors, retain and plan validation (FakeClock,
no HA)."""

from __future__ import annotations

import copy
import math
import random
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks.blind import NOW_OVERRIDE, Blinds, blind_problems
from custom_components.yaac.blocks.blind_core import DEFAULTS
from custom_components.yaac.blocks.blind_texts import TEXTS, texts_for
from custom_components.yaac.blocks.code import PY
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import CodePolicy

from .helpers import Rig, plan
from .test_builtin_snippets import BERLIN, at, berlin  # noqa: F401 - fixture

REFERENCE = (Path(__file__).parent / "fixtures" / "blind_template.py.txt").read_text("utf-8")

# the blind settings of the living room (two-way 80 mm slats)
# keep_hand_on_shade_end off: the PY reference template ends a manual position at both switch points
CFG = {"t_max_min": 16.0, "t_room_min": 23.0, "tilt_shade": 50.0, "keep_hand_on_shade_end": False}
OUT_KEYS = ("pos", "tilt", "shade", "privacy", "wind", "hand", "lit", "why", "tilted")
INS = (
    ("env", "DATA"), ("facade", "DATA"), ("cfg", "DATA"), ("door", "BOOL"), ("pos_now", "REAL"),
    ("auto", "BOOL"), ("close", "BOOL"), ("window", "REAL"), ("override", "DATA"), ("texts", "DATA"),
)  # fmt: skip
OUTS = (
    ("pos", "REAL"), ("tilt", "REAL"), ("push", "DATA"), ("shade", "BOOL"), ("privacy", "BOOL"),
    ("wind", "BOOL"), ("hand", "BOOL"), ("lit", "REAL"), ("why", "TEXT"), ("tilted", "BOOL"),
)  # fmt: skip
FACADE = {
    "ovh_depth": 2.62, "ovh_height": 2.52, "wall_l_depth": 1.18, "wall_l_height": 0,
    "wall_r_x": 3.39, "wall_r_depth": 2.62, "wall_r_height": 1.89, "facade_az": 216,
    "windows": [
        {"name": "links", "win_x": 0, "win_w": 1.05, "win_bottom": 0, "win_top": 2.1},
        {"name": "rechts", "win_x": 1.05, "win_w": 2.34, "win_bottom": 0, "win_top": 2.1},
    ],
}  # fmt: skip


def py_reference(clock: FakeClock) -> PY:
    ports = {
        "in": [
            {"name": n, "type": t, "invalid": "skip" if n in ("window", "texts") else "none"}
            for n, t in INS
        ],
        "out": [{"name": n, "type": t} for n, t in OUTS],
    }
    blk = PY("py", {"ports": ports, "code": REFERENCE}, lambda s: None)
    blk.clock, blk.policy = clock, CodePolicy(code=True)
    return blk


def blinds(clock: FakeClock, **params: Any) -> Blinds:
    blk = Blinds("b", params, lambda s: None)
    blk.clock = clock
    return blk


def run(blk: Blinds, **inp: Any) -> dict[str, Any]:
    """One execution with the inputs given (the others unwired)."""
    full = {"env": None, "facade": None, "cfg": None, "auto": False, "now": False,
            "close": False, "slats": False}  # fmt: skip
    full.update(inp)
    return blk.execute(full, 0.0)


def sun(hour: float) -> tuple[float, float]:
    """A winter-ish sun path: elevation, azimuth (deg) at ``hour`` (local, decimal)."""
    elev = 32.0 * math.sin(math.pi * (hour - 7.5) / 9.0) - (0.0 if 7.5 <= hour <= 16.5 else 12.0)
    if not 7.5 <= hour <= 16.5:
        elev = -5.0 - 10.0 * abs(math.sin(math.pi * hour / 12.0))
    return elev, 105.0 + 150.0 * (hour - 7.5) / 9.0


def scenario(
    seed: int, start: tuple[int, int, int], minutes: int = 2 * 24 * 60, windy: bool = False
) -> int:
    """Drive the template and BLINDS with the same random day and compare every output at
    every step; returns the number of steps with a position command (a sanity check that
    something happened). A manual position ranks above the wind guard now (the template drives
    it up again): ``windy`` runs with gusts but without manual moves, otherwise with manual moves
    but calm."""
    rnd = random.Random(seed)
    clock = FakeClock(at(*start, 6, 0))
    ref, blk = (
        py_reference(clock),
        blinds(clock, blinds=[{"name": "b", "window": 1, "door": True}], lang="en"),
    )
    tx = texts_for("en")
    pos = 100.0  # the cover: follows the command
    cmd_seen = 0
    last_cmd = pos
    sensors = {"t_max": 20.0, "sun": 600.0, "t_room": 22.0, "gust": 10.0}
    presence = home = door = False
    home = True
    heating = 0.0
    for step in range(minutes * 2):
        clock.advance(30)
        local = cal.local(clock.now())
        hour = local.hour + local.minute / 60
        elev, az = sun(hour)
        if step % 120 == 0:
            sensors["sun"] = rnd.choice([100.0, 300.0, 700.0, 900.0])
            sensors["t_max"] = rnd.choice([12.0, 18.0, 24.0, 28.0])
            sensors["gust"] = rnd.choice([5.0, 20.0, 45.0, 70.0] if windy else [5.0, 20.0])
            heating = rnd.choice([0.0, 0.0, 1.0])
        if rnd.random() < 0.01:
            presence = not presence
        if rnd.random() < 0.003:
            home = not home
        door = rnd.random() < 0.02
        auto, close, ct = (rnd.random() < 0.004 for _ in range(3))
        if rnd.random() < 0.004 and not windy:  # moved by hand
            pos = float(rnd.choice([0, 30, 60, 100]))
        # an auto edge while the cover stands off the command: BLINDS lets the position settle
        # for GESTURE_SETTLE_S before it counts it as manual again (the template at once)
        auto = auto and abs(pos - last_cmd) <= 5
        env = {
            "elev": elev, "az": az, "t_max": sensors["t_max"], "sun": sensors["sun"],
            "t_room": sensors["t_room"], "presence": presence, "home": 2.0 if home else 0.0,
            "gust": sensors["gust"], "heating": heating, "wind_ok": 1.0,
            "dark": elev < -3.0, "tilt_shut": 1.0 if ct else 0.0,
        }  # fmt: skip
        r = ref.execute(
            {"env": env, "facade": FACADE, "cfg": CFG, "door": door, "pos_now": pos,
             "auto": auto, "close": close, "window": 1.0, "override": {}, "texts": tx},
            30.0,
        )  # fmt: skip
        b = blk.execute(
            {"env": {**{k: v for k, v in env.items() if k != "tilt_shut"}, "door": door,
                     "pos_b": pos},
             "facade": FACADE, "cfg": CFG, "auto": auto, "now": False, "close": close,
             "slats": ct},
            30.0,
        )  # fmt: skip
        status = b["status"]
        where = f"seed {seed} step {step} ({local:%d %H:%M})"
        for key in OUT_KEYS:
            want, got = r[key], status[f"{key}_b"]
            if isinstance(want, float) and got is not None:
                assert got == pytest.approx(want), f"{key} {where}"
            else:
                assert got == want, f"{key} {where}"
        assert b["push"] == r["push"], f"push {where}"
        assert b["shade"] == r["shade"] and b["hand"] == r["hand"], where
        if r["pos"] is not None:
            if abs(r["pos"] - pos) > 0.3:
                cmd_seen += 1
            pos = last_cmd = r["pos"]  # the cover arrives
    return cmd_seen


@pytest.mark.parametrize(
    ("seed", "start"), [(1, (2026, 12, 3)), (2, (2027, 4, 15)), (3, (2026, 12, 20))]
)
def test_equivalent_to_the_blind_template(
    seed: int,
    start: tuple[int, int, int],
    berlin: None,  # noqa: F811
) -> None:
    assert scenario(seed, start) > 3
    assert scenario(seed, start, windy=True) > 3


def test_equivalent_with_heat_mode_and_wind_failures(berlin: None) -> None:  # noqa: F811
    """Same, with the other settings branches (heat mode, no wind data) switched on."""
    global CFG
    old = dict(CFG)
    CFG.update(t_heat_min=20.0, t_wind_fail_min=5.0, auto_on_end=True, sun_light_min=100.0)
    try:
        assert scenario(7, (2027, 4, 15)) > 3
        assert scenario(7, (2027, 4, 15), windy=True) > 3
    finally:
        CFG.clear()
        CFG.update(old)


# --- group status, push and per-blind sensors ---------------------------------------------


def env(**kw: Any) -> dict[str, Any]:
    base = {"elev": 25.0, "az": 216.0, "t_max": 24.0, "sun": 700.0, "t_room": 24.0,
            "presence": False, "home": 2.0, "gust": 10.0, "heating": 0.0, "wind_ok": 1.0,
            "pos_links": 100.0, "pos_rechts": 100.0}  # fmt: skip
    base.update(kw)
    return base


TWO = [{"name": "links", "window": 1, "door": True}, {"name": "rechts", "window": 2}]


#: where the covers are (they follow the commands of the block at once)
COVERS = {"links": 100.0, "rechts": 100.0}


def shading(clock: FakeClock, blk: Blinds, minutes: int = 12, **kw: Any) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for _ in range(minutes * 2):
        clock.advance(30)
        pos = {f"pos_{n}": p for n, p in COVERS.items()}
        out = run(blk, env=env(**{**pos, **kw}), facade=FACADE, cfg=CFG)
        for n in COVERS:
            if out["status"][f"pos_{n}"] is not None:
                COVERS[n] = out["status"][f"pos_{n}"]
    return out


@pytest.fixture(autouse=True)
def covers_up() -> None:
    COVERS.update(links=100.0, rechts=100.0)


def test_two_blinds_shade_and_group_status(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    out = shading(clock, blk)
    st = out["status"]
    assert out["shade"] is True and st["shade"] is True
    assert st["shade_links"] is st["shade_rechts"] is True
    assert st["pos_links"] == 0.0 and st["pos_rechts"] == 0.0
    assert st["open"] is False  # the covers have arrived
    assert st["down"] is False and st["tilted"] is False
    assert st["why_links"].startswith("Shading")
    assert out["why"].startswith("Shading")  # equal reasons: one text
    out = run(blk, env=env(pos_links=100.0, pos_rechts=0.0), facade=FACADE, cfg=CFG)
    assert out["status"]["open"] is True  # one is up (it will be seen as moved by hand later)


def test_door_blocks_only_the_blind_with_the_door_flag(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    shading(clock, blk)
    out = shading(clock, blk, minutes=1, door=True)
    st = out["status"]
    assert st["pos_links"] == 100.0 and st["why_links"] == texts_for("en")["why_door"]
    assert st["pos_rechts"] == 0.0


def test_wind_is_handled_per_blind_and_summed_in_the_group(berlin: None) -> None:  # noqa: F811
    """gust_<name> replaces gust for that blind: the group wind is true as soon as one is up."""
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    shading(clock, blk)
    out = shading(clock, blk, minutes=1, gust_rechts=80.0)
    st = out["status"]
    assert st["wind_rechts"] is True and st["wind_links"] is False
    assert out["wind"] is True and st["wind"] is True
    assert st["pos_rechts"] == 100.0
    assert out["push"]["message"] == texts_for("en")["wind"].replace("{gust}", "80")
    assert st["pos_links"] == 0.0  # the other facade is calm: its blind keeps shading


def test_push_of_either_blind(berlin: None) -> None:  # noqa: F811
    """The push of the second blind reaches the output too (the template block of only the
    first used to be wired)."""
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO, title="Room: blinds")
    shading(clock, blk)
    out = shading(clock, blk, minutes=1, gust_rechts=80.0)
    assert out["push"]["title"] == "Room: blinds"
    assert out["push"]["message"].startswith("Gusts up to 80")


def test_language_and_text_overrides() -> None:
    assert set(TEXTS["en"]) == set(TEXTS["de"])
    de = texts_for("de", {"privacy": "Eigener Text", "nope": "x"}, "Wohnzimmer")
    assert de["title"] == "Wohnzimmer" and de["privacy"] == "Eigener Text"
    assert "nope" not in de
    assert texts_for("xx")["why_door"] == TEXTS["en"]["why_door"]


def test_no_sun_position_keeps_the_outputs(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    shaded = shading(clock, blk)
    assert shaded["shade"] is True
    assert run(blk, env={"t_max": 30.0}) == shaded  # no elev/az: outputs unchanged
    assert run(blk, env=None) == shaded


# --- shade now (the latch) -----------------------------------------------------------------


def cool_env(**kw: Any) -> dict[str, Any]:
    """Too cold and too dull to shade, the sun low."""
    return env(t_max=5.0, t_room=18.0, sun=50.0, elev=20.0, **kw)


def test_shade_now_switches_the_thresholds_off(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG)
    for _ in range(40):
        clock.advance(30)
        out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG)
    assert out["shade"] is False and out["status"]["now"] is False
    clock.advance(1)
    out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG, now=True)
    assert out["status"]["now"] is True
    out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG)  # the pulse is over, it stays on
    assert out["status"]["now"] is True
    clock.advance(30)
    out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG)
    assert out["shade"] is True and out["status"]["pos_links"] == 0.0
    assert NOW_OVERRIDE["t_on_min"] == 0.0


@pytest.mark.parametrize(
    "reset", ["nobody", "nobody_bool", "night", "night_bool", "hand", "shade_end"]
)
def test_shade_now_resets(reset: str, berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    e = cool_env()
    run(blk, env=e, facade=FACADE, cfg=CFG)
    clock.advance(30)
    run(blk, env=e, facade=FACADE, cfg=CFG, now=True)
    for _ in range(4):
        clock.advance(30)
        out = run(blk, env=e, facade=FACADE, cfg=CFG)
    assert out["shade"] is True and out["status"]["now"] is True
    clock.advance(30)
    kw: dict[str, Any] = {}
    if reset == "auto":
        kw["auto"] = True
    elif reset.startswith("nobody"):  # a Bundle input delivers numbers: 0.0 = false
        e = {**e, "anyone": False if reset.endswith("bool") else 0.0}
    elif reset.startswith("night"):
        e = {**e, "day": False if reset.endswith("bool") else 0.0}
    elif reset == "hand":
        e = {**e, "pos_links": 50.0, "pos_rechts": 50.0}
        for _ in range(6):  # moved by hand: noticed 2 min after the command
            clock.advance(30)
            out = run(blk, env=e, facade=FACADE, cfg=CFG)
    elif reset == "shade_end":
        e = {**e, "az": 330.0}  # the sun leaves the facade: shading ends after t_off_min
        for _ in range(70):
            clock.advance(30)
            out = run(blk, env=e, facade=FACADE, cfg=CFG)
    out = run(blk, env=e, facade=FACADE, cfg=CFG, **kw)
    assert out["status"]["now"] is False, reset


def test_auto_ends_the_latch_and_the_normal_logic_follows(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = shade_now_started(clock)
    drive(blk, clock, 20, **WEAK)
    out = drive(blk, clock, 1, **WEAK)
    assert out["status"]["now"] is True and out["shade"] is True
    out = drive(blk, clock, 1, auto=True, **WEAK)
    assert out["status"]["now"] is False  # the latch is over ...
    out = drive(blk, clock, 4 * 120, **WEAK)
    assert out["shade"] is False  # ... the weak sun ends the shading as usual


def test_auto_keeps_a_normal_shading(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    assert drive(blk, clock, 30, **STRONG)["shade"] is True
    out = drive(blk, clock, 1, now=True, **STRONG)
    assert out["status"]["now"] is True
    out = drive(blk, clock, 1, auto=True, **STRONG)
    assert out["status"]["now"] is False and out["shade"] is True
    assert out["status"]["pos_links"] == 0.0
    out = drive(blk, clock, 10, **STRONG)
    assert out["shade"] is True and out["status"]["now"] is False


def test_set_and_reset_together_reset_wins(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    out = run(blk, env=cool_env(anyone=0.0), facade=FACADE, cfg=CFG, now=True)
    assert out["status"]["now"] is False
    out = run(blk, env=cool_env(anyone=1.0, day=1.0), facade=FACADE, cfg=CFG, now=False)
    out = run(blk, env=cool_env(anyone=1.0, day=1.0), facade=FACADE, cfg=CFG, now=True)
    assert out["status"]["now"] is True  # everybody home, day: a new rising edge sets the latch


def test_shade_now_is_edge_triggered_a_held_input_does_not_keep_the_latch(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    e = cool_env()

    covers: dict[str, float] = {}

    def step(env_: dict[str, Any], now: bool) -> dict[str, Any]:
        clock.advance(30)
        out = run(blk, env={**env_, **covers}, facade=FACADE, cfg=CFG, now=now)
        for k in ("pos_links", "pos_rechts"):  # the covers follow the commands
            if out["status"][k] is not None:
                covers[k] = out["status"][k]
        return out

    step(e, False)
    out = step(e, True)  # rising edge: latch
    assert out["status"]["now"] is True
    for _ in range(6):
        out = step(e, True)  # still held
    assert out["shade"] is True and out["status"]["now"] is True
    away = {**e, "az": 330.0}  # the sun leaves the facade: the shading ends after t_off_min
    for _ in range(70):
        out = step(away, True)  # now stays true the whole time
    assert out["shade"] is False and out["status"]["now"] is False  # the latch expired
    for _ in range(4):
        out = step(e, True)
    assert out["status"]["now"] is False  # held true does not set it again
    step(e, False)
    out = step(e, True)  # a new rising edge latches again
    assert out["status"]["now"] is True


# --- dark ----------------------------------------------------------------------------------


def test_dark_after_the_sun_has_been_below_elev_dark_for_t_dark_min(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 17, 0))
    blk = blinds(clock, blinds=TWO)
    woken: list[float] = []
    blk._scheduler = woken.append
    out = run(blk, env=env(elev=-5.0, az=250.0))
    assert out["status"]["dark"] is False and woken and woken[-1] <= 300.0
    clock.advance(299)
    assert run(blk, env=env(elev=-5.0, az=250.0))["status"]["dark"] is False
    clock.advance(2)
    assert run(blk, env=env(elev=-5.0, az=250.0))["status"]["dark"] is True
    clock.advance(1)
    assert run(blk, env=env(elev=-2.0, az=250.0))["status"]["dark"] is False  # above again


def test_env_dark_wins(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    assert run(blk, env=env(dark=True))["status"]["dark"] is True
    assert run(blk, env=env(dark=False, elev=-9.0))["status"]["dark"] is False


def test_privacy_at_shading_end_needs_dark(berlin: None) -> None:  # noqa: F811
    """The built-in dark detection replaces the dark chain: in the light the shading end leaves
    no privacy hold, in the dark someone in the room keeps the blinds down with a push."""
    for dark, privacy in ((False, False), (True, True)):
        clock = FakeClock(at(2026, 12, 3, 12, 0))
        blk = blinds(clock, blinds=TWO)
        shading(clock, blk, presence=True, dark=dark)
        out: dict[str, Any] = {}
        for _ in range(80):  # the sun leaves the facade
            clock.advance(30)
            out = run(blk, env=env(presence=True, dark=dark, az=330.0), facade=FACADE, cfg=CFG)
        assert out["privacy"] is privacy, dark


# --- retain, plan check -------------------------------------------------------------------


def test_state_survives_a_restart(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    shaded = shading(clock, blk)
    state = copy.deepcopy(blk.get_state())
    again = blinds(clock, blinds=TWO)
    again.set_state(state)
    out = run(again, env=env(pos_links=0.0, pos_rechts=0.0), facade=FACADE, cfg=CFG)
    assert out["shade"] is True and out["status"]["pos_links"] == shaded["status"]["pos_links"]
    again.set_state("junk")
    again.set_state({"blinds": {"x": 1}, "latch": 3, "dark_since": "x", "prev": [1]})


def test_in_a_plan_with_unpack_and_covers(berlin: None) -> None:  # noqa: F811
    """BLINDS wired as in the room plan: PACK -> BLINDS -> UNPACK; checks pass."""
    p = plan(
        [
            ("elev", "IN_REAL"), ("az", "IN_REAL"), ("tmax", "IN_REAL"), ("sunr", "IN_REAL"),
            ("env", "PACK", {"n_inputs": 4, "keys": "elev, az, t_max, sun"}),
            ("fac", "FACADE", FACADE), ("cfg", "CFG", {"kind": "blind", **CFG}),
            ("bl", "BLINDS", {"blinds": TWO}),
            ("un", "UNPACK", {"keys": "pos_links, tilt_links, shade:BOOL"}),
        ],
        ["elev.OUT>env.IN1", "az.OUT>env.IN2", "tmax.OUT>env.IN3", "sunr.OUT>env.IN4",
         "env.OUT>bl.env", "fac.FACADE>bl.facade", "cfg.OUT>bl.cfg", "bl.status>un.IN"],
    )  # fmt: skip
    assert validate(p) == []
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    rig = Rig(p)
    rig.clock = clock
    rig.rt = Runtime(p, clock, lambda b, v: None)
    rig.rt.start()
    rig.set(elev=25.0, az=216.0, tmax=24.0, sunr=700.0)
    for _ in range(26):
        clock.advance(30)
    assert rig.out("un", "shade") is True
    assert rig.out("un", "pos_links") == 0.0


def test_check_params() -> None:
    assert Blinds.check_params({}) == []
    assert blind_problems([]) != []
    assert blind_problems([{"name": "a b"}]) != []
    assert blind_problems([{"name": "a"}, {"name": "a"}]) == ["blinds[2].name: 'a' twice"]
    assert blind_problems([{"name": "a", "window": -1}]) != []
    assert blind_problems([{"name": "a", "door": 1}]) != []
    assert blind_problems([{"name": "a", "override": {"nope": 1}}]) != []
    assert blind_problems([{"name": "a", "override": {"pos_shade": 20}}]) == []
    assert blind_problems([{"name": f"b{i}"} for i in range(9)]) != []
    assert Blinds.check_params({"lang": "fr"}) != []
    assert Blinds.check_params({"texts": {"nope": "x"}}) != []
    assert Blinds.check_params({"elev_dark": 50}) != []
    assert set(NOW_OVERRIDE) <= set(DEFAULTS)


def test_plan_validation_flags_a_bad_blinds_param() -> None:
    p = Plan.from_dict(
        {"id": "t", "name": "t", "blocks": [{"id": "b", "type": "BLINDS",
                                              "params": {"blinds": []}}], "wires": []}
    )  # fmt: skip
    assert any("blinds" in m for m in validate(p))


def test_frontend_text_keys_match_the_texts() -> None:
    """The table editor of the dialog offers exactly the keys of blind_texts.TEXTS."""
    src = (Path(__file__).parents[2] / "frontend" / "src" / "model" / "blinds.ts").read_text(
        "utf-8"
    )
    block = src.split("export const TEXT_KEYS = [", 1)[1].split("];", 1)[0]
    keys = [k.strip().strip('",') for k in block.split("\n") if k.strip()]
    assert sorted(keys) == sorted(TEXTS["en"]) == sorted(TEXTS["de"])


# --- keep_hand_on_shade_end ----------------------------------------------------------------


def hand_scenario(keep: bool) -> tuple[Blinds, FakeClock, list[Any], dict[str, Any]]:
    """Shading, 'links' moved by hand to 50 %, then the sun leaves the facade (shading ends
    after t_off_min); the commands for 'links' of the next 45 min (the release after
    t_release_min without presence comes about 60 min after the manual move)."""
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    cfg = {**CFG, "keep_hand_on_shade_end": keep}
    blk = blinds(clock, blinds=TWO)
    shading(clock, blk)
    cover = 50.0
    out: dict[str, Any] = {}
    for _ in range(6):  # moved by hand: noticed 2 min after the command
        clock.advance(30)
        out = run(
            blk, env=env(pos_links=cover, pos_rechts=COVERS["rechts"]), facade=FACADE, cfg=cfg
        )
    assert out["status"]["hand_links"] is True and out["status"]["hand_rechts"] is False
    cmds: list[Any] = []
    for _ in range(90):
        clock.advance(30)
        out = run(
            blk, env=env(az=330.0, pos_links=cover, pos_rechts=COVERS["rechts"]),
            facade=FACADE, cfg=cfg,
        )  # fmt: skip
        cmds.append(out["status"]["pos_links"])
        if out["status"]["pos_links"] is not None:
            cover = out["status"]["pos_links"]
    assert out["shade"] is False
    return blk, clock, cmds, {"out": out, "cfg": cfg, "cover": cover}


def test_shade_end_keeps_the_manual_position(berlin: None) -> None:  # noqa: F811
    blk, clock, cmds, r = hand_scenario(True)
    assert r["out"]["status"]["hand_links"] is True
    assert all(c is None for c in cmds)  # no up move when the shading ends
    assert r["out"]["status"]["tilted_links"] is False
    # still no presence: the manual position ends after t_release_min as before
    out: dict[str, Any] = {}
    cover, up = 50.0, False
    for _ in range(60):
        clock.advance(60)
        out = run(blk, env=env(az=330.0, pos_links=cover), facade=FACADE, cfg=r["cfg"])
        if out["status"]["pos_links"] is not None:  # the cover follows the command
            cover, up = out["status"]["pos_links"], True
    assert out["status"]["hand_links"] is False and up


def test_shade_end_releases_the_manual_position_when_off(berlin: None) -> None:  # noqa: F811
    _, _, cmds, r = hand_scenario(False)
    assert r["out"]["status"]["hand_links"] is False
    assert 100.0 in cmds  # the old behaviour: up


def test_shade_start_ends_the_manual_position(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    cfg = {**CFG, "keep_hand_on_shade_end": True}
    out = run(blk, env=cool_env(pos_links=100.0, pos_rechts=100.0), facade=FACADE, cfg=cfg)
    for _ in range(6):
        clock.advance(30)
        out = run(blk, env=cool_env(pos_links=50.0, pos_rechts=100.0), facade=FACADE, cfg=cfg)
    assert out["status"]["hand_links"] is True
    cover = 50.0
    for _ in range(40):  # it becomes sunny: shading starts after t_on_min
        clock.advance(30)
        out = run(blk, env=env(pos_links=cover, pos_rechts=100.0), facade=FACADE, cfg=cfg)
        if out["status"]["pos_links"] is not None:
            cover = out["status"]["pos_links"]
    assert out["shade"] is True and out["status"]["hand_links"] is False


# --- shade now ends manual positions ---------------------------------------------------------


def test_now_edge_ends_a_manual_position_and_shades(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    run(blk, env=cool_env(), facade=FACADE, cfg=CFG)
    clock.advance(30)
    run(blk, env=cool_env(), facade=FACADE, cfg=CFG, now=True)  # shade now
    out: dict[str, Any] = {}
    for _ in range(6):  # ... then moved by hand: the latch is reset
        clock.advance(30)
        out = run(blk, env=cool_env(pos_links=50.0), facade=FACADE, cfg=CFG)
    assert out["status"]["hand_links"] is True and out["status"]["now"] is False
    clock.advance(30)
    run(blk, env=cool_env(pos_links=50.0), facade=FACADE, cfg=CFG, now=False)
    clock.advance(30)
    out = run(blk, env=cool_env(pos_links=50.0), facade=FACADE, cfg=CFG, now=True)
    assert out["status"]["hand_links"] is False and out["status"]["now"] is True
    assert out["shade"] is True and out["status"]["pos_links"] <= 1.0  # commanded at once
    clock.advance(30)  # a held now is no new edge; the manual-move reset stays as before
    out = run(blk, env=cool_env(pos_links=0.0), facade=FACADE, cfg=CFG, now=True)
    assert out["status"]["now"] is True


def test_now_edge_ends_the_manual_privacy_hold(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    blk = blinds(clock, blinds=TWO)
    run(blk, env=cool_env(), facade=FACADE, cfg=CFG, privacy=False)
    clock.advance(30)
    out = run(blk, env=cool_env(), facade=FACADE, cfg=CFG, privacy=True)
    assert out["status"]["privacy_hand"] is True
    clock.advance(30)
    out = run(blk, env=cool_env(pos_links=0.0), facade=FACADE, cfg=CFG, privacy=True, now=True)
    assert out["status"]["privacy_hand"] is False and out["shade"] is True


# --- shade now holds the shading ----------------------------------------------------------

STRONG = {"sun": 900.0, "t_max": 20.0, "elev": 20.0}
WEAK = {"sun": 0.0, "t_max": -5.0, "t_room": 10.0, "elev": 20.0}


def drive(
    blk: Blinds, clock: FakeClock, n: int, now: bool = False, auto: bool = False, **kw: Any
) -> dict[str, Any]:
    """n steps of 30 s; the covers follow the commands of the block."""
    out: dict[str, Any] = {}
    for _ in range(n):
        clock.advance(30)
        pos = {f"pos_{k}": p for k, p in COVERS.items()}
        out = run(blk, env=env(**{**pos, **kw}), facade=FACADE, cfg=CFG, now=now, auto=auto)
        now = auto = False
        for k in COVERS:
            if out["status"][f"pos_{k}"] is not None:
                COVERS[k] = out["status"][f"pos_{k}"]
    return out


def shade_now_started(clock: FakeClock) -> Blinds:
    blk = blinds(clock, blinds=TWO)
    drive(blk, clock, 4, **{**STRONG, "sun": 50.0, "t_max": 5.0, "t_room": 18.0})  # not shading
    out = drive(blk, clock, 1, now=True, **{**STRONG, "sun": 50.0, "t_max": 5.0, "t_room": 18.0})
    out = drive(blk, clock, 6, **{**STRONG, "sun": 50.0, "t_max": 5.0, "t_room": 18.0})
    assert out["shade"] is True and out["status"]["now"] is True
    return blk


def test_shade_now_holds_when_the_sun_gets_weak(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 11, 0))
    blk = shade_now_started(clock)
    out = drive(blk, clock, 4 * 120, **WEAK)  # 4 h of dull and cold, still above elev_min
    assert out["shade"] is True and out["status"]["now"] is True
    assert out["status"]["pos_links"] == 0.0


def test_without_shade_now_a_weak_sun_ends_the_shading(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 11, 0))
    blk = blinds(clock, blinds=TWO)
    assert drive(blk, clock, 30, **STRONG)["shade"] is True
    assert drive(blk, clock, 4 * 120, **WEAK)["shade"] is False


def test_shade_now_ends_below_elev_min(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 14, 0))
    blk = shade_now_started(clock)
    out = drive(blk, clock, 4 * 120, **{**WEAK, "elev": 10.0})  # above night, below elev_min
    assert out["shade"] is False and out["status"]["now"] is False


def test_held_shade_now_ends_with_nobody_home(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 11, 0))
    blk = shade_now_started(clock)
    out = drive(blk, clock, 120, **WEAK)
    assert out["status"]["now"] is True and out["shade"] is True
    assert drive(blk, clock, 1, anyone=False, **WEAK)["status"]["now"] is False


def test_held_shade_now_ends_with_a_manual_move(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 11, 0))
    blk = shade_now_started(clock)
    drive(blk, clock, 20, **WEAK)
    out: dict[str, Any] = {}
    for _ in range(6):  # moved by hand
        clock.advance(30)
        out = run(blk, env=env(pos_links=50.0, pos_rechts=50.0, **WEAK), facade=FACADE, cfg=CFG)
    assert out["status"]["now"] is False


def test_shade_now_holds_without_temperature_sensors(berlin: None) -> None:  # noqa: F811
    clock = FakeClock(at(2026, 12, 3, 11, 0))
    blk = shade_now_started(clock)
    out = drive(blk, clock, 4 * 120, **{**WEAK, "t_max": None, "t_room": None})
    assert out["shade"] is True and out["status"]["now"] is True
