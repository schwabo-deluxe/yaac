"""Upload shelly/fbh_pwm.js to a Shelly (Gen2 Pro, Gen3, Gen4) and create its components.

Standard library only. The device must be reachable over HTTP without a password (switch
authentication off for the setup, or use the curl commands in shelly/README.md).

    python shelly/upload_fbh.py 192.168.1.50 --components 4   # virtual numbers + boolean
    python shelly/upload_fbh.py 192.168.1.50                  # script only (update)
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from pathlib import Path
from typing import Any

SCRIPT = Path(__file__).with_name("fbh_pwm.js")
CHUNK = 1024  # bytes per Script.PutCode, as Shelly's own upload tool


def rpc(host: str, method: str, params: dict[str, Any] | None = None) -> Any:
    body = json.dumps({"id": 1, "method": method, "params": params or {}}).encode()
    req = urllib.request.Request(
        f"http://{host}/rpc", data=body, headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        answer = json.loads(resp.read())
    if "error" in answer:
        raise RuntimeError(f"{method}: {answer['error']}")
    return answer.get("result")


def existing(host: str) -> set[str]:
    try:
        res = rpc(host, "Shelly.GetComponents", {"dynamic_only": True})
    except (RuntimeError, OSError):
        return set()  # unknown: Virtual.Add reports a taken id itself
    return {c["key"] for c in res.get("components", [])}


def add_components(host: str, channels: int) -> None:
    have = existing(host)
    wanted: list[tuple[str, int, dict[str, Any]]] = []
    for i in range(channels):
        wanted.append(
            (
                "number",
                200 + i,
                {
                    "name": f"FBH duty {i + 1}",
                    "min": 0,
                    "max": 100,
                    "persisted": True,
                    "default_value": 0,
                    "meta": {"ui": {"view": "field", "unit": "%", "step": 1}},
                },
            )
        )
    wanted.append(
        (
            "number",
            200 + channels,
            {
                "name": "FBH heartbeat",
                "min": 0,
                "max": 4294967295,
                "persisted": False,
                "default_value": 0,
                "meta": {"ui": {"view": "field", "step": 0.001}},
            },
        )
    )
    wanted.append(
        (
            "boolean",
            201 + channels,
            {"name": "FBH fallback", "persisted": False, "meta": {"ui": {"view": "label"}}},
        )
    )
    for typ, cid, config in wanted:
        key = f"{typ}:{cid}"
        if key in have:
            print(f"{key} exists, kept")
            continue
        rpc(host, "Virtual.Add", {"type": typ, "id": cid, "config": config})
        print(f"{key} created ({config['name']})")
    if channels != 4:
        print(
            f"Edit CFG in fbh_pwm.js: channels, heartbeat: {200 + channels}, "
            f"mode_bool: {201 + channels}"
        )


def upload(host: str, name: str, code: str) -> int:
    scripts = rpc(host, "Script.List")["scripts"]
    sid = next((s["id"] for s in scripts if s["name"] == name), None)
    if sid is None:
        sid = rpc(host, "Script.Create", {"name": name})["id"]
        print(f"script {sid} created")
    else:
        rpc(host, "Script.Stop", {"id": sid})
    data = code.encode()
    for pos in range(0, len(data), CHUNK):
        part = data[pos : pos + CHUNK].decode("utf-8")
        rpc(host, "Script.PutCode", {"id": sid, "code": part, "append": pos > 0})
    rpc(host, "Script.SetConfig", {"id": sid, "config": {"enable": True}})
    rpc(host, "Script.Start", {"id": sid})
    print(f"script {sid} '{name}' uploaded ({len(data)} bytes), enabled and started")
    return int(sid)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("host", help="IP address or host name of the Shelly")
    ap.add_argument("--name", default="yaac_fbh_pwm", help="script name on the device")
    ap.add_argument(
        "--components",
        type=int,
        metavar="N",
        help="create N duty numbers (200..), heartbeat number and fallback boolean",
    )
    ap.add_argument("--script", type=Path, default=SCRIPT, help="script file to upload")
    args = ap.parse_args()
    code = args.script.read_text(encoding="utf-8")
    if not code.isascii():
        print("script must be ASCII (chunks are split by bytes)", file=sys.stderr)
        return 1
    if args.components:
        add_components(args.host, args.components)
    sid = upload(args.host, args.name, code)
    status = rpc(args.host, "Script.GetStatus", {"id": sid})
    print(json.dumps(status))
    return 0


if __name__ == "__main__":
    sys.exit(main())
