"""Every block type and every port/param has a German description for the editor."""

from custom_components.yaac.blocks import REGISTRY, catalog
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
        if not entry["title"] or not entry["desc"]:
            missing.append(entry["type"])
        for name in [*entry["inputs"], *entry["outputs"], *entry["params"]]:
            if name not in entry["port_desc"]:
                missing.append(f"{entry['type']}.{name}")
    assert missing == []


def test_no_stale_descriptions() -> None:
    types = {e["type"]: e for e in builtin()}
    assert set(DESCRIPTIONS) == set(types)
    for type_name, d in DESCRIPTIONS.items():
        e = types[type_name]
        known = {*e["inputs"], *e["outputs"], *e["params"]}
        assert set(d["ports"]) <= known, type_name


def test_unknown_type_has_empty_texts() -> None:
    assert describe("NOPE", ["IN"]) == ("", "", {"IN": "Eingang"})
