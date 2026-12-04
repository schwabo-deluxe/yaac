"""Type parameters: params of inner blocks that the instances of a block type can override."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.composite import TypeDef, expand, interface, validate_type
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.manager import Manager

from .test_manager import FakeIO


def learn_type(**extra: Any) -> dict[str, Any]:
    """A type around SETPOINT_LEARN that offers its step, max offset and days (own step 1.0)."""
    return {
        "id": "learn",
        "name": "Learn",
        "rev": 1,
        "inputs": ["act"],
        "outputs": ["ofs"],
        "blocks": [
            {"id": "act", "type": "AREA_IN_REAL", "params": {"name": "act"}},
            {
                "id": "sl",
                "type": "SETPOINT_LEARN",
                "params": {"step": 1.0, "n_days": 3},
                "tparams": {"step": "Step", "max_ofs": "", "n_days": "Days"},
            },
            {"id": "ofs", "type": "AREA_OUT_REAL", "params": {"name": "ofs"}},
        ],
        "wires": [
            {"from": ["act", "OUT"], "to": ["sl", "ACT"]},
            {"from": ["sl", "OFS"], "to": ["ofs", "IN"]},
        ],
        **extra,
    }


def types(*defs: dict[str, Any]) -> dict[str, TypeDef]:
    return {d["id"]: TypeDef.from_dict(d) for d in defs}


def learn_plan(params: dict[str, Any] | None = None) -> Plan:
    return Plan.from_dict(
        {
            "id": "p",
            "blocks": [
                {"id": "a", "type": "USER:learn"},
                {"id": "b", "type": "USER:learn", "params": params or {}},
            ],
        }
    )


def test_defaults_and_overrides() -> None:
    iface, errors = interface(TypeDef.from_dict(learn_type()))
    assert errors == []
    assert list(iface.params) == ["@sl.step", "@sl.max_ofs", "@sl.n_days"]
    assert iface.params["@sl.max_ofs"].label == "max_ofs"  # empty label = param name
    plan = learn_plan({"@sl.step": 0.25, "@sl.max_ofs": 3})
    flat = {b.id: b for b in expand(plan, types(learn_type())).flat.blocks}
    assert flat["a/sl"].params == {"step": 1.0, "n_days": 3}  # the type's own values
    assert flat["b/sl"].params == {"step": 0.25, "n_days": 3, "max_ofs": 3}
    assert flat["b/sl"].tparams == {}
    assert validate_type(TypeDef.from_dict(learn_type()), {}) == []
    # the stored type is not changed by an instance
    assert types(learn_type())["learn"].blocks[1].params["step"] == 1.0


def test_invalid_values_and_unknown_keys() -> None:
    defs = types(learn_type())
    with pytest.raises(ValidationError, match="bad value for type parameter 'Step'"):
        expand(learn_plan({"@sl.step": "big"}), defs)
    with pytest.raises(ValidationError, match="unknown param '@sl.band'"):
        expand(learn_plan({"@sl.band": 1}), defs)
    # the inner block's own checks report a value of the right kind that does not work
    flat = expand(learn_plan({"@sl.step": -1, "@sl.n_days": 2.5}), defs).flat
    with pytest.raises(ValidationError) as err:
        check(flat)
    text = str(err.value)
    assert "block 'b/sl'" in text and "step must be > 0" in text and "n_days" in text
    check(expand(learn_plan({"@sl.step": 0.5}), defs).flat)


def test_validate_type_params() -> None:
    def problems(tparams: dict[str, str], **block: Any) -> list[str]:
        d = learn_type()
        d["blocks"][1] = {**d["blocks"][1], "tparams": tparams, **block}
        return validate_type(TypeDef.from_dict(d), {})

    assert problems({"nope": ""}) == ["block 'sl': 'nope' cannot be a type parameter"]
    assert "with type parameters" in problems({"step": ""}, id="s.l")[0]
    d = learn_type()
    d["blocks"][0]["id"] = "@act"
    d["inputs"] = ["@act"]
    d["wires"][0]["from"] = ["@act", "OUT"]
    assert any("may not start with '@'" in e for e in validate_type(TypeDef.from_dict(d), {}))


def test_roundtrip_and_nesting() -> None:
    d = learn_type()
    out = TypeDef.from_dict(d).to_dict()
    assert out["blocks"][1]["tparams"] == d["blocks"][1]["tparams"]
    assert "tparams" not in out["blocks"][0]
    # an outer type offers the param of its inner instance (that instance's own param key)
    outer = {
        "id": "outer",
        "name": "Outer",
        "inputs": ["act"],
        "outputs": ["ofs"],
        "blocks": [
            {"id": "act", "type": "AREA_IN_REAL", "params": {"name": "act"}},
            {
                "id": "l",
                "type": "USER:learn",
                "params": {"@sl.step": 2.0},
                "tparams": {"@sl.step": "Learning step"},
            },
            {"id": "ofs", "type": "AREA_OUT_REAL", "params": {"name": "ofs"}},
        ],
        "wires": [
            {"from": ["act", "OUT"], "to": ["l", "act"]},
            {"from": ["l", "ofs"], "to": ["ofs", "IN"]},
        ],
    }
    defs = types(learn_type(), outer)
    assert validate_type(defs["outer"], defs) == []
    plan = Plan.from_dict(
        {
            "id": "p",
            "blocks": [
                {"id": "x", "type": "USER:outer"},
                {"id": "y", "type": "USER:outer", "params": {"@l.@sl.step": 0.1}},
            ],
        }
    )
    flat = {b.id: b for b in expand(plan, defs).flat.blocks}
    assert flat["x/l/sl"].params["step"] == 2.0
    assert flat["y/l/sl"].params["step"] == 0.1


def test_removing_a_type_param_breaks_only_plans_that_set_it() -> None:
    mgr = Manager(FakeClock(), FakeIO())
    mgr.load(
        [
            {"id": "p", "blocks": [{"id": "a", "type": "USER:learn", "params": {"@sl.step": 2}}]},
            {"id": "q", "blocks": [{"id": "a", "type": "USER:learn"}]},
        ],
        [learn_type()],
    )
    fewer = learn_type()
    fewer["blocks"][1]["tparams"] = {"max_ofs": "", "n_days": "Days"}  # step is gone
    impact = mgr.type_impact(fewer)
    assert list(impact["plans"]) == ["p"]
    assert "unknown param '@sl.step'" in impact["plans"]["p"][0]
    relabel = learn_type()
    relabel["blocks"][1]["tparams"] = {"step": "Increment", "max_ofs": "", "n_days": "Days"}
    assert mgr.type_impact(relabel) == {"plans": {}, "types": {}}


def lower_type(lower: bool) -> dict[str, Any]:
    d = learn_type()
    d["blocks"][1]["params"] = {"step": 1.0, "n_days": 3, "lower": lower}
    d["blocks"][1]["tparams"] = {"lower": ""}
    d["blocks"].append({"id": "orq", "type": "OR", "params": {}})
    d["wires"].append({"from": ["sl", "ASK_DOWN"], "to": ["orq", "IN2"]})
    return d


@pytest.mark.parametrize("default", [True, False])
def test_wire_to_missing_optional_output_is_dropped(default: bool) -> None:
    t = lower_type(default)
    assert validate_type(TypeDef.from_dict(t), {}) == []
    for lower in (True, False):
        flat = expand(learn_plan({"@sl.lower": lower}), types(t)).flat
        check(flat)
        has = any(w.src_port == "ASK_DOWN" and w.src == "b/sl" for w in flat.wires)
        assert has is lower
        # the instance without override follows the type's default
        assert any(w.src_port == "ASK_DOWN" for w in flat.wires if w.src == "a/sl") is default
