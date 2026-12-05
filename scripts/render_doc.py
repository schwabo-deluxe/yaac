# ruff: noqa: E501
"""Print the HTML of a block documentation page (used by the dev server, see frontend/vite.config.ts).

Usage: python scripts/render_doc.py <lang> [<type>]     (no type: the index)
Exit code 4: unknown block type (the page of the error is printed). Needs no Home Assistant.
Add ``--out DIR`` to write every page (all blocks, both languages) into DIR instead, to browse or
check the whole documentation offline.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from custom_components.yaac.blocks import REGISTRY  # noqa: E402
from custom_components.yaac.blocks.docs.labels import LANGUAGES  # noqa: E402
from custom_components.yaac.blocks.docs.render import (  # noqa: E402
    render_index,
    render_missing,
    render_page,
)


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[0] == "--out":
        out = Path(argv[1])
        for lang in LANGUAGES:
            (out / lang).mkdir(parents=True, exist_ok=True)
            (out / lang / "index.html").write_text(render_index(lang), encoding="utf-8")
            for name in REGISTRY:
                html = render_page(name, lang)
                if html:
                    (out / lang / f"{name}.html").write_text(html, encoding="utf-8")
        return 0
    lang = argv[0] if argv else "en"
    name = argv[1] if len(argv) > 1 else ""
    html = render_page(name, lang) if name else render_index(lang)
    code = 0
    if html is None:
        html, code = render_missing(name, lang), 4
    sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    sys.stdout.write(html)
    return code


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
