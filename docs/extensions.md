# Extensions

Another Home Assistant integration can add templates and block types to YAAC without changing
YAAC itself. The extension is a normal custom integration that depends on YAAC:

```json
{
  "domain": "my_ext",
  "name": "My YAAC extension",
  "dependencies": ["yaac"],
  "version": "1.0.0"
}
```

## Registering

Call `async_register_extension` from the extension's `async_setup` or `async_setup_entry` and
remove it again on unload:

```python
from pathlib import Path

from custom_components.yaac.extensions import async_register_extension

from . import blocks  # noqa: F401 - registers the block classes on import


async def async_setup_entry(hass, entry):
    unregister = await async_register_extension(
        hass,
        "my_ext",
        snippet_dirs=[Path(__file__).parent / "snippets"],
        block_types=["MY_SCALE"],
        descriptions={
            "en": {"MY_SCALE": {"title": "Scale", "text": "IN times K.", "ports": {"K": "Factor"}}},
            "de": {"MY_SCALE": {"title": "Skalieren", "text": "IN mal K.", "ports": {"K": "Faktor"}}},
        },
    )
    entry.async_on_unload(unregister)
    return True
```

| Argument | Meaning |
|---|---|
| `name` | unique extension name, `a-z`, `0-9`, `_`, at most 32 characters |
| `snippet_dirs` | folders with template files (`*.json`, same format as YAAC's `snippets/`); they show in the editor's template list as read-only templates with the id `builtin_<name>_<file stem>` |
| `block_types` | block types the extension has registered (see below); they appear in the block catalog of the editor |
| `descriptions` | editor texts per language (`en`, `de`): title, text and port descriptions; a missing language falls back to English |

The call raises `ValueError` for an invalid or already used name, a missing folder or a block
type that is not registered. The returned callback removes templates, block types and texts.
YAAC sends the dispatcher signal `yaac_extensions_changed` (`SIGNAL_EXTENSIONS_CHANGED`) after
every change.

## Block types

Blocks are classes derived from `custom_components.yaac.blocks.Block` and registered with the
`register` decorator, exactly like the built-in blocks (see `custom_components/yaac/blocks/`).
Block code must not import `homeassistant`; it gets its inputs and parameters from the engine
and returns its outputs:

```python
from custom_components.yaac.blocks import Block, register
from custom_components.yaac.engine.types import PortType


@register("MY_SCALE", "math", "k·x")
class Scale(Block):
    pure = True
    inputs = {"IN": PortType.REAL, "K": PortType.REAL}
    outputs = {"OUT": PortType.REAL}

    def execute(self, inp, dt):
        return {"OUT": inp["IN"] * inp["K"]}
```

Register the block types before YAAC starts the plans: YAAC starts them once Home Assistant has
started, so registering during the setup of the extension is in time. A plan that uses a block
type of an extension that is not loaded stops with an error until the extension is back and
the plan is reloaded (action `yaac.reload`).

Block type names share one namespace with YAAC's own blocks; use a prefix of your extension.
Extension block types have no pictogram of their own in the editor; they show their symbol.
