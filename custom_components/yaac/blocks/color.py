"""Colour block: R/G/B channels to a light colour (DATA ``rgb_color``) and a hex text."""

from __future__ import annotations

import math
from typing import Any, ClassVar, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
CHANNELS = ("R", "G", "B")


def channel(value: float) -> int:
    """A channel value clamped to 0..255 and rounded half up (as JavaScript ``Math.round``)."""
    return int(math.floor(min(max(value, 0.0), 255.0) + 0.5))


@register("COLOR", "io", "RGB")
class Color(Block):
    """Colour from R, G, B (0..255): the clamped channels, ``{"rgb_color": [r, g, b]}`` and
    ``"#rrggbb"``. The editor mixes the constants of unwired channels with a colour picker."""

    pure = True

    inputs = {c: R for c in CHANNELS}
    outputs: ClassVar[dict[str, PortType]] = {
        "RO": R,
        "GO": R,
        "BO": R,
        "RGB": PortType.DATA,
        "HEX": PortType.TEXT,
    }
    input_defaults = dict.fromkeys(CHANNELS, 255.0)
    meta: ClassVar[dict[str, dict[str, Any]]] = {c: {"min": 0, "max": 255} for c in CHANNELS}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        r, g, b = (channel(cast(float, inp[c])) for c in CHANNELS)
        return {
            "RO": float(r),
            "GO": float(g),
            "BO": float(b),
            "RGB": {"rgb_color": [r, g, b]},
            "HEX": f"#{r:02x}{g:02x}{b:02x}",
        }
