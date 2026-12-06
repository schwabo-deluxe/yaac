# ruff: noqa: E501  (text data)
"""English block texts of the family ``note`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "NOTE": {
        "title": "Note",
        "text": "Comment on the canvas. The text is the block's comment field; the engine ignores the block.",
        "ports": {
            "width": "Width of the note in pixels",
            "font_size": "Font size in pixels (12 = normal); larger for warnings that must "
            "not be missed",
        },
    },
    "FRAME": {
        "title": "Area",
        "text": 'Transparent frame with a large title to label a part of a sheet (for example "Outdoor temperature"); the title is the block\'s comment field. Collapsed, the area shows as one block with its area connections as ports. The engine ignores it.',
        "ports": {
            "width": "Width of the area in pixels",
            "height": "Height of the area in pixels",
            "collapsed": "Shown collapsed as one block (contents hidden)",
        },
    },
    "AREA_IN_REAL": {
        "title": "Area input (number)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_BOOL": {
        "title": "Area input (binary)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_TEXT": {
        "title": "Area input (text)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_IN_DATA": {
        "title": "Area input (data)",
        "text": "Named input of an area: put it inside an area and wire the outside to its IN. Arrange keeps it at the left edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from outside the area",
            "OUT": "Same value for the blocks inside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_REAL": {
        "title": "Area output (number)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_BOOL": {
        "title": "Area output (binary)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_TEXT": {
        "title": "Area output (text)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
    "AREA_OUT_DATA": {
        "title": "Area output (data)",
        "text": "Named output of an area: put it inside an area and wire the outside to its OUT. Arrange keeps it at the right edge of the area, so the area reads like one block. The value passes through unchanged.",
        "ports": {
            "IN": "Value from inside the area",
            "OUT": "Same value for the outside",
            "name": "Name of the connection",
        },
    },
}
