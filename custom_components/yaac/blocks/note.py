"""Comment block: a note on the canvas. No ports; the engine computes nothing for it."""

from __future__ import annotations

from .base import Block, Inputs, Outputs, register


@register("NOTE", "note", "✎")
class Note(Block):
    """The note text is the block's ``comment``; ``width`` is the box width in px,
    ``font_size`` the text size in px (12 = normal)."""

    pure = True

    params = {"width": 200, "font_size": 12}
    meta = {
        "width": {"unit": "px", "min": 80, "max": 800},
        "font_size": {"unit": "px", "min": 8, "max": 48},
    }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


@register("FRAME", "note", "▭")
class Frame(Block):
    """Transparent area with a large title (the ``comment``) to label a part of a sheet."""

    pure = True

    params = {"width": 400, "height": 240, "collapsed": False}
    meta = {
        "width": {"unit": "px", "min": 80, "max": 4000},
        "height": {"unit": "px", "min": 60, "max": 4000},
    }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


# debug recording (engine/trace.py)
Note.debug_record = "off"
