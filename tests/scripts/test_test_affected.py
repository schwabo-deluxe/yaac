"""Selector for affected tests: transitive imports, registry rule, conftest, data files."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).parents[2] / "scripts" / "test_affected.py"
spec = importlib.util.spec_from_file_location("test_affected", SCRIPT)
assert spec and spec.loader
ta = importlib.util.module_from_spec(spec)
sys.modules["test_affected"] = ta
spec.loader.exec_module(ta)


def _w(root: Path, rel: str, text: str = "") -> None:
    f = root / rel
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text, encoding="utf-8")


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    P = "custom_components/yaac"
    for d in (P, f"{P}/engine", f"{P}/blocks", "tests", "tests/engine"):
        _w(tmp_path, f"{d}/__init__.py")
    _w(tmp_path, f"{P}/engine/core.py", "X = 1\n")
    _w(tmp_path, f"{P}/engine/mid.py", "from . import core\n")
    _w(tmp_path, f"{P}/engine/top.py", "from .mid import X\n")
    _w(tmp_path, f"{P}/blocks/__init__.py", "from . import alpha, beta\n")
    _w(tmp_path, f"{P}/blocks/base.py", "REGISTRY = {}\n")
    _w(tmp_path, f"{P}/blocks/alpha.py", "from .base import REGISTRY\n")
    _w(tmp_path, f"{P}/blocks/beta.py", "from .base import REGISTRY\n")
    _w(tmp_path, f"{P}/snippets/s1.json", "{}")
    _w(tmp_path, f"{P}/builtin_snippets.py", "")
    _w(tmp_path, "tests/engine/test_top.py", "from custom_components.yaac.engine import top\n")
    _w(tmp_path, "tests/engine/test_alpha.py", "from custom_components.yaac.blocks import alpha\n")
    _w(tmp_path, "tests/engine/test_other.py", "import os\n")
    _w(tmp_path, "tests/engine/test_cat.py", "from x import catalog\nx = catalog()\n")
    _w(
        tmp_path,
        "tests/engine/test_snip.py",
        "from custom_components.yaac.builtin_snippets import y\n",
    )
    _w(tmp_path, "tests/engine/test_ex.py", 'p = "examples"; list(p.glob("*.json")); "foo.json"\n')
    _w(tmp_path, "tests/engine/conftest.py", "")
    return tmp_path


def sel(repo: Path, *changed: str) -> set[str]:
    g = ta.Graph(repo, ("custom_components/yaac", "tests"))
    return {Path(t).name for t in ta.select(g, list(changed))}


def test_transitive(repo: Path) -> None:
    r = sel(repo, "custom_components/yaac/engine/core.py")
    assert "test_top.py" in r and "test_other.py" not in r


def test_leaf_unrelated(repo: Path) -> None:
    assert sel(repo, "custom_components/yaac/engine/top.py") == {"test_top.py"}


def test_registry_rule(repo: Path) -> None:
    r = sel(repo, "custom_components/yaac/blocks/beta.py")
    assert "test_cat.py" in r  # generic catalog user
    assert "test_alpha.py" not in r and "test_top.py" not in r


def test_name_affinity(repo: Path) -> None:
    assert "test_alpha.py" in sel(repo, "custom_components/yaac/blocks/alpha.py")


def test_conftest_selects_dir(repo: Path) -> None:
    r = sel(repo, "tests/engine/conftest.py")
    assert {"test_top.py", "test_other.py"} <= r


def test_test_file_selects_itself(repo: Path) -> None:
    assert sel(repo, "tests/engine/test_other.py") == {"test_other.py"}


def test_data_owner_and_glob(repo: Path) -> None:
    assert "test_snip.py" in sel(repo, "custom_components/yaac/snippets/s1.json")
    assert "test_ex.py" in sel(repo, "examples/new.json")
    assert "test_ex.py" in sel(repo, "examples/foo.json")
