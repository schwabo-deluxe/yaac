"""SG_READY: contacts, priorities, hold times, lock limits and the daily budget, hard vetoes,
external lock, §14a dimming and compressor times (FakeClock)."""

from __future__ import annotations

import random
from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_devices, cfg_schemas
from custom_components.yaac.engine import sg_rules
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

FAST = {
    "hold_min": 1,
    "boost_hold_min": 2,
    "lock_max_min": 5,
    "lock_pause_min": 3,
    "use_force": True,
}


def rig(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("lock", "IN_BOOL"),
            ("boost", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("en", "IN_BOOL"),
            ("sg", "SG_READY", {**FAST, **(params or {})}),
        ],
        ["lock.OUT>sg.LOCK", "boost.OUT>sg.BOOST", "force.OUT>sg.FORCE", "en.OUT>sg.EN"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lock=False, boost=False, force=False, en=True)
    return r


def st(r: Rig) -> Any:
    return r.out("sg", "STATE")


def test_contacts_and_decode_round_trip() -> None:
    for state in (1, 2, 3, 4):
        for swap in (False, True):
            assert sg_rules.decode(*sg_rules.contacts(state, swap), swap) == state
    assert sg_rules.contacts(1) == (True, False)
    assert sg_rules.contacts(1, True) == (False, True)


def test_priorities_and_outputs() -> None:
    r = rig()
    assert st(r) == 2
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.set(boost=True)
    assert st(r) == 3  # normal held long ago: at once
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, True)
    r.set(force=True)
    assert st(r) == 4  # 3 <-> 4 at once
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, True)
    r.set(lock=True)
    assert st(r) == 4  # S5: an economic lock waits for the boost hold
    r.clock.advance(120.01)
    assert st(r) == 1
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


def test_short_boost_pulse_still_holds_boost_hold_min() -> None:
    r = rig()
    r.set(boost=True)
    r.clock.advance(5)
    r.set(boost=False)
    assert st(r) == 3
    r.clock.advance(110)
    assert st(r) == 3
    r.clock.advance(5.01)  # woken at 120 s
    assert st(r) == 2


def test_force_without_use_force_gives_boost_and_swap() -> None:
    r = rig({"use_force": False, "swap": True})
    r.set(force=True)
    assert st(r) == 3
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


def test_en_false_ends_boost_at_once() -> None:
    """EN false (e.g. NOT of a §14a signal) ends boost / force at once, not after
    boost_hold_min."""
    r = rig()
    r.set(boost=True)
    assert st(r) == 3
    r.set(en=False)
    assert st(r) == 2


def test_lock_ends_at_max_then_pause() -> None:
    r = rig()
    r.set(lock=True)
    assert st(r) == 1
    r.clock.advance(300.01)  # lock_max 5 min
    assert st(r) == 2
    assert r.out("sg", "LOCK_LEFT") < 360 - 4.9
    r.clock.advance(170)
    assert st(r) == 2  # pause 3 min
    r.clock.advance(10.01)
    assert st(r) == 1


def test_lock_released_respects_hold() -> None:
    r = rig()
    r.set(lock=True)
    r.clock.advance(20)
    r.set(lock=False)
    assert st(r) == 1  # hold_min 1 min
    r.clock.advance(40.01)
    assert st(r) == 2


def test_daily_lock_budget_and_midnight_reset() -> None:
    r = rig({"lock_max_min": 60, "lock_pause_min": 0, "lock_day_max_min": 90})
    r.set(lock=True)
    r.clock.advance(3600.01)
    assert st(r) == 2  # single lock used up
    r.clock.advance(60.01)  # no pause, but hold_min in normal
    assert st(r) == 1
    r.clock.advance(1800.01)
    assert st(r) == 2  # daily budget used up
    assert r.out("sg", "LOCK_LEFT") == 0
    r.clock.advance(86460 - r.clock.now())  # just past local midnight: budget back
    assert st(r) == 1
    assert r.out("sg", "LOCK_LEFT") > 80


def test_retain_keeps_machine_state() -> None:
    r = rig()
    r.set(lock=True)
    r.clock.advance(120)
    r.set(boost=True)  # an execution accounts the 120 s
    state = r.rt.blocks["sg"].get_state()
    assert state["m_state"] == 1
    r2 = rig()
    r2.rt.blocks["sg"].set_state(state)
    r2.set(lock=True)
    assert st(r2) == 1
    assert r2.rt.blocks["sg"].m.lock_s >= 120


def test_lock_from_normal_is_immediate_and_from_boost_waits_for_the_hold() -> None:
    """S5: a price lock 30 s after a boost start does not stop the compressor inside its
    minimum run time; from normal it starts at once."""
    r = rig()
    r.set(lock=True)
    assert st(r) == 1
    r = rig()
    r.set(boost=True)
    r.clock.advance(30)
    r.set(lock=True)
    assert st(r) == 3
    r.clock.advance(60)
    assert st(r) == 3
    r.clock.advance(30.01)  # woken when boost_hold_min (2 min) has passed
    assert st(r) == 1


def test_en_false_releases_a_lock_at_once() -> None:
    """S5: EN false ends a running lock at once, not after hold_min."""
    r = rig({"hold_min": 10})
    r.set(lock=True)
    assert st(r) == 1
    r.clock.advance(10)
    r.set(en=False)
    assert st(r) == 2
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)


def test_room_offset_in_boost_and_force_with_sign_by_season() -> None:
    """ROOM_OFS = +boost_room_k in boost / force (heating), −boost_room_k with COOL, else 0."""
    p = plan(
        [
            ("boost", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("lock", "IN_BOOL"),
            ("cool", "IN_BOOL"),
            ("sg", "SG_READY", {**FAST, "boost_room_k": 1.5, "boost_cool": True}),
        ],
        ["boost.OUT>sg.BOOST", "force.OUT>sg.FORCE", "lock.OUT>sg.LOCK", "cool.OUT>sg.COOL"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(boost=False, force=False, lock=False, cool=False)
    assert r.out("sg", "ROOM_OFS") == 0.0
    r.set(boost=True)
    assert r.out("sg", "ROOM_OFS") == 1.5
    r.set(force=True)
    assert st(r) == 4 and r.out("sg", "ROOM_OFS") == 1.5
    r.set(cool=True)
    assert r.out("sg", "ROOM_OFS") == -1.5
    r.set(force=False, boost=False)
    r.clock.advance(120.01)
    assert st(r) == 2 and r.out("sg", "ROOM_OFS") == 0.0
    r.set(lock=True)
    assert st(r) == 1 and r.out("sg", "ROOM_OFS") == 0.0


def test_room_offset_default_is_one_kelvin() -> None:
    r = rig()
    r.set(boost=True)
    assert r.out("sg", "ROOM_OFS") == 1.0


def test_cooling_raise_is_off_by_default() -> None:
    p = plan(
        [("boost", "IN_BOOL"), ("cool", "IN_BOOL"), ("sg", "SG_READY")],
        ["boost.OUT>sg.BOOST", "cool.OUT>sg.COOL"],
    )
    r = Rig(p)
    r.set(boost=True, cool=True)
    assert st(r) == 3 and r.out("sg", "ROOM_OFS") == 0.0


# --- safety: vetoes, external lock, §14a, compressor times -----------------------------------


def safe_rig(params: dict[str, Any] | None = None, run: bool = False) -> Rig:
    blocks: list[Any] = [
        ("lock", "IN_BOOL"),
        ("boost", "IN_BOOL"),
        ("force", "IN_BOOL"),
        ("ext", "IN_BOOL"),
        ("limit", "IN_BOOL"),
        ("ok", "IN_BOOL"),
        ("troom", "IN_REAL"),
        ("tdhw", "IN_REAL"),
        ("sg", "SG_READY", {**FAST, **(params or {})}),
    ]
    wires = [
        "lock.OUT>sg.LOCK",
        "boost.OUT>sg.BOOST",
        "force.OUT>sg.FORCE",
        "ext.OUT>sg.EXT_LOCK",
        "limit.OUT>sg.LIMIT",
        "ok.OUT>sg.DATA_OK",
        "troom.OUT>sg.T_ROOM",
        "tdhw.OUT>sg.T_DHW",
    ]
    if run:
        blocks.append(("run", "IN_BOOL"))
        wires.append("run.OUT>sg.RUN")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    start: dict[str, Any] = {"lock": False, "boost": False, "force": False, "ext": False}
    start |= {"limit": False, "ok": True, "troom": 21.0, "tdhw": 50.0}
    if run:
        start["run"] = False
    r.set(**start)
    return r


def why(r: Rig) -> Any:
    return r.out("sg", "WHY")


def test_defaults_lock_and_force_safe() -> None:
    d = cfg_schemas.defaults("sg_ready")
    assert d["use_force"] is False and d["boost_cool"] is False
    assert d["room_min_c"] == 19.0 and d["dhw_min_c"] == 40.0
    assert cfg_schemas.defaults("thermal_plan")["use_lock"] is False


def test_room_and_dhw_veto_end_a_lock_at_once_with_hysteresis() -> None:
    r = safe_rig()
    r.set(lock=True)
    assert st(r) == 1 and why(r) == "lock"
    r.set(troom=18.9)  # below room_min 19: the lock ends at once, despite hold_min
    assert st(r) == 2 and why(r) == "normal (veto_room)"
    r.clock.advance(400)  # pause over
    r.set(troom=19.1)  # inside the hysteresis (0.3 K): still vetoed
    assert st(r) == 2
    r.set(troom=19.4)
    assert st(r) == 1
    r.set(tdhw=39.0)
    assert st(r) == 2 and "veto_dhw" in why(r)


def test_unwired_temperatures_are_not_checked() -> None:
    r = rig()
    r.set(lock=True)
    assert st(r) == 1 and r.out("sg", "WHY") == "lock"


def test_frozen_sensor_and_data_ok_veto() -> None:
    r = safe_rig({"max_age_min": 30, "lock_max_min": 120})
    r.set(lock=True)
    assert st(r) == 1
    r.clock.advance(60)
    r.set(troom=21.1, tdhw=50.5)
    r.clock.advance(30 * 60 + 1)  # T_ROOM / T_DHW unchanged for 30 min: woken, veto
    assert st(r) == 2 and "veto_stale" in why(r)
    r.set(troom=21.2, tdhw=50.4)
    r.clock.advance(181)  # pause after the lock
    assert st(r) == 1
    r.set(ok=False)  # e.g. IN_REAL.VALID (stale_min) or THERMAL_PLAN.VALID false
    assert st(r) == 2 and "veto_data" in why(r)


def test_external_lock_counts_into_the_budget_and_keeps_contacts_normal() -> None:
    r = safe_rig({"lock_max_min": 5, "lock_pause_min": 3, "lock_day_max_min": 8})
    r.set(boost=True)
    assert st(r) == 3
    r.set(ext=True)  # utility lock: state 1 at once, even inside boost_hold_min
    assert st(r) == 1 and why(r) == "lock (ext_lock)"
    # OR-ed: the own contacts show the lock too (shared EVU terminal is never released)
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)
    r.clock.advance(6 * 60)  # longer than lock_max: the external lock stays
    r.set(boost=False)
    assert st(r) == 1
    r.set(ext=False)
    assert st(r) == 2  # ends with the external one
    assert r.out("sg", "LOCK_LEFT") == pytest.approx(2.0, abs=0.1)  # 6 of 8 min used
    r.set(lock=True)
    assert st(r) == 2  # pause after the external lock
    r.clock.advance(3 * 60 + 1)
    assert st(r) == 1
    r.clock.advance(2 * 60 + 1)
    assert st(r) == 2  # daily budget (incl. the external lock) used up
    assert r.out("sg", "LOCK_LEFT") == 0


def test_own_lock_continues_an_external_one_only_within_the_single_lock_budget() -> None:
    r = safe_rig({"lock_max_min": 5})
    r.set(ext=True, lock=True)
    r.clock.advance(4 * 60)
    r.set(ext=False)
    assert st(r) == 1 and why(r) == "lock"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)
    r.clock.advance(60.01)
    assert st(r) == 2  # 5 min in all


def test_short_external_lock_ends_without_hold_min() -> None:
    r = safe_rig({"hold_min": 10})
    r.set(ext=True)
    r.clock.advance(60)
    r.set(ext=False)
    assert st(r) == 2


def test_limit_ends_boost_at_once_and_never_locks() -> None:
    r = safe_rig()
    r.set(force=True)
    assert st(r) == 4
    r.clock.advance(10)
    r.set(limit=True)  # §14a dimming: no boost_hold_min wait, no lock
    assert st(r) == 2 and why(r) == "normal (limit)"
    r.clock.advance(3600)
    assert st(r) == 2
    r.set(limit=False)
    assert st(r) == 4


def test_compressor_min_run_delays_a_lock_and_min_off_blocks_force() -> None:
    r = safe_rig({"min_run_min": 10, "min_off_min": 5}, run=True)
    r.set(run=True)
    r.set(lock=True)
    assert st(r) == 2 and why(r) == "normal (min_run)"
    r.clock.advance(10 * 60 + 1)  # woken at the end of the minimum run
    assert st(r) == 1
    r.set(lock=False, run=False)
    r.clock.advance(120)
    r.set(force=True)
    assert st(r) == 3 and "min_off" in why(r)
    r.clock.advance(3 * 60 + 1)
    assert st(r) == 4


def test_retain_keeps_the_external_flag() -> None:
    r = safe_rig()
    r.set(ext=True)
    state = r.rt.blocks["sg"].get_state()
    assert state["m_ext"] is True
    r2 = safe_rig()
    r2.rt.blocks["sg"].set_state(state)
    assert r2.rt.blocks["sg"].m.ext is True


def test_contacts_swapped_setting_and_legacy_swap() -> None:
    for params in ({"contacts": "swapped"}, {"swap": True}):
        r = rig(params)
        r.set(lock=True)
        assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, True)
    r = rig({"contacts": "bwp"})
    r.set(lock=True)
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


def test_floor_heating_never_sets_force() -> None:
    r = rig({"floor_heating": True})
    r.set(force=True)
    assert st(r) == 3 and r.out("sg", "WHY") == "boost (floor)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, True)


# --- supported states, shared utility terminal, brand presets ------------------------------


def test_parse_states() -> None:
    assert sg_rules.parse_states("1-2-3") == frozenset((1, 2, 3))
    assert sg_rules.parse_states("3") == frozenset((2, 3))  # normal always
    assert sg_rules.parse_states("") == sg_rules.ALL_STATES
    assert sg_rules.parse_states(None) == sg_rules.ALL_STATES
    r = sg_rules.SgRules.from_cfg({"sg_states": "2-3", "lock_is_evu": True})
    assert r.states == frozenset((1, 2, 3))  # the shared utility terminal is state 1


def test_without_state_4_force_gives_boost() -> None:
    r = rig({"sg_states": "1-2-3"})
    r.set(force=True)
    assert st(r) == 3 and why(r) == "boost (unsupported)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, True)


def test_without_state_1_no_lock_and_an_external_lock_ends_boost_at_once() -> None:
    r = safe_rig({"sg_states": "2-3"})
    r.set(lock=True)
    assert st(r) == 2 and why(r) == "normal (unsupported)"
    r.set(lock=False, boost=True)
    assert st(r) == 3
    r.set(ext=True)  # the contacts cannot show the lock: boost ends at once, like LIMIT
    assert st(r) == 2 and why(r) == "normal (ext_lock, unsupported)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.set(ext=False)
    assert st(r) == 2  # normal keeps hold_min
    r.clock.advance(60.01)
    assert st(r) == 3


def test_without_state_4_or_1() -> None:
    r = rig({"sg_states": "2-3", "use_force": True})
    r.set(force=True)
    assert st(r) == 3  # 4 unsupported: boost
    r = rig({"sg_states": "2-3-4"})
    r.set(lock=True)
    assert st(r) == 2 and why(r) == "normal (unsupported)"


def test_lock_is_evu_needs_the_wired_utility_signal() -> None:
    r = rig({"lock_is_evu": True, "sg_states": "2-3"})
    assert why(r) == "normal (evu_unwired)"
    r.set(lock=True)
    assert st(r) == 1  # state 1 is the shared utility terminal: always supported
    r = safe_rig({"lock_is_evu": True, "lock_max_min": 5})
    assert why(r) == "normal"
    r.set(ext=True)
    r.clock.advance(30 * 60)  # far beyond lock_max_min: the utility lock is never released
    assert st(r) == 1 and why(r) == "lock (ext_lock)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


@pytest.mark.parametrize("preset", sorted(cfg_devices.SG_BRANDS))
def test_brand_presets_never_set_an_unsupported_state(preset: str) -> None:
    eff = cfg_schemas.effective("sg_ready", {"preset": preset})
    ok = sg_rules.parse_states(eff["sg_states"]) | ({1} if eff["lock_is_evu"] else set())
    swap = eff["contacts"] == "swapped"
    params = {k: v for k, v in eff.items() if k not in FAST} | {"use_force": True}
    r = safe_rig(params)
    rnd = random.Random(preset)
    seen = set()
    for _ in range(300):
        port = rnd.choice(("lock", "boost", "force", "ext", "limit"))
        r.set(**{port: rnd.random() < 0.5})
        r.clock.advance(rnd.choice((1, 30, 61, 130, 400)))
        state = int(st(r))
        seen.add(state)
        assert state in ok, (preset, state)
        assert sg_rules.decode(r.out("sg", "SG1"), r.out("sg", "SG2"), swap) == state
    assert seen <= ok


def test_brand_presets_are_complete() -> None:
    schema = cfg_schemas.SCHEMAS["sg_ready"]
    brands = {
        "generic_bwp", "viessmann_vitocal", "vaillant_arotherm_plus", "bosch_buderus",
        "nibe_s_f", "mitsubishi_ecodan", "stiebel_isg_plus", "panasonic_aquarea",
        "daikin_altherma3", "samsung_ehs", "lg_therma_v", "idm", "lambda_eu_l", "luxtronik",
        "kermi_xcenter", "ochsner_ote", "wolf_eebus",
    }  # fmt: skip
    assert set(schema.presets) == brands
    timing = {"hold_min", "boost_hold_min", "lock_max_min", "lock_pause_min", "lock_day_max_min"}
    info = ("accessory", "needs_device_setting", "p14a_iface", "local_api")
    for name, values in schema.presets.items():
        assert cfg_schemas.problems("sg_ready", {"preset": name}) == [], name
        assert {"sg_states", "contacts", "lock_is_evu"} <= set(values), name
        assert not timing & set(values), name  # hold times stay at the BWP rules
        assert values.get("use_force") is not True, name  # state 4 stays opt-in
        for key in filter(None, map(str.strip, str(values.get("unverified", "")).split(","))):
            assert key in schema.fields, (name, key)
        if name != "generic_bwp":
            assert all(k in values for k in info), name
    eff = cfg_schemas.effective("sg_ready", {"preset": "viessmann_vitocal"})
    assert eff["force_flow_max_c"] == 74.0 and eff["lock_is_evu"] is True
    assert (
        cfg_schemas.effective("sg_ready", {"preset": "vaillant_arotherm_plus"})["sg_states"]
        == "1-2-3"
    )
    for name in ("mitsubishi_ecodan", "stiebel_isg_plus", "panasonic_aquarea"):
        assert cfg_schemas.effective("sg_ready", {"preset": name})["contacts"] == "swapped"


def test_new_evcc_presets_are_valid_and_documented() -> None:
    from custom_components.yaac.blocks import descriptions_devices as en
    from custom_components.yaac.blocks import descriptions_devices_de as de

    new = ("idm", "lambda_eu_l", "luxtronik", "kermi_xcenter", "ochsner_ote", "wolf_eebus")
    schema = cfg_schemas.SCHEMAS["sg_ready"]
    for name in new:
        values = schema.presets[name]
        assert set(values) <= set(schema.fields), name
        assert sg_rules.parse_states(values["sg_states"]), name
        assert values["unverified"], name  # evcc does not confirm the SG wiring
        assert "evcc" in values["local_api"], name
        for mod in (en, de):
            assert mod.CFG_TEXTS["sg_ready"]["presets"][name], (mod.__name__, name)
    assert sg_rules.parse_states(schema.presets["luxtronik"]["sg_states"]) == {1, 2, 3}


def test_building_presets_floor_lag_is_wet_screed() -> None:
    presets = cfg_schemas.SCHEMAS["building"].presets
    for name in ("house_5kw", "house_7kw", "house_10kw"):
        assert presets[name]["tau_floor_h"] == 1.5, name
    assert presets["house_14kw"]["tau_floor_h"] == 0.0  # radiators


# --- failsafe: vetoes end boost / force, boost budgets, downtime counts (review 2026-12-05) ----


def sg_alone(params: dict[str, Any], start: float = 0.0, restore: Any = None) -> Rig:
    """An SG_READY with constant requests (``params["BOOST"]`` ...): valid from the first run."""
    p = plan([("sg", "SG_READY", {**FAST, **params})], [])
    assert validate(p) == []
    return Rig(p, start=start, restore=restore)


def test_stale_data_ends_boost_and_force_not_only_the_lock() -> None:
    r = safe_rig({"max_age_min": 30})
    r.set(boost=True)
    assert st(r) == 3
    r.clock.advance(30 * 60 + 1)  # T_ROOM / T_DHW unchanged for 30 min: frozen sensors
    assert st(r) == 2 and "veto_stale" in why(r)
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.set(troom=21.5)
    r.clock.advance(1)
    assert st(r) == 2  # the other sensor still frozen
    r.set(tdhw=50.5)
    r.clock.advance(60.01)  # hold_min of the normal state
    assert st(r) == 3
    r.set(force=True)
    assert st(r) == 4
    r.set(ok=False)  # e.g. THERMAL_PLAN.VALID false: no force either
    assert st(r) == 2 and "veto_data" in why(r)
    r.set(ok=True)
    r.clock.advance(60.01)
    assert st(r) == 4


def test_invalid_data_ok_counts_as_veto_data() -> None:
    r = safe_rig()
    r.set(boost=True)
    assert st(r) == 3
    r.set(ok=None)
    assert st(r) == 2 and "veto_data" in why(r)
    r = safe_rig({"invalid_inputs": "ignore"})
    r.set(boost=True, ok=None)
    assert st(r) == 3


def test_a_too_warm_room_or_tank_ends_boost_and_force_with_hysteresis() -> None:
    r = safe_rig({"room_max_c": 25.0, "dhw_max_c": 60.0})
    r.set(boost=True)
    assert st(r) == 3
    r.set(troom=25.0)
    assert st(r) == 2 and "veto_room_max" in why(r)
    r.clock.advance(120)
    r.set(troom=24.8)  # inside the 0.3 K hysteresis
    assert st(r) == 2
    r.set(troom=24.6)
    r.clock.advance(60.01)
    assert st(r) == 3
    r.set(tdhw=60.0)
    assert st(r) == 2 and "veto_dhw_max" in why(r)
    r.set(tdhw=58.5)  # inside the 2 K hysteresis
    r.clock.advance(120)
    assert st(r) == 2
    r.set(tdhw=57.5)
    r.clock.advance(60.01)
    assert st(r) == 3
    # 0 = off
    r = safe_rig({"room_max_c": 0, "dhw_max_c": 0})
    r.set(boost=True, troom=40.0, tdhw=80.0)
    assert st(r) == 3


def test_a_warm_room_does_not_stop_a_cooling_boost() -> None:
    p = plan(
        [("c", "IN_BOOL"), ("t", "IN_REAL"), ("sg", "SG_READY", {**FAST, "BOOST": True})],
        ["c.OUT>sg.COOL", "t.OUT>sg.T_ROOM"],
    )
    r = Rig(p)
    r.set(c=False, t=28.0)
    assert st_of(r) == 2 and "veto_room_max" in why_of(r)
    r.set(c=True)
    r.clock.advance(60.01)  # hold_min of the normal state
    assert st_of(r) == 3  # cooling season: a warm room is no veto


def test_boost_and_force_budgets_latch_until_the_request_ends() -> None:
    r = safe_rig({"boost_max_min": 10, "force_max_min": 4})
    r.set(force=True)
    assert st(r) == 4
    r.clock.advance(4 * 60 + 1)  # force budget used up: boost goes on
    assert st(r) == 3 and "force_max" in why(r)
    r.clock.advance(6 * 60)  # 10 min of boost + force in all
    assert st(r) == 2 and "boost_max" in why(r)
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.clock.advance(3600)
    assert st(r) == 2  # the request is still there: refused
    r.set(force=False)
    r.clock.advance(120)
    r.set(boost=True)
    assert st(r) == 3  # a new request is fine
    r.clock.advance(10 * 60 + 1)
    assert st(r) == 2
    r.set(boost=False)
    r.clock.advance(120)
    r.set(force=True)
    assert st(r) == 4


def test_budget_defaults_and_zero_means_unlimited() -> None:
    d = cfg_schemas.defaults("sg_ready")
    assert (d["boost_max_min"], d["force_max_min"]) == (240.0, 60.0)
    assert (d["room_max_c"], d["dhw_max_c"]) == (26.0, 65.0)
    r = safe_rig({"boost_max_min": 0, "force_max_min": 0, "max_age_min": 0})
    r.set(force=True)
    r.clock.advance(24 * 3600)
    assert st(r) == 4


def test_downtime_of_the_plan_counts_into_the_lock() -> None:
    """Lock 30 min, then the plan / Home Assistant is down for 5 h: the restart finds the
    lock over (max 2 h), the pause after it applies."""
    params = {"LOCK": True, "lock_max_min": 120, "lock_pause_min": 120, "lock_day_max_min": 480}
    r = sg_alone(params)
    assert st(r) == 1
    r.clock.advance(30 * 60)
    assert st(r) == 1
    states = r.rt.retained_states()
    r2 = sg_alone(params, start=r.clock.now() + 5 * 3600, restore=states)
    assert st_of(r2) == 2  # the 5 h count: lock_max_min is long over
    assert (r2.out("sg", "SG1"), r2.out("sg", "SG2")) == (False, False)
    r2.clock.advance(119 * 60)
    assert st_of(r2) == 2  # pause_s of the lock_pause_min
    r2.clock.advance(2 * 60)
    assert st_of(r2) == 1
    # without the downtime in the clock (a restart at once) the lock goes on
    r3 = sg_alone(params, start=r.clock.now() + 10, restore=states)
    assert st_of(r3) == 1


def test_downtime_ends_a_boost_that_has_used_up_its_budget() -> None:
    params = {"BOOST": True, "boost_max_min": 240}
    r = sg_alone(params)
    assert st_of(r) == 3
    states = r.rt.retained_states()
    r2 = sg_alone(params, start=r.clock.now() + 5 * 3600, restore=states)
    assert st_of(r2) == 2 and "boost_max" in why_of(r2)


def st_of(r: Rig) -> Any:
    return r.out("sg", "STATE")


def why_of(r: Rig) -> Any:
    return r.out("sg", "WHY")
