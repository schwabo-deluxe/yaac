"""Debug view names, formats and value labels of the heating blocks (leaf_heat) and the localised WHY texts."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks import leaf_names as ln
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

TYPES = (
    "SETPOINT_MODE", "HOUSE_MODE", "CENTRAL_HEAT", "HVAC_MODE", "HAND_OVERRIDE", "SETPOINT_LEARN",
    "ROOM_RAISE", "PREHEAT",
)  # fmt: skip
FIXTURE = json.loads(
    (Path(__file__).parent / "fixtures" / "debug_leaves.json").read_text(encoding="utf-8")
)


def fixture_leaves() -> list[tuple[str, str, str]]:
    out = []
    for typ in TYPES:
        for key in FIXTURE.get(typ, {}).get("leaves", []):
            port, _, path = key.partition(".")
            out.append((typ, port, path))
    return out


@pytest.mark.parametrize("lang", ["en", "de"])
def test_every_recorded_leaf_is_named(lang: str) -> None:
    missing = [f"{t}.{p}.{x}" for t, p, x in fixture_leaves() if not ln.leaf_name(t, p, x, lang)]
    assert not missing, missing


def test_names_are_plain_words() -> None:
    for typ in TYPES:
        for key, entry in ln.LEAVES.get(typ, {}).items():
            for text in entry[:2]:
                assert text and text == text.strip() and "_" not in text, (typ, key, text)
                assert len(text.split()) <= 6, (typ, key, text)


def test_names_and_formats() -> None:
    assert ln.leaf_name("SETPOINT_MODE", "STATUS", "layer", "de") == "Entscheidung durch"
    assert ln.leaf_name("SETPOINT_MODE", "STATUS", "ofs_c", "en") == "Central offset"
    assert ln.leaf_format("SETPOINT_MODE", "STATUS", "raw") == "°C"
    assert ln.leaf_format("SETPOINT_MODE", "STATUS", "reduction") == "K"
    assert ln.leaf_format("HOUSE_MODE", "HOUSE", "until") == "ts"
    assert ln.leaf_format("PREHEAT", "STATUS", "last_run.t") == "ts"
    assert ln.port_format("HOUSE_MODE", "UNTIL") == "ts"
    assert ln.port_format("HOUSE_MODE", "CAL_END") == "ts"
    # an index in the path is put into the name
    assert ln.leaf_name("CENTRAL_HEAT", "STATUS", "targets.3.sp", "de") == "Ziel 3 Sollwert"
    assert ln.leaf_name("CENTRAL_HEAT", "STATUS", "targets.#len", "de") == "Zielliste (Anzahl)"


def test_value_labels() -> None:
    de = ln.value_labels("SETPOINT_MODE", "STATUS", "layer", "de")
    assert de and de["force"] == "Zentralbefehl" and de["program"] == "Zeitprogramm"
    assert ln.value_labels("SETPOINT_MODE", "OS", None, "de")["protect"] == "Schutz"  # type: ignore[index]
    src = ln.value_labels("HOUSE_MODE", "HOUSE", "source", "en")
    assert src and src["dist"] == "Distance"
    assert ln.value_labels("HOUSE_MODE", "MODE", None, "de")["vacation"] == "Urlaub"  # type: ignore[index]
    assert ln.value_labels("HVAC_MODE", "HVAC", "mode", "de") == {
        "0": "Aus",
        "1": "Heizen",
        "2": "Kühlen",
    }
    ph = ln.value_labels("HAND_OVERRIDE", "phase", None, "de")
    assert ph and ph["paused"] == "Handpause" and ph["frozen"] == "Eingefroren"
    # free text is never mapped
    assert ln.value_labels("SETPOINT_MODE", "WHY", None, "de") is None
    assert ln.value_labels("SETPOINT_LEARN", "INFO", None, "de") is None


def test_every_value_label_has_both_languages() -> None:
    for typ in TYPES:
        for key, labels in ln.VALUES.get(typ, {}).items():
            for code, lab in labels.items():
                assert len(lab) == 2 and all(lab), (typ, key, code)


def test_room_raise_codes_are_all_labelled() -> None:
    codes = set(ln.VALUES["ROOM_RAISE"]["WHY"])
    assert codes == {"off", "raise", "max", "short", "sun", "warm", "cool_off", "no_raise"}


def rr_rig() -> Rig:
    p = plan(
        [("ofs", "IN_REAL"), ("sp", "IN_REAL"), ("rr", "ROOM_RAISE", {})],
        ["ofs.OUT>rr.OFS", "sp.OUT>rr.SP"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(ofs=0.0, sp=21.0)
    return r


def test_room_raise_why_value_stays_the_code_and_only_the_display_is_translated() -> None:
    r = rr_rig()
    why: Any = r.out("rr", "WHY")
    assert why == "off"  # the output value plans may compare is unchanged
    assert ln.value_labels("ROOM_RAISE", "WHY", None, "de")[why] == "Kein Boost"  # type: ignore[index]


def test_setpoint_mode_why_is_german_with_lang_de() -> None:
    p = plan([("sp", "IN_REAL"), ("m", "SETPOINT_MODE", {"lang": "de"})], ["sp.OUT>m.SP"])
    assert validate(p) == []
    r = Rig(p)
    r.set(sp=21.0)
    assert r.out("m", "WHY").startswith("Komfort:")
    assert r.out("m", "OS") == "comfort"  # the enum value stays English for the plans


@pytest.mark.parametrize(
    "typ", ["SETPOINT_MODE", "HVAC_MODE", "CENTRAL_HEAT", "HOUSE_MODE", "PREHEAT", "SETPOINT_LEARN"]
)
def test_blocks_with_texts_have_a_lang_param(typ: str) -> None:
    from custom_components.yaac.blocks.base import get_block_class

    cls = get_block_class(typ)
    assert cls is not None and "lang" in cls.params, typ
