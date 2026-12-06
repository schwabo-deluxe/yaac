"""SETPOINT_MODE: the block around the room setpoint core (FakeClock, hidden house / central input)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.base import REGISTRY
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

H = 3600.0
T0 = 1_000_000.0


def rig(params: dict[str, Any] | None = None, start: float = T0, sp: float | None = 21.0) -> Rig:
    p = plan(
        [
            ("sp", "IN_REAL"),
            ("ofs", "IN_REAL"),
            ("c", "IN_BOOL"),
            ("s", "SETPOINT_MODE", params or {}),
        ],
        ["sp.OUT>s.SP", "ofs.OUT>s.OFS", "c.OUT>s.COMFORT"],
    )
    assert validate(p) == []
    r = Rig(p, start=start)
    r.params = params or {}
    if sp is not None:
        r.set(sp=sp)
    return r


def mode(r: Rig, value: str) -> None:
    r.rt.set_params("s", {**r.params, "MODE": value})


def house(mode: str, cls: str | None = None, **kw: Any) -> dict[str, Any]:
    return {"mode": mode, "class": cls or mode, "source": "manual", "since": T0, "seq": 1, **kw}


def o(r: Rig, port: str = "OUT") -> Any:
    return r.out("s", port)


def test_registered_with_central_and_house_caps() -> None:
    cls = REGISTRY["SETPOINT_MODE"]
    assert cls.central is not None and cls.central.domain == "heating"
    assert cls.house is not None and {"mode", "hvac"} <= cls.house.features
    assert cls.hidden_ports == ("_house", "_central")


def test_without_house_or_central_it_is_sp() -> None:
    r = rig()
    assert o(r) == 21.0 and o(r, "OS") == "comfort"
    assert o(r, "HEAT") is True and o(r, "COOL") is False and o(r, "OFS_C") == 0.0
    assert "no house state" in o(r, "WHY")
    assert o(r, "STATUS")["house_known"] is False


def test_invalid_sp_gives_an_invalid_output() -> None:
    r = rig(sp=None)
    assert o(r) is None and o(r, "OS") == ""
    assert "No base" in o(r, "WHY")
    r.set(sp=20.0)
    assert o(r) == 20.0


@pytest.mark.parametrize("preset", ["radiator", "floor"])
def test_guarantee_all_comfort_is_sp_plus_offset(preset: str) -> None:
    allc = {m: "comfort" for m in ("present", "away", "sleep", "vacation", "guests")}
    r = rig({"preset": preset, "mode_map": allc})
    for mode, cls in (
        ("present", "present"),
        ("away", "away"),
        ("sleep", "sleep"),
        ("vacation", "vacation"),
        ("guests", "present"),
    ):
        r.rt.set_hidden("s", "_house", house(mode, cls))
        for sp, ofs, comfort in ((21.0, 0.0, True), (19.5, 0.7, False), (22.0, -1.3, True)):
            r.set(sp=sp, ofs=ofs, c=comfort)
            assert o(r) == sp + ofs and o(r, "OS") == "comfort", (mode, sp, ofs)


def test_house_modes_change_the_setpoint_and_why_is_translated() -> None:
    r = rig()
    r.rt.set_hidden("s", "_house", house("away"))
    assert o(r) == 18.0 and o(r, "OS") == "eco"
    assert "Eco" in o(r, "WHY") and "away" in o(r, "WHY") and "3.0 K lower" in o(r, "WHY")
    r.rt.set_hidden("s", "_house", house("vacation"))
    assert o(r) == 16.0 and o(r, "OS") == "protect"
    r.rt.set_hidden("s", "_house", house("present"))
    assert o(r) == 21.0
    r.set(c=False)
    assert o(r) == 19.0 and "program" in o(r, "WHY")
    de = rig({"lang": "de"})
    de.rt.set_hidden("s", "_house", house("sleep"))
    assert "tiefer" in o(de, "WHY") and "Hausklasse" not in o(de, "WHY")
    assert o(de, "WHY").startswith("Eco: Haus sleep")


def test_mode_map_exact_id_and_class() -> None:
    r = rig({"mode_map": {"guests": "comfort", "present": "protect"}})
    r.rt.set_hidden("s", "_house", house("guests", "present"))
    assert o(r) == 21.0 and "mapped" in o(r, "WHY")
    r.rt.set_hidden("s", "_house", house("party", "present"))
    assert o(r) == 16.0 and o(r, "OS") == "protect"


def test_local_mode_and_central_force_and_offset() -> None:
    r = rig()
    r.rt.set_hidden("s", "_house", house("vacation"))
    mode(r, "comfort")
    assert o(r) == 21.0 and "local mode" in o(r, "WHY")
    mode(r, "off")
    assert o(r) == 5.0 and o(r, "OS") == "off"
    mode(r, "")
    assert o(r) == 16.0
    r.rt.set_hidden("s", "_central", {"force": "comfort"})
    assert o(r) == 21.0 and "central" in o(r, "WHY")
    r.rt.set_hidden("s", "_central", {"ofs": 1.5})
    assert o(r) == 16.0 and o(r, "OFS_C") == 0.0  # protect: no offset
    r.rt.set_hidden("s", "_house", house("present"))
    assert o(r) == 22.5 and o(r, "OFS_C") == 1.5 and "central +1.5 K" in o(r, "WHY")
    r.set(ofs=0.5)
    assert o(r) == 23.0
    r.rt.set_hidden("s", "_central", {"ofs": 5.0})  # limited to max_ofs_k
    assert o(r, "OFS_C") == 2.0


def test_status_bundle() -> None:
    r = rig({"preset": "floor"})
    r.rt.set_hidden("s", "_house", house("sleep", stale=True))
    st = o(r, "STATUS")
    assert st["os"] == "eco" and st["layer"] == "house" and st["preset"] == "floor"
    assert st["house_known"] and st["house_stale"] and st["base"] == 21.0
    assert o(r) == 20.5 and "stale" in o(r, "WHY")


def test_cooling_from_the_house_state() -> None:
    r = rig()
    r.rt.set_hidden("s", "_house", house("present", hvac={"mode": 2, "heat": False, "cool": True}))
    assert o(r) == 23.5 and o(r, "COOL") is True and o(r, "HEAT") is False
    assert "cooling" in o(r, "WHY")
    r.rt.set_hidden("s", "_house", house("present", hvac={"mode": 0}))
    assert o(r) == 21.0 and o(r, "HEAT") is False and o(r, "COOL") is False


# -- vacation preheat (FakeClock) -----------------------------------------------------------
UNTIL = T0 + 48 * H


def test_vacation_preheats_to_the_return_time() -> None:
    r = rig({"preset": "floor"})
    r.rt.set_hidden("s", "_house", house("vacation", until=UNTIL))
    assert o(r) == 17.0 and o(r, "OS") == "protect"
    assert o(r, "STATUS")["preheat_at"] == UNTIL - 6 * H
    r.clock.advance(42 * H - 60)  # one minute before the preheat starts
    assert o(r) == 17.0
    r.clock.advance(61)  # the block wakes by itself
    assert o(r) == 21.0 and o(r, "OS") == "comfort"
    assert "preheating" in o(r, "WHY")
    r.clock.advance(10 * H)  # past the return, the vacation still stands: stays comfortable
    assert o(r) == 21.0


def test_restart_during_the_vacation_recomputes_the_preheat() -> None:
    v = house("vacation", until=UNTIL)
    before = rig({"preset": "floor"}, start=T0 + 10 * H)
    before.rt.set_hidden("s", "_house", v)
    assert o(before) == 17.0
    after = rig({"preset": "floor"}, start=UNTIL - 3 * H)  # restart inside the lead time
    after.rt.set_hidden("s", "_house", v)
    assert o(after) == 21.0 and o(after, "OS") == "comfort"
    later = rig({"preset": "floor"}, start=UNTIL - 7 * H)  # restart before it
    later.rt.set_hidden("s", "_house", v)
    assert o(later) == 17.0
    later.clock.advance(1 * H + 1)
    assert o(later) == 21.0


def test_preheat_can_be_switched_off_and_never_runs_for_away() -> None:
    r = rig({"preset": "floor", "preheat": False})
    r.rt.set_hidden("s", "_house", house("vacation", until=UNTIL))
    r.clock.advance(47 * H)
    assert o(r) == 17.0
    r2 = rig({"preset": "radiator"})
    r2.rt.set_hidden("s", "_house", house("away", until=UNTIL))
    r2.clock.advance(47 * H)
    assert o(r2) == 18.0


def test_check_params() -> None:
    cls = REGISTRY["SETPOINT_MODE"]
    assert cls.check_params({}) == []
    assert cls.check_params({"preset": "floor", "mode_map": {"away": "eco"}}) == []
    assert cls.check_params({"preset": "x"})
    assert cls.check_params({"lang": "fr"})
    assert cls.check_params({"mode_map": {"away": "nope"}})
