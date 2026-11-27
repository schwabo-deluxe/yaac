"""Plan model, validation and topological ordering. No homeassistant imports."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ..blocks.base import get_block_class
from .types import PortType, coerce, compatible

MODES = ("event", "cycle")
FORMAT_VERSION = 1


class ValidationError(Exception):
    """Raised for an invalid plan; ``errors`` lists every problem found."""

    def __init__(self, errors: list[str]) -> None:
        super().__init__("; ".join(errors))
        self.errors = errors


@dataclass
class BlockSpec:
    id: str
    type: str
    x: float = 0.0
    y: float = 0.0
    params: dict[str, Any] = field(default_factory=dict)
    neg: list[str] = field(default_factory=list)  # negated BOOL inputs


@dataclass
class WireSpec:
    src: str
    src_port: str
    dst: str
    dst_port: str
    delay: bool = False  # feedback edge with one-wave delay
    x: float | None = None  # editor layout only: x of the vertical bus segment


@dataclass
class Plan:
    id: str
    name: str = ""
    version: int = 1
    mode: str = "event"
    cycle_ms: int = 1000
    enabled: bool = False
    rev: int = 0  # save counter for conflict detection (not the format version)
    blocks: list[BlockSpec] = field(default_factory=list)
    wires: list[WireSpec] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Plan:
        try:
            return cls(
                id=str(data["id"]),
                name=str(data.get("name", "")),
                version=int(data.get("version", 1)),
                mode=str(data.get("mode", "event")),
                cycle_ms=int(data.get("cycle_ms", 1000)),
                enabled=bool(data.get("enabled", False)),
                rev=int(data.get("rev", 0)),
                blocks=[
                    BlockSpec(
                        id=str(b["id"]),
                        type=str(b["type"]),
                        x=float(b.get("x", 0)),
                        y=float(b.get("y", 0)),
                        params=dict(b.get("params", {})),
                        neg=[str(n) for n in b.get("neg", [])],
                    )
                    for b in data.get("blocks", [])
                ],
                wires=[
                    WireSpec(
                        src=str(w["from"][0]),
                        src_port=str(w["from"][1]),
                        dst=str(w["to"][0]),
                        dst_port=str(w["to"][1]),
                        delay=bool(w.get("delay", False)),
                        x=None if w.get("x") is None else float(w["x"]),
                    )
                    for w in data.get("wires", [])
                ],
            )
        except (KeyError, TypeError, ValueError, IndexError) as err:
            raise ValidationError([f"malformed plan: {err!r}"]) from err

    def to_dict(self) -> dict[str, Any]:
        wires = []
        for w in self.wires:
            wire: dict[str, Any] = {"from": [w.src, w.src_port], "to": [w.dst, w.dst_port]}
            if w.delay:
                wire["delay"] = True
            if w.x is not None:
                wire["x"] = w.x
            wires.append(wire)
        return {
            "id": self.id,
            "name": self.name,
            "version": self.version,
            "mode": self.mode,
            "cycle_ms": self.cycle_ms,
            "enabled": self.enabled,
            "rev": self.rev,
            "blocks": [_block_dict(b) for b in self.blocks],
            "wires": wires,
        }


def _block_dict(b: BlockSpec) -> dict[str, Any]:
    out: dict[str, Any] = {"id": b.id, "type": b.type, "x": b.x, "y": b.y, "params": dict(b.params)}
    if b.neg:
        out["neg"] = list(b.neg)
    return out


def migrate(data: dict[str, Any]) -> dict[str, Any]:
    """Upgrade a stored plan dict to FORMAT_VERSION (no migrations exist yet)."""
    version = int(data.get("version", 1))
    if version > FORMAT_VERSION:
        raise ValidationError([f"plan format {version} is newer than supported {FORMAT_VERSION}"])
    return {**data, "version": FORMAT_VERSION}


def topo_sort(ids: list[str], edges: list[tuple[str, str]]) -> tuple[list[str], list[str]]:
    """Kahn's algorithm, stable w.r.t. ``ids``. Returns (order, blocks left in cycles)."""
    indeg = {i: 0 for i in ids}
    out: dict[str, list[str]] = {i: [] for i in ids}
    for a, b in edges:
        out[a].append(b)
        indeg[b] += 1
    ready = [i for i in ids if indeg[i] == 0]
    order: list[str] = []
    while ready:
        node = ready.pop(0)
        order.append(node)
        for nxt in out[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                ready.append(nxt)
    return order, [i for i in ids if i not in set(order)]


def validate(plan: Plan) -> list[str]:
    """Return all validation errors (empty list = valid)."""
    errors: list[str] = []
    if plan.mode not in MODES:
        errors.append(f"unknown mode {plan.mode!r}")
    if plan.cycle_ms < 10:
        errors.append("cycle_ms must be >= 10")

    specs: dict[str, BlockSpec] = {}
    for b in plan.blocks:
        if b.id in specs:
            errors.append(f"duplicate block id {b.id!r}")
            continue
        specs[b.id] = b
        cls = get_block_class(b.type)
        if cls is None:
            errors.append(f"block {b.id!r}: unknown type {b.type!r}")
            continue
        for key, val in b.params.items():
            if key in cls.inputs:
                try:
                    coerce(cls.inputs[key], val)
                except (TypeError, ValueError):
                    errors.append(f"block {b.id!r}: bad constant for {key!r}: {val!r}")
            elif key not in cls.params:
                errors.append(f"block {b.id!r}: unknown param {key!r}")
        for port in b.neg:
            if cls.inputs.get(port) is not PortType.BOOL:
                errors.append(f"block {b.id!r}: cannot negate {port!r} (no BOOL input)")

    drivers: set[tuple[str, str]] = set()
    edges: list[tuple[str, str]] = []
    for w in plan.wires:
        label = f"wire {w.src}.{w.src_port} -> {w.dst}.{w.dst_port}"
        src, dst = specs.get(w.src), specs.get(w.dst)
        if src is None or dst is None:
            errors.append(f"{label}: unknown block")
            continue
        src_cls, dst_cls = get_block_class(src.type), get_block_class(dst.type)
        if src_cls is None or dst_cls is None:
            continue  # already reported as unknown type
        if w.src_port not in src_cls.outputs:
            errors.append(f"{label}: {w.src_port!r} is not an output of {src.type}")
            continue
        if w.dst_port not in dst_cls.inputs:
            errors.append(f"{label}: {w.dst_port!r} is not an input of {dst.type}")
            continue
        if not compatible(src_cls.outputs[w.src_port], dst_cls.inputs[w.dst_port]):
            errors.append(
                f"{label}: type mismatch {src_cls.outputs[w.src_port].value}"
                f" -> {dst_cls.inputs[w.dst_port].value}"
            )
            continue
        if (w.dst, w.dst_port) in drivers:
            errors.append(f"{label}: input already driven")
            continue
        drivers.add((w.dst, w.dst_port))
        if not w.delay:
            edges.append((w.src, w.dst))

    _, cyclic = topo_sort(list(specs), edges)
    if cyclic:
        errors.append(f"cycle without delay marker involving: {', '.join(cyclic)}")
    return errors


def check(plan: Plan) -> None:
    errors = validate(plan)
    if errors:
        raise ValidationError(errors)
