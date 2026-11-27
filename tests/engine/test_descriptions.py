"""Every block type and every port/param is described in English (primary) and German."""

from custom_components.yaac.blocks import REGISTRY, catalog, descriptions_de
from custom_components.yaac.blocks.descriptions import DESCRIPTIONS, describe


def builtin() -> list[dict]:
    """Catalog entries of the shipped blocks (other tests register T_* helpers)."""
    return [
        e
        for e in catalog()
        if REGISTRY[e["type"]].__module__.startswith("custom_components.yaac.blocks")
    ]


def test_every_block_and_port_is_described() -> None:
    missing = []
    for entry in builtin():
        for lang, texts in [("en", entry), ("de", entry["i18n"]["de"])]:
            if not texts["title"] or not texts["desc"]:
                missing.append(f"{lang}:{entry['type']}")
            for name in [*entry["inputs"], *entry["outputs"], *entry["params"]]:
                if name not in texts["port_desc"]:
                    missing.append(f"{lang}:{entry['type']}.{name}")
    assert missing == []


def test_no_stale_descriptions() -> None:
    types = {e["type"]: e for e in builtin()}
    for table in (DESCRIPTIONS, descriptions_de.DESCRIPTIONS):
        assert set(table) == set(types)
        for type_name, d in table.items():
            e = types[type_name]
            known = {*e["inputs"], *e["outputs"], *e["params"]}
            assert set(d["ports"]) <= known, type_name


def test_languages_describe_the_same_ports() -> None:
    for type_name, d in DESCRIPTIONS.items():
        assert set(d["ports"]) == set(descriptions_de.DESCRIPTIONS[type_name]["ports"]), type_name


def test_unknown_type_has_empty_texts() -> None:
    assert describe("NOPE", ["IN"]) == ("", "", {"IN": "Input"})
    assert describe("NOPE", ["IN"], "de") == ("", "", {"IN": "Eingang"})
    assert describe("NOPE", ["IN"], "xx") == ("", "", {"IN": "Input"})
