# ruff: noqa: E501  (text data)
"""User-facing block descriptions shown in the editor.

English is the primary language (this file), German the secondary one (``descriptions_de``).
The texts per block type live in ``blocks/texts/en_<family>.py`` / ``de_<family>.py`` (one module
pair per block family, merged by ``texts.load``); this module holds the generic port names
(COMMON_PORTS) and the accessors. ``ports`` covers inputs, outputs and params.
A test checks that every registered type and every port/param is described in both languages.
"""

from __future__ import annotations

from typing import Any

from . import descriptions_de, texts

LANGUAGES = ("en", "de")

COMMON_PORTS: dict[str, str] = {
    "IN": "Input",
    "IN1": "Input 1",
    "IN2": "Input 2",
    "IN3": "Input 3",
    "IN4": "Input 4",
    "IN5": "Input 5",
    "IN6": "Input 6",
    "IN7": "Input 7",
    "IN8": "Input 8",
    "OUT": "Result",
    "Q": "Output",
    "ET": "Elapsed time in seconds",
    "PT": "Preset time in seconds",
    "entity_id": "Home Assistant entity",
    "attribute": "Read this attribute instead of the state (empty = state); name.N = element N of a list attribute, e.g. hs_color.0 = hue",
    "match": "IN_BOOL only: 1 if the text is equal (e.g. heat), else 0; empty = normal",
    "service": "Service used for writing, e.g. `light.turn_on` (empty = by domain)",
    "fallback": "Value written when the input turns invalid (empty = hold the last value)",
    "on_stop": "Value written when the plan stops: disabled, stopped by an error without a last working version, deleted, sheet switched off, Home Assistant shutdown or unload (empty = the output keeps its state). A save or restart of a running plan does not write it. Set it for relays and heaters, leave it empty for covers",
    "fallback_after_s": "Seconds the input must be invalid before `fallback` is written (0 = at once, but never before the first valid value). With a time the fallback is also written when the input is invalid from the start of the plan, and short dropouts do not switch",
    "verify_s": "Seconds after a write the entity is read back (0 = off). If it does not show the value (numbers within the step of the entity, cover position and light brightness within 5 %), the value is written once more; if it still differs an event log entry and a repair issue are raised, which go when the entity follows again",
    "repeat_s": "While SAFE is true: send the value again every this many seconds (at least 10; 0 = off), unless the entity already shows it",
    "step_s": "Calculation step in seconds (at least 0.01) while the output is moving "
    "(empty = automatic: PT1 T/50, ramp 1/100 of the remaining time, 1–60 s)",
}

DESCRIPTIONS, CFG_TEXTS = texts.load("en")

_TABLES = {
    "en": (DESCRIPTIONS, COMMON_PORTS),
    "de": (descriptions_de.DESCRIPTIONS, descriptions_de.COMMON_PORTS),
}


def add_descriptions(texts: dict[str, dict[str, dict[str, Any]]]) -> None:
    """Texts of extension block types: ``{lang: {type: {"title", "text", "ports"}}}``.

    Languages other than ``LANGUAGES`` are ignored; a missing language falls back to English
    in the editor."""
    for lang, table in texts.items():
        if lang in _TABLES:
            _TABLES[lang][0].update(table)


def remove_descriptions(type_names: list[str] | tuple[str, ...]) -> None:
    """Drop the texts of extension block types again (all languages)."""
    for descriptions, _common in _TABLES.values():
        for name in type_names:
            descriptions.pop(name, None)


def describe(type_name: str, names: list[str], lang: str = "en") -> tuple[str, str, dict[str, str]]:
    """(title, text, port descriptions) for a block type in ``lang``; unknown types get empty texts."""
    descriptions, common = _TABLES.get(lang, _TABLES["en"])
    d = descriptions.get(type_name, {})
    ports = {n: d.get("ports", {}).get(n) or common.get(n, "") for n in names}
    return d.get("title", ""), d.get("text", ""), {k: v for k, v in ports.items() if v}


def cfg_texts(kind: str, lang: str = "en") -> dict[str, Any]:
    """Texts of a Settings block kind in ``lang`` (title, text, groups, presets, fields)."""
    from .cfg_names import field_names

    table = descriptions_de.CFG_TEXTS if lang == "de" else CFG_TEXTS
    out = dict(table.get(kind, {}))
    out["names"] = field_names(kind, lang)
    return out
