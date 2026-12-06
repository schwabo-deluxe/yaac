"""Full port/parameter names of the manual pages, short kinds, badge contrast."""

from __future__ import annotations

import re

from custom_components.yaac.blocks import catalog as _catalog
from custom_components.yaac.blocks.base import REGISTRY
from custom_components.yaac.blocks.docs import render
from custom_components.yaac.blocks.docs.style import CSS
from custom_components.yaac.blocks.port_names import port_name
from custom_components.yaac.blocks.port_names_de import NAMES as DE_NAMES

CODE_KINDS = ("code", "ports", "limits")


def catalog() -> list[dict]:
    """Shipped block types only: test modules register throwaway blocks (T_BOOM, ...)."""
    return [c for c in _catalog() if not REGISTRY[c["type"]].__module__.startswith("tests")]


def rows() -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    for c in catalog():
        for p in (*c["inputs"], *c["outputs"], *c["params"]):
            if c["meta"].get(p, {}).get("kind") in CODE_KINDS and p in c["params"]:
                continue
            out.append((c["type"], p))
    return out


def test_every_port_and_param_has_a_name_in_both_languages() -> None:
    for lang in ("en", "de"):
        missing = [f"{t}.{p}" for t, p in rows() if not port_name(t, p, lang)]
        assert not missing, (lang, missing[:20], len(missing))


def test_names_are_short_and_human_readable() -> None:
    for lang in ("en", "de"):
        for t, p in rows():
            name = port_name(t, p, lang) or ""
            assert 1 <= len(name.split()) <= 4, (lang, t, p, name)
            assert "  " not in name and name == name.strip(), (lang, t, p, name)


def test_no_names_for_unknown_ports() -> None:
    known = {(c["type"], p) for c in catalog() for p in (*c["inputs"], *c["outputs"], *c["params"])}
    for t, ports in DE_NAMES.items():
        for p in ports:
            assert (t, p) in known, (t, p)


def test_accessor_known_and_unknown() -> None:
    assert port_name("PID", "SP", "en") == "Setpoint"
    assert port_name("PID", "SP", "de") == "Sollwert"
    assert port_name("ROOM_RAISE", "room_max_c", "en") == "Max. room setpoint"
    assert port_name("ROOM_RAISE", "learn_pause_h", "de") == "Lernpause"
    assert port_name("NOPE", "X", "en") is None
    assert port_name("PID", "NOPE", "de") is None


def test_table_has_name_column_and_short_kinds() -> None:
    for lang, head in (("en", "Name"), ("de", "Name")):
        html = render.render_page("PID", lang) or ""
        assert f"<th>Port / Parameter</th><th>{head}</th>" in html or (
            lang == "en" and f"<th>Port / parameter</th><th>{head}</th>" in html
        )
        assert '<td class="pname">' in html
        assert '<span class="kind">IN</span>' in html
        assert '<span class="kind">OUT</span>' in html
        assert '<span class="kind">PARAM</span>' in html
    assert '<td class="pname">Setpoint</td>' in (render.render_page("PID", "en") or "")
    assert '<td class="pname">Sollwert</td>' in (render.render_page("PID", "de") or "")


def test_missing_name_renders_dash() -> None:
    from custom_components.yaac.blocks import port_names

    saved = port_names.NAMES["PID"].pop("SP")
    try:
        html = render.render_page("PID", "en") or ""
        assert '<tr id="p-SP"><td><code>SP</code></td><td class="pname">—</td>' in html
    finally:
        port_names.NAMES["PID"]["SP"] = saved


# -- badge contrast (WCAG AA 4.5:1) ---------------------------------------------------------


def _lum(hex_color: str) -> float:
    rgb = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast(a: str, b: str) -> float:
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _theme_vars(block: str) -> dict[str, str]:
    return dict(re.findall(r"--(ty-[a-z]+-(?:bg|fg)): (#[0-9a-fA-F]{6})", block))


def _themes() -> dict[str, dict[str, str]]:
    dark_start = CSS.index("prefers-color-scheme: dark")
    return {"light": _theme_vars(CSS[:dark_start]), "dark": _theme_vars(CSS[dark_start:])}


def test_type_badges_meet_wcag_aa_in_both_themes() -> None:
    kinds = ("bool", "real", "text", "data", "bundle", "none")
    for theme, v in _themes().items():
        for k in kinds:
            ratio = contrast(v[f"ty-{k}-fg"], v[f"ty-{k}-bg"])
            assert ratio >= 4.5, (theme, k, round(ratio, 2))


def test_type_badges_are_distinguishable() -> None:
    for theme, v in _themes().items():
        bgs = [v[f"ty-{k}-bg"] for k in ("bool", "real", "text", "data", "bundle")]
        assert len(set(bgs)) == 5, theme
        fgs = [v[f"ty-{k}-fg"] for k in ("bool", "real", "text", "data", "bundle")]
        assert len(set(fgs)) == 5, theme
