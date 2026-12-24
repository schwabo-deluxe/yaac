"""Every field of every Settings (CFG) kind has an English and a German name."""

from __future__ import annotations

import pytest

from custom_components.yaac.blocks.cfg_names import field_names
from custom_components.yaac.blocks.cfg_schemas import SCHEMAS
from custom_components.yaac.blocks.descriptions import cfg_texts
from custom_components.yaac.blocks.names.cfg_fields import NAMES


@pytest.mark.parametrize("kind", sorted(SCHEMAS))
def test_every_field_has_en_and_de_name(kind: str) -> None:
    en, de = field_names(kind, "en"), field_names(kind, "de")
    for key in SCHEMAS[kind].fields:
        assert en.get(key, "").strip(), f"{kind}.{key}: English name missing"
        assert de.get(key, "").strip(), f"{kind}.{key}: German name missing"
        assert en[key] != key and de[key] != key
        assert not en[key].endswith((".", ":")), f"{kind}.{key}: no trailing punctuation"


def test_no_name_for_unknown_fields() -> None:
    for kind, names in NAMES.items():
        assert kind in SCHEMAS
        assert set(names) <= set(SCHEMAS[kind].fields), kind


def test_names_travel_with_the_schema_texts() -> None:
    assert cfg_texts("heat_pump", "de")["names"] == field_names("heat_pump", "de")


def test_blind_threshold_names_say_forecast_outdoor_maximum() -> None:
    en, de = field_names("blind", "en")["t_max_min"], field_names("blind", "de")["t_max_min"]
    assert "forecast" in en and "outdoor" in en
    assert "Außentemperatur" in de and "erwarteter" in de


def test_facade_catalog_names_its_parameters_in_both_languages() -> None:
    from custom_components.yaac.blocks import catalog

    e = next(x for x in catalog() if x["type"] == "FACADE")
    assert e["param_names"]["en"]["ovh_depth"] == "Ceiling depth"
    assert e["param_names"]["de"]["ovh_depth"] == "Deckentiefe"
