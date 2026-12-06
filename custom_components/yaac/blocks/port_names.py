"""English full names of the ports and parameters (manual pages) and the accessor.

Data lives in ``names/en_<group>.py``; German in ``port_names_de`` (``names/de_<group>.py``).
Must not import homeassistant.
"""

from __future__ import annotations

from .names import load
from .port_names_de import NAMES as _DE

NAMES: dict[str, dict[str, str]] = load("en")


def port_name(block_type: str, port: str, lang: str = "en") -> str | None:
    """Full name of a port or parameter in ``lang`` (``None`` when there is none)."""
    return (_DE if lang == "de" else NAMES).get(block_type, {}).get(port)


def add_names(texts: dict[str, dict[str, dict[str, str]]]) -> None:
    """Names of extension block types: ``{lang: {type: {port: name}}}`` (others ignored)."""
    for lang, table in texts.items():
        target = {"en": NAMES, "de": _DE}.get(lang)
        if target is not None:
            target.update(table)
