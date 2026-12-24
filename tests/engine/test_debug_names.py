"""Display names of the debug view: port names, leaf names, formats and value labels (``annotate_block``)."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks import leaf_names
from custom_components.yaac.engine.debug import _annotate_track, annotate_block

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "debug_leaves.json").read_text("utf-8"))
UNITS = ["rechts", "links"]  # the sides of a blind pair: ``pos_links`` is the ``pos`` of a unit
# colour channels (rgb.0 ...) are named by the frontend (Red, Green, Blue), see leaf_light.py
FRONTEND_NAMED = re.compile(r"(^|\.)(rgb|rgb_color|hs|hs_color|xy)\.\d$|^OUT\.rgb\.\d$")
# block types with STATUS / LEARN / OUT data outputs that no recorded payload covers yet: listed so
# the gap is visible; a new fixture removes the type from this set
KNOWN_GAPS = {
    "CENTRAL_SHADE",
    "LIGHT_CTRL",
    "PREHEAT",
    "NET_PING",
    "NET_HTTP",
    "NET_TCP",
    "NET_UDP",
}


def _track(block: dict[str, Any], port: str, path: str | None = None, **kw: Any) -> dict[str, Any]:
    return {
        "key": f"p/b#{port}",
        "port": port,
        "path": path,
        "dir": "out",
        "type": "REAL",
        "enc": "num",
        **kw,
    }


def _block(typ: str, ports: list[dict[str, Any]]) -> dict[str, Any]:
    return {"plan": "p", "block": "b", "type": typ, "ports": ports, "adapter": None}


def _unnamed(lang: str) -> list[tuple[str, str]]:
    out = []
    for typ, rec in FIXTURE.items():
        for key in rec["leaves"]:
            port, _, path = key.partition(".")
            tr = _track({}, port, path)
            _annotate_track(tr, typ, "p", lang, None, UNITS)
            if "lname" not in tr and not FRONTEND_NAMED.search(key):
                out.append((typ, key))
    return out


@pytest.mark.parametrize("lang", ["en", "de"])
def test_every_recorded_leaf_has_a_name(lang: str) -> None:
    """The listed leaves of the recorded block types are all named; a gap shows up here by name."""
    assert _unnamed(lang) == []


def test_recorded_types_cover_the_known_gaps_only() -> None:
    """Types with STATUS outputs and no fixture are listed in KNOWN_GAPS (new fixture: remove them)."""
    assert not KNOWN_GAPS & set(FIXTURE)


def test_names_are_not_raw_identifiers() -> None:
    for lang in ("en", "de"):
        for typ, rec in FIXTURE.items():
            for key in rec["leaves"]:
                port, _, path = key.partition(".")
                tr = _track({}, port, path)
                _annotate_track(tr, typ, "p", lang, None, UNITS)
                name = tr.get("lname")
                assert name is None or not re.fullmatch(r"[a-z]+(_[a-z0-9]+)+", name), (
                    typ,
                    key,
                    name,
                )


def test_german_and_english_differ_where_a_word_exists() -> None:
    assert leaf_names.leaf_name("BLINDS", "status", "lit", "de") == "Sonnenanteil"
    assert leaf_names.leaf_name("BLINDS", "status", "lit", "en") != "Sonnenanteil"
    assert leaf_names.leaf_format("BLINDS", "status", "lit") == "frac"


def test_side_leaves_are_named_by_their_base_and_unit() -> None:
    tr = _track({}, "status", "lit_rechts")
    _annotate_track(tr, "BLINDS", "p", "de", None, UNITS)
    assert tr["lname"] == "Sonnenanteil"
    assert tr["lunit"] == "rechts"
    assert tr["fmt"] == "frac"


def test_variadic_and_user_ports() -> None:
    assert leaf_names.display_port_name("USER:abc", "IN1", "de") is None
    assert leaf_names.display_port_name("PY", "X", "en") is None
    b = _block("USER:abc", [_track({}, "IN1")])
    annotate_block(b, "de")
    assert "name" not in b["ports"][0]  # the raw name is shown
    assert "lname" not in _annotate_one("LAMP", "STATUS", "zzz_unknown")


def _annotate_one(typ: str, port: str, path: str | None) -> dict[str, Any]:
    b = _block(typ, [_track({}, port, path)])
    annotate_block(b, "en")
    return b["ports"][0]


def test_unknown_leaf_keeps_the_raw_name_and_adds_nothing() -> None:
    tr = _annotate_one("LAMP", "STATUS", "zzz_unknown")
    assert set(tr) <= {"key", "port", "path", "dir", "type", "enc", "name"}


def test_port_name_per_language() -> None:
    en = _annotate_one("LAMP", "BRI", None)
    de = {**_annotate_one("LAMP", "BRI", None)}
    b = _block("LAMP", [_track({}, "BRI")])
    annotate_block(b, "de")
    assert b["ports"][0]["name"] != en.get("name")
    assert b["ports"][0]["name"] == "Helligkeit gesetzt"
    assert de


def test_value_labels_are_scoped_to_their_leaf() -> None:
    tr = _track({}, "status", "layer", type="TEXT", enc="text")
    _annotate_track(tr, "BLINDS", "p", "de", None, UNITS)
    assert tr["vmap"]["hand"] == "Handpause"
    other = _track({}, "status", "why", type="TEXT", enc="text")
    _annotate_track(other, "BLINDS", "p", "de", None, UNITS)
    assert "hand" not in other.get("vmap", {})


def test_annotation_survives_a_copy_of_the_block() -> None:
    import copy

    b = _block("BLINDS", [_track({}, "status", "lit")])
    annotate_block(b, "de")
    c = copy.deepcopy(b)
    assert c["ports"][0]["lname"] == "Sonnenanteil"
    assert json.loads(json.dumps(c))["ports"][0]["fmt"] == "frac"


def test_outputs_that_are_empty_on_purpose_are_marked_optional() -> None:
    tr = _track({}, "SP_STEP")
    other = _track({}, "TAU")
    _annotate_track(tr, "THERMAL_ID", "p", "en", None, [])
    _annotate_track(other, "THERMAL_ID", "p", "en", None, [])
    assert tr["optional"] is True
    assert "optional" not in other


def test_ports_carry_their_description_for_the_row_tooltip() -> None:
    tr = _track({}, "STEP", dir="in")
    plain = _track({}, "STATUS", "ok")
    _annotate_track(tr, "THERMAL_ID", "p", "de", None, [])
    _annotate_track(plain, "THERMAL_ID", "p", "de", None, [])
    assert tr.get("desc")
    assert "desc" not in plain
