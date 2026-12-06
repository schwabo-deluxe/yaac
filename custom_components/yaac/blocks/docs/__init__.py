# ruff: noqa: E501
"""Block documentation: the long texts of the blocks, structured like a manual page.

The short texts live in ``blocks/texts`` (accessors ``descriptions`` / ``descriptions_de``): the *summary* (1-3 sentences, shown
in the editor's dialog and tooltips) and one short text per port. Everything longer lives here, in
the content modules ``en_<group>.py`` / ``de_<group>.py`` of this package (each defines ``DOCS``),
and is rendered together with tables generated from the block class (``render``). Must not import
homeassistant.

Format of an entry (every key optional; a block without entry still gets a page with summary,
parameter table and the generated notes)::

    "TON": {
        "description": "Paragraphs…",           # what the block is for; text markup below
        "function": [                            # "Function": sections, each may have sub-sections
            {"title": "…", "text": "…", "table": {"head": ["a", "b"], "rows": [["1", "2"]]}, "sub": [...]},
        ],
        "timing": [spec, …],                     # timing diagrams, see ``timing``
        "example": [{"title": "…", "text": "…", "table": {...}}],   # worked examples
        "port_notes": {"mode": "Long text…"},   # added below the short text of a port/param in the table
        "invalid": "…",                          # behaviour with invalid values (added to the generated sentence)
        "start": "…",                            # start / restart / retention (added to the generated sentence)
        "see": ["TOF", "TP"],                    # block types
    }

Text markup: paragraphs are separated by an empty line; a paragraph of lines starting with ``- `` is
a bullet list, with ``1. `` a numbered list; ``\\`code\\``, ``**bold**`` and ``[[TYPE]]`` (link to the page of
a block type) work inside text and table cells. HTML is escaped.

Both languages must have the same structure (same keys, same number of sections, rows and diagrams);
``check_entry`` and the tests enforce it.
"""

from __future__ import annotations

import importlib
import pkgutil
from typing import Any

from . import timing

LANGUAGES = ("en", "de")
KEYS = frozenset(
    {"description", "function", "timing", "example", "port_notes", "invalid", "start", "see"}
)
_SECTION_KEYS = frozenset({"title", "text", "table", "sub"})

#: ``{lang: {type: entry}}``
DOCS: dict[str, dict[str, dict[str, Any]]] = {lang: {} for lang in LANGUAGES}


def _load() -> None:
    for info in pkgutil.iter_modules(__path__):
        lang, _, group = info.name.partition("_")
        if lang in DOCS and group:
            module = importlib.import_module(f"{__name__}.{info.name}")
            overlap = DOCS[lang].keys() & module.DOCS.keys()
            if overlap:
                raise ValueError(f"{info.name}: documented twice: {sorted(overlap)}")
            DOCS[lang].update(module.DOCS)


_load()


def entry(type_name: str, lang: str = "en") -> dict[str, Any]:
    """Documentation entry of a block type in ``lang`` (empty when there is none)."""
    return DOCS.get(lang, DOCS["en"]).get(type_name, {})


def add_docs(texts: dict[str, dict[str, dict[str, Any]]]) -> None:
    """Entries of extension block types: ``{lang: {type: entry}}`` (other languages are ignored)."""
    for lang, table in texts.items():
        if lang in DOCS:
            DOCS[lang].update(table)


def remove_docs(type_names: list[str] | tuple[str, ...]) -> None:
    """Drop the entries of extension block types again (all languages)."""
    for table in DOCS.values():
        for name in type_names:
            table.pop(name, None)


# -- structure checks ---------------------------------------------------------------------------


def _check_table(table: Any, where: str) -> list[str]:
    if not isinstance(table, dict) or not isinstance(table.get("head"), list):
        return [f"{where}: table needs head and rows"]
    n = len(table["head"])
    rows = table.get("rows")
    if not isinstance(rows, list) or not rows:
        return [f"{where}: table without rows"]
    return [
        f"{where}: row {i} has {len(r)} cells, head has {n}"
        for i, r in enumerate(rows)
        if not isinstance(r, list) or len(r) != n
    ]


def _check_sections(sections: Any, where: str) -> list[str]:
    if not isinstance(sections, list):
        return [f"{where}: must be a list"]
    out: list[str] = []
    for i, s in enumerate(sections):
        w = f"{where}[{i}]"
        if not isinstance(s, dict) or not (set(s) <= _SECTION_KEYS):
            out.append(f"{w}: keys must be within {sorted(_SECTION_KEYS)}")
            continue
        if not s.get("title") and not s.get("text") and not s.get("table"):
            out.append(f"{w}: empty section")
        if "table" in s:
            out += _check_table(s["table"], w)
        if "sub" in s:
            out += _check_sections(s["sub"], f"{w}.sub")
    return out


def check_entry(e: dict[str, Any]) -> list[str]:
    """Problems of one entry (empty when it is well formed)."""
    out = [f"unknown key {k!r}" for k in e if k not in KEYS]
    for key in ("description", "invalid", "start"):
        if key in e and not (isinstance(e[key], str) and e[key].strip()):
            out.append(f"{key}: must be a non-empty text")
    if "function" in e:
        out += _check_sections(e["function"], "function")
    for i, spec in enumerate(e.get("timing", [])):
        out += [f"timing[{i}]: {p}" for p in timing.check(spec)]
    if "example" in e:
        out += _check_sections(e["example"], "example")
    if "port_notes" in e and not all(isinstance(v, str) and v for v in e["port_notes"].values()):
        out.append("port_notes: texts only")
    if "see" in e and not all(isinstance(v, str) for v in e["see"]):
        out.append("see: block types only")
    return out


def shape(e: dict[str, Any]) -> Any:
    """Structure of an entry without the texts (both languages must have the same)."""

    def sections(items: list[dict[str, Any]]) -> list[Any]:
        return [
            (
                "title" in s,
                "text" in s,
                [len(s["table"]["head"]), len(s["table"]["rows"])] if "table" in s else None,
                sections(s.get("sub", [])),
            )
            for s in items
        ]

    return {
        "keys": sorted(k for k in e if e[k]),
        "function": sections(e.get("function", [])),
        "example": sections(e.get("example", [])),
        # the signals are language neutral (port names, waves, points); only titles and marks differ
        "timing": [
            (
                "title" in spec,
                [
                    (s["name"], s.get("wave"), s.get("points"), s.get("max"))
                    for s in spec["signals"]
                ],
                [m["t"] for m in spec.get("marks", [])],
                spec.get("unit"),
                spec.get("steps"),
            )
            for spec in e.get("timing", [])
        ],
        "port_notes": sorted(e.get("port_notes", {})),
        "see": list(e.get("see", [])),
    }
