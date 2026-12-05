"""Extension hook: other Home Assistant integrations add templates and block types to YAAC.

An extension is a separate integration with ``"dependencies": ["yaac"]`` in its manifest. It
calls :func:`async_register_extension` from its ``async_setup`` or ``async_setup_entry``:

```python
from custom_components.yaac.extensions import async_register_extension

unregister = await async_register_extension(
    hass,
    "my_ext",
    snippet_dirs=[Path(__file__).parent / "snippets"],
    block_types=["MY_BLOCK"],  # classes registered with yaac.blocks.register on import
    descriptions={"en": {"MY_BLOCK": {"title": "...", "text": "...", "ports": {...}}},
                  "de": {...}},
    docs={"en": {"MY_BLOCK": {"description": "...", "function": [...]}}},  # optional manual page
)
entry.async_on_unload(unregister)
```

- **Templates**: every ``*.json`` of a snippet directory (built-in snippet format, see
  ``builtin_snippets.py``) shows in the editor's template list as read-only template with the
  id ``builtin_<extension>_<file stem>``.
- **Block types**: the extension defines its classes with the ``yaac.blocks.register``
  decorator (HA-free, like the built-in blocks) and names them here; they appear in the block
  catalog. Register them before YAAC starts the plans (YAAC starts them once Home Assistant has
  started), otherwise plans using them stop with "unknown block type" until they are reloaded.
- ``unregister()`` removes the templates, block types and texts again.

The registry lives in ``hass.data`` and does not depend on a loaded YAAC config entry, so the
order in which the integrations set up does not matter. Listeners of
``SIGNAL_EXTENSIONS_CHANGED`` (dispatcher) hear about every change.
"""

from __future__ import annotations

import re
from collections.abc import Callable, Iterable, Mapping
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.util.hass_dict import HassKey

from .blocks import REGISTRY
from .blocks import unregister as unregister_block
from .blocks.descriptions import add_descriptions, remove_descriptions
from .blocks.docs import add_docs, remove_docs
from .builtin_snippets import PREFIX, load_builtin_snippets
from .const import DOMAIN

#: dispatcher signal (no arguments) after an extension was added or removed
SIGNAL_EXTENSIONS_CHANGED = f"{DOMAIN}_extensions_changed"
_KEY: HassKey[dict[str, YaacExtension]] = HassKey(f"{DOMAIN}_extensions")
_NAME = re.compile(r"^[a-z][a-z0-9_]{0,31}$")


@dataclass
class YaacExtension:
    """One registered extension."""

    name: str
    snippet_dirs: tuple[Path, ...] = ()
    block_types: tuple[str, ...] = ()
    snippets: list[dict[str, Any]] = field(default_factory=list)


def _registry(hass: HomeAssistant) -> dict[str, YaacExtension]:
    return hass.data.setdefault(_KEY, {})


async def async_register_extension(
    hass: HomeAssistant,
    name: str,
    *,
    snippet_dirs: Iterable[Path] = (),
    block_types: Iterable[str] = (),
    descriptions: Mapping[str, Mapping[str, Mapping[str, Any]]] | None = None,
    docs: Mapping[str, Mapping[str, Mapping[str, Any]]] | None = None,
) -> Callable[[], None]:
    """Register an extension; returns the callback that removes it again.

    Raises ValueError for an invalid or already used name, a missing snippet directory or a
    block type that is not registered."""
    if not _NAME.match(name):
        raise ValueError(f"invalid extension name {name!r} (a-z, 0-9, _; max 32)")
    registry = _registry(hass)
    if name in registry:
        raise ValueError(f"extension {name!r} already registered")
    dirs = tuple(Path(d) for d in snippet_dirs)
    for d in dirs:
        if not d.is_dir():
            raise ValueError(f"snippet directory {d} not found")
    types = tuple(block_types)
    unknown = [t for t in types if t not in REGISTRY]
    if unknown:
        raise ValueError(f"block types not registered: {', '.join(unknown)}")

    def _load() -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        for d in dirs:
            out.extend(load_builtin_snippets(d, f"{PREFIX}{name}_"))
        return out

    snippets = await hass.async_add_executor_job(_load)
    if descriptions:
        add_descriptions({lang: dict(table) for lang, table in descriptions.items()})
    if docs:
        add_docs({lang: dict(table) for lang, table in docs.items()})
    registry[name] = YaacExtension(name, dirs, types, snippets)
    async_dispatcher_send(hass, SIGNAL_EXTENSIONS_CHANGED)

    @callback
    def unregister() -> None:
        if registry.get(name) is None:
            return
        ext = registry.pop(name)
        for t in ext.block_types:
            unregister_block(t)
        remove_descriptions(ext.block_types)
        remove_docs(ext.block_types)
        async_dispatcher_send(hass, SIGNAL_EXTENSIONS_CHANGED)

    return unregister


@callback
def extension_snippets(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Templates of all registered extensions (read-only, like the built-in ones)."""
    return [s for ext in _registry(hass).values() for s in ext.snippets]


@callback
def registered_extensions(hass: HomeAssistant) -> dict[str, YaacExtension]:
    """The registered extensions by name (a copy)."""
    return dict(_registry(hass))
