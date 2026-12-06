"""Reusable block types: an area saved as a type and used as one block (an instance).

A type holds the blocks and wires of an area. Its interface is the area's connections: each
``AREA_IN_*`` block listed in ``inputs`` is an input port of the instance, each ``AREA_OUT_*``
block listed in ``outputs`` an output port. A port is named by the id of its connection block
(so renaming a connection keeps the wires); its label is the connection's ``name``.

Type parameters: the author marks params of inner blocks as type parameters (``BlockSpec.tparams``,
``{param: label}``). An instance overrides one with the param ``"@<inner block id>.<param>"`` (the
``@`` prefix cannot collide with a connection id, see ``validate_type``); without an override the
inner block keeps the value the type has. The override is applied to the inner block before the
plan is validated, so the inner block's own checks (options, ranges) report a bad value.

Instances are expanded into ordinary blocks before a plan is validated and run: the inner
blocks get the id ``<instance>/<inner id>`` (nested: ``a/b/c``), wires to an instance port end at
its connection block, and the instance's constants, negations and hand values move there. The
runtime therefore never sees an instance. Types contain logic only: blocks that read or write
Home Assistant entities or page references are not allowed inside a type.

No homeassistant imports.
"""

from __future__ import annotations

import copy
import re
from collections.abc import Mapping
from dataclasses import dataclass, field, replace
from typing import Any

from ..blocks.base import get_block_class
from ..blocks.device import Device
from ..blocks.inout import _In, _Out
from ..blocks.jumps import JumpIn, JumpOut
from ..blocks.net import NetBlock
from ..blocks.refs import RefIn, RefOut
from .devices import expand_devices
from .graph import BlockSpec, Plan, ValidationError, WireSpec, migrate_blocks, validate
from .jumps import link_jumps
from .types import PortType

#: type prefix of an instance block: ``USER:<type id>``
USER = "USER:"
#: separator of the ids of expanded inner blocks
SEP = "/"
#: deepest nesting of types in types
MAX_DEPTH = 8
AREA_IN = ("AREA_IN_REAL", "AREA_IN_BOOL", "AREA_IN_TEXT", "AREA_IN_DATA")
#: prefix of an instance param that overrides a type parameter
TP_PREFIX = "@"
AREA_OUT = ("AREA_OUT_REAL", "AREA_OUT_BOOL", "AREA_OUT_TEXT", "AREA_OUT_DATA")
#: editor-only blocks of a type that are left out when it is expanded
DROPPED = ("FRAME", "NOTE")
TYPE_ID_RE = re.compile(r"^[A-Za-z0-9_]+$")


@dataclass
class TypeDef:
    id: str
    name: str = ""
    desc: str = ""
    rev: int = 0
    #: ids of the AREA_IN_* blocks that are the input ports (in port order)
    inputs: list[str] = field(default_factory=list)
    #: ids of the AREA_OUT_* blocks that are the output ports (in port order)
    outputs: list[str] = field(default_factory=list)
    blocks: list[BlockSpec] = field(default_factory=list)
    wires: list[WireSpec] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> TypeDef:
        try:
            body = Plan.from_dict(
                {
                    "id": str(data["id"]),
                    "blocks": migrate_blocks(data.get("blocks", [])),
                    "wires": data.get("wires", []),
                }
            )
            return cls(
                id=str(data["id"]),
                name=str(data.get("name") or ""),
                desc=str(data.get("desc") or ""),
                rev=int(data.get("rev", 0)),
                inputs=[str(i) for i in data.get("inputs", [])],
                outputs=[str(o) for o in data.get("outputs", [])],
                blocks=body.blocks,
                wires=body.wires,
            )
        except (KeyError, TypeError, ValueError) as err:
            raise ValidationError([f"malformed block type: {err!r}"]) from err

    def to_dict(self) -> dict[str, Any]:
        body = Plan(id=self.id, blocks=self.blocks, wires=self.wires).to_dict()
        return {
            "id": self.id,
            "name": self.name,
            **({"desc": self.desc} if self.desc else {}),
            "rev": self.rev,
            "inputs": list(self.inputs),
            "outputs": list(self.outputs),
            "blocks": body["blocks"],
            "wires": body["wires"],
        }


@dataclass
class TypeParam:
    """A param of an inner block offered by a type; the instance param is ``key``."""

    block: str
    param: str
    label: str

    @property
    def key(self) -> str:
        return f"{TP_PREFIX}{self.block}.{self.param}"


@dataclass
class Interface:
    inputs: dict[str, PortType]
    outputs: dict[str, PortType]
    #: port -> label (the connection's name)
    labels: dict[str, str]
    #: instance param key (``@block.param``) -> type parameter
    params: dict[str, TypeParam] = field(default_factory=dict)


def is_instance(spec: BlockSpec) -> bool:
    return spec.type.startswith(USER)


def type_of(spec: BlockSpec) -> str:
    """Type id of an instance block."""
    return spec.type[len(USER) :]


def uses(blocks: list[BlockSpec]) -> set[str]:
    """Ids of the block types instantiated directly in ``blocks``."""
    return {type_of(b) for b in blocks if is_instance(b)}


def interface(t: TypeDef) -> tuple[Interface, list[str]]:
    """Ports of instances of ``t`` and the problems found with its port lists."""
    errors: list[str] = []
    specs = {b.id: b for b in t.blocks}
    ins: dict[str, PortType] = {}
    outs: dict[str, PortType] = {}
    labels: dict[str, str] = {}
    for ids, kinds, ports, key in (
        (t.inputs, AREA_IN, ins, "IN"),
        (t.outputs, AREA_OUT, outs, "OUT"),
    ):
        for pid in ids:
            spec = specs.get(pid)
            cls = get_block_class(spec.type) if spec else None
            if spec is None or cls is None or spec.type not in kinds:
                errors.append(f"port {pid!r} is not an area {'input' if key == 'IN' else 'output'}")
                continue
            if pid in ins or pid in outs:
                errors.append(f"port {pid!r} listed twice")
                continue
            ports[pid] = (cls.inputs if key == "IN" else cls.outputs)[key]
            labels[pid] = str(spec.params.get("name", "") or "").strip()
    params: dict[str, TypeParam] = {}
    for b in t.blocks:
        for name, label in b.tparams.items():
            tp = TypeParam(b.id, name, label.strip() or name)
            params[tp.key] = tp
    return Interface(ins, outs, labels, params), errors


@dataclass
class Expansion:
    """A plan with its instances expanded."""

    flat: Plan
    #: (instance id, port, "in" | "out") -> (expanded block id, its port)
    ports: dict[tuple[str, str, str], tuple[str, str]] = field(default_factory=dict)
    #: types used (also nested ones), as used
    used: dict[str, TypeDef] = field(default_factory=dict)

    def resolve(self, block_id: str, port: str, direction: str) -> tuple[str, str]:
        """The expanded block port behind ``block_id.port`` (itself for ordinary blocks)."""
        return self.ports.get((block_id, port, direction), (block_id, port))

    @staticmethod
    def owner(block_id: str) -> str:
        """The block of the plan an expanded block belongs to."""
        return block_id.split(SEP, 1)[0]

    def aliases(self) -> dict[str, str]:
        """``"instance.port"`` -> ``"expanded block.port"`` for every instance output."""
        return {
            f"{inst}.{port}": f"{bid}.{real}"
            for (inst, port, direction), (bid, real) in self.ports.items()
            if direction == "out"
        }

    def add_aliases(self, values: dict[str, Any]) -> None:
        """Copy the entries of instance outputs in ``values`` (keyed ``block.port``) to
        their ``instance.port`` key."""
        for name, real in self.aliases().items():
            if real in values:
                values[name] = values[real]

    def add_live_aliases(self, out: dict[str, Any]) -> None:
        """Live snapshot (``Runtime.snapshot``): values, forces, hands and status of instance
        outputs also under the instance's id (an instance shows the worst of its blocks)."""
        if not self.ports:
            return
        for part in ("values", "forces", "hands"):
            self.add_aliases(out[part])
        worst: dict[str, str] = {}
        for bid, status in out["blocks"].items():
            if SEP not in bid or status not in _STATUS_ORDER:
                continue
            owner = self.owner(bid)
            prev = worst.get(owner, "ok")
            worst[owner] = min(prev, status, key=_STATUS_ORDER.index)
        out["blocks"].update(worst)
        for bid, text in list(out["errors"].items()):
            if SEP in bid:
                out["errors"].setdefault(self.owner(bid), text)


#: block status from worst to best (an instance shows the worst of its blocks)
_STATUS_ORDER = ("error", "invalid", "ok")


def _types(types: Mapping[str, TypeDef | Mapping[str, Any]]) -> dict[str, TypeDef]:
    return {tid: t if isinstance(t, TypeDef) else TypeDef.from_dict(t) for tid, t in types.items()}


def expand(plan: Plan, types: Mapping[str, TypeDef | Mapping[str, Any]]) -> Expansion:
    """Expand every instance of ``plan``; raises ValidationError for broken instances.

    Device blocks (``COVER``) become input and output blocks first (``engine/devices.py``),
    jump marks are wired afterwards (``engine/jumps.py``, raises for broken marks too).
    A plan without instances, device blocks and jump marks is returned as it is
    (``flat is plan``).
    """
    plan, devices = expand_devices(plan)
    if not any(is_instance(b) for b in plan.blocks):
        return Expansion(link_jumps(plan), devices)
    defs = _types(types)
    errors: list[str] = []
    used: dict[str, TypeDef] = {}
    blocks, wires, ports = _flatten(plan.blocks, plan.wires, defs, [], errors, used)
    if errors:
        raise ValidationError(errors)
    flat = link_jumps(replace(plan, blocks=blocks, wires=wires))
    return Expansion(flat, {**ports, **devices}, used)


def _flatten(
    blocks: list[BlockSpec],
    wires: list[WireSpec],
    types: dict[str, TypeDef],
    stack: list[str],
    errors: list[str],
    used: dict[str, TypeDef],
) -> tuple[list[BlockSpec], list[WireSpec], dict[tuple[str, str, str], tuple[str, str]]]:
    """Blocks and wires of one level with its instances expanded, and the instance ports."""
    out: list[BlockSpec] = []
    inner_wires: list[WireSpec] = []
    ports: dict[tuple[str, str, str], tuple[str, str]] = {}
    instances: set[str] = set()
    for spec in blocks:
        if not is_instance(spec):
            out.append(spec)
            continue
        instances.add(spec.id)
        tid = type_of(spec)
        t = types.get(tid)
        where = f"block {spec.id!r}"
        if t is None:
            errors.append(f"{where}: unknown type {spec.type!r}")
            continue
        if tid in stack:
            errors.append(f"block type {tid!r} contains itself: {' > '.join([*stack, tid])}")
            continue
        if len(stack) >= MAX_DEPTH:
            errors.append(f"{where}: block types nested deeper than {MAX_DEPTH}")
            continue
        used[tid] = t
        iface, bad = interface(t)
        errors.extend(f"{where}: type {tid!r}: {msg}" for msg in bad)
        for key in spec.params:
            if key not in iface.inputs and key not in iface.params:
                errors.append(f"{where}: unknown param {key!r}")
        for port in spec.neg:
            if iface.inputs.get(port) is not PortType.BOOL:
                errors.append(f"{where}: cannot negate {port!r} (no BOOL input)")
        for port in spec.expose:
            if port not in iface.outputs:
                errors.append(f"{where}: cannot expose {port!r} (no output)")
        for port in spec.hand:
            if port not in iface.outputs:
                errors.append(f"{where}: no hand value for {port!r} (no output)")
        body = _with_overrides(t, iface, spec, where, errors)
        sub_blocks, sub_wires, _ = _flatten(
            body, _drop_absent(body, t.wires), types, [*stack, tid], errors, used
        )
        pre = f"{spec.id}{SEP}"
        for b in sub_blocks:
            inner = copy.deepcopy(b)
            inner.id = pre + b.id
            inner.sheet = spec.sheet
            inner.retain = b.retain and spec.retain
            inner.expose = {}
            inner.tparams = {}
            if b.id in iface.inputs:
                if b.id in spec.params:
                    inner.params["IN"] = spec.params[b.id]
                inner.neg = ["IN"] if b.id in spec.neg else []
            if b.id in iface.outputs:
                h = spec.hand.get(b.id)
                inner.hand = {"OUT": dict(h)} if h else {}
            out.append(inner)
        for w in sub_wires:
            inner_wires.append(WireSpec(pre + w.src, w.src_port, pre + w.dst, w.dst_port, w.delay))
        for pid in iface.inputs:
            ports[(spec.id, pid, "in")] = (pre + pid, "IN")
        for pid in iface.outputs:
            ports[(spec.id, pid, "out")] = (pre + pid, "OUT")
    level: list[WireSpec] = []
    for w in wires:
        src = ports.get((w.src, w.src_port, "out"))
        dst = ports.get((w.dst, w.dst_port, "in"))
        label = f"wire {w.src}.{w.src_port} -> {w.dst}.{w.dst_port}"
        if src is None and w.src in instances:
            if any(k[0] == w.src for k in ports):
                errors.append(f"{label}: {w.src_port!r} is not an output of block {w.src!r}")
            continue
        if dst is None and w.dst in instances:
            if any(k[0] == w.dst for k in ports):
                errors.append(f"{label}: {w.dst_port!r} is not an input of block {w.dst!r}")
            continue
        s, sp = src or (w.src, w.src_port)
        d, dp = dst or (w.dst, w.dst_port)
        level.append(replace(w, src=s, src_port=sp, dst=d, dst_port=dp))
    return out, level + inner_wires, ports


def _fits(default: Any, value: Any) -> bool:
    """Whether ``value`` has the kind of the param's ``default`` (bool, number, text)."""
    if isinstance(default, bool):
        return isinstance(value, bool)
    if isinstance(default, int | float):
        return isinstance(value, int | float) and not isinstance(value, bool)
    if isinstance(default, str):
        return isinstance(value, str)
    if isinstance(default, dict):
        return isinstance(value, dict)
    if isinstance(default, list):
        return isinstance(value, list)
    return True


def _drop_absent(body: list[BlockSpec], wires: list[WireSpec]) -> list[WireSpec]:
    """Wires of a type that touch an optional port missing for the block's params.

    Optional outputs (``optional_outputs``) and variadic inputs depend on params, which an
    instance can override; such wires are dropped silently (the input gets its default).
    """
    by_id = {b.id: b for b in body}

    def absent(bid: str, port: str, out: bool) -> bool:
        b = by_id.get(bid)
        cls = get_block_class(b.type) if b is not None else None
        if b is None or cls is None:
            return False
        full, now = (
            (cls.outputs, cls.output_ports(b.params))
            if out
            else (cls.inputs, cls.input_ports(b.params))
        )
        return port in full and port not in now

    return [
        w
        for w in wires
        if not absent(w.src, w.src_port, True) and not absent(w.dst, w.dst_port, False)
    ]


def _with_overrides(
    t: TypeDef, iface: Interface, spec: BlockSpec, where: str, errors: list[str]
) -> list[BlockSpec]:
    """The blocks of type ``t`` for instance ``spec``: type parameters set from its params."""
    body = [b for b in t.blocks if b.type not in DROPPED]
    for key, value in spec.params.items():
        tp = iface.params.get(key)
        if tp is None:
            continue
        i = next(i for i, b in enumerate(body) if b.id == tp.block)
        b = body[i]
        cls = get_block_class(b.type)
        own = cls.params_for(b.params) if cls is not None else {}
        if not _fits(b.params.get(tp.param, own.get(tp.param)), value):
            errors.append(f"{where}: bad value for type parameter {tp.label!r}: {value!r}")
            continue
        body[i] = replace(b, params={**b.params, tp.param: value})
    return body


def validate_type(t: TypeDef, types: Mapping[str, TypeDef | Mapping[str, Any]]) -> list[str]:
    """All problems of block type ``t`` (empty = valid); ``types`` are the other types."""
    errors: list[str] = []
    if not TYPE_ID_RE.match(t.id):
        errors.append(f"block type id {t.id!r} may only contain letters, digits and _")
    if not t.name.strip():
        errors.append("block type name missing")
    iface, bad = interface(t)
    errors.extend(bad)
    if not iface.inputs and not iface.outputs:
        errors.append("a block type needs at least one area input or output")
    for side in (iface.inputs, iface.outputs):
        names = [iface.labels[p] for p in side]
        if any(not n for n in names):
            errors.append("every area connection of a block type needs a name")
        dupes = sorted({n for n in names if n and names.count(n) > 1})
        if dupes:
            errors.append(f"connection names used twice: {', '.join(dupes)}")
    for b in t.blocks:
        cls = get_block_class(b.type)
        if cls is not None and issubclass(
            cls, _In | _Out | Device | RefIn | RefOut | JumpIn | JumpOut | NetBlock
        ):
            errors.append(
                f"block {b.id!r}: {b.type} is not allowed in a block type "
                "(entities, references and the network go through its connections)"
            )
        if b.expose:
            errors.append(f"block {b.id!r}: outputs inside a block type cannot be exposed")
        if b.hand:
            errors.append(f"block {b.id!r}: no hand values inside a block type")
    errors.extend(
        f"connection id {pid!r} may not start with {TP_PREFIX!r}"
        for pid in (*t.inputs, *t.outputs)
        if pid.startswith(TP_PREFIX)
    )
    for b in t.blocks:
        if not b.tparams:
            continue
        cls = get_block_class(b.type)
        if cls is None and not is_instance(b):
            continue
        if "." in b.id or b.id.startswith(TP_PREFIX):
            errors.append(
                f"block {b.id!r}: with type parameters its id may not contain '.' "
                f"or start with {TP_PREFIX!r}"
            )
        known = cls.params_for(b.params) if cls else {}
        meta = cls.meta_for(b.params) if cls else {}
        for name in b.tparams:
            if cls is None:
                ok = name.startswith(TP_PREFIX)
            elif name in cls.legacy_params:
                ok = True
            else:
                ok = name in known and meta.get(name, {}).get("kind") not in (
                    "code",
                    "ports",
                    "limits",
                )
            if not ok:
                errors.append(f"block {b.id!r}: {name!r} cannot be a type parameter")
    defs = {**_types(types), t.id: t}
    flat_errors: list[str] = []
    body = [b for b in t.blocks if b.type not in DROPPED]
    blocks, wires, _ = _flatten(body, _drop_absent(body, t.wires), defs, [t.id], flat_errors, {})
    errors.extend(flat_errors)
    if not flat_errors:
        errors.extend(validate(Plan(id=t.id, blocks=blocks, wires=wires)))
    return errors
