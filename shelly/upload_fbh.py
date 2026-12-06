"""Install the YAAC floor heating script on a Shelly (Gen2 Pro, Gen3, Gen4) without Home
Assistant: the same steps as the action ``yaac.shelly_provision`` (one source of truth:
``custom_components/yaac/engine/shelly_fbh.py`` and the bundled script
``custom_components/yaac/shelly/fbh_pwm.js``).

Standard library only. Inside a YAAC installation prefer the action: it also stores the role
so the device can be replaced later (``yaac.shelly_replace``).

    python shelly/upload_fbh.py 192.168.1.50 --role Bath                      # 1PM, input SW1
    python shelly/upload_fbh.py 192.168.1.50 --role Manifold \\
        --rooms Bath Kitchen Bed Hall --inputs 0 1 - -                         # Pro 4PM
    python shelly/upload_fbh.py 192.168.1.50 --role Bath --check
"""

from __future__ import annotations

import argparse
import asyncio
import importlib.util
import json
import secrets
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

_ENGINE = Path(__file__).parent.parent / "custom_components" / "yaac" / "engine" / "shelly_fbh.py"
_spec = importlib.util.spec_from_file_location("shelly_fbh", _ENGINE)
assert _spec is not None and _spec.loader is not None
fbh = importlib.util.module_from_spec(_spec)
sys.modules["shelly_fbh"] = fbh
_spec.loader.exec_module(fbh)


class UrllibRpc:
    """``call(method, params)`` over HTTP with digest auth (blocking; fine for a CLI)."""

    def __init__(self, host: str, password: str | None) -> None:
        self.host = host
        self.password = password
        self.challenge: dict[str, str] | None = None
        self.nc = 0

    async def __call__(self, method: str, params: dict[str, Any] | None = None) -> Any:
        body = json.dumps({"id": 1, "method": method, "params": params or {}}).encode()
        for attempt in range(2):
            headers = {"Content-Type": "application/json"}
            if self.challenge is not None and self.password:
                self.nc += 1
                headers["Authorization"] = fbh.digest_authorization(
                    self.challenge, fbh.DEFAULT_USER, self.password, "POST", "/rpc",
                    self.nc, secrets.token_hex(8),
                )  # fmt: skip
            req = urllib.request.Request(f"http://{self.host}/rpc", data=body, headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    answer = json.loads(resp.read())
            except urllib.error.HTTPError as err:
                if err.code == 401 and self.password and not attempt:
                    self.challenge = fbh.parse_challenge(err.headers.get("WWW-Authenticate", ""))
                    self.nc = 0
                    continue
                if err.code == 401:
                    raise fbh.ShellyAuthError(method, 401, "authentication required") from err
                raise fbh.ShellyError(method, err.code, str(err)) from err
            except OSError as err:
                raise fbh.ShellyError(method, -1, str(err)) from err
            if "error" in answer:
                e = answer["error"]
                raise fbh.ShellyError(method, int(e.get("code", -1)), str(e.get("message")))
            return answer.get("result")
        raise fbh.ShellyAuthError(method, 401, "authentication failed")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("host", help="IP address or host name of the Shelly")
    ap.add_argument("--role", required=True, help="role name, e.g. the room")
    ap.add_argument("--rooms", nargs="*", help="one room per output (default: the role)")
    ap.add_argument("--inputs", nargs="*", help="thermostat input per room (0 = SW1, '-' = none)")
    ap.add_argument("--blu", nargs="*", help="BLU H&T MAC per room (BLE fallback, '-' = none)")
    ap.add_argument("--password", help="device password (authentication on)")
    ap.add_argument("--force", action="store_true", help="upload even when unchanged")
    ap.add_argument("--check", action="store_true", help="only report the script state")
    ap.add_argument("--script", type=Path, default=fbh.SCRIPT_FILE, help="script file")
    for key in fbh.SETTINGS:
        ap.add_argument(f"--{key.replace('_', '-')}", dest=key, type=float)
    args = ap.parse_args()
    inputs = None
    if args.inputs is not None:
        inputs = [None if v in ("-", "none") else int(v) for v in args.inputs]
    settings = {k: getattr(args, k) for k in fbh.SETTINGS if getattr(args, k) is not None}
    try:
        role = fbh.make_role(args.role, args.rooms, inputs, settings, args.blu)
        template = fbh.load_script(args.script)
        call = UrllibRpc(args.host, args.password)
        if args.check:
            result = asyncio.run(fbh.check(call, template, role))
            result["problems"] = fbh.problems(result)
        else:
            result = asyncio.run(fbh.provision(call, template, role, force=args.force))
    except (fbh.ShellyError, ValueError) as err:
        print(f"error: {err}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
