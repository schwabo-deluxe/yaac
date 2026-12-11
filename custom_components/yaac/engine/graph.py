"""Plan model, validation and topological ordering. No homeassistant imports."""

from __future__ import annotations

import copy
from dataclasses import dataclass, field
from typing import Any

from ..blocks.base import N_INPUTS, get_block_class
from .scenarios import check_scenarios
from .signals import check_signals
from .types import SCALAR_TYPES, CodePolicy, PortType, coerce, compatible

MODES = ("event", "cycle")
FORMAT_VERSION = 4

#: validation error of a plan with code blocks while the integration option is off (the panel
#: translates this exact text)
CODE_DISABLED = (
    'Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC '
    "integration options to run this plan"
)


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
    comment: str = ""  # editor note shown under the block, ignored by the engine
    # outputs published as HA sensors: {port: {"name": str, "unit": str}}
    expose: dict[str, dict[str, str]] = field(default_factory=dict)
    # manual mode per output: {port: {"on": bool, "value": Value, "ha": bool}}; persisted,
    # an active hand value replaces the computed output (a live force still wins)
    hand: dict[str, dict[str, Any]] = field(default_factory=dict)
    sheet: str = ""  # sheet (page) id inside the plan, "" = first sheet
    # keep the block's state (timers, latches, ramps ...) across a restart; default on
    retain: bool = True
    #: block types only: params of this block offered as type parameters, {param: label}
    #: (``engine/composite.py``); empty everywhere else
    tparams: dict[str, str] = field(default_factory=dict)


@dataclass
class WireSpec:
    src: str
    src_port: str
    dst: str
    dst_port: str
    delay: bool = False  # feedback edge with one-wave delay
    x: float | None = None  # editor layout only: x of the vertical bus segment
    y: float | None = None  # editor layout only: y of a backward wire's middle segment
    xa: float | None = (
        None  # editor layout only: x of a backward wire's vertical next to the source
    )
    xb: float | None = (
        None  # editor layout only: x of a backward wire's vertical next to the target
    )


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
    group: str = ""  # folder in the plan list
    # sheets (pages) of the plan: [{"id": str, "name": str}], editor layout; a sheet with
    # ``"enabled": False`` is switched off: its blocks do not run (like a stopped plan)
    sheets: list[dict[str, Any]] = field(default_factory=list)
    #: simulation/backtest settings (``signals``: synthetic inputs); the live runtime ignores it
    sim: dict[str, Any] = field(default_factory=dict)
    #: where the plan was created from: ``{"template": <template or base plan id>, "rev": <int>}``
    #: (optional, informational: kept on save and export, named in the remote status report)
    origin: dict[str, Any] = field(default_factory=dict)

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
                        comment=str(b.get("comment") or ""),
                        expose={
                            str(port): {
                                k: str(v)
                                for k, v in (meta or {}).items()
                                if k in ("name", "unit") and v
                            }
                            for port, meta in (b.get("expose") or {}).items()
                        },
                        hand={
                            str(port): _hand_entry(h)
                            for port, h in (b.get("hand") or {}).items()
                            if isinstance(h, dict)
                        },
                        sheet=str(b.get("sheet") or ""),
                        retain=b.get("retain", True) is not False,
                        tparams={str(k): str(v or "") for k, v in (b.get("tparams") or {}).items()},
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
                        y=None if w.get("y") is None else float(w["y"]),
                        xa=None if w.get("xa") is None else float(w["xa"]),
                        xb=None if w.get("xb") is None else float(w["xb"]),
                    )
                    for w in data.get("wires", [])
                ],
                group=str(data.get("group") or ""),
                sheets=[sheet_entry(s) for s in data.get("sheets") or []],
                sim=_sim_dict(data.get("sim")),
                origin=origin_dict(data.get("origin")),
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
            if w.y is not None:
                wire["y"] = w.y
            if w.xa is not None:
                wire["xa"] = w.xa
            if w.xb is not None:
                wire["xb"] = w.xb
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
            **({"group": self.group} if self.group else {}),
            **({"sheets": [dict(s) for s in self.sheets]} if self.sheets else {}),
            **({"sim": copy.deepcopy(self.sim)} if self.sim else {}),
            **({"origin": dict(self.origin)} if self.origin else {}),
        }


def origin_dict(origin: Any) -> dict[str, Any]:
    """``origin`` of a stored plan: ``{"template": str, "rev": int}`` (missing/null/empty
    template = none). Raises TypeError/ValueError for another shape."""
    if origin is None:
        return {}
    if not isinstance(origin, dict):
        raise TypeError("origin must be an object")
    template = str(origin.get("template") or "").strip()
    if not template:
        return {}
    if len(template) > 80:
        raise ValueError("origin.template is too long")
    rev = origin.get("rev", 0)
    if isinstance(rev, bool) or not isinstance(rev, int | float) or rev < 0:
        raise ValueError("origin.rev must be a number >= 0")
    return {"template": template, "rev": int(rev)}


def sheet_entry(s: dict[str, Any]) -> dict[str, Any]:
    """A stored sheet entry: id, name and ``enabled: False`` only when switched off."""
    out: dict[str, Any] = {"id": str(s["id"]), "name": str(s.get("name") or "")}
    if s.get("enabled", True) is False:
        out["enabled"] = False
    return out


def off_sheets(plan: Plan) -> set[str]:
    """Ids of the switched-off sheets of ``plan``."""
    return {s["id"] for s in plan.sheets if s.get("enabled", True) is False}


def off_blocks(plan: Plan) -> set[str]:
    """Blocks on a switched-off sheet (a block without a known sheet is on the first one): they
    do not run at all, as if their plan were stopped."""
    off = off_sheets(plan)
    if not off:
        return set()
    ids = {s["id"] for s in plan.sheets}
    first = plan.sheets[0]["id"]
    return {b.id for b in plan.blocks if (b.sheet if b.sheet in ids else first) in off}


def _sim_dict(sim: Any) -> dict[str, Any]:
    """``sim`` of a stored plan: an object (missing/null = empty); empty ``signals`` and
    ``scenarios`` dropped."""
    if sim is None:
        return {}
    if not isinstance(sim, dict):
        raise TypeError("sim must be an object")
    out = copy.deepcopy(sim)
    for key in ("signals", "scenarios"):
        if key in out and not out[key]:
            del out[key]
    return out


def _block_dict(b: BlockSpec) -> dict[str, Any]:
    out: dict[str, Any] = {"id": b.id, "type": b.type, "x": b.x, "y": b.y, "params": dict(b.params)}
    if b.neg:
        out["neg"] = list(b.neg)
    if b.comment:
        out["comment"] = b.comment
    if b.expose:
        out["expose"] = {p: dict(m) for p, m in b.expose.items()}
    if b.hand:
        out["hand"] = {p: dict(h) for p, h in b.hand.items()}
    if b.sheet:
        out["sheet"] = b.sheet
    if not b.retain:
        out["retain"] = False
    if b.tparams:
        out["tparams"] = dict(b.tparams)
    return out


def _hand_entry(h: dict[str, Any]) -> dict[str, Any]:
    value = h.get("value")
    if not (value is None or isinstance(value, bool | int | float | str | dict | list)):
        raise ValueError(f"hand value {value!r}")
    entry = {"on": bool(h.get("on", False)), "value": value, "ha": bool(h.get("ha", False))}
    since = h.get("since")  # wall time (epoch s) the manual value was set, for ``hand_max_h``
    if entry["on"] and isinstance(since, int | float) and not isinstance(since, bool):
        entry["since"] = float(since)
    return entry


def migrate(data: dict[str, Any]) -> dict[str, Any]:
    """Upgrade a stored plan dict to FORMAT_VERSION."""
    version = int(data.get("version", 1))
    if version > FORMAT_VERSION:
        raise ValidationError([f"plan format {version} is newer than supported {FORMAT_VERSION}"])
    if version < 2:
        data = _migrate_v2(data)
    if version < 3:
        data = _migrate_v3(data)
    # v4 renames blocks only: also run on v4 data (a v3 file without a version, a pasted block)
    data = _migrate_v4(data)
    return {**_code_text(data), "version": FORMAT_VERSION}


#: v4: block types that became another type with fixed extra params (old type -> new, params)
_V4_TYPES: dict[str, tuple[str, dict[str, Any]]] = {"BLIND_CFG": ("CFG", {"kind": "blind"})}


def migrate_blocks(blocks: Any) -> Any:
    """Block dicts of an older format with renamed types brought up to date (v4: ``BLIND_CFG``
    is the Settings block ``CFG`` with ``kind: blind``); id, position, comment and wires stay.
    Used for plans, block type definitions and anything else that stores blocks."""
    if not isinstance(blocks, list) or not any(
        isinstance(b, dict) and b.get("type") in _V4_TYPES for b in blocks
    ):
        return blocks
    out = []
    for b in blocks:
        if isinstance(b, dict) and b.get("type") in _V4_TYPES:
            new, extra = _V4_TYPES[b["type"]]
            raw = b.get("params")
            params: dict[str, Any] = raw if isinstance(raw, dict) else {}
            b = {**b, "type": new, "params": {**extra, **params}}
        out.append(b)
    return out


def _migrate_v4(data: dict[str, Any]) -> dict[str, Any]:
    """v4: the blind settings block BLIND_CFG became the generic Settings block CFG."""
    blocks = data.get("blocks")
    new = migrate_blocks(blocks)
    return data if new is blocks else {**data, "blocks": new}


def _code_text(data: dict[str, Any]) -> dict[str, Any]:
    """Code given as a list of lines (readable JSON files) becomes one text."""
    blocks = data.get("blocks")
    if not isinstance(blocks, list) or not any(_code_lines(b) for b in blocks):
        return data
    out = []
    for b in blocks:
        if _code_lines(b):
            b = {**b, "params": {**b["params"], "code": "\n".join(b["params"]["code"])}}
        out.append(b)
    return {**data, "blocks": out}


def _code_lines(b: Any) -> bool:
    params = b.get("params") if isinstance(b, dict) else None
    code = params.get("code") if isinstance(params, dict) else None
    return isinstance(code, list) and all(isinstance(x, str) for x in code)


_V3_RAMP = {"RATE_UP": ("UP", "T_UP"), "RATE_DOWN": ("DOWN", "T_DOWN")}


def _migrate_v3(data: dict[str, Any]) -> dict[str, Any]:
    """v3: RAMP rates "per second" became "UP in T_UP seconds" (T defaults to 1 s);
    SEL's BOOL switch G became the REAL index K (a wired G gets a B2R in between)."""
    data = _migrate_v3_sel(data)
    ramps = {
        str(b.get("id"))
        for b in data.get("blocks", [])
        if isinstance(b, dict) and b.get("type") == "RAMP"
    }
    blocks = []
    for b in data.get("blocks", []):
        if isinstance(b, dict) and str(b.get("id")) in ramps:
            params = dict(b.get("params") or {})
            for old, (new, _) in _V3_RAMP.items():
                if old in params:
                    params[new] = params.pop(old)
            b = {**b, "params": params}
        blocks.append(b)
    wires = []
    for w in data.get("wires", []):
        try:
            if str(w["to"][0]) in ramps and w["to"][1] in _V3_RAMP:
                w = {**w, "to": [w["to"][0], _V3_RAMP[w["to"][1]][0]]}
        except (KeyError, TypeError, IndexError):
            pass  # malformed, reported by from_dict
        wires.append(w)
    return {**data, "blocks": blocks, "wires": wires}


def _migrate_v3_sel(data: dict[str, Any]) -> dict[str, Any]:
    raw = [b for b in data.get("blocks", []) if isinstance(b, dict)]
    sels = {str(b.get("id")): b for b in raw if b.get("type") == "SEL"}
    if not sels:
        return data
    ids = {str(b.get("id")) for b in raw}
    blocks = [
        {
            **b,
            "params": {
                ("K" if k == "G" else k): (1.0 if v is True else 0.0 if v is False else v)
                for k, v in (b.get("params") or {}).items()
            },
        }
        if str(b.get("id")) in sels
        else b
        for b in data.get("blocks", [])
    ]
    wires = []
    for w in data.get("wires", []):
        try:
            sid, port = str(w["to"][0]), w["to"][1]
        except (KeyError, TypeError, IndexError):
            wires.append(w)  # malformed, reported by from_dict
            continue
        if sid in sels and port == "G":
            conv = f"{sid}_g"
            while conv in ids:
                conv += "_"
            ids.add(conv)
            s = sels[sid]
            blocks.append(
                {
                    "id": conv,
                    "type": "B2R",
                    "x": s.get("x", 0) - 80,
                    "y": s.get("y", 0),
                    "params": {},
                }
            )
            wires.append({**w, "to": [conv, "IN"]})
            wires.append({"from": [conv, "OUT"], "to": [sid, "K"]})
        else:
            wires.append(w)
    return {**data, "blocks": blocks, "wires": wires}


def _migrate_v2(data: dict[str, Any]) -> dict[str, Any]:
    """v2: AND/OR had four fixed inputs and now start with two; keep the used ones."""
    blocks = [dict(b) if isinstance(b, dict) else b for b in data.get("blocks", [])]
    used: dict[str, set[str]] = {}
    for w in data.get("wires", []):
        try:
            used.setdefault(str(w["to"][0]), set()).add(str(w["to"][1]))
        except (KeyError, TypeError, IndexError):
            continue  # malformed, reported by from_dict
    for b in blocks:
        if not isinstance(b, dict) or b.get("type") not in ("AND", "OR"):
            continue
        params = dict(b.get("params") or {})
        ports = used.get(str(b.get("id")), set()) | set(params) | set(b.get("neg") or [])
        n = max([2] + [int(p[2:]) for p in ports if p in ("IN3", "IN4")])
        if n > 2:
            params[N_INPUTS] = n
            b["params"] = params
    return {**data, "blocks": blocks}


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


def validate(plan: Plan, policy: CodePolicy | None = None) -> list[str]:
    """Return all validation errors (empty list = valid).

    With a ``policy``, code blocks are checked against it too (``None``: structure only).
    """
    errors: list[str] = []
    if plan.mode not in MODES:
        errors.append(f"unknown mode {plan.mode!r}")
    if plan.cycle_ms < 10:
        errors.append("cycle_ms must be >= 10")

    specs: dict[str, BlockSpec] = {}
    code_blocks = False
    for b in plan.blocks:
        if b.id in specs:
            errors.append(f"duplicate block id {b.id!r}")
            continue
        specs[b.id] = b
        cls = get_block_class(b.type)
        if cls is None:
            errors.append(f"block {b.id!r}: unknown type {b.type!r}")
            continue
        ins = cls.input_ports(b.params)
        own, meta = cls.params_for(b.params), cls.meta_for(b.params)
        for key, val in b.params.items():
            if key in ins:
                try:
                    coerce(ins[key], val)
                except (TypeError, ValueError, OverflowError):
                    errors.append(f"block {b.id!r}: bad constant for {key!r}: {val!r}")
            elif key == N_INPUTS and cls.variadic is not None:
                lo, hi = cls.variadic
                if not isinstance(val, int) or isinstance(val, bool) or not lo <= val <= hi:
                    errors.append(f"block {b.id!r}: {N_INPUTS} must be an integer {lo}..{hi}")
            elif key in cls.legacy_params:
                pass
            elif key not in own:
                errors.append(f"block {b.id!r}: unknown param {key!r}")
            elif (opts := meta.get(key, {}).get("options")) and val not in opts:
                errors.append(f"block {b.id!r}: {key!r} must be one of {', '.join(map(str, opts))}")
        full = {**own, **b.params}
        errors.extend(f"block {b.id!r}: {msg}" for msg in cls.check_params(full))
        if cls.is_code and policy is not None:
            if not policy.code:
                code_blocks = True
            else:
                errors.extend(f"block {b.id!r}: {msg}" for msg in cls.check_code(full, policy))
        outs = cls.output_ports(b.params)
        for port in b.expose:
            if port not in outs:
                errors.append(f"block {b.id!r}: cannot expose {port!r} (no output)")
            elif outs[port] not in SCALAR_TYPES:
                errors.append(f"block {b.id!r}: cannot expose {port!r} ({outs[port].value} output)")
        for port, h in b.hand.items():
            if port not in outs:
                errors.append(f"block {b.id!r}: no hand value for {port!r} (no output)")
                continue
            try:
                coerce(outs[port], h.get("value"))
            except (TypeError, ValueError, OverflowError):
                errors.append(f"block {b.id!r}: bad hand value for {port!r}")
            if h.get("ha") and outs[port] not in SCALAR_TYPES:
                errors.append(
                    f"block {b.id!r}: no manual control in Home Assistant for {port!r}"
                    f" ({outs[port].value} output)"
                )
        for port in b.neg:
            if ins.get(port) is not PortType.BOOL:
                errors.append(f"block {b.id!r}: cannot negate {port!r} (no BOOL input)")

    if code_blocks:
        errors.insert(0, CODE_DISABLED)
    errors.extend(check_signals(plan.sim, {b.id: b.type for b in specs.values()}))
    errors.extend(check_scenarios(plan.sim))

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
        src_outs = src_cls.output_ports(src.params)
        if w.src_port not in src_outs:
            errors.append(f"{label}: {w.src_port!r} is not an output of {src.type}")
            continue
        dst_ins = dst_cls.input_ports(dst.params)
        if w.dst_port not in dst_ins:
            errors.append(f"{label}: {w.dst_port!r} is not an input of {dst.type}")
            continue
        if not compatible(src_outs[w.src_port], dst_ins[w.dst_port]):
            errors.append(
                f"{label}: type mismatch {src_outs[w.src_port].value}"
                f" -> {dst_ins[w.dst_port].value}"
            )
            continue
        want_kind = getattr(dst_cls, "cfg_inputs", {}).get(w.dst_port)
        if want_kind and src.type == "CFG":
            kind = src.params.get("kind", "blind")
            if kind != want_kind:
                errors.append(
                    f"{label}: Settings of kind {kind!r}, {w.dst_port} needs {want_kind!r}"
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


def check(plan: Plan, policy: CodePolicy | None = None) -> None:
    errors = validate(plan, policy)
    if errors:
        raise ValidationError(errors)
