"""Interchangeable inputs (``Block.commutative``): metadata and the proof that a plan whose
wires, constants and negations were moved to other inputs of the group gives the same outputs
(what the editor does when it untangles crossing wires)."""

from __future__ import annotations

import itertools
import random
from typing import Any

import pytest

from custom_components.yaac.blocks import REGISTRY, catalog
from custom_components.yaac.blocks.base import N_INPUTS
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import PortType

COMMUTATIVE = {"ADD", "AVG", "MUL", "MIN", "MAX", "AND", "OR", "XOR", "EQ", "HYPOT"}
#: the order of the inputs matters (or the ports have names with a meaning of their own)
ORDERED = ("SUB", "DIV", "GT", "LT", "POW", "MOD", "ATAN2", "SEL", "SEL_DATA", "PACK", "LIMIT")


def _shipped() -> dict[str, Any]:
    return {n: c for n, c in REGISTRY.items() if not n.startswith("T_")}


def test_commutative_blocks() -> None:
    assert {n for n, c in _shipped().items() if c.commutative} == COMMUTATIVE
    for name in ORDERED:
        assert REGISTRY[name].commutative == ()


@pytest.mark.parametrize("name", sorted(COMMUTATIVE))
def test_group_is_uniform(name: str) -> None:
    cls = REGISTRY[name]
    group = cls.commutative
    assert len(group) >= 2 and len(set(group)) == len(group)
    assert set(group) <= set(cls.inputs)
    # one type and one default for all of them: an unwired input means the same everywhere
    assert len({cls.inputs[p] for p in group}) == 1
    assert len({repr(cls.input_defaults.get(p)) for p in group}) == 1
    # no setting is tied to one of the ports
    assert not set(group) & set(cls.params)
    if cls.variadic:
        # the used inputs are a prefix of the group: every count keeps a whole group
        assert list(cls.inputs)[: len(group)] == list(group)


def test_catalog_exports_group() -> None:
    by_type = {e["type"]: e for e in catalog()}
    for name in COMMUTATIVE:
        assert by_type[name]["commutative"] == list(REGISTRY[name].commutative)
    assert "commutative" not in by_type["SUB"]


def _permuted(plan: dict[str, Any], block_id: str, perm: dict[str, str]) -> dict[str, Any]:
    """The plan with the inputs of ``block_id`` moved (old port -> new port): the wire, the
    constant and the negation of a port go along, exactly like the editor's ``PermuteInputs``."""
    out = {**plan, "blocks": [], "wires": []}
    for b in plan["blocks"]:
        if b["id"] != block_id:
            out["blocks"].append(b)
            continue
        params = {perm.get(k, k): v for k, v in b["params"].items()}
        out["blocks"].append(
            {**b, "params": params, "neg": sorted(perm.get(p, p) for p in b["neg"])}
        )
    for w in plan["wires"]:
        to = w["to"]
        out["wires"].append(
            {**w, "to": [to[0], perm.get(to[1], to[1])]} if to[0] == block_id else w
        )
    return out


def _run(plan: dict[str, Any]) -> Any:
    rt = Runtime(Plan.from_dict(plan), FakeClock(), lambda bid, v: None)
    rt.start()
    return rt.get_output("b", "OUT")


def _same(a: Any, b: Any) -> bool:
    return a == b and type(a) is type(b)


def _values(rng: random.Random, ptype: PortType, n: int) -> list[Any]:
    if ptype is PortType.BOOL:
        return [rng.random() < 0.5 for _ in range(n)]
    pool = [0.0, 1.0, -1.0, 0.1, 0.3, 1e-3, 21.5, -7.25, 1e15, 3.0, 1 / 3, 1e200, 1e-200]
    return [rng.choice(pool) if rng.random() < 0.7 else rng.uniform(-100, 100) for _ in range(n)]


@pytest.mark.parametrize("name", sorted(COMMUTATIVE))
def test_swapped_plan_gives_identical_output(name: str) -> None:
    cls = REGISTRY[name]
    ptype = cls.inputs[cls.commutative[0]]
    is_bool = ptype is PortType.BOOL
    n = 4 if cls.variadic else len(cls.commutative)
    group = list(cls.commutative[:n])
    rng = random.Random(name)
    for trial in range(40):
        vals = _values(rng, ptype, n)
        # a mix of wired inputs, constants on the input and inputs left at their default
        kinds = [rng.choice(("wire", "wire", "const", "default")) for _ in group]
        if trial == 0:
            kinds = ["wire"] * n
        blocks: list[dict[str, Any]] = []
        wires: list[dict[str, Any]] = []
        params: dict[str, Any] = {N_INPUTS: n} if cls.variadic else {}
        for port, kind, v in zip(group, kinds, vals, strict=True):
            if kind == "wire":
                src = f"s_{port}"
                blocks.append(
                    {
                        "id": src,
                        "type": "CONST_BOOL" if is_bool else "CONST",
                        "params": {"value": v},
                        "neg": [],
                    }
                )
                wires.append({"from": [src, "OUT"], "to": ["b", port]})
            elif kind == "const":
                params[port] = v
        neg = [p for p in group if is_bool and rng.random() < 0.4]
        blocks.append({"id": "b", "type": name, "params": params, "neg": neg})
        base = {"id": "t", "name": "t", "blocks": blocks, "wires": wires}
        want = _run(base)
        for order in itertools.permutations(group):
            perm = dict(zip(group, order, strict=True))
            got = _run(_permuted(base, "b", perm))
            assert _same(got, want), (name, kinds, vals, neg, perm, got, want)


def test_one_source_on_two_inputs() -> None:
    def build(a: str, b: str, neg: list[str]) -> dict[str, Any]:
        return {
            "id": "t",
            "name": "t",
            "blocks": [
                {"id": "x", "type": "CONST_BOOL", "params": {"value": True}, "neg": []},
                {"id": "y", "type": "CONST_BOOL", "params": {"value": True}, "neg": []},
                {"id": "b", "type": "AND", "params": {N_INPUTS: 3}, "neg": neg},
            ],
            "wires": [
                {"from": ["x", "OUT"], "to": ["b", a]},
                {"from": ["x", "OUT"], "to": ["b", b]},
                {"from": ["y", "OUT"], "to": ["b", "IN2"]},
            ],
        }

    # x AND NOT x: the negation belongs to one of the two wires of x and moves with it
    base = build("IN1", "IN3", ["IN3"])
    assert _run(base) is False
    assert _run(_permuted(base, "b", {"IN1": "IN3", "IN3": "IN1"})) is False
    assert _run(build("IN1", "IN3", [])) is True
