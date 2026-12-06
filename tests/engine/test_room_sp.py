"""The pure room setpoint core ``room_sp.compute``: table tests over modes, presets and layers."""

from __future__ import annotations

import itertools
from typing import Any

import pytest

from custom_components.yaac.blocks import room_sp
from custom_components.yaac.engine.central import house_view

CLASSES = ("present", "away", "sleep", "vacation")
MODES = ("present", "away", "sleep", "vacation", "guests", "party")
CLASS_OF = {"guests": "present", "party": "present"}


def hv(mode: str, **kw: Any) -> dict[str, Any]:
    return house_view({"mode": mode, "class": CLASS_OF.get(mode, mode), **kw})


def P(preset: str = "radiator", **kw: Any) -> dict[str, Any]:
    return room_sp.resolve({"preset": preset, **kw})


def run(
    preset: str = "radiator", params: dict[str, Any] | None = None, **kw: Any
) -> room_sp.Result:
    kw.setdefault("sp", 21.0)
    return room_sp.compute(P(preset, **(params or {})), **kw)


# -- preset defaults per class -------------------------------------------------------------
@pytest.mark.parametrize(
    ("preset", "cls", "comfort", "os", "out"),
    [
        ("radiator", "present", True, "comfort", 21.0),
        ("radiator", "present", False, "eco", 19.0),
        ("radiator", "away", True, "eco", 18.0),
        ("radiator", "sleep", True, "eco", 19.0),
        ("radiator", "vacation", True, "protect", 16.0),
        ("floor", "present", True, "comfort", 21.0),
        ("floor", "present", False, "comfort", 21.0),  # no program on floor by default
        ("floor", "away", True, "comfort", 21.0),  # away changes nothing
        ("floor", "sleep", True, "eco", 20.5),
        ("floor", "vacation", True, "protect", 17.0),
    ],
)
def test_preset_defaults(preset: str, cls: str, comfort: bool, os: str, out: float) -> None:
    r = run(preset, house=hv(cls), comfort=comfort)
    assert (r.os, r.out) == (os, out)


@pytest.mark.parametrize("preset", room_sp.PRESETS)
@pytest.mark.parametrize("mode", MODES)
@pytest.mark.parametrize("comfort", [True, False])
@pytest.mark.parametrize("hvac", [None, 1, 0, 2])
def test_every_mode_preset_and_hvac_gives_a_sane_setpoint(
    preset: str, mode: str, comfort: bool, hvac: int | None
) -> None:
    p = P(preset)
    r = room_sp.compute(p, sp=21.0, house=hv(mode), comfort=comfort, hvac_mode=hvac)
    assert p["frost_c"] <= r.out <= p["heat_c"]
    assert r.os in ("comfort", "eco", "protect", "off")
    assert r.cool is (hvac == 2) and r.heat is (hvac in (None, 1))


def test_floor_never_lowers_more_than_half_a_kelvin_by_default() -> None:
    for cls, comfort in itertools.product(("present", "away", "sleep"), (True, False)):
        assert run("floor", house=hv(cls), comfort=comfort).out >= 20.5


def test_no_house_state_is_present() -> None:
    assert run(house=None).layer in ("program", "house")
    assert run("floor", house=None).out == 21.0
    assert run(house=house_view(None)).os == "comfort"


# -- mode_map resolution -------------------------------------------------------------------
def test_mode_map_exact_id_over_class_over_default() -> None:
    mm = {"guests": "comfort", "present": "protect"}
    p = {"mode_map": mm}
    assert run(params=p, house=hv("guests")).os == "comfort"  # exact id
    assert run(params=p, house=hv("party")).os == "protect"  # class of an unknown mode
    assert run(params=p, house=hv("away")).os == "eco"  # preset default
    assert run(params=p, house=hv("away")).where == "default"
    assert run(params=p, house=hv("guests")).where == "map_mode"
    assert run(params=p, house=hv("party")).where == "map_class"


def test_unknown_class_falls_back_to_present_default() -> None:
    v = house_view({"mode": "odd", "class": "odd"})
    assert run(house=v).os == "comfort"
    assert run(house=v, comfort=False).os == "eco"


def test_invalid_behaviour_in_map_is_skipped() -> None:
    assert run(params={"mode_map": {"away": "bogus"}}, house=hv("away")).os == "eco"


def test_defaults_map_merges_by_key() -> None:
    p = {"defaults_map": {"away": "protect"}}
    assert run(params=p, house=hv("away")).os == "protect"
    assert run(params=p, house=hv("sleep")).os == "eco"  # untouched keys keep the preset


@pytest.mark.parametrize("beh", room_sp.BEHAVIOURS)
@pytest.mark.parametrize("mode", MODES)
def test_every_behaviour_for_every_mode(beh: str, mode: str) -> None:
    r = run(params={"mode_map": {mode: beh}}, house=hv(mode), comfort=False)
    expect = {"comfort": "comfort", "eco": "eco", "protect": "protect", "off": "off"}
    assert r.os == expect.get(beh, "eco")  # schedule with the program off = eco


# -- the layers one by one -----------------------------------------------------------------
def test_local_off_is_the_frost_limit_and_beats_everything() -> None:
    r = run(local_mode="off", house=hv("present"), central={"force": "comfort", "ofs": 1.0})
    assert (r.os, r.out, r.layer) == ("off", 5.0, "off")


@pytest.mark.parametrize("mode", ["comfort", "eco", "protect"])
def test_local_mode_beats_force_and_house(mode: str) -> None:
    r = run(local_mode=mode, house=hv("vacation"), central={"force": "protect"})
    assert (r.os, r.layer) == (mode, "local")


def test_force_beats_house_and_program() -> None:
    r = run(house=hv("present"), central={"force": "protect"}, comfort=True)
    assert (r.os, r.layer, r.out) == ("protect", "force", 16.0)
    r = run(house=hv("vacation"), central={"force": "comfort"})
    assert (r.os, r.layer) == ("comfort", "force")


def test_house_beats_program_when_mapped_explicitly() -> None:
    r = run(params={"mode_map": {"present": "eco"}}, house=hv("present"), comfort=True)
    assert (r.os, r.layer) == ("eco", "house")


def test_program_only_where_the_mapping_says_schedule() -> None:
    assert run(house=hv("present"), comfort=False).layer == "program"
    assert run("floor", house=hv("present"), comfort=False).layer == "house"


# pairwise priority: the higher layer wins in every combination
LAYER_SETUPS = [
    ("off", {"local_mode": "off"}),
    ("local", {"local_mode": "eco"}),
    ("force", {"central": {"force": "protect"}}),
    ("house", {"house": hv("vacation")}),
]


@pytest.mark.parametrize(("hi", "lo"), list(itertools.combinations(range(len(LAYER_SETUPS)), 2)))
def test_pairwise_priority(hi: int, lo: int) -> None:
    (name_hi, kw_hi), (_, kw_lo) = LAYER_SETUPS[hi], LAYER_SETUPS[lo]
    merged = {**kw_lo, **kw_hi}
    assert run(**merged).layer == name_hi


# -- offsets, limits -----------------------------------------------------------------------
def test_offsets_only_on_comfort_and_eco() -> None:
    cen = {"ofs": 1.5}
    assert run(ofs=0.5, central=cen, house=hv("present")).out == 23.0
    assert run(ofs=0.5, central=cen, house=hv("away")).out == 18.0 + 2.0
    r = run(ofs=0.5, central=cen, house=hv("vacation"))
    assert (r.os, r.out, r.ofs_c) == ("protect", 16.0, 0.0)
    r = run(ofs=0.5, central=cen, local_mode="off")
    assert (r.out, r.ofs_c) == (5.0, 0.0)


def test_central_offset_is_limited_and_weighted() -> None:
    assert run(central={"ofs": 9.0}).ofs_c == 2.0
    assert run("floor", central={"ofs": -9.0}).ofs_c == -1.0
    assert run(params={"ofs_gain": 0.0}, central={"ofs": 1.0}).out == 21.0
    assert run(params={"ofs_gain": 0.5}, central={"ofs": 1.0}).ofs_c == 0.5
    assert run(params={"max_ofs_k": 0.5}, central={"ofs": 1.0}).ofs_c == 0.5


def test_malformed_central_is_ignored() -> None:
    assert run(central={"ofs": True, "force": "bogus"}).out == 21.0
    assert run(central={"ofs": "x"}).out == 21.0


def test_hard_limits_clamp_and_flag() -> None:
    r = run(sp=29.0, ofs=5.0)
    assert (r.out, r.clamped, r.raw) == (30.0, True, 34.0)
    r = run("floor", sp=29.0)
    assert r.out == 28.0 and r.clamped
    assert run(sp=2.0).out == 5.0
    assert run(sp=21.0).clamped is False


def test_protect_never_above_the_comfort_setpoint() -> None:
    assert run(sp=15.0, house=hv("vacation")).out == 15.0
    assert run(sp=3.0, house=hv("vacation")).out == 5.0  # hard floor


def test_eco_depth_follows_the_house_class_only_from_the_house() -> None:
    assert run(house=hv("away")).reduction == 3.0
    assert run(house=hv("sleep")).reduction == 2.0
    assert run(local_mode="eco", house=hv("away")).reduction == 2.0
    assert run(central={"force": "eco"}, house=hv("away")).reduction == 2.0
    assert run("floor", params={"mode_map": {"away": "eco"}}, house=hv("away")).out == 20.5


# -- cooling -------------------------------------------------------------------------------
def test_cooling_setpoints() -> None:
    r = run(house=hv("present"), hvac_mode=2)
    assert (r.cool, r.heat, r.out, r.os) == (True, False, 23.5, "comfort")
    assert run(house=hv("present"), hvac_mode=2, sp_cool=24.0).out == 24.0
    assert run("floor", house=hv("present"), hvac_mode=2).out == 24.0
    assert run(house=hv("away"), hvac_mode=2, sp_cool=24.0).out == 26.0  # eco raises
    assert run(house=hv("vacation"), hvac_mode=2).out == 29.0
    assert run(local_mode="off", hvac_mode=2).out == 30.0


def test_building_mode_off_keeps_the_heating_setpoint() -> None:
    r = run(house=hv("present"), hvac_mode=0)
    assert (r.heat, r.cool, r.out) == (False, False, 21.0)


# -- preheat -------------------------------------------------------------------------------
H = 3600.0


def test_vacation_preheat_window_floor() -> None:
    until = 1_000_000.0
    v = hv("vacation", until=until)
    lead = 6 * H  # 4 K * 150 min = 10 h, capped at 6 h
    r = run("floor", house=v, now=until - lead - 1)
    assert (r.os, r.out, r.preheat_at) == ("protect", 17.0, until - lead)
    r = run("floor", house=v, now=until - lead)
    assert (r.os, r.layer, r.out) == ("comfort", "preheat", 21.0)
    assert run("floor", house=v, now=until + 5 * H).os == "comfort"  # stays until the vacation ends


def test_vacation_preheat_radiator_lead_time() -> None:
    until = 1_000_000.0
    v = hv("vacation", until=until)
    lead = 5.0 * 20 * 60  # 5 K * 20 min
    assert run(house=v, now=until - lead - 1).os == "protect"
    assert run(house=v, now=until - lead).os == "comfort"


def test_preheat_off_unknown_return_and_pre_input() -> None:
    v = hv("vacation", until=1000.0)
    assert run("floor", params={"preheat": False}, house=v, now=2000.0).os == "protect"
    assert run("floor", house=hv("vacation"), now=2000.0).os == "protect"  # no return time
    r = run("floor", house=hv("vacation"), pre=True)
    assert (r.os, r.layer) == ("comfort", "preheat")


def test_preheat_only_on_vacation() -> None:
    v = hv("away", until=1000.0)
    assert run(house=v, now=2000.0).os == "eco"


# -- the migration guarantee ----------------------------------------------------------------
ALL_COMFORT = {m: "comfort" for m in (*MODES, *CLASSES)}


@pytest.mark.parametrize("preset", room_sp.PRESETS)
@pytest.mark.parametrize("mode", MODES)
@pytest.mark.parametrize("comfort", [True, False])
@pytest.mark.parametrize(("sp", "ofs"), [(21.0, 0.0), (19.5, 0.7), (22.0, -1.3), (6.0, 0.0)])
def test_all_comfort_without_central_is_sp_plus_offset(
    preset: str, mode: str, comfort: bool, sp: float, ofs: float
) -> None:
    r = run(
        preset, params={"mode_map": ALL_COMFORT}, sp=sp, ofs=ofs, house=hv(mode), comfort=comfort
    )
    assert r.out == sp + ofs and r.os == "comfort"


# -- parameters ----------------------------------------------------------------------------
def test_resolve_takes_the_preset_for_none_and_overrides() -> None:
    assert room_sp.resolve({"preset": "floor", "eco_k": None})["eco_k"] == 0.5
    assert room_sp.resolve({"preset": "floor", "eco_k": 1.0})["eco_k"] == 1.0
    assert room_sp.resolve({"preset": "bogus"})["preset"] == "radiator"
    assert room_sp.resolve({"eco_k": "x"})["eco_k"] == 2.0


def test_check_params() -> None:
    assert room_sp.check_params({"preset": "floor"}) == []
    assert room_sp.check_params({"preset": "x"})
    assert room_sp.check_params({"preset": "floor", "eco_k": "x"})
    assert room_sp.check_params({"preset": "floor", "eco_k": -1.0})
    assert room_sp.check_params({"preset": "floor", "heat_c": 6.0})
    assert room_sp.check_params({"preset": "floor", "mode_map": {"away": "bogus"}})
    assert room_sp.check_params({"preset": "floor", "mode_map": []})
