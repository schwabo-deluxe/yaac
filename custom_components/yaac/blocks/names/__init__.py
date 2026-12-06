"""Full names of the ports and parameters, one module per library group and language.

``en_<group>.py`` / ``de_<group>.py`` each define ``NAMES = {block_type: {port_or_param: name}}``
(1-4 words, human readable, no units). They are split by group so several people can edit them
in parallel without conflicts. Merged by ``load``; the accessor is ``port_names.port_name``.
Must not import homeassistant.
"""

from __future__ import annotations

import importlib
import pkgutil

LANGUAGES = ("en", "de")


def load(lang: str) -> dict[str, dict[str, str]]:
    """All names of ``lang`` merged: ``{block_type: {port: name}}``."""
    merged: dict[str, dict[str, str]] = {}
    for info in pkgutil.iter_modules(__path__):
        prefix, _, group = info.name.partition("_")
        if prefix != lang or not group:
            continue
        module = importlib.import_module(f"{__name__}.{info.name}")
        overlap = merged.keys() & module.NAMES.keys()
        if overlap:
            raise ValueError(f"{info.name}: names defined twice: {sorted(overlap)}")
        merged.update(module.NAMES)
    return merged
