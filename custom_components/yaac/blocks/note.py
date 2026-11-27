"""Comment block: a note on the canvas. No ports; the engine computes nothing for it."""

from __future__ import annotations

from .base import Block, Inputs, Outputs, register


@register("NOTE", "note", "✎")
class Note(Block):
    """The note text is the block's ``comment``; ``width`` is the box width in px."""

    params = {"width": 200}
    meta = {"width": {"unit": "px", "min": 80, "max": 800}}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}
