"""Jump marks: resolved into wires when a plan is expanded (``composite.expand``).

``JUMP_OUT_*`` named ``n`` and every ``JUMP_IN_*`` named ``n`` of the same plan form a wire: the
wire (or constant, negation) at the JUMP_OUT's ``IN`` is copied to the hidden ``IN`` of each
JUMP_IN, which passes it on. The runtime, the loop check, the simulation and the backtest see an
ordinary wire, so a jump mark takes no extra computation round and TEXT/DATA keep their value.

``local_refs`` does the same for page references whose source is in the same plan, for the
simulation and the backtest (a plan replayed alone has no reference routing).

No homeassistant imports.
"""

from __future__ import annotations

import copy
from dataclasses import replace

from ..blocks.base import get_block_class
from ..blocks.jumps import JumpIn, JumpOut
from ..blocks.refs import RefIn, RefOut
from .graph import BlockSpec, Plan, ValidationError, WireSpec
from .types import compatible

JUMP_IN = "JUMP_IN_"
JUMP_OUT = "JUMP_OUT_"


def _name(spec: BlockSpec) -> str:
    return str(spec.params.get("name", "") or "").strip()


def has_jumps(plan: Plan) -> bool:
    return any(b.type.startswith((JUMP_IN, JUMP_OUT)) for b in plan.blocks)


def _feed(
    plan: Plan, srcs: dict[str, BlockSpec], targets: list[tuple[BlockSpec, BlockSpec]]
) -> Plan:
    """``plan`` with the input of each source block copied to its target's ``IN``."""
    feeding = {w.dst: w for w in plan.wires if w.dst_port == "IN" and w.dst in srcs}
    replaced = {t.id: t for _, t in targets}
    blocks = [replaced.get(b.id, b) for b in plan.blocks]
    wires = list(plan.wires)
    for src, tgt in targets:
        w = feeding.get(src.id)
        if w is not None:
            wires.append(WireSpec(w.src, w.src_port, tgt.id, "IN", w.delay))
        elif "IN" in src.params:
            tgt.params["IN"] = src.params["IN"]
        tgt.neg = ["IN"] if "IN" in src.neg else []
    return replace(plan, blocks=blocks, wires=wires)


def link_jumps(plan: Plan) -> Plan:
    """``plan`` with its jump marks wired; raises ValidationError for broken marks
    (no name, no source, several sources, type mismatch). A plan without marks is returned
    as it is."""
    if not has_jumps(plan):
        return plan
    errors: list[str] = []
    outs: dict[str, list[BlockSpec]] = {}
    ins: list[BlockSpec] = []
    for b in plan.blocks:
        cls = get_block_class(b.type)
        if cls is None or not issubclass(cls, JumpIn | JumpOut):
            continue
        name = _name(b)
        if not name:
            errors.append(f"block {b.id!r}: jump mark without a name")
        elif issubclass(cls, JumpOut):
            outs.setdefault(name, []).append(b)
        else:
            ins.append(b)
    for name, specs in sorted(outs.items()):
        if len(specs) > 1:
            ids = ", ".join(s.id for s in specs)
            errors.append(f"jump mark {name!r} has more than one source: {ids}")
    targets: list[tuple[BlockSpec, BlockSpec]] = []
    for b in ins:
        name = _name(b)
        if not name:
            continue
        srcs = outs.get(name)
        if not srcs:
            errors.append(f"block {b.id!r}: jump mark {name!r} has no source in this plan")
            continue
        src = srcs[0]
        s_cls, d_cls = get_block_class(src.type), get_block_class(b.type)
        assert s_cls is not None and d_cls is not None
        st, dt = s_cls.inputs["IN"], d_cls.outputs["OUT"]
        if not compatible(st, dt):
            errors.append(
                f"block {b.id!r}: jump mark {name!r} is {dt.value}, its source is {st.value}"
            )
            continue
        tgt = copy.deepcopy(b)
        tgt.params = {"name": b.params.get("name", "")}
        targets.append((src, tgt))
    if errors:
        raise ValidationError(errors)
    return _feed(plan, {s.id: s for s, _ in targets}, targets)


def local_refs(plan: Plan) -> Plan:
    """``plan`` with page references whose only sender is in the plan itself wired like a
    jump mark (simulation and backtest: a plan replayed alone has no reference routing, the
    receiving REF_IN would stay invalid). A channel with several senders in the plan stays."""
    outs: dict[str, list[BlockSpec]] = {}
    for b in plan.blocks:
        cls = get_block_class(b.type)
        if cls is not None and issubclass(cls, RefOut) and _name(b):
            outs.setdefault(_name(b), []).append(b)
    targets: list[tuple[BlockSpec, BlockSpec]] = []
    for b in plan.blocks:
        cls = get_block_class(b.type)
        if cls is None or not issubclass(cls, RefIn):
            continue
        srcs = outs.get(_name(b), [])
        if len(srcs) != 1:
            continue
        s_cls = get_block_class(srcs[0].type)
        assert s_cls is not None
        if not compatible(s_cls.inputs["IN"], cls.outputs["OUT"]):
            continue
        tgt = copy.deepcopy(b)
        tgt.type = JUMP_IN + b.type.rsplit("_", 1)[1]
        tgt.params = {"name": b.params.get("name", "")}
        targets.append((srcs[0], tgt))
    if not targets:
        return plan
    return _feed(plan, {s.id: s for s, _ in targets}, targets)
