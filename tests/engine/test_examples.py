"""Shipped example plans: valid, disabled, known params and a note explaining them."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from custom_components.yaac.blocks import get_block_class
from custom_components.yaac.blocks.base import N_INPUTS
from custom_components.yaac.engine.composite import TypeDef, expand, validate_type
from custom_components.yaac.engine.graph import Plan, migrate, validate

EXAMPLES = sorted((Path(__file__).parents[2] / "examples").glob("*.json"))


@pytest.mark.parametrize("path", EXAMPLES, ids=lambda p: p.stem)
def test_example_is_valid_and_explained(path: Path) -> None:
    data = json.loads(path.read_text(encoding="utf-8"))
    assert data["kind"] == "yaac-plan"
    raw = data["plan"]
    assert raw.get("enabled") is False
    types = {t["id"]: TypeDef.from_dict(t) for t in data.get("types", [])}
    for t in types.values():
        assert validate_type(t, types) == [], t.id
    plan = Plan.from_dict(migrate(dict(raw)))  # code may be a list of lines
    assert validate(expand(plan, types).flat) == []
    notes = [b for b in raw["blocks"] if b["type"] == "NOTE"]
    assert notes and len(notes[0].get("comment", "")) > 100, "example needs a note on how it works"
    inner = [b for t in data.get("types", []) for b in t["blocks"]]
    for b in raw["blocks"] + inner:
        if b["type"].startswith("USER:"):
            assert b["type"][5:] in types
            continue
        cls = get_block_class(b["type"])
        assert cls is not None
        known = set(cls.input_ports(b.get("params", {}))) | set(cls.params_for(b.get("params", {})))
        if cls.variadic:
            known.add(N_INPUTS)
        assert set(b.get("params", {})) <= known, (b["id"], set(b["params"]) - known)


def test_examples_present() -> None:
    assert {p.stem for p in EXAMPLES} >= {"ramp", "sollwert_aussentemperatur", "block_types"}
