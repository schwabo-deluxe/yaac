"""Release gate: run the CI checks locally, or wait for GitHub CI on the pushed HEAD.

Usage:
  python scripts/pre_release.py           # local: ruff, ruff format, mypy, pytest, vitest,
                                           # shelly test, build up to date, HA integration
  python scripts/pre_release.py --skip-ha # same without the HA integration tests
  python scripts/pre_release.py --wait-ci # after `git push origin main`: wait for the CI run
                                           # of HEAD (incl. hassfest/hacs); exit 1 on failure

Release flow: local gate -> push main -> --wait-ci -> tag + push tag.
"""

from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONT = ROOT / "frontend"
PY = sys.executable


def run(name: str, cmd: list[str], cwd: Path = ROOT) -> bool:
    print(f"== {name}: {' '.join(cmd)}", flush=True)
    t = time.monotonic()
    ok = (
        subprocess.run(
            cmd, cwd=cwd, shell=sys.platform == "win32" and cmd[0] in ("npm", "npx", "node")
        ).returncode
        == 0
    )
    print(f"== {name}: {'ok' if ok else 'FAILED'} ({time.monotonic() - t:.0f} s)", flush=True)
    return ok


def local(skip_ha: bool) -> int:
    steps: list[tuple[str, list[str], Path]] = [
        ("ruff", [PY, "-m", "ruff", "check", "."], ROOT),
        ("ruff format", [PY, "-m", "ruff", "format", "--check", "."], ROOT),
        ("mypy", [PY, "-m", "mypy"], ROOT),
        ("pytest", [PY, "-m", "pytest", "tests", "-q", "-p", "no:cacheprovider"], ROOT),
        ("vitest", ["npm", "test"], FRONT),
        ("shelly script", ["node", "--test", "../shelly/test/fbh_pwm.test.mjs"], FRONT),
        ("build", ["npm", "run", "build"], FRONT),
        (
            "build committed",
            ["git", "diff", "--exit-code", "--stat", "--", "custom_components/yaac/frontend/"],
            ROOT,
        ),
    ]
    if not skip_ha:
        steps.append(
            ("HA integration", ["pwsh", "-NoProfile", "-File", "scripts/test-ha.ps1"], ROOT)
        )
    failed = [name for name, cmd, cwd in steps if not run(name, cmd, cwd)]
    print("\nRESULT:", "all green" if not failed else "FAILED: " + ", ".join(failed))
    return 1 if failed else 0


def gh(*args: str) -> str:
    return subprocess.run(
        ["gh", *args], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout


def wait_ci(timeout_s: int = 1200) -> int:
    head = subprocess.run(
        ["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True
    ).stdout.strip()
    end = time.monotonic() + timeout_s
    run_id = None
    while run_id is None:
        runs = json.loads(
            gh("run", "list", "--workflow", "CI", "--commit", head, "--json", "databaseId")
        )
        if runs:
            run_id = str(runs[0]["databaseId"])
        elif time.monotonic() > end:
            print("no CI run for", head[:7], "- pushed?")
            return 1
        else:
            time.sleep(5)
    ok = (
        subprocess.run(
            ["gh", "run", "watch", run_id, "--exit-status", "--interval", "15"],
            cwd=ROOT,
            capture_output=True,
        ).returncode
        == 0
    )
    jobs = json.loads(gh("run", "view", run_id, "--json", "jobs"))["jobs"]
    for j in jobs:
        print(f"  {j['name']}: {j['conclusion']}")
    print("\nCI", head[:7], "green" if ok else "FAILED (gh run view " + run_id + " --log-failed)")
    return 0 if ok else 1


if __name__ == "__main__":
    if "--wait-ci" in sys.argv:
        sys.exit(wait_ci())
    sys.exit(local("--skip-ha" in sys.argv))
