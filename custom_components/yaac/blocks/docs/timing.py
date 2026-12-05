# ruff: noqa: E501
"""Timing diagrams (SVG) from a small spec. Pure; must not import homeassistant.

```python
{
    "title": "PT = 3 s",              # optional caption
    "unit": "s",                      # unit of the time axis (default: none)
    "steps": 10,                      # optional: length of the time axis (default: from the data)
    "signals": [
        {"name": "IN", "wave": "0011111001"},      # one character per time step: 0 low, 1 high, - invalid
        {"name": "ET", "points": [[2, 0], [5, 3], [7, 3], [7, 0]], "max": 3},   # analog: (t, value) points
    ],
    "marks": [{"t": 5, "text": "PT"}],   # optional vertical marks
}
```

A bool wave character ``i`` covers the time ``i`` .. ``i + 1``. Analog points are joined by straight
lines; two points with the same ``t`` make a jump; after the last point the value is held to the end.
"""

from __future__ import annotations

from collections.abc import Callable
from html import escape
from typing import Any

W = 640
LEFT = 84
RIGHT = 16
TOP = 24
BOOL_H = 36
ANALOG_H = 64
AXIS_H = 26


def _num(v: float) -> str:
    return f"{v:.1f}".rstrip("0").rstrip(".")


def _steps(spec: dict[str, Any]) -> float:
    n = float(spec.get("steps") or 0)
    for s in spec["signals"]:
        if "wave" in s:
            n = max(n, len(s["wave"]))
        for t, _v in s.get("points", []):
            n = max(n, float(t))
    return max(n, 1.0)


def check(spec: dict[str, Any]) -> list[str]:
    """Problems of a timing spec (empty when it is fine)."""
    out: list[str] = []
    signals = spec.get("signals")
    if not isinstance(signals, list) or not signals:
        return ["no signals"]
    for s in signals:
        name = s.get("name", "?")
        if not s.get("name"):
            out.append("signal without name")
        if "wave" in s:
            bad = set(s["wave"]) - set("01-")
            if bad:
                out.append(f"{name}: wave characters {sorted(bad)} (use 0, 1, -)")
        elif s.get("points"):
            ts = [p[0] for p in s["points"]]
            if ts != sorted(ts):
                out.append(f"{name}: points not sorted by time")
        else:
            out.append(f"{name}: neither wave nor points")
    return out


def _bool_elements(wave: str, x: Callable[[float], float], y0: float) -> list[str]:
    """SVG elements of a digital signal: ``1`` high, ``0`` low, ``-`` invalid (hatched)."""
    hi, lo = y0 + 6, y0 + BOOL_H - 8
    d: list[str] = []
    out: list[str] = []
    pen: float | None = None  # level of the previous valid step
    for i, c in enumerate(wave):
        if c == "-":
            out.append(
                f'<rect class="tm-inv" x="{_num(x(i))}" y="{_num(hi)}" '
                f'width="{_num(x(i + 1) - x(i))}" height="{_num(lo - hi)}"/>'
            )
            pen = None
            continue
        y = hi if c == "1" else lo
        if pen is None:
            d.append(f"M{_num(x(i))} {_num(y)}")
        elif y != pen:
            d.append(f"L{_num(x(i))} {_num(pen)}L{_num(x(i))} {_num(y)}")
        d.append(f"L{_num(x(i + 1))} {_num(y)}")
        pen = y
    if d:
        out.insert(0, f'<path class="tm-sig" d="{" ".join(d)}"/>')
    return out


def _analog_path(
    points: list[list[float]], vmax: float, x: Callable[[float], float], y0: float, end: float
) -> str:
    base, top = y0 + ANALOG_H - 10, y0 + 8
    pts = [(float(t), float(v)) for t, v in points]
    if pts and pts[-1][0] < end:
        pts.append((end, pts[-1][1]))
    d = [
        f"{'M' if i == 0 else 'L'}{_num(x(t))} {_num(base - (base - top) * v / vmax)}"
        for i, (t, v) in enumerate(pts)
    ]
    return f'<path class="tm-sig" d="{" ".join(d)}"/>'


def timing_svg(spec: dict[str, Any]) -> str:
    """The diagram as an inline ``<svg>``; classes ``tm-*`` are styled by the page."""
    n = _steps(spec)
    plot = W - LEFT - RIGHT

    def x(t: float) -> float:
        return LEFT + plot * t / n

    rows = spec["signals"]
    heights = [ANALOG_H if "points" in s else BOOL_H for s in rows]
    height = TOP + sum(heights) + AXIS_H
    parts = [
        f'<svg class="timing" viewBox="0 0 {W} {height}" role="img" '
        f'aria-label="{escape(str(spec.get("title", "")))}" xmlns="http://www.w3.org/2000/svg">'
    ]
    ticks = int(n) if n == int(n) and n <= 40 else 10
    for i in range(ticks + 1):
        tx = n * i / ticks
        parts.append(
            f'<line class="tm-grid" x1="{_num(x(tx))}" y1="{TOP - 4}" x2="{_num(x(tx))}" '
            f'y2="{height - AXIS_H}"/>'
        )
        parts.append(
            f'<text class="tm-tick" x="{_num(x(tx))}" y="{height - 8}" text-anchor="middle">'
            f"{_num(tx)}</text>"
        )
    unit = spec.get("unit")
    if unit:
        parts.append(
            f'<text class="tm-tick" x="{LEFT - 10}" y="{height - 8}" text-anchor="end">'
            f"t [{escape(str(unit))}]</text>"
        )
    y = float(TOP)
    for s, h in zip(rows, heights, strict=True):
        parts.append(
            f'<text class="tm-lbl" x="{LEFT - 10}" y="{_num(y + h / 2 + 4)}" text-anchor="end">'
            f"{escape(s['name'])}</text>"
        )
        parts.append(
            f'<line class="tm-base" x1="{LEFT}" y1="{_num(y + h)}" x2="{W - RIGHT}" y2="{_num(y + h)}"/>'
        )
        if "wave" in s:
            parts.extend(_bool_elements(s["wave"], x, y))
        else:
            vmax = float(
                s.get("max") or max((float(v) for _t, v in s["points"]), default=1.0) or 1.0
            )
            parts.append(_analog_path(s["points"], vmax, x, y, n))
            parts.append(
                f'<text class="tm-tick" x="{LEFT - 4}" y="{_num(y + 12)}" text-anchor="end">'
                f"{_num(vmax)}</text>"
            )
        y += h
    for m in spec.get("marks", []):
        mx = x(float(m["t"]))
        parts.append(
            f'<line class="tm-mark" x1="{_num(mx)}" y1="{TOP - 4}" x2="{_num(mx)}" y2="{height - AXIS_H}"/>'
        )
        parts.append(
            f'<text class="tm-markt" x="{_num(mx + 3)}" y="{TOP - 8}">{escape(str(m["text"]))}</text>'
        )
    parts.append("</svg>")
    return "".join(parts)
