"""Write the block catalog as JSON for the frontend mock/tests: frontend/src/api/catalog.json."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from custom_components.yaac.blocks import catalog  # noqa: E402

out = ROOT / "frontend" / "src" / "api" / "catalog.json"
out.write_text(json.dumps(catalog(), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"{len(catalog())} blocks -> {out.relative_to(ROOT)}")
