"""One room raise setting (sg_ready.boost_room_k): the retired heat_pump room_ofs_k of older
plans still loads and applies; HP_SIM takes the raise on ROOM_OFS; REF_IN_REAL `default` makes a
missing offset 0 instead of invalidating a setpoint sum."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas
from custom_components.yaac.engine import thermal
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan


def test_room_ofs_k_is_no_longer_a_heat_pump_field() -> None:
    assert "room_ofs_k" not in cfg_schemas.SCHEMAS["heat_pump"].fields
    assert "room_ofs_k" not in cfg_schemas.defaults("heat_pump")
    assert "room_ofs_k" not in cfg_schemas.effective("heat_pump", {})
    assert "boost_room_k" in cfg_schemas.SCHEMAS["sg_ready"].fields


def test_stored_room_ofs_k_still_loads_and_applies() -> None:
    """A plan saved before the merge (heat_pump CFG with room_ofs_k) validates, and its value
    reaches the model; a bad value is a plan problem."""
    p = plan([("hpc", "CFG", {"kind": "heat_pump", "room_ofs_k": 1.5})], [])
    assert validate(p) == []
    out = Rig(p).out("hpc")
    assert isinstance(out, dict)
    assert out["room_ofs_k"] == 1.5
    assert thermal.heat_pump_from(out, room_ofs_k=0.7).room_ofs_k == 1.5
    assert cfg_schemas.resolve("heat_pump", out, {})["room_ofs_k"] == 1.5
    bad = plan([("hpc", "CFG", {"kind": "heat_pump", "room_ofs_k": 9.0})], [])
    assert any("room_ofs_k" in str(e) for e in validate(bad))


def test_without_the_legacy_key_the_caller_decides() -> None:
    out = cfg_schemas.effective("heat_pump", {"preset": "hp_7kw"})
    assert thermal.heat_pump_from(out, room_ofs_k=0.7).room_ofs_k == 0.7
    assert thermal.heat_pump_from(out, room_ofs_k=0.0).room_ofs_k == 0.0


def _hp_rig(hp: dict[str, Any], wire_ofs: bool) -> Rig:
    blocks: list[Any] = [
        ("sg1", "IN_BOOL"),
        ("sg2", "IN_BOOL"),
        ("tout", "IN_REAL"),
        ("ofs", "IN_REAL"),
        ("b", "CFG", {"kind": "building", "preset": "house_10kw"}),
        ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw", **hp}),
        ("hp", "HP_SIM", {"t_dhw0": 55.0}),
    ]
    wires = ["sg1.OUT>hp.SG1", "sg2.OUT>hp.SG2", "tout.OUT>hp.T_OUT"]
    wires += ["b.OUT>hp.BUILDING", "hpc.OUT>hp.HP"]
    if wire_ofs:
        wires.append("ofs.OUT>hp.ROOM_OFS")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(sg1=False, sg2=True, tout=0.0, ofs=1.0)  # boost
    r.clock.advance(12 * 3600)
    return r


def test_hp_sim_takes_the_raise_on_room_ofs_only() -> None:
    plain = _hp_rig({}, wire_ofs=False).out("hp", "T_ROOM")
    wired = _hp_rig({}, wire_ofs=True).out("hp", "T_ROOM")
    legacy = _hp_rig({"room_ofs_k": 1.0}, wire_ofs=False).out("hp", "T_ROOM")
    assert isinstance(plain, float) and isinstance(wired, float) and isinstance(legacy, float)
    assert plain == pytest.approx(21.0, abs=0.3)
    assert wired > plain + 0.6
    assert legacy == pytest.approx(wired, abs=0.1)


def _sum_rig(default: Any) -> Rig:
    params = {"name": "sg_room_ofs"} | ({} if default is None else {"default": default})
    p = plan(
        [("korr", "IN_REAL"), ("ofs", "REF_IN_REAL", params), ("add", "ADD")],
        ["korr.OUT>add.IN1", "ofs.OUT>add.IN2"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(korr=1.5)
    return r


def test_ref_in_default_keeps_the_correction_valid() -> None:
    r = _sum_rig(0)
    assert r.out("ofs") == 0.0
    assert r.out("add") == 1.5  # no source: + 0
    r.set(ofs=1.0)
    assert r.out("add") == 2.5
    r.set(ofs=None)  # source gone / invalid
    assert r.out("add") == 1.5


def test_ref_in_without_default_stays_invalid() -> None:
    r = _sum_rig(None)
    assert r.out("ofs") is None
    assert r.out("add") is None
    assert _sum_rig("").out("ofs") is None
