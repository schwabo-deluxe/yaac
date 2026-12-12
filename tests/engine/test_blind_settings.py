"""Blind settings (Settings block CFG, kind blind; was BLIND_CFG), the Bundle block (PACK) and how the blind template uses them:
defaults, presets, override > cfg > default, the derived sun range, the reason output why."""

from __future__ import annotations

import ast
import copy
from typing import Any

import pytest

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.blocks.cfg_schemas import BLIND, defaults
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import CodePolicy

from .helpers import Rig, plan
from .test_builtin_snippets import (
    BLIND_INPUTS,
    LEGACY_AZ,
    SNIPPETS,
    as_plan,
    at,
    berlin,  # noqa: F401 - fixture
    blind_runtime,
    run_blind,
)

DEFAULTS = defaults("blind")
GROUPS = BLIND.groups
PRESETS = BLIND.presets
SETTINGS = {k: (f.group,) for k, f in BLIND.fields.items()}

# --- Settings block, kind blind (was BLIND_CFG) ------------------------------------------

#: the output of the old BLIND_CFG block with its defaults (kept as a literal: the Settings
#: block of kind blind must give exactly this)
OLD_DEFAULTS: dict[str, Any] = {
    "facade_az": 180.0, "az_from": None, "az_to": None, "elev_min": 15.0, "sun_min": 250.0,
    "sun_light_min": 0.0, "t_max_min": 25.0, "t_room_min": 24.0, "sunlit_min": 0.1,
    "t_on_min": 10.0, "t_off_min": 30.0, "pos_shade": 0.0, "tilt_track": True,
    "tilt_shade": 25.0, "tilt_light": 25.0, "slat_ratio": 0.9, "slat_deg_closed": 80.0,
    "slat_deg_open": -80.0, "tilt_margin": 5.0, "tilt_min": 0.0, "tilt_max": 50.0,
    "tilt_step": 10.0, "t_tilt_min": 10.0, "t_heat_min": 0.0, "tilt_heat": 30.0,
    "heat_gain": 0.5, "t_heating_min": 30.0, "wind_max_present": 55.0, "wind_max_absent": 40.0,
    "t_wind_presence_min": 30.0, "t_wind_min": 20.0, "t_wind_fail_min": 30.0, "t_door_min": 5.0,
    "t_release_min": 60.0,
    "t_away_min": 5.0,
    "auto_on_end": False,  # added after BLIND_CFG (at the end: the old keys keep their order)
    "keep_hand_on_shade_end": True,
    "elev_night": 0.0,
    "hold_closed": False,  # (profiles, added after the old block)
    "hold_pos": 0.0,
    "hold_tilt": 0.0,
    "hand_wind_max_h": 4.0,
    "hand_end_on_leave": True,
}  # fmt: skip

#: settings added after the old block (protection, window inclination, simple mode): all off or
#: neutral, so that the blind behaves as before while they are not set
NEW_DEFAULTS: dict[str, Any] = {
    "tilt_deg": 90.0, "wind_pos": 100.0, "t_frost": None, "pos_frost": 100.0, "ice_hold": False,
    "t_ice_min": 120.0, "rain_retract": False, "pos_rain": 100.0, "t_rain_min": 10.0,
    "hand_day_end": False, "t_wind_on_min": 0.0, "wind_present_by": "room", "wind_hard_max": 0.0,
}  # fmt: skip

#: old BLIND_CFG params -> the old block's output (deviations from OLD_DEFAULTS)
OLD_MATRIX: list[tuple[dict[str, Any], dict[str, Any]]] = [
    ({}, {}),
    (
        {"preset": "one_way_80", "tilt_max": 90, "elev_min": 10},
        {"slat_deg_open": 0.0, "tilt_max": 90.0, "tilt_step": 20.0, "tilt_shade": 50.0,
         "tilt_light": 50.0, "tilt_heat": 60.0, "elev_min": 10.0},
    ),
    ({"preset": "two_way_80", "az_from": 100}, {"az_from": 100.0}),
    (
        {"az_from": 126, "az_to": 306, "facade_az": 216, "tilt_track": False, "sun_min": 300},
        {"az_from": 126.0, "az_to": 306.0, "facade_az": 216.0, "tilt_track": False,
         "sun_min": 300.0},
    ),
    ({"heat_gain": 0, "t_on_min": 5.5, "az_to": None}, {"heat_gain": 0.0, "t_on_min": 5.5}),
    ({"t_wind_fail_min": 0, "t_wind_min": 15}, {"t_wind_fail_min": 0.0, "t_wind_min": 15.0}),
]  # fmt: skip


def test_cfg_blind_outputs_all_defaults() -> None:
    rig = Rig(plan([("c", "CFG", {"kind": "blind"})], []))
    assert rig.out("c") == DEFAULTS == {**OLD_DEFAULTS, **NEW_DEFAULTS}
    assert DEFAULTS["az_from"] is None and DEFAULTS["tilt_track"] is True
    rig.clock.advance(3600)  # pure, no wake-ups
    assert rig.out("c") == DEFAULTS
    assert Rig(plan([("c", "CFG")], [])).out("c") == DEFAULTS  # kind blind is the default


@pytest.mark.parametrize(("params", "deviations"), OLD_MATRIX)
def test_cfg_blind_equals_the_old_block(params: dict[str, Any], deviations: dict[str, Any]) -> None:
    """The Settings block of kind blind gives exactly what BLIND_CFG gave (old literals)."""
    out = Rig(plan([("c", "CFG", {"kind": "blind", **params})], [])).out("c")
    assert out == {**OLD_DEFAULTS, **NEW_DEFAULTS, **deviations}
    # the old keys keep their order and values; the new ones are neutral
    assert [k for k in out if k in OLD_DEFAULTS] == list(OLD_DEFAULTS)


def test_cfg_blind_preset_and_explicit_values() -> None:
    """default < preset < explicit param; flat keys, all settings."""
    rig = Rig(plan([("c", "CFG", {"preset": "one_way_80", "tilt_max": 90, "elev_min": 10})], []))
    out = rig.out("c")
    assert isinstance(out, dict) and set(out) == set(SETTINGS)
    assert out["slat_deg_open"] == 0.0 and out["tilt_step"] == 20.0  # preset
    assert out["tilt_max"] == 90.0 and out["elev_min"] == 10.0  # explicit wins
    assert out["sun_min"] == DEFAULTS["sun_min"]  # default
    rig = Rig(plan([("c", "CFG", {"preset": "two_way_80", "az_from": 100})], []))
    out = rig.out("c")
    assert isinstance(out, dict)
    assert {k: out[k] for k in PRESETS["two_way_80"]} == PRESETS["two_way_80"]
    assert out["az_from"] == 100.0 and out["az_to"] is None


@pytest.mark.parametrize(
    ("params", "problem"),
    [
        ({"preset": "roller"}, "preset"),
        ({"elev_min": 100}, "elev_min"),
        ({"sunlit_min": "0.1"}, "sunlit_min"),
        ({"tilt_track": 1}, "tilt_track"),
        ({"facade_az": None}, "facade_az"),
    ],
)
def test_cfg_blind_check_params(params: dict[str, Any], problem: str) -> None:
    cls = get_block_class("CFG")
    assert cls is not None
    problems = cls.check_params({**cls.params_for({}), **params})
    assert any(p.startswith(problem) for p in problems), problems


def test_cfg_blind_check_params_fine() -> None:
    cls = get_block_class("CFG")
    assert cls is not None
    assert cls.check_params({**cls.params_for({})}) == []
    assert (
        cls.check_params(
            {**cls.params_for({}), "preset": "one_way_80", "az_from": 300, "az_to": None}
        )
        == []
    )


def test_cfg_blind_groups_and_catalog() -> None:
    """Every setting has a known group, a unit/range in the catalog and texts in both
    languages."""
    cls = get_block_class("CFG")
    assert cls is not None
    schema = cls.catalog()["schemas"]["blind"]
    assert {k: f["group"] for k, f in schema["fields"].items()} == {
        k: v[0] for k, v in SETTINGS.items()
    }
    assert {v[0] for v in SETTINGS.values()} == set(GROUPS) == set(schema["groups"])
    assert list(schema["presets"]) == list(PRESETS)
    meta = cls.meta_for({"kind": "blind"})
    assert meta["preset"]["options"] == ["", *PRESETS]
    for lang, texts in (("en", schema["texts"]), ("de", schema["i18n"]["de"])):
        assert texts["title"] and texts["text"], lang
        assert set(texts["fields"]) == set(SETTINGS), lang
        assert set(texts["groups"]) == set(GROUPS), lang
        assert set(texts["presets"]) == {"", *PRESETS}, lang


# --- PACK ------------------------------------------------------------------------------


def test_pack_bundles_named_values() -> None:
    p = plan(
        [
            ("a", "IN_REAL"),
            ("b", "IN_BOOL"),
            ("k", "PACK", {"n_inputs": 4, "keys": "elev, door", "IN3": 7}),
        ],
        ["a.OUT>k.IN1", "b.OUT>k.IN2"],
    )
    rig = Rig(p)
    rig.set(a=12.5, b=True)
    # inputs without a name keep the port name; unwired = its constant
    assert rig.out("k") == {"elev": 12.5, "door": 1.0, "IN3": 7.0, "IN4": 0.0}
    rig.set(a=None)  # invalid input: the key with null, the bundle stays valid
    assert rig.out("k") == {"elev": None, "door": 1.0, "IN3": 7.0, "IN4": 0.0}
    rig.clock.advance(3600)
    assert rig.out("k") == {"elev": None, "door": 1.0, "IN3": 7.0, "IN4": 0.0}


@pytest.mark.parametrize(
    ("keys", "problem"),
    [("a, 1b", "'1b' is not a name"), ("a, b, a", "'a' twice"), (3, "names separated")],
)
def test_pack_check_params(keys: Any, problem: str) -> None:
    cls = get_block_class("PACK")
    assert cls is not None
    assert any(problem in p for p in cls.check_params({"keys": keys}))
    assert cls.check_params({"keys": "elev, az, , sun"}) == []


# --- the blind template ----------------------------------------------------------------


def test_blind_auto_defaults_match_the_settings_block() -> None:
    """The defaults in the template's code are the ones of the Blind settings block, the
    template's cfg block is empty (only deviations are stored), the blind has 10 inputs."""
    blocks = {b["id"]: b for b in SNIPPETS["builtin_blind_auto"]["blocks"]}
    tree = ast.parse(blocks["blind"]["params"]["code"])
    node = next(
        n
        for n in tree.body
        if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "DEFAULTS"
    )
    # keep_hand_on_shade_end: only the BLINDS block knows it (the PY template is the old reference)
    only_blinds = {
        "keep_hand_on_shade_end",
        "hand_wind_max_h",
        "hand_end_on_leave",
        "hold_closed",
        "hold_pos",
        "hold_tilt",
        *NEW_DEFAULTS,
    }
    assert ast.literal_eval(node.value) == {
        k: v for k, v in DEFAULTS.items() if k not in only_blinds
    }
    assert blocks["cfg"]["type"] == "CFG" and blocks["cfg"]["params"] == {"kind": "blind"}
    ports = blocks["blind"]["params"]["ports"]
    assert [p["name"] for p in ports["in"]] == [
        "env", "facade", "cfg", "door", "pos_now", "auto", "close", "window", "override", "texts",
    ]  # fmt: skip
    de = SNIPPETS["builtin_blind_auto"]["i18n"]["de"]["params"]["blind"]
    assert set(de["texts"]) == set(blocks["blind"]["params"]["texts"])


def blind_why(when: float, minutes: int = 2, **params: Any) -> tuple[Runtime, dict[str, list[Any]]]:
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(when)
    rt = blind_runtime(clock, writes, **params)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    run_blind(rt, clock, writes, minutes)
    return rt, writes


def why(rt: Runtime) -> str:
    out = rt.get_output("blind", "why")
    assert isinstance(out, str)
    return out


def test_blind_auto_azimuth_range_from_the_facade(berlin: None) -> None:  # noqa: F811
    """az_from/az_to empty: the facade azimuth ± 90° (also through north); set: as given."""
    morning = at(2026, 7, 15, 9, 0)  # sun at about 95°
    rt, _ = blind_why(morning)  # the old fixed range 120..240
    assert why(rt).startswith("Sun not on the facade: azimuth")
    rt, _ = blind_why(morning, az_from=None, az_to=None)  # facade 180: 90..270
    assert why(rt) == "Shading starts in 8 min"
    # a north facade (0°): -90..90 through north, noon (180°) is away, the morning sun is on it
    noon = at(2026, 7, 15, 13, 15)
    rt, _ = blind_why(noon, az_from=None, az_to=None, facade_az=0)
    assert why(rt).endswith("outside 270–90°")
    rt, _ = blind_why(at(2026, 7, 15, 7, 0), az_from=None, az_to=None, facade_az=0)  # ~75°
    assert not why(rt).startswith("Sun not on the facade")
    # an explicit range through north
    rt, _ = blind_why(noon, az_from=300, az_to=60)
    assert why(rt).endswith("outside 300–60°")


def test_blind_auto_override_wins_over_cfg(berlin: None) -> None:  # noqa: F811
    """Effective setting = override (this blind) > cfg (Blind settings block) > default."""
    noon = at(2026, 7, 15, 12, 0)
    for cfg, override, pos in (
        ({}, None, 0.0),
        ({"pos_shade": 30}, None, 30.0),
        ({"pos_shade": 30}, {"pos_shade": 20}, 20.0),
        ({}, {"pos_shade": 20, "bogus": 1, "t_on_min": "x"}, 20.0),  # unknown/bad keys ignored
    ):
        _, writes = blind_why(noon, 12, override=override, **cfg)
        assert writes["out_pos"] == [pos], (cfg, override)
    _, writes = blind_why(noon, 12, override={"t_on_min": 20})  # this blind waits longer
    assert "out_pos" not in writes


def test_blind_auto_why(berlin: None) -> None:  # noqa: F811
    """Output why: the reason of the moment; the texts param translates it (why_<key>)."""
    noon = at(2026, 7, 15, 12, 0)
    rt, writes = blind_why(noon, 12)
    assert writes["out_pos"] == [0.0] and why(rt).startswith("Shading, slats ")
    rt, _ = blind_why(noon)
    assert why(rt) == "Shading starts in 8 min"
    rt, _ = blind_why(noon, elev_min=70)
    assert why(rt).startswith("Sun too low: ")
    rt, _ = blind_why(noon, sun_min=800)
    assert why(rt) == "Too little sun: 700 < 800 W/m²"
    rt, _ = blind_why(noon, t_max_min=35, t_room_min=30)
    assert why(rt) == "Not warm enough: max 30 < 35 °C, room 22 < 30 °C"
    # German texts from the template's translation
    snip = copy.deepcopy(SNIPPETS["builtin_blind_auto"])
    blocks = {b["id"]: b for b in snip["blocks"]}
    blocks["blind"]["params"]["texts"] = snip["i18n"]["de"]["params"]["blind"]["texts"]
    blocks["cfg"]["params"] = dict(LEGACY_AZ)
    clock = FakeClock(noon)
    rt = Runtime(as_plan(snip), clock, lambda *_: None, policy=CodePolicy(code=True))
    rt.start()
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    clock.advance(120)
    assert why(rt) == "Beschattung beginnt in 8 min"


def test_blind_auto_needs_the_sun_position(berlin: None) -> None:  # noqa: F811
    """Without elev/az in env nothing runs (outputs invalid, as with the old skip input)."""
    snip = copy.deepcopy(SNIPPETS["builtin_blind_auto"])
    snip["wires"] = [w for w in snip["wires"] if w["from"][0] != "sun"]
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = Runtime(as_plan(snip), clock, lambda *_: None, policy=CodePolicy(code=True))
    rt.start()
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    clock.advance(15 * 60)
    env = rt.get_output("env")
    assert isinstance(env, dict) and env["elev"] == 0.0  # unwired: the constant 0
    assert rt.get_output("blind", "shade") is False  # elevation 0 < elev_min
