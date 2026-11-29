"""The HA texts (strings.json, translations/en.json, translations/de.json) are complete."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

BASE = Path(__file__).parent.parent / "custom_components" / "yaac"


def _load(name: str) -> dict[str, Any]:
    return json.loads((BASE / name).read_text(encoding="utf-8"))


def _flat(tree: dict[str, Any], prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for key, value in tree.items():
        if isinstance(value, dict):
            out.update(_flat(value, f"{prefix}{key}."))
        else:
            out[f"{prefix}{key}"] = value
    return out


def test_en_is_strings_json() -> None:
    assert _load("translations/en.json") == _load("strings.json")


def test_de_has_every_text_with_the_same_placeholders() -> None:
    en, de = _flat(_load("strings.json")), _flat(_load("translations/de.json"))
    assert set(en) == set(de)
    for key, text in en.items():
        assert de[key].strip(), key
        assert set(re.findall(r"\{(\w+)\}", text)) == set(re.findall(r"\{(\w+)\}", de[key])), key


def test_every_translation_key_in_the_code_has_a_text() -> None:
    known = set(_load("strings.json")["exceptions"])
    used = set()
    for path in BASE.glob("*.py"):
        used |= set(re.findall(r'translation_key="(\w+)"', path.read_text(encoding="utf-8")))
    assert used and used <= known, used - known
