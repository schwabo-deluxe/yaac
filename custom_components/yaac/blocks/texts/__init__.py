"""Block texts (title, summary, port descriptions), one module per block family and language.

``en_<family>.py`` / ``de_<family>.py`` each define ``DESCRIPTIONS = {block_type: {"title",
"text", "ports"}}`` and optionally ``CFG_TEXTS = {settings_kind: {...}}`` (Settings blocks). The
families follow ``blocks/names``; a new block family adds its own pair of modules, so parallel
work never edits the same file. Merged by ``load``; the public accessors stay in
``descriptions`` (``describe``, ``cfg_texts``). A type or kind defined in two modules raises.
Must not import homeassistant.
"""

from __future__ import annotations

import importlib
import pkgutil
from typing import Any

LANGUAGES = ("en", "de")


def load(lang: str) -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]]]:
    """All texts of ``lang`` merged: ``(descriptions, cfg_texts)``."""
    descriptions: dict[str, dict[str, Any]] = {}
    cfg: dict[str, dict[str, Any]] = {}
    for info in sorted(pkgutil.iter_modules(__path__), key=lambda i: i.name):
        prefix, _, family = info.name.partition("_")
        if prefix != lang or not family:
            continue
        module = importlib.import_module(f"{__name__}.{info.name}")
        for table, name, merged in (
            (getattr(module, "DESCRIPTIONS", {}), "block texts", descriptions),
            (getattr(module, "CFG_TEXTS", {}), "settings texts", cfg),
        ):
            overlap = merged.keys() & table.keys()
            if overlap:
                raise ValueError(f"{info.name}: {name} defined twice: {sorted(overlap)}")
            merged.update(table)
    return descriptions, cfg
