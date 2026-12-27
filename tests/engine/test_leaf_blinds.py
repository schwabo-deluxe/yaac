"""Leaf names of the blind blocks (BLINDS, FACADE, SHADE_LEARN, CENTRAL_SHADE, COVER_STATE)."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from custom_components.yaac.blocks.leaf_names import (
    LEAVES,
    VALUES,
    leaf_format,
    leaf_name,
    value_labels,
)

TYPES = ("BLINDS", "FACADE", "SHADE_LEARN", "CENTRAL_SHADE", "COVER_STATE")
FIXTURE = json.loads(
    (Path(__file__).parent / "fixtures" / "debug_leaves.json").read_text(encoding="utf-8")
)
#: leaves that carry a cover name suffix (``pos_links``): named by their base
COVER_BASES = (
    "pos",
    "tilt",
    "lit",
    "why",
    "move",
    "shade",
    "privacy",
    "privacy_hand",
    "cinema",
    "wind",
    "hand",
    "tilted",
    "ask_auto",
)
SIDE = re.compile(r"_(links|rechts)$")


def _base(path: str) -> str:
    """Path without a cover suffix, as the debug view looks it up."""
    return SIDE.sub("", path)


def _cases() -> list[tuple[str, str, str]]:
    out = []
    for typ in TYPES:
        for leaf in FIXTURE.get(typ, {}).get("leaves", []):
            port, _, path = leaf.partition(".")
            out.append((typ, port, path))
    return out


@pytest.mark.parametrize(("typ", "port", "path"), _cases())
def test_fixture_leaves_are_named(typ: str, port: str, path: str) -> None:
    for lang in ("en", "de"):
        name = leaf_name(typ, port, _base(path), lang)
        assert name, (typ, port, path, lang)
        assert "_" not in name and "{" not in name


def test_all_names_are_bilingual_and_plain() -> None:
    for typ in TYPES:
        for key, entry in LEAVES.get(typ, {}).items():
            assert len(entry) >= 2 and entry[0] and entry[1], (typ, key)
            for text in entry[:2]:
                assert "_" not in text, (typ, key, text)
                assert 1 <= len(text.split()) <= 6, (typ, key, text)


def test_every_block_status_key_has_a_name() -> None:
    for key in (
        "pos",
        "tilt",
        "lit",
        "why",
        "move",
        "shade",
        "privacy",
        "privacy_hand",
        "cinema",
        "wind",
        "hand",
        "tilted",
        "ask_auto",
        "frost",
        "rain",
        "ice",
        "down",
        "open",
        "dark",
        "now",
        "profile",
        "profile_name",
        "profile_manual",
        "profile_end",
        "central",
    ):
        assert leaf_name("BLINDS", "status", key, "de"), key


def test_every_cfg_key_of_the_blind_schema_has_a_name() -> None:
    from custom_components.yaac.blocks.cfg_schemas import SCHEMAS

    for key in SCHEMAS["blind"].fields:
        assert leaf_name("BLINDS", "cfg", key, "en"), key
        assert leaf_name("BLINDS", "cfg", key, "de"), key
    assert leaf_name("BLINDS", "cfg", "hold_after_shade", "de")
    assert leaf_name("BLINDS", "cfg", "tilt_after", "de")


def test_lit_is_the_sunlit_share_in_percent() -> None:
    assert leaf_name("BLINDS", "status", "lit", "de") == "Sonnenanteil"
    assert leaf_format("BLINDS", "status", "lit") == "frac"
    assert leaf_format("BLINDS", "cfg", "sunlit_min") == "frac"


def test_minutes_are_units_not_minimums() -> None:
    assert leaf_format("BLINDS", "cfg", "t_on_min") == "min"
    assert leaf_format("BLINDS", "cfg", "t_max_min") == "°C"
    assert leaf_name("BLINDS", "cfg", "t_max_min", "de") == "Beschatten ab Höchsttemperatur"


def test_units_of_env_and_facade() -> None:
    assert leaf_format("BLINDS", "env", "elev") == "°"
    assert leaf_format("BLINDS", "env", "gust") == "km/h"
    assert leaf_format("BLINDS", "env", "sun") == "W/m²"
    assert leaf_format("FACADE", "OUT", "ovh_depth") == "m"
    assert leaf_name("FACADE", "OUT", "windows.0.win_w", "de") == "Fenster 0 Breite"
    assert leaf_name("FACADE", "OUT", "windows.0.name", "de") == "Fenster 0 Name"


def test_layer_values() -> None:
    de = value_labels("BLINDS", "links.layer", None, "de")
    assert de and de["lit"] == "Sonne auf der Scheibe" and de["hand"] == "Handpause"
    en = value_labels("BLINDS", "rechts.layer", None, "en")
    assert en and en["auto"] == "Automatic"
    assert set(de) == {
        "hand",
        "protect",
        "privacy_hand",
        "privacy",
        "cinema",
        "shade",
        "lit",
        "auto",
    }


def test_values_both_languages_and_no_free_text() -> None:
    for typ in TYPES:
        for key, labels in VALUES.get(typ, {}).items():
            assert key not in ("why", "INFO", "QUESTION", "FIELD"), (typ, key)
            for code, lab in labels.items():
                assert code == code.lower() and len(lab) == 2 and all(lab), (typ, key, code)


def test_cover_state_and_shade_learn_codes() -> None:
    assert value_labels("COVER_STATE", "OUT", None, "de")["closed"] == "Geschlossen"
    assert value_labels("SHADE_LEARN", "STATUS", None, "de")["no_sun"] == "Keine Sonnenposition"


def test_numeric_flags_of_env_are_bool() -> None:
    for key in ("presence", "anyone", "heating", "day", "wind_ok", "door", "dark", "rain", "wet"):
        assert leaf_format("BLINDS", "env", key) == "bool", key
    assert leaf_format("BLINDS", "env", "home") is None  # a person count
    assert leaf_format("BLINDS", "env", "elev") == "°"
