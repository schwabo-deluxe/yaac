"""Built-in snippets (templates) shipped as JSON files in ``snippets/``.

Same format as user snippets plus ``i18n`` (``{"de": {"name", "desc", "comments": {block_id:
text}}}``). The id is ``builtin_<file stem>``; ``builtin: true`` marks them for the editor.
Built-ins contain no entity ids: the user picks them after inserting.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

SNIPPET_DIR = Path(__file__).parent / "snippets"
PREFIX = "builtin_"


def is_builtin_id(snippet_id: str) -> bool:
    return snippet_id.startswith(PREFIX)


def load_builtin_snippets(
    directory: Path = SNIPPET_DIR, prefix: str = PREFIX
) -> list[dict[str, Any]]:
    """All ``*.json`` files of ``directory`` (blocking file IO: run in an executor).

    ``prefix`` must start with ``builtin_`` (extensions use ``builtin_<extension>_``)."""
    out: list[dict[str, Any]] = []
    for path in sorted(directory.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        data["id"] = prefix + path.stem
        data["builtin"] = True
        data.setdefault("desc", "")
        data.setdefault("wires", [])
        out.append(data)
    return out
