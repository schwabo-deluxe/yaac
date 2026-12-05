"""Device blocks (``blocks/device.py``) expanded into input and output blocks.

A ``COVER`` block ``c`` becomes:

- ``c/state`` (COVER_STATE): outputs STATE (state text) and AVAILABLE,
- ``c/pos`` (IN_REAL): the position (``current_position``),
- ``c/tilt`` (IN_REAL, attribute ``current_tilt_position``): the slat tilt,
- ``c/set_pos`` (OUT_REAL) and ``c/set_tilt`` (OUT_REAL, ``cover: tilt``) for the wired inputs
  POS and TILT, with the block's ``deadband``, ``min_interval_s`` and ``repeat_s``. An unwired
  input writes nothing (like an unwired OUT block). A wire to SAFE goes to the SAFE input of
  each of these outputs.

Wires and hand values move to these blocks; ``Expansion.ports`` maps the device's ports to them,
so live values, exposed outputs and hand values work under the device's id.

No homeassistant imports.
"""

from __future__ import annotations

from dataclasses import replace

from ..blocks.base import get_block_class
from ..blocks.device import Device
from .graph import BlockSpec, Plan, WireSpec

SEP = "/"
#: COVER output -> (inner block suffix, its port)
_COVER_OUT = {
    "STATE": ("state", "OUT"),
    "AVAILABLE": ("state", "AVAILABLE"),
    "POS": ("pos", "OUT"),
    "TILT": ("tilt", "OUT"),
}
#: COVER input -> (inner block suffix, ``cover`` param of its OUT_REAL)
_COVER_IN = {"POS": ("set_pos", "position"), "TILT": ("set_tilt", "tilt")}

Ports = dict[tuple[str, str, str], tuple[str, str]]


def is_device(spec: BlockSpec) -> bool:
    cls = get_block_class(spec.type)
    return cls is not None and issubclass(cls, Device)


def _cover(spec: BlockSpec, wired: set[str]) -> tuple[list[BlockSpec], Ports]:
    entity = str(spec.params.get("entity_id", "") or "").strip()
    pre = spec.id + SEP

    def inner(suffix: str, type_: str, **params: object) -> BlockSpec:
        return BlockSpec(
            id=pre + suffix,
            type=type_,
            x=spec.x,
            y=spec.y,
            params={"entity_id": entity, **params},
            sheet=spec.sheet,
            retain=spec.retain,
        )

    blocks = [
        inner("state", "COVER_STATE"),
        inner("pos", "IN_REAL"),
        inner("tilt", "IN_REAL", attribute="current_tilt_position"),
    ]
    limits = {
        "deadband": spec.params.get("deadband", 0.0) or 0.0,
        "min_interval_s": spec.params.get("min_interval_s", 0.0) or 0.0,
    }
    if spec.params.get("repeat_s"):
        limits["repeat_s"] = spec.params["repeat_s"]
    ports: Ports = {}
    safes: list[str] = []
    for port, (suffix, cover) in _COVER_IN.items():
        if port in wired:
            blocks.append(inner(suffix, "OUT_REAL", cover=cover, **limits))
            ports[(spec.id, port, "in")] = (pre + suffix, "IN")
            safes.append(pre + suffix)
    if safes and "SAFE" in wired:  # the safety input goes to every output of the cover
        ports[(spec.id, "SAFE", "in")] = (safes[0], "SAFE")
    by_id = {b.id: b for b in blocks}
    for port, (suffix, real) in _COVER_OUT.items():
        ports[(spec.id, port, "out")] = (pre + suffix, real)
        h = spec.hand.get(port)
        if h:
            by_id[pre + suffix].hand[real] = dict(h)
    return blocks, ports


def expand_devices(plan: Plan) -> tuple[Plan, Ports]:
    """``plan`` with its device blocks replaced by input and output blocks, and the device
    ports (``(block, port, "in" | "out") -> (inner block, port)``). A plan without device
    blocks is returned as it is."""
    devices = {b.id for b in plan.blocks if is_device(b)}
    if not devices:
        return plan, {}
    wired = {(w.dst, w.dst_port) for w in plan.wires if w.dst in devices}
    blocks: list[BlockSpec] = []
    ports: Ports = {}
    for spec in plan.blocks:
        if spec.id not in devices:
            blocks.append(spec)
            continue
        inner, p = _cover(spec, {port for bid, port in wired if bid == spec.id})
        blocks.extend(inner)
        ports.update(p)
    wires: list[WireSpec] = []
    for w in plan.wires:
        src = ports.get((w.src, w.src_port, "out"), (w.src, w.src_port))
        dst = ports.get((w.dst, w.dst_port, "in"), (w.dst, w.dst_port))
        wires.append(replace(w, src=src[0], src_port=src[1], dst=dst[0], dst_port=dst[1]))
        if w.dst in devices and w.dst_port == "SAFE":  # (only those outputs that exist)
            for other in (b.id for b in blocks if b.id.startswith(w.dst + SEP + "set_")):
                if other != dst[0]:
                    wires.append(
                        replace(w, src=src[0], src_port=src[1], dst=other, dst_port="SAFE")
                    )
    return replace(plan, blocks=blocks, wires=wires), ports
