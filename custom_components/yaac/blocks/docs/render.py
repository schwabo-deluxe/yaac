# ruff: noqa: E501
"""Renders the documentation of the blocks as HTML pages (one per block type plus an index).

Pure functions of the block registry and the doc entries (``docs``); the Home Assistant layer
(``yaac_doc.py``) only serves the strings. Must not import homeassistant. Every page is complete
(inline CSS, no scripts except the index filter) so it also works offline and prints well.
"""

from __future__ import annotations

import json
import re
from html import escape
from typing import Any

from ..base import REGISTRY
from ..port_names import port_name
from . import entry as doc_entry
from .labels import CATEGORIES, LANGUAGES, category_title, label
from .style import CSS
from .timing import timing_svg

BASE = "/yaac_doc"
_CODE_SPLIT = re.compile(r"(`[^`\n]+`)")
_BOLD = re.compile(r"\*\*(.+?)\*\*")
_LINK = re.compile(r"\[\[([A-Za-z0-9_:]+)\]\]")
_BULLET = re.compile(r"^\s*[-*] ")
_NUMBER = re.compile(r"^\s*\d+[.)] ")
_CODE_KINDS = {"code", "ports", "limits"}


def norm_lang(lang: str) -> str:
    """``en`` or ``de`` (anything else is English)."""
    return lang if lang in LANGUAGES else "en"


# -- text markup --------------------------------------------------------------------------------


def inline(text: str, lang: str, base: str = BASE) -> str:
    """Escaped text with ``code``, **bold** and [[TYPE]] links."""
    out: list[str] = []
    for part in _CODE_SPLIT.split(text):
        if part.startswith("`") and part.endswith("`") and len(part) > 2:
            out.append(f"<code>{escape(part[1:-1])}</code>")
            continue
        s = escape(part, quote=False)
        s = _BOLD.sub(r"<strong>\1</strong>", s)
        s = _LINK.sub(lambda m: _link(m.group(1), lang, base), s)
        out.append(s)
    return "".join(out).replace("\n", "<br>")


def _link(type_name: str, lang: str, base: str) -> str:
    if type_name not in REGISTRY:
        return f"<code>{escape(type_name)}</code>"
    return f'<a href="{base}/{lang}/{escape(type_name)}">{escape(type_name)}</a>'


def _items(lines: list[str], pattern: re.Pattern[str]) -> list[str]:
    items: list[str] = []
    for line in lines:
        if pattern.match(line):
            items.append(pattern.sub("", line, count=1).strip())
        elif items:
            items[-1] += " " + line.strip()
    return items


def rich(text: str, lang: str, base: str = BASE) -> str:
    """Paragraphs, bullet and numbered lists of a doc text."""
    out: list[str] = []
    for para in re.split(r"\n[ \t]*\n", text.strip()):
        lines = [ln for ln in para.strip().split("\n") if ln.strip()]
        if not lines:
            continue
        if _BULLET.match(lines[0]):
            items = _items(lines, _BULLET)
            out.append(
                "<ul>" + "".join(f"<li>{inline(i, lang, base)}</li>" for i in items) + "</ul>"
            )
        elif _NUMBER.match(lines[0]):
            items = _items(lines, _NUMBER)
            out.append(
                "<ol>" + "".join(f"<li>{inline(i, lang, base)}</li>" for i in items) + "</ol>"
            )
        else:
            out.append(f"<p>{inline(' '.join(ln.strip() for ln in lines), lang, base)}</p>")
    return "".join(out)


def table_html(table: dict[str, Any], lang: str, base: str = BASE) -> str:
    head = "".join(f"<th>{inline(str(h), lang, base)}</th>" for h in table["head"])
    rows = "".join(
        "<tr>" + "".join(f"<td>{inline(str(c), lang, base)}</td>" for c in row) + "</tr>"
        for row in table["rows"]
    )
    return f'<div class="scroll"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'


def sections_html(items: list[dict[str, Any]], level: int, lang: str, base: str = BASE) -> str:
    out: list[str] = []
    for s in items:
        if s.get("title"):
            out.append(f"<h{level}>{inline(s['title'], lang, base)}</h{level}>")
        if s.get("text"):
            out.append(rich(s["text"], lang, base))
        if s.get("table"):
            out.append(table_html(s["table"], lang, base))
        if s.get("sub"):
            out.append(sections_html(s["sub"], min(level + 1, 5), lang, base))
    return "".join(out)


# -- generated parts ----------------------------------------------------------------------------


def _fmt(v: Any, lang: str) -> str:
    if v is None or v == "":
        return "—"
    if isinstance(v, bool):
        return label(lang, "true" if v else "false")
    if isinstance(v, float):
        return f"{v:g}"
    if isinstance(v, (dict, list)):
        s = json.dumps(v, ensure_ascii=False, separators=(", ", ": "))
        return s if len(s) <= 60 else s[:57] + "…"
    return str(v)


def _kind_of(default: Any, meta: dict[str, Any]) -> str:
    if meta.get("options"):
        return "TEXT" if any(isinstance(o, str) for o in meta["options"]) else "REAL"
    if meta.get("kind") == "entity":
        return "TEXT"
    if isinstance(default, bool):
        return "BOOL"
    if isinstance(default, (int, float)):
        return "REAL"
    if isinstance(default, str):
        return "TEXT"
    if isinstance(default, (dict, list)) or meta.get("kind") == "json":
        return "DATA"
    return "BOOL" if meta.get("kind") == "bool" else ""


def _type_default(t: str) -> Any:
    return {"BOOL": False, "REAL": 0, "TEXT": "", "DATA": None}.get(t)


def _range(meta: dict[str, Any], lang: str) -> str:
    parts: list[str] = []
    if meta.get("unit"):
        parts.append(escape(str(meta["unit"])))
    lo, hi = meta.get("min"), meta.get("max")
    if lo is not None and hi is not None:
        parts.append(label(lang, "from_to", lo=f"{lo:g}", hi=f"{hi:g}"))
    elif lo is not None:
        parts.append(label(lang, "at_least", lo=f"{lo:g}"))
    elif hi is not None:
        parts.append(label(lang, "at_most", hi=f"{hi:g}"))
    if meta.get("options"):
        parts.append(" | ".join(f"<code>{escape(str(o))}</code>" for o in meta["options"]))
    return "<br>".join(parts) or "—"


def _type_cell(t: str, bundle: bool, lang: str) -> str:
    if not t:
        return f'<span class="ty none">{label(lang, "opt_value")}</span>'
    css = "bundle" if bundle else t
    text = f"DATA ({label(lang, 'bundle')})" if bundle else t
    return f'<span class="ty {css}">{text}</span>'


def port_table(
    cat: dict[str, Any], texts: dict[str, Any], notes: dict[str, str], lang: str, base: str
) -> str:
    """The Parameter table: inputs, outputs, parameters of the block class."""
    bundles = cat.get("bundles", {})
    meta = cat.get("meta", {})
    descs = texts.get("port_desc") or {}
    opt_out = cat.get("optional_outputs", {})
    rows: list[str] = []

    def row(name: str, kind: str, type_cell: str, default: str, rng: str) -> None:
        desc = descs.get(name) or meta.get(name, {}).get("desc") or ""
        extra = ""
        if name in opt_out:
            desc = f"{desc} ({label(lang, 'optional_out', param=opt_out[name])})".strip()
        if name in notes:
            extra = f'<div class="note">{rich(notes[name], lang, base)}</div>'
        shown = (
            inline(desc, lang, base)
            if desc
            else f'<span class="generated">{label(lang, "no_desc")}</span>'
        )
        full = port_name(cat["type"], name, lang)
        rows.append(
            f'<tr id="p-{escape(name)}"><td><code>{escape(name)}</code></td>'
            f'<td class="pname">{escape(full) if full else "—"}</td>'
            f'<td class="kcol"><span class="kind">{label(lang, kind)}</span></td><td>{type_cell}</td>'
            f'<td class="dflt">{default}</td><td>{rng}</td><td>{shown}{extra}</td></tr>'
        )

    for name, t in cat["inputs"].items():
        bundle = name in bundles.get("in", [])
        dflt = cat["input_defaults"].get(name, _type_default(t))
        row(
            name,
            "in",
            _type_cell(t, bundle, lang),
            escape(_fmt(dflt, lang)),
            _range(meta.get(name, {}), lang),
        )
    for name, t in cat["outputs"].items():
        bundle = name in bundles.get("out", [])
        row(name, "out", _type_cell(t, bundle, lang), "", _range(meta.get(name, {}), lang))
    for name, dflt in cat["params"].items():
        m = meta.get(name, {})
        if m.get("kind") in _CODE_KINDS:
            continue
        row(
            name,
            "param",
            _type_cell(_kind_of(dflt, m), False, lang),
            escape(_fmt(dflt, lang)),
            _range(m, lang),
        )
    if not rows:
        return ""
    head = "".join(
        f"<th>{label(lang, k)}</th>"
        for k in (
            "col_name",
            "col_fullname",
            "col_kind",
            "col_type",
            "col_default",
            "col_range",
            "col_desc",
        )
    )
    return f'<div class="scroll"><table><thead><tr>{head}</tr></thead><tbody>{"".join(rows)}</tbody></table></div>'


def cfg_kinds_html(lang: str, base: str) -> str:
    """Every kind of the Settings block with its fields (generated from the schemas and CFG_TEXTS)."""
    from ..cfg_schemas import SCHEMAS
    from ..descriptions import cfg_texts

    out: list[str] = []
    for kind, schema in SCHEMAS.items():
        tx = cfg_texts(kind, lang)
        title = escape(str(tx.get("title", kind)))
        out.append(f'<h3 id="kind-{escape(kind)}"><code>{escape(kind)}</code> &ndash; {title}</h3>')
        if tx.get("text"):
            out.append(rich(tx["text"], lang, base))
        presets = tx.get("presets") or {}
        if schema.presets:
            items = "".join(
                f"<li><code>{escape(n)}</code> &ndash; {escape(str(presets.get(n, '')))}</li>"
                for n in schema.presets
            )
            out.append(f"<p><strong>{label(lang, 'cfg_presets')}</strong></p><ul>{items}</ul>")
        head = "".join(
            f"<th>{label(lang, k)}</th>"
            for k in ("col_name", "col_default", "col_range", "col_desc")
        )
        for group in schema.groups:
            rows: list[str] = []
            for key, f in schema.fields.items():
                if f.group != group:
                    continue
                meta = {"unit": f.unit, "min": f.min, "max": f.max, "options": list(f.options)}
                desc = inline(str((tx.get("fields") or {}).get(key, "")), lang, base)
                rows.append(
                    f'<tr id="cfg-{escape(kind)}-{escape(key)}"><td><code>{escape(key)}</code></td>'
                    f'<td class="dflt">{escape(_fmt(f.default, lang))}</td>'
                    f"<td>{_range(meta, lang)}</td><td>{desc}</td></tr>"
                )
            if rows:
                gtitle = escape(str((tx.get("groups") or {}).get(group, group)))
                out.append(
                    f"<h4>{gtitle}</h4>"
                    f'<div class="scroll"><table><thead><tr>{head}</tr></thead>'
                    f"<tbody>{''.join(rows)}</tbody></table></div>"
                )
    return "".join(out)


def symbol_svg(cat: dict[str, Any]) -> str:
    """The block as drawn in the editor: coloured tag, inputs on the left, outputs on the right."""
    ins, outs = list(cat["inputs"].items()), list(cat["outputs"].items())
    bundles = cat.get("bundles", {})
    n = max(len(ins), len(outs), 1)
    row_h, top, w = 24, 30, 260
    h = top + n * row_h + 10
    parts = [
        f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{escape(cat["type"])}" xmlns="http://www.w3.org/2000/svg">',
        f'<rect class="sym-box" x="30" y="2" width="{w - 60}" height="{h - 4}" rx="5"/>',
        f'<rect x="30" y="2" width="{w - 60}" height="24" rx="5" fill="{escape(cat["color"])}"/>',
        f'<rect x="30" y="16" width="{w - 60}" height="10" fill="{escape(cat["color"])}"/>',
        f'<text class="sym-tag" x="{w / 2}" y="19">{escape(cat["symbol"])}</text>',
    ]
    for side, items, x_pin, x_text, cls in (
        ("in", ins, 30, 40, ""),
        ("out", outs, w - 30, w - 40, " r"),
    ):
        for i, (name, t) in enumerate(items):
            y = top + i * row_h + row_h / 2
            kind = "bundle" if name in bundles.get(side, []) else t
            parts.append(f'<circle class="pin {kind}" cx="{x_pin}" cy="{y}" r="5"/>')
            parts.append(
                f'<text class="sym-name{cls}" x="{x_text}" y="{y + 4}">{escape(name)}</text>'
            )
    parts.append("</svg>")
    return "".join(parts)


def _properties(cat: dict[str, Any], cls: Any, lang: str) -> str:
    items = [
        (label(lang, "prop_type"), f"<code>{escape(cat['type'])}</code>"),
        (label(lang, "prop_library"), escape(category_title(lang, cat["category"]))),
        (label(lang, "prop_inputs"), str(len(cat["inputs"]))),
        (label(lang, "prop_outputs"), str(len(cat["outputs"]))),
        (
            label(lang, "prop_retain"),
            label(lang, "prop_pure")
            if cls.pure
            else label(lang, "prop_ret_yes" if cls.retain else "prop_ret_no"),
        ),
    ]
    if cat.get("variadic"):
        v = cat["variadic"]
        items.append(
            (label(lang, "prop_inputs"), label(lang, "variadic", lo=v["min"], hi=v["max"]))
        )
    if cat.get("commutative"):
        names = ", ".join(f"<code>{escape(n)}</code>" for n in cat["commutative"])
        items.append(("", label(lang, "commutative", names=names)))
    body = "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in items if k or v)
    return f'<dl class="props">{body}</dl>'


# -- pages --------------------------------------------------------------------------------------


def _texts(cat: dict[str, Any], lang: str) -> dict[str, Any]:
    tr = cat.get("i18n", {}).get(lang)
    if not tr:
        return {"title": cat["title"], "desc": cat["desc"], "port_desc": cat["port_desc"]}
    return {
        "title": tr["title"] or cat["title"],
        "desc": tr["desc"] or cat["desc"],
        "port_desc": {**cat["port_desc"], **tr["port_desc"]},
    }


def _page(
    title: str,
    lang: str,
    body: str,
    switch: dict[str, str],
    base: str,
    toc: str = "",
    script: str = "",
) -> str:
    langs = "".join(
        f'<a href="{switch[code]}"{" class=on" if code == lang else ""} hreflang="{code}">{code.upper()}</a>'
        for code in LANGUAGES
    )
    return (
        f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<meta name="color-scheme" content="light dark"><title>{escape(title)}</title>'
        f"<style>{CSS}</style></head><body>"
        f'<header class="top"><a class="brand" href="{base}/{lang}/">YAAC <span>{escape(label(lang, "app"))}</span></a>'
        f'<span class="grow"></span><span class="lang" aria-label="{escape(label(lang, "language"))}">{langs}</span></header>'
        f'<div class="layout">{toc}<main>{body}</main></div>{script}</body></html>'
    )


def _sec(id_: str, title: str, body: str) -> tuple[str, str]:
    return id_, f'<section id="{id_}"><h2>{escape(title)}</h2>{body}</section>'


def render_page(type_name: str, lang: str = "en", base: str = BASE) -> str | None:
    """The page of a block type; ``None`` when the type does not exist."""
    lang = norm_lang(lang)
    cls = REGISTRY.get(type_name)
    if cls is None or cls.internal:
        return None
    cat = cls.catalog()
    texts = _texts(cat, lang)
    doc = doc_entry(type_name, lang)
    sections: list[tuple[str, str]] = []

    if doc.get("description"):
        sections.append(
            _sec("description", label(lang, "description"), rich(doc["description"], lang, base))
        )
    ports = port_table(cat, texts, doc.get("port_notes", {}), lang, base)
    if ports:
        sections.append(_sec("parameters", label(lang, "parameters"), ports))
    if doc.get("function"):
        sections.append(
            _sec("function", label(lang, "function"), sections_html(doc["function"], 3, lang, base))
        )
    if type_name == "CFG":
        sections.append(_sec("kinds", label(lang, "cfg_kinds"), cfg_kinds_html(lang, base)))
    if doc.get("timing"):
        figs = "".join(
            f'<figure class="diagram">{f"<figcaption>{inline(s['title'], lang, base)}</figcaption>" if s.get("title") else ""}'
            f"{timing_svg(s)}</figure>"
            for s in doc["timing"]
        )
        sections.append(_sec("timing", label(lang, "timing"), figs))
    if doc.get("example"):
        sections.append(
            _sec("example", label(lang, "example"), sections_html(doc["example"], 3, lang, base))
        )
    invalid = (
        f"<p>{label(lang, 'invalid_self' if cls.handles_invalid else 'invalid_all')}</p>"
        if cat["inputs"]
        else ""
    )
    if doc.get("invalid"):
        invalid += rich(doc["invalid"], lang, base)
    if invalid:
        sections.append(_sec("invalid", label(lang, "invalid"), invalid))
    start = (
        f"<p>{label(lang, 'pure' if cls.pure else 'retain_yes' if cls.retain else 'retain_no')}</p>"
    )
    if doc.get("start"):
        start += rich(doc["start"], lang, base)
    sections.append(_sec("start", label(lang, "start"), start))
    see = [s for s in doc.get("see", []) if s in REGISTRY]
    if see:
        links = "".join(
            f"<li>{_link(s, lang, base)} &ndash; {escape(_texts(REGISTRY[s].catalog(), lang)['title'])}</li>"
            for s in see
        )
        sections.append(_sec("see", label(lang, "see"), f"<ul>{links}</ul>"))

    title = texts["title"] or type_name
    toc_items = [("top", label(lang, "summary")), *[(i, _heading(s)) for i, s in sections]]
    toc = (
        f'<nav class="toc"><h2>{label(lang, "contents")}</h2><ul>'
        + "".join(f'<li><a href="#{i}">{escape(t)}</a></li>' for i, t in toc_items)
        + "</ul></nav>"
    )
    body = (
        f'<p class="crumb"><a href="{base}/{lang}/">{escape(label(lang, "index"))}</a> &rsaquo; '
        f"{escape(category_title(lang, cat['category']))}</p>"
        f'<h1 id="top"><span class="tag" style="background:{escape(cat["color"])}">{escape(cat["symbol"])}</span>'
        f"{escape(type_name)}: {escape(title)}</h1>"
        f'<p class="lead">{inline(texts["desc"], lang, base) or label(lang, "no_desc")}</p>'
        f'<div class="headrow">{_properties(cat, cls, lang)}<div class="symbol">{symbol_svg(cat)}</div></div>'
        + "".join(html for _i, html in sections)
        + f'<footer class="page"><span>{label(lang, "footer")}</span></footer>'
    )
    switch = {code: f"{base}/{code}/{type_name}" for code in LANGUAGES}
    return _page(f"{type_name}: {title} – {label(lang, 'app')}", lang, body, switch, base, toc)


def _heading(section_html: str) -> str:
    m = re.search(r"<h2>(.*?)</h2>", section_html)
    return re.sub(r"<[^>]+>", "", m.group(1)) if m else ""


def render_missing(type_name: str, lang: str = "en", base: str = BASE) -> str:
    lang = norm_lang(lang)
    body = (
        f"<h1>{escape(label(lang, 'notfound'))}</h1><p>{escape(label(lang, 'notfound_text'))} "
        f"<code>{escape(type_name)}</code></p>"
        f'<p><a href="{base}/{lang}/">{escape(label(lang, "index"))}</a></p>'
    )
    return _page(label(lang, "notfound"), lang, body, {c: f"{base}/{c}/" for c in LANGUAGES}, base)


_FILTER = """<script>
document.getElementById('q').addEventListener('input', function () {
  var q = this.value.trim().toLowerCase();
  document.querySelectorAll('.blocks li').forEach(function (li) {
    li.hidden = q !== '' && li.textContent.toLowerCase().indexOf(q) < 0;
  });
  document.querySelectorAll('.cat').forEach(function (c) {
    c.hidden = !c.querySelector('li:not([hidden])');
  });
});
</script>"""


def render_index(lang: str = "en", base: str = BASE) -> str:
    """The index page: all blocks grouped by library category."""
    lang = norm_lang(lang)
    groups: dict[str, list[tuple[str, dict[str, Any]]]] = {c: [] for c in CATEGORIES}
    for type_name, cls in sorted(REGISTRY.items()):
        if cls.internal:
            continue
        groups.setdefault(cls.category, []).append((type_name, cls.catalog()))
    cats: list[str] = []
    for category, items in groups.items():
        if not items:
            continue
        lis = []
        for type_name, cat in items:
            texts = _texts(cat, lang)
            lis.append(
                f'<li><a href="{base}/{lang}/{escape(type_name)}">{escape(texts["title"] or type_name)}</a> '
                f'<span class="t">{escape(type_name)}</span>'
                f'<span class="s">{escape(_short(texts["desc"]))}</span></li>'
            )
        color = items[0][1]["color"]
        cats.append(
            f'<section class="cat"><h2><i style="background:{escape(color)}"></i>'
            f"{escape(category_title(lang, category))} <small>{label(lang, 'n_blocks', n=len(items))}</small></h2>"
            f'<ul class="blocks">{"".join(lis)}</ul></section>'
        )
    body = (
        f"<h1>{escape(label(lang, 'index'))}</h1><p>{escape(label(lang, 'index_intro'))}</p>"
        f'<input id="q" class="search" type="search" placeholder="{escape(label(lang, "search"))}" autofocus>'
        + "".join(cats)
        + f'<footer class="page"><span>{label(lang, "footer")}</span></footer>'
    )
    switch = {code: f"{base}/{code}/" for code in LANGUAGES}
    return _page(
        f"{label(lang, 'index')} – {label(lang, 'app')}", lang, body, switch, base, script=_FILTER
    )


def _short(text: str, limit: int = 160) -> str:
    text = re.sub(r"\s+", " ", text.replace("`", "")).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0]
    return cut + "…"
