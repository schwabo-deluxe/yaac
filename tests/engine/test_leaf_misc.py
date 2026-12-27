"""Leaf names, formats and value labels of THERMAL_ID, FORECAST, SUN, CALENDAR, DATE_PLAN, DIST_MODE, ASK, TOF."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from custom_components.yaac.blocks import leaf_names as ln
from custom_components.yaac.blocks.base import get_block_class
from custom_components.yaac.blocks.calendar_in import CalendarIn
from custom_components.yaac.blocks.dist_mode import DistMode
from custom_components.yaac.blocks.names import leaf_misc
from tests.engine.helpers import FakeClock

TYPES = (
    "THERMAL_ID",
    "PID",
    "ASK",
    "FORECAST",
    "SUN",
    "CALENDAR",
    "DATE_PLAN",
    "DIST_MODE",
    "TOF",
    "HYST",
)
FIXTURE = json.loads(
    (Path(__file__).parent / "fixtures" / "debug_leaves.json").read_text(encoding="utf-8")
)


@pytest.mark.parametrize("typ", TYPES)
def test_fixture_leaves_are_named_in_both_languages(typ: str) -> None:
    for key in FIXTURE.get(typ, {}).get("leaves", []):
        port, _, path = key.partition(".")
        for lang in ("en", "de"):
            assert ln.leaf_name(typ, port, path, lang), (typ, key, lang)


def test_all_names_are_readable_and_formats_known() -> None:
    for typ, table in leaf_misc.LEAVES.items():
        for key, entry in table.items():
            en, de = entry[0], entry[1]
            assert en and de and en != key and not re.search(r"[a-z]_[a-z]", en + de), (typ, key)
            assert len(en.split()) <= 4 and len(de.split()) <= 4, (typ, key)
            if len(entry) > 2:
                assert entry[2] in ln.SPECIAL_FORMATS or len(entry[2]) <= 4, (typ, key)
    for typ, ports in leaf_misc.PORTS.items():
        outs = {**get_block_class(typ).outputs, **get_block_class(typ).inputs}
        assert set(ports) <= set(outs), typ


def test_values_cover_the_text_ports_with_both_languages() -> None:
    for table in leaf_misc.VALUES.values():
        for labels in table.values():
            for en, de in labels.values():
                assert en and de
    assert ln.value_labels("ASK", "ANSWER", None, "de")["timeout"].startswith("Keine Antwort")
    assert ln.value_labels("DIST_MODE", "STATUS", None, "de")["idle"] == "Keine Stufe aktiv"
    assert ln.value_labels("CALENDAR", "STATUS", None, "en")["idle"] == "No event"
    assert ln.value_labels("THERMAL_ID", "STATUS", "state", "de")["heat"] == "Heizstufe"
    # free text (WHY, TITLE, MODE of DIST_MODE) is never mapped
    for typ, port in (
        ("CALENDAR", "WHY"),
        ("CALENDAR", "TITLE"),
        ("DIST_MODE", "MODE"),
        ("DIST_MODE", "WHY"),
    ):
        assert ln.value_labels(typ, port, None, "de") is None


def test_time_formats_are_known_per_port() -> None:
    assert ln.port_format("SUN", "RISE") == "clock" and ln.port_format("SUN", "SET") == "clock"
    assert ln.port_format("DATE_PLAN", "NEXT") == "ts" and ln.port_format("CALENDAR", "END") == "ts"
    assert ln.port_format("TOF", "PT") == "s"
    assert ln.port_format("HYST", "Q") is None


def test_summary_leaves_have_names() -> None:
    assert ln.leaf_name("THERMAL_ID", "STATUS", "#hash", "de") == "Prüfsumme"
    assert ln.leaf_name("THERMAL_ID", "STATUS", "tau", "en") == "Room time constant"
    assert ln.leaf_format("THERMAL_ID", "STATUS", "tau") == "h"


def test_stored_enum_values_do_not_change_and_texts_follow_lang() -> None:
    clock = FakeClock()
    for lang, idle in (("en", "no matching event running"), ("de", "kein passender Termin läuft")):
        blk = CalendarIn("c", {"entity_id": "calendar.x", "lang": lang}, lambda _s: None)
        blk.clock = clock
        blk.snap = {"state": "off"}
        out = blk.execute({}, 0.0)
        assert out["STATUS"] == "idle" and out["WHY"] == idle
    dm = DistMode("d", {"lang": "de"}, lambda _s: None)
    dm.clock = clock
    out = dm.execute({"DIST": 1.0}, 0.0)
    assert out["STATUS"] == "idle" and out["WHY"] == "keine Entfernungsstufe aktiv"
