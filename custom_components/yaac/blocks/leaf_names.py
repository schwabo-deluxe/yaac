# ruff: noqa: E501  (docstring tables)
"""Display names, formats and value labels of the debug view: leaves of DATA ports (``STATUS.pos_links``),
ports that hold times, and the readable labels of code values (``auto`` -> Automatic).

Data lives in ``names/leaf_<group>.py`` (one module per library group, merged by ``load``); each module defines

``LEAVES``  ``{block_type | "*": {key: (en, de) | (en, de, fmt)}}``. ``"*"`` is the shared table, a block specific entry
            wins. ``key`` is ``PORT.path`` or just ``path`` (digit segments of a path are written ``*``; the digits are
            put into ``{i}`` of the name).
            ``"@PORT"`` names a whole port for the debug view where the manual name is too general
            (``"@BRI": ("Brightness set", "Helligkeit gesetzt")``).
``PORTS``   ``{block_type: {port: fmt}}``: ports (or adapter fields) that carry a time, a duration or a share.
``VALUES``  ``{block_type | "*": {key: {code: (en, de)}}}``: labels of the text codes of a port, leaf or adapter field
            (display only, the value itself never changes).

``fmt`` is a unit string (``%``, ``°``, ``°C``, ``K``, ``m``, ``km``, ``W/m²``, ``km/h``, ``s``, ``min``, ``h`` ...) or one of
``ts`` (Unix time -> local date and time), ``clock`` (decimal hours of the day -> hh:mm), ``frac`` (0..1 -> percent),
``dur_s`` / ``dur_min`` / ``dur_h`` (duration in readable form), ``bool`` (a 0 / 1 number that is a yes / no flag: on / off). Must not import homeassistant.
"""

from __future__ import annotations

import importlib
import pkgutil
import re
from typing import Any

from . import names as _names
from .port_names import port_name

Entry = tuple[str, ...]
SPECIAL_FORMATS = frozenset({"ts", "clock", "frac", "dur_s", "dur_min", "dur_h", "bool", "unwired"})
_DIGITS = re.compile(r"^\d+(,\d+)*$")


def _load() -> tuple[
    dict[str, dict[str, Entry]], dict[str, dict[str, str]], dict[str, dict[str, dict[str, Entry]]]
]:
    leaves: dict[str, dict[str, Entry]] = {}
    ports: dict[str, dict[str, str]] = {}
    values: dict[str, dict[str, dict[str, Entry]]] = {}
    for info in sorted(pkgutil.iter_modules(_names.__path__), key=lambda i: i.name):
        if not info.name.startswith("leaf_"):
            continue
        mod = importlib.import_module(f"{_names.__name__}.{info.name}")
        for typ, table in getattr(mod, "LEAVES", {}).items():
            into = leaves.setdefault(typ, {})
            for key, entry in table.items():
                if key in into and into[key] != entry:
                    raise ValueError(f"{info.name}: leaf {typ}.{key} defined twice")
                into[key] = entry
        for typ, ptable in getattr(mod, "PORTS", {}).items():
            ports.setdefault(typ, {}).update(ptable)
        for typ, vtable in getattr(mod, "VALUES", {}).items():
            vinto = values.setdefault(typ, {})
            for key, labels in vtable.items():
                vinto.setdefault(key, {}).update(labels)
    return leaves, ports, values


LEAVES, PORTS, VALUES = _load()


def add_names(
    leaves: dict[str, dict[str, Entry]] | None = None,
    values: dict[str, dict[str, dict[str, Entry]]] | None = None,
) -> None:
    """Leaf names / value labels of extension block types."""
    for typ, table in (leaves or {}).items():
        LEAVES.setdefault(typ, {}).update(table)
    for typ, vtable in (values or {}).items():
        for key, labels in vtable.items():
            VALUES.setdefault(typ, {}).setdefault(key, {}).update(labels)


def _norm(path: str) -> tuple[str, list[str]]:
    """``fields.0,11.ofs`` -> (``fields.*.ofs``, [``0,11``])."""
    idx: list[str] = []
    segs: list[str] = []
    for seg in path.split("."):
        if _DIGITS.match(seg):
            idx.append(seg)
            segs.append("*")
        else:
            segs.append(seg)
    return ".".join(segs), idx


def _keys(port: str, path: str) -> tuple[list[str], list[str]]:
    norm, idx = _norm(path)
    keys = [f"{port}.{norm}", norm] if norm != path else []
    keys = [f"{port}.{path}", path, *keys]
    return list(dict.fromkeys(keys)), idx


def _find(table_by_type: dict[str, dict[str, Any]], block_type: str, keys: list[str]) -> Any:
    for typ in (block_type, "*"):
        table = table_by_type.get(typ)
        if not table:
            continue
        for k in keys:
            if k in table:
                return table[k]
    return None


def _fill(name: str, idx: list[str]) -> str:
    for i in idx:
        name = name.replace("{i}", i.replace(",", "/"), 1)
    return name


def _entry(block_type: str, port: str, path: str) -> tuple[Entry | None, list[str]]:
    keys, idx = _keys(port, path)
    return _find(LEAVES, block_type, keys), idx


def leaf_name(block_type: str, port: str, path: str, lang: str = "en") -> str | None:
    """Name of the leaf ``path`` of the DATA port ``port`` (``None`` when unnamed)."""
    if not path:
        return None
    if path.endswith(".#len"):
        base = leaf_name(block_type, port, path[:-5], lang)
        return None if base is None else (f"{base} (Anzahl)" if lang == "de" else f"{base} (count)")
    entry, idx = _entry(block_type, port, path)
    if entry is None:
        return None
    return _fill(entry[1] if lang == "de" else entry[0], idx)


def leaf_format(block_type: str, port: str, path: str) -> str | None:
    """Unit or special format of a leaf (``None`` when none is known)."""
    entry, _ = _entry(block_type, port, path)
    return entry[2] if entry is not None and len(entry) > 2 else None


def port_format(block_type: str, port: str) -> str | None:
    return PORTS.get(block_type, {}).get(port)


def value_labels(
    block_type: str, port: str, path: str | None, lang: str = "en"
) -> dict[str, str] | None:
    """``{code: label}`` of the text codes of a port, leaf or adapter field (``None`` without any)."""
    keys, _ = _keys(port, path or "")
    if not path:
        keys = [port]
    # an adapter field of a unit (``links.layer``) also matches its field name (``layer``)
    if "." in port and not path:
        keys.append(port.split(".", 1)[1])
    found = _find(VALUES, block_type, keys)
    if not found:
        return None
    i = 1 if lang == "de" else 0
    return {code: lab[i] for code, lab in found.items()}


_VARIADIC = re.compile(r"^([A-Za-z_]+?)(\d+)$")


def display_port_name(block_type: str, port: str, lang: str = "en") -> str | None:
    """Full name of a port in ``lang``; variadic ports (``IN3``) get the number after the name of ``IN``. ``None``
    when unknown (user block types, PY blocks, parameters of other kinds): the caller shows the raw name."""
    over = LEAVES.get(block_type, {}).get(f"@{port}")
    if over:
        return over[1] if lang == "de" else over[0]
    name = port_name(block_type, port, lang)
    if name:
        return name
    m = _VARIADIC.match(port)
    if m:
        base = port_name(block_type, m.group(1), lang)
        if base:
            return f"{base} {m.group(2)}"
    return None
