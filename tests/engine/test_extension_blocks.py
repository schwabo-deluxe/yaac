"""Engine side of the extension hook: register / unregister block types and their texts."""

from __future__ import annotations

from custom_components.yaac.blocks import REGISTRY, Block, catalog, register, unregister
from custom_components.yaac.blocks.base import Inputs, Outputs
from custom_components.yaac.blocks.descriptions import (
    add_descriptions,
    describe,
    remove_descriptions,
)
from custom_components.yaac.engine.types import PortType


def test_register_describe_unregister() -> None:
    @register("EXT_TEST_DOUBLE", "math", "2x")
    class Double(Block):
        pure = True
        inputs = {"IN": PortType.REAL}
        outputs = {"OUT": PortType.REAL}

        def execute(self, inp: Inputs, dt: float) -> Outputs:
            return {"OUT": 2 * inp["IN"]}

    try:
        add_descriptions(
            {
                "en": {"EXT_TEST_DOUBLE": {"title": "Double", "text": "Twice IN."}},
                "de": {"EXT_TEST_DOUBLE": {"title": "Verdoppeln", "text": "Zweimal IN."}},
                "fr": {"EXT_TEST_DOUBLE": {"title": "ignored"}},
            }
        )
        entry = next(c for c in catalog() if c["type"] == "EXT_TEST_DOUBLE")
        assert entry["title"] == "Double" and entry["i18n"]["de"]["title"] == "Verdoppeln"
        assert entry["port_desc"]["IN"]  # generic port text from COMMON_PORTS
        assert Double("d", {}).execute({"IN": 2.0}, 1.0) == {"OUT": 4.0}
    finally:
        assert unregister("EXT_TEST_DOUBLE")
        remove_descriptions(["EXT_TEST_DOUBLE"])
    assert "EXT_TEST_DOUBLE" not in REGISTRY
    assert not unregister("EXT_TEST_DOUBLE")
    assert describe("EXT_TEST_DOUBLE", [])[0] == ""
    assert describe("EXT_TEST_DOUBLE", [], "de")[0] == ""
