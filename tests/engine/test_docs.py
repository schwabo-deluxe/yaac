"""Block documentation: renderer, doc entries (EN/DE), summaries and completeness."""

from __future__ import annotations

import json
import re
from html import escape, unescape
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks import REGISTRY, catalog, descriptions_de, docs
from custom_components.yaac.blocks.descriptions import DESCRIPTIONS
from custom_components.yaac.blocks.docs import render, timing
from custom_components.yaac.blocks.docs.labels import CATEGORIES, LABELS, category_title

#: dialog summary: at most this many characters, and 1-3 sentences
SUMMARY_MAX = 400
#: short per-port text of the dialog
PORT_MAX = 200
#: blocks that must have a doc entry with a description or a function part (the former long texts)
#: and a timing diagram and an example where time or state behaviour is the point
TIMING_REQUIRED = ("TON", "TOF", "TP", "R_TRIG", "F_TRIG", "RS", "SR", "HAND_OVERRIDE", "ASK")
BIG = (
    "BLINDS", "FACADE", "HAND_OVERRIDE", "SHADE_LEARN", "SETPOINT_LEARN", "THERMAL_ID", "ASK",
    "PID", "SUN", "SG_READY", "THERMAL_PLAN", "BATTERY_STRATEGY", "STAGES", "EV_CHARGER",
    "EV_PLAN", "LOAD_SWITCH", "POWER_BALANCE", "PRICES", "PRICE_WINDOW", "ENERGY_COUNTER",
    "FORECAST", "PREHEAT", "ETA", "PY", "NET_HTTP", "NET_MODBUS_READ", "NET_WEBHOOK", "CFG", "COVER",
)  # fmt: skip


def builtin() -> list[dict[str, Any]]:
    return [
        e
        for e in catalog()
        if REGISTRY[e["type"]].__module__.startswith("custom_components.yaac.blocks")
    ]


def sentences(text: str) -> int:
    """Sentences of a summary (abbreviations such as e.g. / z. B. do not count)."""
    text = re.sub(r"(?<![A-Za-z])(?:e\.g|i\.e|z\. ?B|d\. ?h|bzw|ca)\.", "", text)
    return len(re.findall(r"[.!?](?:\s+(?=[A-ZÄÖÜ`])|$)", text))


def text_of(html: str) -> str:
    html = re.sub(r"<style>.*?</style>", "", html, flags=re.S)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))


# -- renderer -------------------------------------------------------------------------------


def test_inline_markup_is_escaped_and_linked() -> None:
    out = render.inline("a <b> & `x<y` **bold** [[TON]] [[NOPE]]", "en")
    assert "&lt;b&gt; &amp;" in out and "<code>x&lt;y</code>" in out
    assert "<strong>bold</strong>" in out
    assert '<a href="/yaac_doc/en/TON">TON</a>' in out and "<code>NOPE</code>" in out
    # markup inside code stays literal
    assert render.inline("`**a**`", "en") == "<code>**a**</code>"


def test_rich_text_paragraphs_and_lists() -> None:
    out = render.rich("First\nline.\n\n- one\n  more\n- two\n\n1. a\n2. b", "en")
    assert out.startswith("<p>First line.</p><ul><li>one more</li><li>two</li></ul><ol>")
    assert out.endswith("<li>b</li></ol>")


def test_table_and_sections() -> None:
    html = render.sections_html(
        [
            {
                "title": "T",
                "text": "x",
                "table": {"head": ["a"], "rows": [["<1>"]]},
                "sub": [{"title": "S"}],
            }
        ],
        3,
        "en",
    )
    assert html.startswith("<h3>T</h3><p>x</p><div") and "<td>&lt;1&gt;</td>" in html
    assert html.endswith("<h4>S</h4>")


def test_timing_diagram() -> None:
    spec = {
        "unit": "s",
        "signals": [
            {"name": "IN", "wave": "0110-1"},
            {"name": "ET", "points": [[0, 0], [2, 2], [2, 0]], "max": 2},
        ],
        "marks": [{"t": 2, "text": "PT"}],
    }
    assert timing.check(spec) == []
    svg = timing.timing_svg(spec)
    assert svg.startswith("<svg") and svg.endswith("</svg>")
    assert svg.count('class="tm-sig"') == 2 and 'class="tm-inv"' in svg and ">PT<" in svg
    assert timing.check({"signals": [{"name": "A", "wave": "02"}]}) != []
    assert timing.check({"signals": [{"name": "A", "points": [[2, 0], [1, 0]]}]}) != []
    assert timing.check({"signals": []}) == ["no signals"]


def test_page_of_a_block_without_doc_entry_has_generated_parts() -> None:
    name = next(t for t in REGISTRY if t == "ADD")
    assert not docs.entry(name, "en")
    html = render.render_page(name, "en")
    assert html is not None
    text = text_of(html)
    for part in ("Parameters", "Port / parameter", "Start and retention", "Invalid values"):
        assert part in text, part
    assert "interchangeable" in text  # ADD's commutative inputs
    de = text_of(render.render_page(name, "de") or "")
    assert "Anlauf und Remanenz" in de and "Ungültige Werte" in de


def test_page_shows_ports_types_defaults_and_ranges() -> None:
    text = text_of(render.render_page("PID", "en") or "")
    for word in ("KP", "BOOL", "REAL", "Default", "Unit / range"):
        assert word in text, word
    assert 'id="p-KP"' in (render.render_page("PID", "en") or "")


def test_unknown_and_internal_types_have_no_page() -> None:
    assert render.render_page("NOPE", "en") is None
    assert "NOPE" in render.render_missing("NOPE", "de")
    assert "&lt;" in render.render_missing("<x>", "en") and "<x>" not in render.render_missing(
        "<x>", "en"
    )
    assert render.norm_lang("fr") == "en" and render.norm_lang("de") == "de"


def test_index_lists_every_block_grouped_by_library() -> None:
    for lang in ("en", "de"):
        html = render.render_index(lang)
        for e in builtin():
            assert f'href="/yaac_doc/{lang}/{e["type"]}"' in html, e["type"]
        assert escape(category_title(lang, "timer")) in html
    assert set(CATEGORIES) >= {e["category"] for e in builtin()}


def test_page_labels_exist_in_both_languages() -> None:
    assert LABELS["en"].keys() == LABELS["de"].keys()


# -- doc entries ----------------------------------------------------------------------------


def test_doc_entries_are_well_formed_and_known() -> None:
    types = {e["type"] for e in builtin()}
    for lang, table in docs.DOCS.items():
        for name, e in table.items():
            assert name in types, f"{lang}: doc entry of unknown block {name}"
            assert docs.check_entry(e) == [], f"{lang} {name}: {docs.check_entry(e)}"
            for s in e.get("see", []):
                assert s in types, f"{lang} {name}: see {s}"
            cat = REGISTRY[name].catalog()
            known = {*cat["inputs"], *cat["outputs"], *cat["params"]}
            assert set(e.get("port_notes", {})) <= known, f"{lang} {name}: port_notes"


def test_languages_document_the_same_blocks_with_the_same_structure() -> None:
    assert docs.DOCS["en"].keys() == docs.DOCS["de"].keys()
    for name, en in docs.DOCS["en"].items():
        assert docs.shape(en) == docs.shape(docs.DOCS["de"][name]), name


def test_cross_links_point_at_existing_blocks() -> None:
    link = re.compile(r"\[\[([A-Za-z0-9_:]+)\]\]")
    for lang, table in docs.DOCS.items():
        for name, e in table.items():
            for t in link.findall(repr(e)):
                assert t in REGISTRY, f"{lang} {name}: [[{t}]]"


def test_every_page_renders_in_both_languages_with_all_ports() -> None:
    for e in builtin():
        for lang in ("en", "de"):
            html = render.render_page(e["type"], lang)
            assert html is not None, e["type"]
            for port in (*e["inputs"], *e["outputs"], *e["params"]):
                if e["meta"].get(port, {}).get("kind") in ("code", "ports", "limits"):
                    continue
                assert f'id="p-{port}"' in html, (lang, e["type"], port)


# -- summaries ------------------------------------------------------------------------------


def test_summaries_are_short_in_both_languages() -> None:
    for table in (DESCRIPTIONS, descriptions_de.DESCRIPTIONS):
        for name, d in table.items():
            text = d.get("text", "")
            assert len(text) <= SUMMARY_MAX, f"{name}: summary has {len(text)} characters"
            n = sentences(text)
            assert n <= 3, f"{name}: summary has {n} sentences"
            for port, p in d.get("ports", {}).items():
                assert len(p) <= PORT_MAX, f"{name}.{port}: port text has {len(p)} characters"


def test_big_blocks_have_full_documentation_in_both_languages() -> None:
    for name in BIG:
        for lang in ("en", "de"):
            e = docs.entry(name, lang)
            assert e.get("description") or e.get("function"), f"{lang} {name}"
            assert e.get("function"), f"{lang} {name}: no function sections"


@pytest.mark.parametrize("name", TIMING_REQUIRED)
def test_edge_and_state_blocks_have_a_timing_diagram_and_an_example(name: str) -> None:
    for lang in ("en", "de"):
        e = docs.entry(name, lang)
        assert e.get("timing"), f"{lang} {name}: timing diagram"
        assert e.get("example"), f"{lang} {name}: example"
        for spec in e["timing"]:
            assert timing.check(spec) == [], f"{lang} {name}"


# -- nothing lost in the migration ----------------------------------------------------------

FIXTURE = Path(__file__).parent / "fixtures" / "doc_legacy_tokens.json"


def test_no_identifier_of_the_former_long_texts_is_lost() -> None:
    """``doc_legacy_tokens.json``: identifiers and `quoted terms` of the long descriptions as
    they were before they moved into the documentation (taken from the old texts once). Every
    one still appears on the page of its block, in both languages (the tables are generated)."""
    tokens: dict[str, list[str]] = json.loads(FIXTURE.read_text(encoding="utf-8"))
    missing = []
    for name, toks in tokens.items():
        for lang in ("en", "de"):
            page = unescape(text_of(render.render_page(name, lang) or ""))
            missing += [f"{lang} {name}: {t}" for t in toks if t not in page]
    assert missing == []


# -- CFG: fields of every kind (generated) --------------------------------------------------


@pytest.mark.parametrize("lang", ["en", "de"])
def test_cfg_page_lists_every_field_of_every_kind(lang: str) -> None:
    from custom_components.yaac.blocks.cfg_schemas import SCHEMAS

    page = render.render_page("CFG", lang) or ""
    for kind, schema in SCHEMAS.items():
        assert f'id="kind-{kind}"' in page
        for key in schema.fields:
            assert f'id="cfg-{kind}-{key}"' in page, (kind, key)
