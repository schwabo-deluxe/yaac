"""LIGHT_SCENES: the scene list of a room light as a block of its own. The scenes come from the
param ``scenes`` (same format as ``LIGHT_CTRL``); a wired input ``S1``..``S10`` overrides the scene
with that id live with a light state (for example the ``LIGHT`` output of an ``RGBWW`` block or an
``IN_LIGHT`` bundle). The merged list goes to the ``SCENES`` input of one or more ``LIGHT_CTRL``
blocks. No homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType
from . import light_core as core
from .base import Block, Inputs, Outputs, register

D = PortType.DATA
#: scene ids that have an input (``S1`` overrides scene 1, ...)
MAX_INPUTS = 10


def merge_scenes(base: list[Any], overrides: dict[int, Any], circuits: int) -> list[Any]:
    """``base`` (valid scene list) with the scenes of ``overrides`` ``{id: light data}`` replaced:
    a dict replaces circuit 1, a list one circuit per entry (None = unchanged). A new colour
    replaces the old colour of that circuit, an absent brightness stays. A scene id that is not
    in the list is added (named "Scene N") while there is room."""
    out = [{**s, "l": [dict(x) for x in s["l"]]} for s in base]
    for sid, data in overrides.items():
        items = data if isinstance(data, list) else [data]
        levels = [core.level_from_data(d) for d in items[:circuits]]
        if not any(levels):
            continue
        scene = next((s for s in out if s["id"] == sid), None)
        if scene is None:
            if len(out) >= core.MAX_SCENES:
                continue
            scene = {"id": sid, "name": f"Scene {sid}", "l": []}
            out.append(scene)
        lv = scene["l"]
        while len(lv) < len(levels):
            lv.append({"bri": 0})
        for i, new in enumerate(levels):
            if not new:
                continue
            fresh = any(k in new for k in core.COLOR_KEYS)
            lv[i] = {
                **{k: v for k, v in lv[i].items() if not (fresh and k in core.COLOR_KEYS)},
                **new,
            }
    return out


@register("LIGHT_SCENES", "io", "LSC")
class LightScenes(Block):
    """Scene list for ``LIGHT_CTRL``: the param ``scenes`` with the scenes 1..10 overridden live
    by the inputs ``S1``..``S10`` (a light state or ``light.turn_on`` data for circuit 1, or a
    list of them, one per circuit)."""

    pure = True
    handles_invalid = True

    inputs: ClassVar[dict[str, PortType]] = {f"S{i}": D for i in range(1, MAX_INPUTS + 1)}
    outputs: ClassVar[dict[str, PortType]] = {"SCENES": D}
    params: ClassVar[dict[str, Any]] = {"circuits": 4, "scenes": core.DEFAULT_SCENES}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "circuits": {"min": 1, "max": 4, "desc": "number of circuits the scenes may define"},
        "scenes": {"desc": "scenes: id, name, per circuit brightness / colour"},
    }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        n = p.get("circuits")
        if isinstance(n, bool) or not isinstance(n, int) or not 1 <= n <= core.MAX_CIRCUITS:
            return [f"circuits must be an integer 1..{core.MAX_CIRCUITS}"]
        return core.check_scenes(p.get("scenes"), n)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        n = self.p.get("circuits")
        circuits = n if isinstance(n, int) and not isinstance(n, bool) else core.MAX_CIRCUITS
        base = self.p.get("scenes")
        if not isinstance(base, list) or core.check_scenes(base, circuits):
            return {"SCENES": None}
        overrides = {
            i: inp[f"S{i}"]
            for i in range(1, MAX_INPUTS + 1)
            if f"S{i}" in self.wired_inputs and inp.get(f"S{i}") is not None
        }
        merged = merge_scenes(base, overrides, circuits)
        if core.check_scenes(merged, circuits):
            merged = merge_scenes(base, {}, circuits)
        return {"SCENES": merged}
