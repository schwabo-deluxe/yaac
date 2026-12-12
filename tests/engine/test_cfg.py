"""Settings block CFG and the schema registry (``cfg_schemas``): defaults per kind, presets,
checks, resolve for consumer blocks, the catalog, the v4 migration of BLIND_CFG."""

from __future__ import annotations

import copy
from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas as cs
from custom_components.yaac.blocks import descriptions_de, get_block_class
from custom_components.yaac.blocks.descriptions import CFG_TEXTS
from custom_components.yaac.engine.composite import TypeDef
from custom_components.yaac.engine.graph import Plan, migrate, migrate_blocks, validate

from .helpers import Rig, plan
from .test_manager import setup


def test_defaults_per_kind() -> None:
    assert set(cs.SCHEMAS) >= {"blind", "power_balance", "load"}
    for kind in cs.SCHEMAS:
        out = Rig(plan([("c", "CFG", {"kind": kind})], [])).out("c")
        assert out == cs.defaults(kind), kind
    assert cs.defaults("load")["min_on_s"] == 300.0
    assert cs.defaults("power_balance")["invert"] is False


def test_preset_below_explicit_and_none_fields() -> None:
    eff = cs.effective("blind", {"preset": "one_way_80", "tilt_step": 5, "az_from": None})
    assert eff["tilt_step"] == 5.0 and eff["tilt_max"] == 100.0 and eff["az_from"] is None
    assert cs.effective("blind", {"az_from": 90})["az_from"] == 90.0
    # a bad value is left out (the validation reports it), an unknown key too
    assert cs.effective("load", {"min_on_s": -5, "nope": 1}) == cs.defaults("load")


def test_unknown_kind_and_foreign_params() -> None:
    p = plan([("c", "CFG", {"kind": "nope"})], [])
    assert any("kind" in e for e in validate(p))
    # a field of another kind is an unknown param
    p = plan([("c", "CFG", {"kind": "load", "elev_min": 10})], [])
    assert validate(p) == ["block 'c': unknown param 'elev_min'"]
    p = plan([("c", "CFG", {"kind": "load", "min_on_s": 600, "measured": True})], [])
    assert validate(p) == []
    p = plan([("c", "CFG", {"kind": "load", "preset": "x"})], [])
    errors = validate(p)
    assert errors and all("preset" in e for e in errors)


@pytest.mark.parametrize(
    ("kind", "params", "problem"),
    [
        ("load", {"min_on_s": -1}, "min_on_s: a number from 0 to 86400 (s)"),
        ("load", {"measured": 1}, "measured: true or false"),
        ("power_balance", {"bat_share": 101}, "bat_share: a number from 0 to 100 (%)"),
        ("blind", {"facade_az": None}, "facade_az: a number from 0 to 360 (°)"),
    ],
)
def test_problems(kind: str, params: dict[str, Any], problem: str) -> None:
    assert cs.problems(kind, params) == [problem]


def test_resolve_own_over_cfg_over_default() -> None:
    d = cs.defaults("load")
    assert cs.resolve("load", None, {}) == d
    assert cs.resolve("load", {"min_on_s": 60}, {})["min_on_s"] == 60.0  # cfg wins
    assert cs.resolve("load", {"min_on_s": 60}, {"min_on_s": 30})["min_on_s"] == 30.0  # own
    assert cs.resolve("load", {"min_on_s": 60}, {"min_on_s": None})["min_on_s"] == 60.0
    # bad values, unknown keys and another kind's dict change nothing
    assert cs.resolve("load", {"min_on_s": "x", "hyst_w": -1, "zzz": 1}, {}) == d
    assert cs.resolve("load", cs.defaults("blind"), {}) == d
    assert cs.resolve("load", [1, 2], {}) == d


def test_register_schema_rejects_bad_ones() -> None:
    with pytest.raises(ValueError, match="already registered"):
        cs.register_schema(cs.Schema("load", ("timing",), {}))
    with pytest.raises(ValueError, match="unknown group"):
        cs.register_schema(cs.Schema("x1", ("a",), {"k": cs.Field("b", 1.0)}))
    with pytest.raises(ValueError, match="bad keys"):
        cs.register_schema(
            cs.Schema("x2", ("a",), {"k": cs.Field("a", 1.0, "", 0, 2)}, {"p": {"k": 5.0}})
        )
    assert "x1" not in cs.SCHEMAS and "x2" not in cs.SCHEMAS


def test_choice_and_text_fields() -> None:
    s = cs.Schema(
        "t_choice",
        ("g",),
        {"mode": cs.Field("g", "a", options=("a", "b")), "name": cs.Field("g", "")},
    )
    assert cs.check(s, "mode", "b") is None and cs.check(s, "mode", "c") == "mode: one of a, b"
    assert cs.check(s, "name", "x") is None and cs.check(s, "name", 3) == "name: a text"


def test_catalog_schemas_with_texts_in_both_languages() -> None:
    cls = get_block_class("CFG")
    assert cls is not None
    entry = cls.catalog()
    assert entry["params"] == {"kind": "blind", "preset": ""}
    assert entry["meta"]["kind"]["options"] == list(cs.SCHEMAS)
    for kind, s in cs.SCHEMAS.items():
        cat = entry["schemas"][kind]
        assert list(cat["fields"]) == list(s.fields)
        assert cat["groups"] == list(s.groups)
        for lang, texts in (("en", cat["texts"]), ("de", cat["i18n"]["de"])):
            assert texts["title"] and texts["text"], (kind, lang)
            assert set(texts["groups"]) == set(s.groups), (kind, lang)
            assert set(texts["fields"]) == set(s.fields), (kind, lang)
            if s.presets:
                assert set(texts["presets"]) == {"", *s.presets}, (kind, lang)
    assert set(CFG_TEXTS) == set(descriptions_de.CFG_TEXTS) == set(cs.SCHEMAS)


def test_params_change_in_place() -> None:
    rig = Rig(plan([("c", "CFG", {"kind": "load"})], []))
    rig.rt.set_params("c", {"kind": "load", "min_on_s": 42})
    out = rig.out("c")
    assert isinstance(out, dict) and out["min_on_s"] == 42.0


# --- v4 migration ---------------------------------------------------------------------------

V3 = {
    "id": "p",
    "version": 3,
    "blocks": [
        {"id": "cfg", "type": "BLIND_CFG", "x": 10, "y": 20, "comment": "c",
         "params": {"preset": "one_way_80", "elev_min": 10}},
        {"id": "pk", "type": "CONST_DATA", "params": {}},
    ],
    "wires": [{"from": ["cfg", "OUT"], "to": ["x", "IN"]}],
}  # fmt: skip


def test_migrate_v4_blind_cfg_becomes_cfg() -> None:
    raw = copy.deepcopy(V3)
    data = migrate(raw)
    assert data["version"] == 4
    assert data["blocks"][0] == {
        "id": "cfg",
        "type": "CFG",
        "x": 10,
        "y": 20,
        "comment": "c",
        "params": {"kind": "blind", "preset": "one_way_80", "elev_min": 10},
    }
    assert data["blocks"][1] == V3["blocks"][1] and data["wires"] == V3["wires"]
    assert raw == V3  # input not mutated
    assert migrate(copy.deepcopy(data)) == data  # idempotent
    # also without a version (v1 -> v4 chain) and inside a v4 file (pasted, hand-written)
    for version in (None, 1, 4):
        old = {**copy.deepcopy(V3), "version": version} if version else copy.deepcopy(V3)
        if version is None:
            old.pop("version")
        assert migrate(old)["blocks"][0]["type"] == "CFG"
    assert migrate_blocks("x") == "x" and migrate_blocks([1]) == [1]


def test_migrate_v4_blind_cfg_with_the_wind_fail_setting() -> None:
    """A BLIND_CFG saved with t_wind_fail_min (added shortly before format 4) converts with the
    value kept and gives the same output as the old block (default 30, here 0 = off)."""
    old = {
        "id": "p",
        "version": 3,
        "blocks": [
            {"id": "c", "type": "BLIND_CFG",
             "params": {"t_wind_fail_min": 0, "t_wind_min": 15, "wind_max_absent": 35}},
        ],
        "wires": [],
    }  # fmt: skip
    data = migrate(copy.deepcopy(old))
    b = data["blocks"][0]
    assert b["type"] == "CFG"
    assert b["params"] == {
        "kind": "blind",
        "t_wind_fail_min": 0,
        "t_wind_min": 15,
        "wind_max_absent": 35,
    }
    out = Rig(Plan.from_dict(data)).out("c")
    defaults = Rig(plan([("d", "CFG", {"kind": "blind"})], [])).out("d")
    assert isinstance(out, dict) and isinstance(defaults, dict)
    assert defaults["t_wind_fail_min"] == 30.0
    assert out == {**defaults, "t_wind_fail_min": 0.0, "t_wind_min": 15.0, "wind_max_absent": 35.0}


def test_migrate_v4_in_block_types() -> None:
    t = TypeDef.from_dict({"id": "T", "blocks": [V3["blocks"][0]], "wires": []})
    assert t.blocks[0].type == "CFG" and t.blocks[0].params["kind"] == "blind"


def test_stored_v3_plan_with_blind_cfg_loads_and_runs() -> None:
    """A plan stored before the update (BLIND_CFG, format 3) loads, runs and reports v4."""
    mgr, _, _, _ = setup()
    stored = {
        "id": "p",
        "version": 3,
        "enabled": True,
        "blocks": [{"id": "cfg", "type": "BLIND_CFG", "params": {"elev_min": 12}}],
        "wires": [],
    }
    mgr.load([stored])
    mgr.start()
    state = mgr.plans["p"]
    assert state.status == "running", state.error
    assert state.data["version"] == 4 and state.data["blocks"][0]["type"] == "CFG"
    assert state.runtime is not None
    out = state.runtime.get_output("cfg")
    assert isinstance(out, dict) and out["elev_min"] == 12.0 and len(out) == 56
    assert validate(Plan.from_dict(state.data)) == []


def test_lock_catchup_is_a_heat_pump_choice_and_old_screed_values_load() -> None:
    f = cs.SCHEMAS["heat_pump"].fields["lock_catchup"]
    assert f.default == "integrate"
    assert f.options == ("integrate", "reset", "aux_after_lock")
    assert cs.problems("heat_pump", {"lock_catchup": "nope"})
    assert not cs.problems("heat_pump", {"lock_catchup": "reset"})
    assert not cs.problems("building", {"tau_floor_h": 6.0})
    assert cs.effective("building", {"tau_floor_h": 6.0})["tau_floor_h"] == 6.0
    assert cs.effective("building", {"preset": "house_7kw"})["tau_floor_h"] == 1.5
