"""A fake Gen2+ Shelly for the provisioning tests: the RPC methods YAAC uses, with state.

``FakeShelly.call`` is the async ``call(method, params)`` of ``engine/shelly_fbh.py``;
``app()`` serves the same over HTTP (``POST /rpc``) with optional digest auth (SHA-256,
realm = device id, as Gen2+ devices) for the Home Assistant tests.
"""

from __future__ import annotations

import json
import secrets
from typing import Any

from custom_components.yaac.engine import shelly_fbh

MAX_VIRTUAL = 10


class FakeRpcError(Exception):
    def __init__(self, code: int, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


class FakeShelly:
    def __init__(
        self,
        switches: int = 1,
        inputs: int | None = None,
        mac: str = "AABBCCDDEE01",
        model: str = "S4SW-001PM16EU",
        gen: int = 4,
        password: str | None = None,
    ) -> None:
        self.mac = mac
        self.model = model
        self.gen = gen
        self.password = password
        self.dev_id = f"shelly1pmg4-{mac.lower()}"
        self.switch_cfg = {
            i: {"id": i, "initial_state": "restore_last", "in_mode": "follow"}
            for i in range(switches)
        }
        self.input_cfg = {
            i: {"id": i, "type": "button" if i else "switch"}
            for i in range(switches if inputs is None else inputs)
        }
        self.virtual: dict[str, dict[str, Any]] = {}  # key -> {"config", "value"}
        self.scripts: dict[int, dict[str, Any]] = {}
        self.kvs: dict[str, Any] = {}
        self.schedules: list[dict[str, Any]] = []
        self.calls: list[tuple[str, dict[str, Any]]] = []
        self.nonces: set[str] = set()
        self.online = True
        self.ble: dict[str, Any] = {"enable": True}

    # ------------------------------------------------------------------ helpers --
    def writes(self) -> list[str]:
        """Methods that changed something (not Get/List)."""
        return [
            m
            for m, _p in self.calls
            if not any(x in m for x in ("Get", "List")) and m != "Shelly.GetStatus"
        ]

    def script(self) -> dict[str, Any] | None:
        return next((s for s in self.scripts.values() if s["name"] == shelly_fbh.SCRIPT_NAME), None)

    # -------------------------------------------------------------------- RPC --
    async def call(self, method: str, params: dict[str, Any] | None = None) -> Any:
        try:
            return self.handle(method, dict(params or {}))
        except FakeRpcError as err:
            raise shelly_fbh.ShellyError(method, err.code, err.message) from err

    def handle(self, m: str, p: dict[str, Any]) -> Any:  # noqa: C901
        self.calls.append((m, p))
        if m == "Shelly.GetDeviceInfo":
            return {
                "id": self.dev_id,
                "mac": self.mac,
                "model": self.model,
                "gen": self.gen,
                "ver": "1.5.0",
                "app": "S1PMG4",
                "name": None,
                "auth_en": self.password is not None,
            }
        if m == "Shelly.GetStatus":
            out: dict[str, Any] = {f"switch:{i}": {"id": i} for i in self.switch_cfg}
            out.update({f"input:{i}": {"id": i, "state": False} for i in self.input_cfg})
            out.update({f"script:{i}": {"id": i} for i in self.scripts})
            return out
        if m == "Shelly.GetComponents":
            keys = sorted(self.virtual)
            off = int(p.get("offset", 0))
            page = keys[off : off + 2]  # small pages: the client must follow "total"
            return {
                "components": [
                    {
                        "key": k,
                        "status": {"value": self.virtual[k]["value"]},
                        "config": dict(self.virtual[k]["config"]),
                    }
                    for k in page
                ],
                "offset": off,
                "total": len(keys),
            }
        if m == "Virtual.Add":
            key = f"{p['type']}:{p['id']}"
            if key in self.virtual:
                raise FakeRpcError(-103, "exists")
            if len(self.virtual) >= MAX_VIRTUAL:
                raise FakeRpcError(-109, "too many")
            value: Any = False if p["type"] == "boolean" else p["config"].get("default_value", 0)
            self.virtual[key] = {"config": dict(p["config"]), "value": value}
            return {"id": p["id"]}
        if m == "Virtual.Delete":
            self.virtual.pop(p["key"], None)
            return None
        if m in ("Number.SetConfig", "Boolean.SetConfig"):
            key = f"{m.split('.')[0].lower()}:{p['id']}"
            if key not in self.virtual:
                raise FakeRpcError(-105, "not found")
            self.virtual[key]["config"].update(p["config"])
            return {"restart_required": False}
        if m == "Boolean.GetStatus":
            key = f"boolean:{p['id']}"
            if key not in self.virtual:
                raise FakeRpcError(-105, "not found")
            return {"value": self.virtual[key]["value"]}
        if m == "BLE.GetConfig":
            return dict(self.ble)
        if m == "BLE.SetConfig":
            self.ble.update(p["config"])
            return {"restart_required": True}
        if m == "Switch.GetConfig":
            return dict(self._sw(p["id"]))
        if m == "Switch.SetConfig":
            self._sw(p["id"]).update(p["config"])
            return {"restart_required": False}
        if m == "Input.GetConfig":
            return dict(self._in(p["id"]))
        if m == "Input.SetConfig":
            self._in(p["id"]).update(p["config"])
            return {"restart_required": False}
        if m == "Script.List":
            return {
                "scripts": [
                    {
                        "id": s["id"],
                        "name": s["name"],
                        "enable": s["enable"],
                        "running": s["running"],
                    }
                    for s in self.scripts.values()
                ]
            }
        if m == "Script.Create":
            sid = max(self.scripts, default=0) + 1
            self.scripts[sid] = {
                "id": sid,
                "name": p["name"],
                "enable": False,
                "running": False,
                "code": "",
            }
            return {"id": sid}
        if m == "Script.PutCode":
            s = self._script(p["id"])
            if s["running"]:
                raise FakeRpcError(-103, "script is running")
            code = p["code"]
            if len(code.encode()) > shelly_fbh.CHUNK:
                raise FakeRpcError(-103, "chunk too large")
            s["code"] = s["code"] + code if p.get("append") else code
            return {"len": len(s["code"])}
        if m == "Script.SetConfig":
            self._script(p["id"]).update(p["config"])
            return {"restart_required": False}
        if m == "Script.Start":
            s = self._script(p["id"])
            if s["running"]:
                raise FakeRpcError(-103, "already running")
            s["running"] = True
            return {"was_running": False}
        if m == "Script.Stop":
            self._script(p["id"])["running"] = False
            return {"was_running": True}
        if m == "Script.GetStatus":
            s = self._script(p["id"])
            return {
                "id": s["id"],
                "running": s["running"],
                "mem_used": 9000,
                "mem_peak": 11000,
                "mem_free": 21000,
                "errors": [],
            }
        if m == "KVS.Get":
            if p["key"] not in self.kvs:
                raise FakeRpcError(-105, "not found")
            return {"etag": "e", "value": self.kvs[p["key"]]}
        if m == "KVS.Set":
            self.kvs[p["key"]] = p["value"]
            return {"etag": "e", "rev": 1}
        if m == "Schedule.List":
            return {"jobs": [dict(j) for j in self.schedules], "rev": 1}
        if m == "Schedule.Create":
            self.schedules.append({"id": len(self.schedules) + 1, **p})
            return {"id": len(self.schedules), "rev": 2}
        raise FakeRpcError(-114, f"method {m} not found")

    def _sw(self, i: int) -> dict[str, Any]:
        if i not in self.switch_cfg:
            raise FakeRpcError(-105, "no switch")
        return self.switch_cfg[i]

    def _in(self, i: int) -> dict[str, Any]:
        if i not in self.input_cfg:
            raise FakeRpcError(-105, "no input")
        return self.input_cfg[i]

    def _script(self, i: int) -> dict[str, Any]:
        if i not in self.scripts:
            raise FakeRpcError(-105, "no script")
        return self.scripts[i]

    # ------------------------------------------------------------------- HTTP --
    def app(self) -> Any:
        from aiohttp import web

        async def rpc(request: web.Request) -> web.Response:
            if not self.online:
                raise web.HTTPServiceUnavailable()
            if self.password is not None and not self._authorized(
                request.headers.get("Authorization", "")
            ):
                nonce = secrets.token_hex(8)
                self.nonces.add(nonce)
                return web.Response(
                    status=401,
                    headers={
                        "WWW-Authenticate": f'Digest qop="auth", realm="{self.dev_id}", '
                        f'nonce="{nonce}", algorithm=SHA-256'
                    },
                )
            body = json.loads(await request.read())
            try:
                result = self.handle(body["method"], dict(body.get("params") or {}))
            except FakeRpcError as err:
                return web.json_response(
                    {
                        "id": body.get("id"),
                        "src": self.dev_id,
                        "error": {"code": err.code, "message": err.message},
                    }
                )
            return web.json_response({"id": body.get("id"), "src": self.dev_id, "result": result})

        app = web.Application()
        app.router.add_post("/rpc", rpc)
        return app

    def _authorized(self, header: str) -> bool:
        got = shelly_fbh.parse_challenge(header)
        if not got or got.get("nonce") not in self.nonces or got.get("username") != "admin":
            return False
        want = shelly_fbh.parse_challenge(
            shelly_fbh.digest_authorization(
                {"realm": self.dev_id, "nonce": got["nonce"], "algorithm": "SHA-256"},
                "admin",
                self.password or "",
                "POST",
                got.get("uri", ""),
                int(got.get("nc", "0"), 16),
                got.get("cnonce", ""),
            )
        )
        return got.get("response") == want["response"] and got.get("realm") == self.dev_id
