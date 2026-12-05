"""Invalid (unavailable / unknown) wired LIMIT, EXT_LOCK and EN go the safe way in the energy
blocks (setting ``invalid_inputs``: safe = default, ignore = the old behaviour). Failsafe review
2026-12-05, finding H4. FakeClock."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan
from .test_energy_battery import GRID as BAT_GRID
from .test_energy_battery import s as bat
from .test_energy_battery import strat


def test_the_setting_exists_in_every_kind_with_safe_as_default() -> None:
    for kind in ("power_balance", "load", "stages", "ev_charger", "battery", "sg_ready"):
        f = cfg_schemas.SCHEMAS[kind].fields["invalid_inputs"]
        assert f.default == "safe" and f.options == ("safe", "ignore"), kind
        assert cfg_schemas.check(cfg_schemas.SCHEMAS[kind], "invalid_inputs", "bogus")


# --- SG_READY ---------------------------------------------------------------------------------

SG_FAST = {"hold_min": 1, "boost_hold_min": 2, "use_force": True, "max_age_min": 0}


def sg(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("boost", "IN_BOOL"),
            ("lock", "IN_BOOL"),
            ("en", "IN_BOOL"),
            ("limit", "IN_BOOL"),
            ("ext", "IN_BOOL"),
            ("sg", "SG_READY", {**SG_FAST, **(params or {})}),
        ],
        [
            "boost.OUT>sg.BOOST",
            "lock.OUT>sg.LOCK",
            "en.OUT>sg.EN",
            "limit.OUT>sg.LIMIT",
            "ext.OUT>sg.EXT_LOCK",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(en=True, limit=False, ext=False, lock=False, boost=True)
    assert r.out("sg", "STATE") == 3
    return r


def state(r: Rig) -> Any:
    return r.out("sg", "STATE")


def why(r: Rig) -> Any:
    return r.out("sg", "WHY")


def test_sg_ready_invalid_limit_acts_like_14a_dimming() -> None:
    r = sg()
    r.set(limit=None)  # the control box contact is unavailable
    assert state(r) == 2 and why(r) == "normal (limit_invalid)"
    r.clock.advance(3600)
    assert state(r) == 2  # for as long as it stays invalid
    r.set(limit=False)
    r.clock.advance(60.01)  # hold_min of the normal state
    assert state(r) == 3


def test_sg_ready_invalid_limit_ignored_keeps_the_old_behaviour() -> None:
    r = sg({"invalid_inputs": "ignore"})
    r.set(limit=None)
    assert state(r) == 3 and "limit" not in why(r)


def test_sg_ready_invalid_en_is_off_and_state_normal() -> None:
    r = sg()
    r.set(en=None)
    assert state(r) == 2 and why(r) == "normal (en_invalid)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r = sg({"invalid_inputs": "ignore"})
    r.set(en=None)
    assert state(r) == 3


def test_sg_ready_invalid_en_releases_a_lock_to_normal() -> None:
    r = sg()
    r.set(boost=False, lock=True)
    r.clock.advance(180)
    assert state(r) == 1
    r.set(en=None)
    assert state(r) == 2 and (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)


def test_sg_ready_invalid_ext_lock_ends_boost_without_a_lock() -> None:
    r = sg()
    r.set(ext=None)  # the utility contact is unavailable: boost ends, no lock is assumed
    assert state(r) == 2 and why(r) == "normal (ext_lock_invalid)"
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.set(ext=False)
    r.clock.advance(60.01)
    assert state(r) == 3
    r = sg({"invalid_inputs": "ignore"})
    r.set(ext=None)
    assert state(r) == 3


def test_sg_ready_invalid_requests_still_count_as_not_requested() -> None:
    r = sg()
    r.set(boost=None)  # an invalid request is no request: normal operation
    r.clock.advance(120.01)
    assert state(r) == 2


# --- POWER_BALANCE ----------------------------------------------------------------------------


def balance(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("grid", "IN_REAL"),
            ("imp", "IN_REAL"),
            ("lim", "IN_BOOL"),
            ("b", "POWER_BALANCE", {"avg_s": 0, "round_w": 0, **(params or {})}),
        ],
        ["grid.OUT>b.GRID", "imp.OUT>b.IMPORT_MAX", "lim.OUT>b.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, grid=-1000.0, imp=6000.0)
    return r


def test_power_balance_invalid_limit_caps_the_import_part() -> None:
    r = balance()
    assert r.out("b", "BUDGET") == 7000
    r.set(lim=None)
    assert r.out("b", "BUDGET") == 1000 + 4200  # surplus + LIMIT_W
    assert r.out("b", "VALID") is True
    r.set(lim=False)
    assert r.out("b", "BUDGET") == 7000
    r = balance({"invalid_inputs": "ignore"})
    r.set(lim=None)
    assert r.out("b", "BUDGET") == 7000


# --- LOAD_SWITCH ------------------------------------------------------------------------------


def load(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("en", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            (
                "l",
                "LOAD_SWITCH",
                {"on_delay_s": 0, "off_delay_s": 0, "min_on_s": 0, "min_off_s": 0, "P": 5000.0}
                | (params or {}),
            ),
        ],
        ["bud.OUT>l.BUDGET", "en.OUT>l.EN", "force.OUT>l.FORCE", "lim.OUT>l.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, en=True, force=False, bud=0.0)
    return r


def test_load_switch_invalid_en_switches_off_and_invalid_limit_caps_force() -> None:
    r = load()
    r.set(bud=6000.0)
    assert r.out("l", "Q") is True
    r.set(en=None)
    assert r.out("l", "Q") is False
    r.set(en=True)
    assert r.out("l", "Q") is True
    # FORCE of a 5 kW load reaches only max(BUDGET, LIMIT_W = 4200 W) while limited
    r = load()
    r.set(force=True, lim=None)
    assert r.out("l", "Q") is False
    r.set(lim=False)
    assert r.out("l", "Q") is True


def test_load_switch_ignore_keeps_the_old_behaviour() -> None:
    r = load({"invalid_inputs": "ignore"})
    r.set(bud=6000.0)
    r.set(en=None)
    assert r.out("l", "Q") is True
    r = load({"invalid_inputs": "ignore"})
    r.set(force=True, lim=None)
    assert r.out("l", "Q") is True


# --- STAGES -----------------------------------------------------------------------------------


def stages(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("en", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            (
                "h",
                "STAGES",
                {
                    "up_delay_s": 0,
                    "down_delay_s": 0,
                    "hold_s": 0,
                    "stages": 3,
                    "switching": "cumulative",
                    "p1": 2000,
                    "p2": 2000,
                    "p3": 2000,
                    "T": 40.0,
                    **(params or {}),
                },
            ),
        ],
        ["bud.OUT>h.BUDGET", "en.OUT>h.EN", "lim.OUT>h.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, en=True, bud=6000.0)
    return r


def test_stages_invalid_en_switches_off() -> None:
    r = stages()
    assert r.out("h", "P_ON") == 6000
    r.set(en=None)
    assert r.out("h", "P_ON") == 0
    r.set(en=True)
    assert r.out("h", "P_ON") == 6000
    r = stages({"invalid_inputs": "ignore"})
    r.set(en=None)
    assert r.out("h", "P_ON") == 6000


def test_stages_force_is_capped_by_an_invalid_limit() -> None:
    p = plan(
        [
            ("force", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            (
                "h",
                "STAGES",
                {"up_delay_s": 0, "hold_s": 0, "stages": 3, "p1": 2000, "p2": 2000, "p3": 2000},
            ),
        ],
        ["force.OUT>h.FORCE", "lim.OUT>h.LIMIT"],
    )
    r = Rig(p)
    r.set(lim=False, force=True)
    assert r.out("h", "P_ON") == 6000
    r.set(lim=None)  # FORCE only up to LIMIT_W = 4200: two stages
    assert r.out("h", "P_ON") == 4000


# --- EV_CHARGER -------------------------------------------------------------------------------


def charger(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("en", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            (
                "ev",
                "EV_CHARGER",
                {
                    "on_delay_s": 0,
                    "off_delay_s": 0,
                    "min_on_min": 0,
                    "min_off_min": 0,
                    "amps_hold_s": 0,
                    "phases": "3",
                    "MODE": 3.0,
                    "LIMIT_W": 2000.0,
                    **(params or {}),
                },
            ),
        ],
        ["en.OUT>ev.EN", "lim.OUT>ev.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lim=False, en=True)
    return r


def test_ev_charger_invalid_limit_pauses_when_the_minimum_is_above_the_cap() -> None:
    r = charger()
    assert r.out("ev", "ENABLE") is True and r.out("ev", "STATE") == "charging"
    r.set(lim=None)  # 3 phases at 6 A = 4.1 kW > LIMIT_W 2 kW
    assert r.out("ev", "ENABLE") is False and r.out("ev", "STATE") == "limit_invalid"
    r.set(lim=False)
    assert r.out("ev", "ENABLE") is True
    r = charger({"invalid_inputs": "ignore"})
    r.set(lim=None)
    assert r.out("ev", "ENABLE") is True


def test_ev_charger_invalid_en_stops_charging() -> None:
    r = charger()
    assert r.out("ev", "ENABLE") is True
    r.set(en=None)
    assert r.out("ev", "ENABLE") is False and r.out("ev", "STATE") == "en_invalid"
    r.set(en=True)
    assert r.out("ev", "ENABLE") is True
    r = charger({"invalid_inputs": "ignore"})
    r.set(en=None)
    assert r.out("ev", "ENABLE") is True


# --- BATTERY_STRATEGY -------------------------------------------------------------------------


def test_battery_strategy_invalid_limit_holds_instead_of_grid_charging() -> None:
    r = strat({**BAT_GRID, "LIMIT_W": 0.0})
    assert bat(r, "MODE") == 1
    r.set(lim=None)
    assert (bat(r, "MODE"), bat(r, "WHY"), bat(r, "P_SET")) == (2, "limit_invalid", 0)
    r.set(lim=False)
    r.clock.advance(15 * 60 + 1)
    assert bat(r, "MODE") == 1
    r = strat({**BAT_GRID, "LIMIT_W": 0.0, "invalid_inputs": "ignore"})
    r.set(lim=None)
    assert bat(r, "MODE") == 1


def test_battery_strategy_invalid_en_is_off() -> None:
    r = strat(BAT_GRID)
    assert bat(r, "MODE") == 1
    r.set(en=None)
    assert (bat(r, "MODE"), bat(r, "WHY"), bat(r, "VALID")) == (0, "en_invalid", False)
    r.set(en=False)
    assert bat(r, "WHY") == "off"
    r = strat({**BAT_GRID, "invalid_inputs": "ignore"})
    r.set(en=None)
    assert bat(r, "MODE") == 1


@pytest.mark.parametrize("kind", ["load", "stages"])
def test_defaults_resolve_to_safe(kind: str) -> None:
    assert cfg_schemas.defaults(kind)["invalid_inputs"] == "safe"


def test_load_switch_invalid_p_never_switches_on_and_a_running_load_keeps_its_p() -> None:
    def mk(extra: dict[str, Any]) -> Rig:
        fast = {"on_delay_s": 0, "off_delay_s": 0, "min_on_s": 0, "min_off_s": 0}
        p = plan(
            [("bud", "IN_REAL"), ("pw", "IN_REAL"), ("l", "LOAD_SWITCH", fast | extra)],
            ["bud.OUT>l.BUDGET", "pw.OUT>l.P"],
        )
        assert validate(p) == []
        return Rig(p)

    r = mk({})
    r.set(bud=3000.0, pw=None)
    assert r.out("l", "Q") is False  # 0 W would look free: not switched on
    r.set(pw=2000.0)
    assert r.out("l", "Q") is True
    r.set(pw=None)  # reading lost while running: no flapping, the last P still counts
    assert r.out("l", "Q") is True and r.out("l", "P_ON") == 2000.0
    r.set(bud=1000.0)  # the budget really falls short of the held P: sheds
    assert r.out("l", "Q") is False
    # ignore: the old behaviour, an invalid P counts as 0 W
    r = mk({"invalid_inputs": "ignore"})
    r.set(bud=3000.0, pw=None)
    assert r.out("l", "Q") is True
