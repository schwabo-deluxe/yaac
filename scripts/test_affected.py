#!/usr/bin/env python3
"""Select (and optionally run) only the tests affected by a change.

Python: static import graph (stdlib ast) of custom_components/yaac and tests; every test file
that transitively imports a changed module is selected. Data files, the block registry and
conftest files are handled by the explicit rules below ("dependencies built up piece by piece":
extend REGISTRY_USERS / DATA_RULES when a test depends on something the import graph cannot see).
Frontend: `npx vitest related` (Vitest's own module graph).

Usage:
  python scripts/test_affected.py                 # changed = git diff HEAD + staged + untracked
  python scripts/test_affected.py --base main~3   # diff against a commit
  python scripts/test_affected.py path/a.py ...   # explicit files
  python scripts/test_affected.py --explain       # show the import chain per selected test
  python scripts/test_affected.py --run           # pytest, ruff, vitest related; exit 1 on failure
Full suites are still required before a push.
"""

from __future__ import annotations

import argparse
import ast
import re
import subprocess
import sys
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PKG_DIRS = ("custom_components/yaac", "tests", "scripts")
BLOCKS_PKG = "custom_components.yaac.blocks"
# Block modules that are infrastructure, not registered blocks (a change there is a normal edge).
NOT_BLOCK_MODULES = {"base", "descriptions", "descriptions_de", "docs"}

# --- Rules (extend here) -------------------------------------------------------------------
# Registry rule: blocks register on import of the `blocks` package, which would make every
# test depend on every block (Python runs blocks/__init__ implicitly for any submodule import).
# So the package's own import edges are dropped and replaced by: a test file whose source
# matches one of these regexes uses the registry/catalog generically and is selected when ANY
# block module (or something a block module depends on) changes. One hop only: such a test is
# not expanded further. Add patterns here when a new generic test appears.
REGISTRY_USERS: list[str] = [
    r"(?<![.\w])catalog\(",  # module-level catalog(), not cls.catalog()
    r"\bload_builtin_snippets\b",
    r"\bREGISTRY\.(items|values|keys)\(|\bin REGISTRY\b|\bsorted\(REGISTRY\)|\blist\(REGISTRY\)",
]
# Name-affinity rule: a changed module `<tok>_<rest>.py` (or `<tok>.py`) also selects tests named
# `test_<tok>*.py`, because such tests often reach the module only through plan fixtures
# (e.g. blocks/blind_core.py -> test_blind*.py). Tokens shorter than this are ignored.
MIN_AFFINITY_TOKEN = 4
# Data rule: a data file is a dependency of the Python module that loads it (graph edge).
DATA_OWNERS: dict[str, str] = {
    "custom_components/yaac/snippets/": "custom_components.yaac.builtin_snippets",
}
# Any other non-Python file: tests whose source mentions its basename; for files in these
# directories also tests that glob the directory (dir name + `.glob(` / `iterdir` in the source).
DIR_GLOB_DIRS = ("examples", "snippets", "templates", "fixtures", "translations")


def _run(cmd: list[str], cwd: Path = ROOT) -> str:
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    return r.stdout


def changed_files(base: str | None) -> list[str]:
    out: set[str] = set()
    if base:
        out |= set(_run(["git", "diff", "--name-only", base]).split("\n"))
    else:
        out |= set(_run(["git", "diff", "--name-only", "HEAD"]).split("\n"))
        out |= set(_run(["git", "diff", "--name-only", "--cached"]).split("\n"))
    out |= set(_run(["git", "ls-files", "--others", "--exclude-standard"]).split("\n"))
    return sorted(f for f in out if f and (ROOT / f).exists() or f and base)


def mod_name(rel: str) -> str | None:
    p = Path(rel)
    if p.suffix != ".py":
        return None
    parts = list(p.with_suffix("").parts)
    if parts[-1] == "__init__":
        parts.pop()
    return ".".join(parts)


class Graph:
    def __init__(self, root: Path = ROOT, pkg_dirs: tuple[str, ...] = PKG_DIRS) -> None:
        self.root = root
        self.files: dict[str, str] = {}  # module -> relpath
        self.is_pkg: set[str] = set()
        self.src: dict[str, str] = {}  # relpath -> source
        for d in pkg_dirs:
            for f in sorted((root / d).rglob("*.py")):
                if "__pycache__" in f.parts or ".venv" in f.parts:
                    continue
                rel = f.relative_to(root).as_posix()
                m = mod_name(rel)
                if m:
                    self.files[m] = rel
                    if f.name == "__init__.py":
                        self.is_pkg.add(m)
                    self.src[rel] = f.read_text(encoding="utf-8", errors="replace")
        self.deps: dict[str, set[str]] = {m: set() for m in self.files}
        for m, rel in self.files.items():
            self.deps[m] = self._imports(m, rel)
        self._registry_rules()

    def _imports(self, m: str, rel: str) -> set[str]:
        try:
            tree = ast.parse(self.src[rel])
        except SyntaxError:
            return set()
        pkg = m if m in self.is_pkg else m.rpartition(".")[0]
        found: set[str] = set()

        def add(name: str) -> None:
            if name in self.files and name != m:
                found.add(name)

        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for a in node.names:
                    add(a.name)  # no implicit parent-package edges (see registry rule)
            elif isinstance(node, ast.ImportFrom):
                if node.level:
                    base_parts = pkg.split(".") if pkg else []
                    base_parts = base_parts[: len(base_parts) - (node.level - 1)]
                    base = ".".join(base_parts + ([node.module] if node.module else []))
                else:
                    base = node.module or ""
                add(base)
                for a in node.names:
                    add(f"{base}.{a.name}")
        if m == f"{BLOCKS_PKG}.docs":  # the content modules are imported by name at run time
            found |= {x for x in self.files if x.startswith(m + ".")}
        return found

    def _registry_rules(self) -> None:
        self.blocks = {
            m
            for m in self.files
            if m.startswith(BLOCKS_PKG + ".")
            and m.count(".") == BLOCKS_PKG.count(".") + 1
            and m.rpartition(".")[2] not in NOT_BLOCK_MODULES
        }
        self.deps[BLOCKS_PKG] = set()  # the loader package: replaced by the registry rule
        self.registry_users = {
            m
            for m, rel in self.files.items()
            if m.startswith("tests") and any(re.search(p, self.src[rel]) for p in REGISTRY_USERS)
        }

    def reverse(self) -> dict[str, set[str]]:
        rev: dict[str, set[str]] = {m: set() for m in self.files}
        for m, ds in self.deps.items():
            for d in ds:
                rev[d].add(m)
        return rev


def is_test(rel: str) -> bool:
    p = Path(rel)
    return p.name.startswith("test_") and p.suffix == ".py" and p.parts[0] == "tests"


def select(graph: Graph, changed: list[str]) -> dict[str, list[str]]:
    """Return {test relpath: reason chain}."""
    rev = graph.reverse()
    seeds: dict[str, list[str]] = {}  # module -> chain start
    selected: dict[str, list[str]] = {}

    def seed(mod: str, why: str) -> None:
        seeds.setdefault(mod, [why])

    for rel in changed:
        m = mod_name(rel)
        if m and m in graph.files:
            seed(m, rel)
            tok = Path(rel).stem.split("_")[0]
            if rel.startswith("custom_components/") and len(tok) >= MIN_AFFINITY_TOKEN:
                for t in graph.files.values():
                    if is_test(t) and Path(t).name.startswith(f"test_{tok}"):
                        selected.setdefault(t, [rel, f"name affinity test_{tok}*", t])
            if Path(rel).name == "conftest.py":
                d = Path(rel).parent.as_posix()
                for t in graph.files.values():
                    if is_test(t) and (Path(t).as_posix().startswith(d + "/") or d == "."):
                        selected.setdefault(t, [rel, "conftest in dir", t])
            continue
        if m:  # python file outside the graph (e.g. frontend tooling): nothing
            continue
        for prefix, owner in DATA_OWNERS.items():
            if rel.startswith(prefix) and owner in graph.files:
                seed(owner, rel)
        name = Path(rel).name
        parent = Path(rel).parent.name
        for t, srcrel in ((x, graph.files[x]) for x in graph.files if x.startswith("tests")):
            src = graph.src[srcrel]
            if name in src or (
                parent in DIR_GLOB_DIRS
                and re.search(rf"[\"']{re.escape(parent)}[\"']", src)
                and re.search(r"\.glob\(|iterdir|rglob\(", src)
            ):
                seed(t, rel)
    # BFS on reverse edges
    for start, chain in seeds.items():
        prev: dict[str, str | None] = {start: None}
        dq = deque([start])
        while dq:
            cur = dq.popleft()
            for nxt in sorted(rev.get(cur, ())):
                if nxt not in prev:
                    prev[nxt] = cur
                    dq.append(nxt)
        if any(m in graph.blocks for m in prev):
            for u in sorted(graph.registry_users):
                rel = graph.files[u]
                blk = next(m for m in prev if m in graph.blocks)
                chain_to = []
                c = blk
                while c is not None:
                    chain_to.append(c)
                    c = prev[c]
                selected.setdefault(rel, [chain[0], *reversed(chain_to), "registry rule", u])
        for mod in prev:
            rel = graph.files[mod]
            if is_test(rel) and rel not in selected:
                path, c = [], mod
                while c is not None:
                    path.append(c)
                    c = prev[c]
                selected[rel] = [chain[0], *reversed(path)]
    return selected


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("paths", nargs="*", help="changed files (default: from git)")
    ap.add_argument("--base", help="diff against this revision")
    ap.add_argument("--explain", action="store_true", help="show why each test was selected")
    ap.add_argument("--run", action="store_true", help="run pytest, ruff and vitest related")
    a = ap.parse_args(argv)

    changed = [p.replace("\\", "/") for p in a.paths] or changed_files(a.base)
    graph = Graph()
    sel = select(graph, changed)
    integ = sorted(t for t in sel if t.startswith("tests/integration/"))
    unit = sorted(t for t in sel if t not in integ)
    fe = [c for c in changed if c.startswith("frontend/") and (ROOT / c).exists()]
    fe_src = [c[len("frontend/") :] for c in fe if c.endswith((".ts", ".json", ".css"))]
    py_changed = [c for c in changed if c.endswith(".py") and (ROOT / c).exists()]

    py = ROOT / ".venv/Scripts/python.exe"
    py_cmd = str(py) if py.exists() else sys.executable
    cmds: list[tuple[list[str], Path]] = []
    if unit:
        cmds.append(([py_cmd, "-m", "pytest", "-q", *unit], ROOT))
    if py_changed:
        cmds.append(([py_cmd, "-m", "ruff", "check", *py_changed], ROOT))
        cmds.append(([py_cmd, "-m", "ruff", "format", "--check", *py_changed], ROOT))
    if fe_src:
        cmds.append((["npx", "vitest", "related", *fe_src, "--run"], ROOT / "frontend"))

    print(
        f"changed: {len(changed)} file(s); python tests selected: {len(unit)}; "
        f"integration: {len(integ)}; frontend files: {len(fe_src)}"
    )
    for t in unit:
        print("  " + t)
        if a.explain:
            print("      " + " -> ".join(sel[t]))
    if integ:
        print("integration tests (need .venv-ha):")
        for t in integ:
            print("  " + t)
            if a.explain:
                print("      " + " -> ".join(sel[t]))
        print("  run: powershell scripts/test-ha.ps1 " + " ".join(integ))
    for c, cwd in cmds:
        print(
            "$ "
            + (f"(cd {cwd.name}) " if cwd != ROOT else "")
            + " ".join(c[:6])
            + (" ..." if len(c) > 6 else "")
        )
    if not a.run:
        return 0
    rc = 0
    for c, cwd in cmds:
        r = subprocess.run(c, cwd=cwd, shell=(c[0] == "npx" and sys.platform == "win32"))
        rc = rc or r.returncode
    return 1 if rc else 0


if __name__ == "__main__":
    sys.exit(main())
