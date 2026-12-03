"""Extension hook: another integration adds templates and block types."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.yaac.blocks import REGISTRY, Block, register
from custom_components.yaac.blocks.base import Inputs, Outputs
from custom_components.yaac.const import DOMAIN
from custom_components.yaac.engine.types import PortType
from custom_components.yaac.extensions import (
    SIGNAL_EXTENSIONS_CHANGED,
    async_register_extension,
    extension_snippets,
    registered_extensions,
)

TYPE = "EXT_IT_NEG"


def _block_class() -> None:
    if TYPE in REGISTRY:
        return

    @register(TYPE, "math", "-x")
    class Neg(Block):
        pure = True
        inputs = {"IN": PortType.REAL}
        outputs = {"OUT": PortType.REAL}

        def execute(self, inp: Inputs, dt: float) -> Outputs:
            return {"OUT": -inp["IN"]}


async def test_extension_templates_and_blocks(
    hass: HomeAssistant, hass_ws_client: Any, tmp_path: Path
) -> None:
    await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, options={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    snippets = tmp_path / "snippets"
    snippets.mkdir()
    (snippets / "demo.json").write_text(
        json.dumps(
            {
                "name": "Demo",
                "blocks": [{"id": "n", "type": TYPE, "x": 0, "y": 0, "params": {}}],
                "i18n": {"de": {"name": "Beispiel"}},
            }
        ),
        encoding="utf-8",
    )
    changes: list[None] = []
    async_dispatcher_connect(hass, SIGNAL_EXTENSIONS_CHANGED, lambda: changes.append(None))
    _block_class()
    unregister = await async_register_extension(
        hass,
        "demo_ext",
        snippet_dirs=[snippets],
        block_types=[TYPE],
        descriptions={"en": {TYPE: {"title": "Negate"}}, "de": {TYPE: {"title": "Negieren"}}},
    )
    await hass.async_block_till_done()
    assert len(changes) == 1 and set(registered_extensions(hass)) == {"demo_ext"}
    assert [s["id"] for s in extension_snippets(hass)] == ["builtin_demo_ext_demo"]

    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/snippets/list"})
    res = (await ws.receive_json())["result"]
    ext = next(s for s in res if s["id"] == "builtin_demo_ext_demo")
    assert ext["builtin"] and ext["name"] == "Demo"
    await ws.send_json({"id": 2, "type": "yaac/snippets/delete", "snippet_id": ext["id"]})
    assert (await ws.receive_json())["error"]["code"] == "builtin_snippet"
    await ws.send_json({"id": 3, "type": "yaac/blocks/catalog"})
    cat = {b["type"]: b for b in (await ws.receive_json())["result"]}
    assert cat[TYPE]["title"] == "Negate" and cat[TYPE]["i18n"]["de"]["title"] == "Negieren"

    # a plan with the extension block validates and runs
    plan = {
        "id": "ext",
        "name": "Ext",
        "blocks": [{"id": "n", "type": TYPE, "params": {"IN": 2}}],
        "wires": [],
    }
    await ws.send_json({"id": 4, "type": "yaac/plans/save", "plan": plan})
    assert (await ws.receive_json())["success"]

    with pytest.raises(ValueError, match="already registered"):
        await async_register_extension(hass, "demo_ext")
    with pytest.raises(ValueError, match="invalid extension name"):
        await async_register_extension(hass, "Bad-Name")
    with pytest.raises(ValueError, match="not registered"):
        await async_register_extension(hass, "other", block_types=["NO_SUCH_TYPE"])
    with pytest.raises(ValueError, match="not found"):
        await async_register_extension(hass, "other", snippet_dirs=[tmp_path / "missing"])

    unregister()
    unregister()  # twice is harmless
    await hass.async_block_till_done()
    assert TYPE not in REGISTRY and extension_snippets(hass) == []
    assert len(changes) == 2
    await ws.send_json({"id": 5, "type": "yaac/blocks/catalog"})
    assert all(b["type"] != TYPE for b in (await ws.receive_json())["result"])
