"""Leaf names shared by several block types (data of ``leaf_names``)."""

from __future__ import annotations

LEAVES: dict[str, dict[str, tuple[str, ...]]] = {"*": {}}
PORTS: dict[str, dict[str, str]] = {}
VALUES: dict[str, dict[str, dict[str, dict[str, tuple[str, str]]]]] = {}
