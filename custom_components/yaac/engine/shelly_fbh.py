"""Shelly floor heating (FBH) provisioning: one source of truth for the script, its virtual
components, the device settings and the steps. No homeassistant imports.

The bundled script ``custom_components/yaac/shelly/fbh_pwm.js`` carries ``FBH_VERSION`` and
a default ``CFG`` block. A *role* (what one Shelly does in an installation: rooms on its
channels, thermostat inputs, timings) is rendered into that block, so the code on the device
is fully described by the role plus the script version. The steps talk Gen2+ JSON-RPC
through an async ``call(method, params)`` (HA: ``shelly_provision.py`` over aiohttp; CLI:
``shelly/upload_fbh.py`` over urllib).

Layout per device with *n* channels (as ``upload_fbh.py`` always did): duty numbers
``200 … 200+n-1``, heartbeat number ``200+n``, fallback boolean ``201+n``, setpoint numbers
(°C, 0 = unknown, written by YAAC in normal mode) ``202+n … 202+2n-1``. A channel may name a
Shelly BLU H&T (``blu``, BTHome v2 over BLE): in fallback the script then runs a local PI from
its temperature and the last setpoint. A KVS key
``yaac_fbh_meta`` records version, hash of the uploaded code and the role, so a check
can tell an outdated or changed script without reading the code back. The script keeps the
fallback duty it learned per channel in the KVS key ``yaac_fbh_learn`` (``{"<sw>": [average
%, hours]}``, written once per hour of normal mode); the check reads it.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections.abc import Awaitable, Callable, Mapping, Sequence
from pathlib import Path
from typing import Any

SCRIPT_FILE = Path(__file__).parent.parent / "shelly" / "fbh_pwm.js"
SCRIPT_NAME = "yaac_fbh_pwm"
#: bytes per Script.PutCode (as Shelly's own upload tool)
CHUNK = 1024
BASE_ID = 200
MAX_CHANNELS = 4
META_KEY = "yaac_fbh_meta"  # must not match the script's kvs_match "fbh_*"
LEARN_KEY = "yaac_fbh_learn"  # learned fallback duties, written by the script
POWER_KEY = "yaac_fbh_power"  # learned steady power per channel, written by the script
SP_KEY = "yaac_fbh_sp"  # last setpoint per channel, written by the script
DEFAULT_USER = "admin"

#: role settings that may be set per device (others keep the script defaults)
SETTINGS: dict[str, tuple[float, float]] = {
    "cycle_s": (300, 3600),
    "min_on_s": (30, 900),
    "min_off_s": (30, 900),
    "quantize": (0, 1),
    "rise_pct": (0, 50),
    "start_pct": (0, 50),
    "start_on_s": (30, 900),
    "power_tol_pct": (5, 90),
    "power_over_x": (1.5, 20),
    "fallback_duty_pct": (0, 100),
    "fallback_min_pct": (0, 100),
    "fallback_max_pct": (0, 100),
    "learn_min_h": (1, 168),
    "hb_timeout_s": (120, 7200),
    "boot_grace_s": (60, 3600),
    "watchdog_min": (0, 60),
    "blu_kp": (1, 200),
    "blu_ti_s": (300, 86400),
    "blu_timeout_s": (300, 86400),  # default 3600: a BLU H&T may advertise only every ~30 min
}

_MAC_RE = re.compile(r"^[0-9a-f]{2}(:[0-9a-f]{2}){5}$")


def normalize_mac(value: Any) -> str | None:
    """A BLE MAC as lower-case ``aa:bb:cc:dd:ee:ff`` (also ``-`` or no separator); ``None`` for
    empty / ``-`` / ``none``. Raises ``RoleError`` for anything else."""
    if value is None:
        return None
    text = str(value).strip().lower()
    if text in ("", "-", "none"):
        return None
    hexa = re.sub(r"[:\-]", "", text)
    if len(hexa) == 12 and re.fullmatch(r"[0-9a-f]{12}", hexa):
        text = ":".join(hexa[i : i + 2] for i in range(0, 12, 2))
    if not _MAC_RE.match(text):
        raise RoleError(f"blu: invalid MAC address {value!r}")
    return text


_CFG_START = "let CFG = {"
_CFG_RE = re.compile(r"^let CFG = \{.*?\n\};", re.S | re.M)
_VERSION_RE = re.compile(r'let FBH_VERSION = "([^"]+)";')
_UMLAUTS = {"ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss"}

Call = Callable[[str, dict[str, Any] | None], Awaitable[Any]]


class ShellyError(Exception):
    """An RPC call failed (device answered with an error or not at all)."""

    def __init__(self, method: str, code: int, message: str) -> None:
        super().__init__(f"{method}: {code} {message}")
        self.method = method
        self.code = code
        self.message = message


class ShellyAuthError(ShellyError):
    """The device wants a password (none given, or a wrong one)."""


class RoleError(ValueError):
    """The role given for a device is invalid."""


# ------------------------------------------------------------------------- script --


def load_script(path: Path = SCRIPT_FILE) -> str:
    code = path.read_text(encoding="utf-8")
    if not code.isascii():
        raise ValueError(f"{path.name} must be ASCII (chunks are split by bytes)")
    return code


def script_version(code: str) -> str:
    m = _VERSION_RE.search(code)
    if m is None:
        raise ValueError("script has no FBH_VERSION")
    return m.group(1)


def parse_cfg(code: str) -> dict[str, Any]:
    """The ``CFG`` object of the script as a dict (comments dropped, keys quoted)."""
    m = _CFG_RE.search(code)
    if m is None:
        raise ValueError("script has no CFG block")
    body = m.group(0)[len("let CFG = ") : -1]
    body = re.sub(r"//[^\n]*", "", body)
    body = re.sub(r"([{,\s])([A-Za-z_]\w*)\s*:", r'\1"\2":', body)
    cfg: dict[str, Any] = json.loads(body)
    return cfg


def render(code: str, cfg: Mapping[str, Any]) -> str:
    """The script with its ``CFG`` block replaced by ``cfg`` (JSON is valid mJS)."""
    if _CFG_RE.search(code) is None:
        raise ValueError("script has no CFG block")
    block = "let CFG = " + json.dumps(dict(cfg), indent=2, ensure_ascii=True) + ";"
    out = _CFG_RE.sub(lambda _m: block, code, count=1)
    if not out.isascii():
        raise ValueError("rendered script is not ASCII")
    return out


def code_hash(code: str) -> str:
    return hashlib.sha256(code.encode()).hexdigest()[:12]


def chunks(code: str, size: int = CHUNK) -> list[str]:
    data = code.encode()
    return [data[p : p + size].decode("ascii") for p in range(0, len(data), size)]


# --------------------------------------------------------------------------- role --


def ascii_name(text: str) -> str:
    for k, v in _UMLAUTS.items():
        text = text.replace(k, v)
    out = "".join(c for c in text if 32 <= ord(c) < 127 and c not in '"\\')
    return out.strip()[:40]


def component_ids(channels: int) -> dict[str, Any]:
    return {
        "duty": [BASE_ID + i for i in range(channels)],
        "heartbeat": BASE_ID + channels,
        "mode": BASE_ID + channels + 1,
        "setpoint": [BASE_ID + channels + 2 + i for i in range(channels)],
    }


def make_role(
    role: str,
    rooms: Sequence[str] | None = None,
    inputs: Sequence[int | None] | None = None,
    settings: Mapping[str, Any] | None = None,
    blu: Sequence[str | None] | None = None,
) -> dict[str, Any]:
    """A checked role: ``{"role", "channels": [{"sw","name","input","duty","sp","blu"}],
    "heartbeat", "mode", "settings"}``; ``blu`` = BLU H&T MAC per room (``None`` = none).
    One channel per room (default: one channel named like the role);
    ``inputs`` default to the same number as the channel (wired thermostat), ``None`` = no
    thermostat (fixed fallback duty)."""
    role = str(role).strip()
    if not role or len(role) > 40:
        raise RoleError("role: 1 to 40 characters")
    names = [str(r).strip() for r in (rooms or []) if str(r).strip()] or [role]
    n = len(names)
    if n > MAX_CHANNELS:
        raise RoleError(f"at most {MAX_CHANNELS} rooms (channels) per device")
    ins: list[int | None] = list(range(n)) if inputs is None else list(inputs)
    if len(ins) != n:
        raise RoleError(f"inputs: one entry per room ({n})")
    for i in ins:
        if i is not None and (not isinstance(i, int) or isinstance(i, bool) or not 0 <= i < 8):
            raise RoleError("inputs: input number 0..7 or null")
    macs = [normalize_mac(m) for m in (blu if blu is not None else [None] * n)]
    if len(macs) != n:
        raise RoleError(f"blu: one entry per room ({n})")
    given_macs = [m for m in macs if m]
    if len(set(given_macs)) != len(given_macs):
        raise RoleError("blu: the same sensor on two rooms")
    sets: dict[str, float | int] = {}
    for key, value in (settings or {}).items():
        if value is None:
            continue
        if key not in SETTINGS:
            raise RoleError(f"unknown setting {key}")
        lo, hi = SETTINGS[key]
        try:
            num = float(value)
        except (TypeError, ValueError) as err:
            raise RoleError(f"{key}: number expected") from err
        if not lo <= num <= hi:
            raise RoleError(f"{key}: {lo:g} to {hi:g}")
        sets[key] = int(num) if num == int(num) else num
    if "min_on_s" in sets or "min_off_s" in sets or "cycle_s" in sets:
        cyc, mon, moff = (
            sets.get("cycle_s", 1200),
            sets.get("min_on_s", 180),
            sets.get("min_off_s", 180),
        )
        if mon + moff >= cyc:
            raise RoleError("min_on_s + min_off_s must be shorter than cycle_s")
    if sets.get("fallback_min_pct", 15) > sets.get("fallback_max_pct", 60):
        raise RoleError("fallback_min_pct must not be above fallback_max_pct")
    ids = component_ids(n)
    return {
        "role": role,
        "channels": [
            {
                "sw": i,
                "name": names[i],
                "input": ins[i],
                "duty": ids["duty"][i],
                "sp": ids["setpoint"][i],
                "blu": macs[i],
            }
            for i in range(n)
        ],
        "heartbeat": ids["heartbeat"],
        "mode": ids["mode"],
        "settings": dict(sorted(sets.items())),
    }


def setpoint_id(role: Mapping[str, Any], i: int) -> int:
    """Setpoint number of channel ``i`` (roles stored before 1.3.0 have no ``sp``)."""
    c = role["channels"][i]
    if c.get("sp") is not None:
        return int(c["sp"])
    return int(component_ids(len(role["channels"]))["setpoint"][i])


def build_cfg(defaults: Mapping[str, Any], role: Mapping[str, Any]) -> dict[str, Any]:
    cfg = dict(defaults)
    cfg["channels"] = [
        {
            "sw": c["sw"],
            "duty": c["duty"],
            "input": c["input"],
            "name": ascii_name(str(c["name"])) or f"Room {c['sw'] + 1}",
            "sp": setpoint_id(role, i),
            "blu": c.get("blu"),
        }
        for i, c in enumerate(role["channels"])
    ]
    cfg["heartbeat"] = role["heartbeat"]
    cfg["mode_bool"] = role["mode"]
    cfg.update(role.get("settings") or {})
    return cfg


def role_code(template: str, role: Mapping[str, Any]) -> str:
    """The exact code uploaded for a role."""
    return render(template, build_cfg(parse_cfg(template), role))


def components(role: Mapping[str, Any]) -> list[tuple[str, int, dict[str, Any]]]:
    out: list[tuple[str, int, dict[str, Any]]] = []
    for i, c in enumerate(role["channels"]):
        out.append(
            (
                "number",
                int(c["duty"]),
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
    out.append(
        (
            "number",
            int(role["heartbeat"]),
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
    out.append(
        (
            "boolean",
            int(role["mode"]),
            {"name": "FBH fallback", "persisted": False, "meta": {"ui": {"view": "label"}}},
        )
    )
    for i in range(len(role["channels"])):
        out.append(
            (
                "number",
                setpoint_id(role, i),
                {
                    "name": f"FBH setpoint {i + 1}",
                    "min": 0,
                    "max": 40,
                    "persisted": True,
                    "default_value": 0,
                    "meta": {"ui": {"view": "field", "unit": "\u00b0C", "step": 0.1}},
                },
            )
        )
    return out


# ------------------------------------------------------------------------- digest --


def parse_challenge(header: str) -> dict[str, str]:
    """``WWW-Authenticate: Digest realm="…", nonce="…", …`` as a dict (lower-case keys)."""
    if not header.lower().startswith("digest"):
        return {}
    out: dict[str, str] = {}
    for m in re.finditer(r'(\w+)\s*=\s*(?:"([^"]*)"|([^\s,]+))', header[6:]):
        out[m.group(1).lower()] = m.group(2) if m.group(2) is not None else m.group(3)
    return out


def digest_authorization(
    challenge: Mapping[str, str],
    user: str,
    password: str,
    method: str,
    uri: str,
    nc: int,
    cnonce: str,
) -> str:
    """RFC 7616 ``Authorization`` header (qop auth; SHA-256 as Shelly Gen2+, or MD5)."""
    algo = challenge.get("algorithm", "MD5").upper()
    name = {"SHA-256": "sha256", "MD5": "md5"}.get(algo)
    if name is None:
        raise ShellyAuthError("auth", 401, f"unsupported digest algorithm {algo}")

    def h(text: str) -> str:
        return hashlib.new(name, text.encode()).hexdigest()

    realm, nonce = challenge.get("realm", ""), challenge.get("nonce", "")
    ha1 = h(f"{user}:{realm}:{password}")
    ha2 = h(f"{method}:{uri}")
    ncs = f"{nc:08x}"
    response = h(f"{ha1}:{nonce}:{ncs}:{cnonce}:auth:{ha2}")
    parts = [
        f'username="{user}"',
        f'realm="{realm}"',
        f'nonce="{nonce}"',
        f'uri="{uri}"',
        f"algorithm={algo}",
        f'response="{response}"',
        "qop=auth",
        f"nc={ncs}",
        f'cnonce="{cnonce}"',
    ]
    if "opaque" in challenge:
        parts.append(f'opaque="{challenge["opaque"]}"')
    return "Digest " + ", ".join(parts)


# -------------------------------------------------------------------------- steps --


def device_info(info: Mapping[str, Any]) -> dict[str, Any]:
    return {
        "id": info.get("id"),
        "mac": str(info.get("mac") or "").upper(),
        "model": info.get("model"),
        "gen": info.get("gen"),
        "fw": info.get("ver") or info.get("fw_id"),
        "name": info.get("name"),
        "app": info.get("app"),
    }


async def _dynamic_components(call: Call) -> dict[str, dict[str, Any]]:
    out: dict[str, dict[str, Any]] = {}
    offset = 0
    while True:
        res = await call("Shelly.GetComponents", {"dynamic_only": True, "offset": offset})
        comps = list((res or {}).get("components") or [])
        for c in comps:
            out[str(c.get("key"))] = c
        total = int((res or {}).get("total") or 0)
        offset += len(comps)
        if not comps or offset >= total:
            return out


async def _find_script(call: Call) -> dict[str, Any] | None:
    res = await call("Script.List", None)
    for s in (res or {}).get("scripts") or []:
        if s.get("name") == SCRIPT_NAME:
            return dict(s)
    return None


async def _read_meta(call: Call, key: str = META_KEY) -> dict[str, Any]:
    try:
        res = await call("KVS.Get", {"key": key})
    except ShellyAuthError:
        raise
    except ShellyError:
        return {}
    value = (res or {}).get("value")
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except ValueError:
            return {}
    return dict(value) if isinstance(value, dict) else {}


async def _ble_enabled(call: Call) -> bool | None:
    """Bluetooth switch of the device; ``None`` when it has none / cannot tell."""
    try:
        conf = await call("BLE.GetConfig", None) or {}
    except ShellyAuthError:
        raise
    except ShellyError:
        return None
    value = conf.get("enable")
    return value if isinstance(value, bool) else None


async def provision(
    call: Call, template: str, role: Mapping[str, Any], *, force: bool = False
) -> dict[str, Any]:
    """Install or update the script, components and settings for ``role``; idempotent (a
    second run changes nothing). ``force`` uploads the code even when it is unchanged."""
    actions: list[str] = []
    info = device_info(await call("Shelly.GetDeviceInfo", None))
    status = await call("Shelly.GetStatus", None) or {}
    switches = {int(k.split(":")[1]) for k in status if k.startswith("switch:")}
    inputs = {int(k.split(":")[1]) for k in status if k.startswith("input:")}
    for c in role["channels"]:
        if c["sw"] not in switches:
            raise RoleError(
                f"device has {len(switches)} switch channel(s) (profile switch?), "
                f"role needs {len(role['channels'])}"
            )
        if c["input"] is not None and c["input"] not in inputs:
            raise RoleError(f"device has no input {c['input']}")

    # virtual components (kept when present: the duties are persisted)
    have = await _dynamic_components(call)
    for typ, cid, config in components(role):
        key = f"{typ}:{cid}"
        old = have.get(key)
        if old is None:
            other = next((k for k in have if k.endswith(f":{cid}")), None)
            if other is not None:  # same id with another type (layout changed)
                await call("Virtual.Delete", {"key": other})
                actions.append(f"deleted {other}")
            await call("Virtual.Add", {"type": typ, "id": cid, "config": config})
            actions.append(f"created {key}")
            continue
        cur = old.get("config") or {}
        if any(cur.get(k) != v for k, v in config.items() if k != "meta"):
            await call(f"{typ.capitalize()}.SetConfig", {"id": cid, "config": config})
            actions.append(f"configured {key}")

    # outputs off after power loss, thermostat inputs detached (feed only the fallback)
    for c in role["channels"]:
        sc = await call("Switch.GetConfig", {"id": c["sw"]}) or {}
        if sc.get("initial_state") != "off":
            await call("Switch.SetConfig", {"id": c["sw"], "config": {"initial_state": "off"}})
            actions.append(f"switch:{c['sw']} initial_state off")
    for c in role["channels"]:
        i = c["input"]
        if i is None:
            continue
        ic = await call("Input.GetConfig", {"id": i}) or {}
        if ic.get("type") != "switch":
            await call("Input.SetConfig", {"id": i, "config": {"type": "switch"}})
            actions.append(f"input:{i} type switch")
        if i in switches:
            sc = await call("Switch.GetConfig", {"id": i}) or {}
            if sc.get("in_mode") != "detached":
                await call("Switch.SetConfig", {"id": i, "config": {"in_mode": "detached"}})
                actions.append(f"switch:{i} in_mode detached")

    # Bluetooth must be on for the BLU H&T sensors to be heard
    if any(c.get("blu") for c in role["channels"]):
        if await _ble_enabled(call) is False:
            await call("BLE.SetConfig", {"config": {"enable": True}})
            actions.append("ble enabled")

    # script
    code = role_code(template, role)
    version, digest = script_version(template), code_hash(code)
    script = await _find_script(call)
    meta = await _read_meta(call) if script is not None else {}
    uploaded = False
    if script is None:
        sid = int((await call("Script.Create", {"name": SCRIPT_NAME}))["id"])
        script = {"id": sid, "enable": False, "running": False}
        actions.append(f"script {sid} created")
    sid = int(script["id"])
    if force or meta.get("h") != digest:
        if script.get("running"):
            await call("Script.Stop", {"id": sid})
            script["running"] = False
        for n, part in enumerate(chunks(code)):
            await call("Script.PutCode", {"id": sid, "code": part, "append": n > 0})
        uploaded = True
        actions.append(f"script {sid} uploaded ({len(code)} bytes, {version})")
        await call(
            "KVS.Set",
            {"key": META_KEY, "value": json.dumps({"v": version, "h": digest, "r": role["role"]})},
        )
    if not script.get("enable"):
        await call("Script.SetConfig", {"id": sid, "config": {"enable": True}})
        actions.append(f"script {sid} enabled")
    if not script.get("running"):
        await call("Script.Start", {"id": sid})
        actions.append(f"script {sid} started")

    # watchdog: start the script every N minutes (no harm while it runs)
    default_every = parse_cfg(template)["watchdog_min"]
    every = int((role.get("settings") or {}).get("watchdog_min", default_every))
    if every > 0:
        jobs = (await call("Schedule.List", None) or {}).get("jobs") or []
        found = any(
            str(c.get("method", "")).lower() == "script.start"
            and (c.get("params") or {}).get("id") == sid
            for j in jobs
            for c in j.get("calls") or []
        )
        if not found:
            await call(
                "Schedule.Create",
                {
                    "enable": True,
                    "timespec": f"0 */{every} * * * *",
                    "calls": [{"method": "Script.Start", "params": {"id": sid}}],
                },
            )
            actions.append("watchdog schedule created")
    return {
        "device": info,
        "script_id": sid,
        "version": version,
        "hash": digest,
        "uploaded": uploaded,
        "actions": actions,
    }


async def check(call: Call, template: str, role: Mapping[str, Any]) -> dict[str, Any]:
    """Script state on the device compared with what ``role`` wants."""
    info = device_info(await call("Shelly.GetDeviceInfo", None))
    version, digest = script_version(template), code_hash(role_code(template, role))
    out: dict[str, Any] = {
        "device": info,
        "script": "missing",
        "version": None,
        "expected_version": version,
        "up_to_date": False,
        "config_match": False,
        "mode": "unknown",
        "mem_free": None,
        "errors": [],
        "fallback": [],
        "power": [],
        "ble": None,
    }
    if any(c.get("blu") for c in role["channels"]):
        out["ble"] = await _ble_enabled(call)
    script = await _find_script(call)
    if script is None:
        return out
    sid = int(script["id"])
    st = await call("Script.GetStatus", {"id": sid}) or {}
    running = bool(st.get("running", script.get("running")))
    out["script"] = "running" if running else "stopped"
    out["enabled"] = bool(script.get("enable"))
    out["mem_free"] = st.get("mem_free")
    out["errors"] = list(st.get("errors") or [])
    meta = await _read_meta(call)
    out["version"] = meta.get("v")
    out["up_to_date"] = meta.get("v") == version
    out["config_match"] = meta.get("h") == digest
    try:
        mode = await call("Boolean.GetStatus", {"id": int(role["mode"])}) or {}
    except ShellyAuthError:
        raise
    except ShellyError:
        mode = {}
    if isinstance(mode.get("value"), bool):
        out["mode"] = "fallback" if mode["value"] else "normal"
    cfg = build_cfg(parse_cfg(template), role)
    out["fallback"] = learned(cfg, role["channels"], await _read_meta(call, LEARN_KEY))
    out["power"] = power_status(role["channels"], await _read_meta(call, POWER_KEY))
    return out


def _num(v: Any) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool)


def power_status(
    channels: Sequence[Mapping[str, Any]], stored: Mapping[str, Any]
) -> list[dict[str, Any]]:
    """Learned steady power per channel from the script's ``yaac_fbh_power`` value
    (``{"<sw>": [watts, samples, state, previous watts]}``): ``state`` is ``ok``, ``fault``
    (no load), ``overload`` (above the learned value times ``power_over_x``) or ``changed``
    (steady power moved by more than ``power_tol_pct``: number of actuators changed;
    ``previous`` is the value before)."""
    out: list[dict[str, Any]] = []
    for c in channels:
        e = stored.get(str(c["sw"]))
        watts: float | None = None
        samples = 0
        state = "ok"
        prev: float | None = None
        if isinstance(e, list) and e and _num(e[0]):
            watts = round(float(e[0]), 2)
            if len(e) > 1 and isinstance(e[1], int | float):
                samples = int(e[1])
            if len(e) > 2 and e[2] in ("ok", "fault", "overload", "changed"):
                state = str(e[2])
            if len(e) > 3 and isinstance(e[3], int | float) and e[3] > 0:
                prev = round(float(e[3]), 2)
        out.append(
            {
                "sw": c["sw"],
                "name": c["name"],
                "learned_w": watts,
                "samples": samples,
                "state": state,
                "previous_w": prev,
            }
        )
    return out


def learned(
    cfg: Mapping[str, Any], channels: Sequence[Mapping[str, Any]], stored: Mapping[str, Any]
) -> list[dict[str, Any]]:
    """Fallback duty per channel from the script's ``yaac_fbh_learn`` value: the learned
    average (0 below 2 %, else clamped to ``fallback_min_pct`` ... ``fallback_max_pct``) once it has
    ``learn_min_h`` hours, else ``fallback_duty_pct`` (as the script decides)."""
    out: list[dict[str, Any]] = []
    for c in channels:
        e = stored.get(str(c["sw"]))
        avg: float | None = None
        hours = 0
        if (
            isinstance(e, list)
            and len(e) == 2
            and all(isinstance(x, int | float) and not isinstance(x, bool) for x in e)
        ):
            avg, hours = float(e[0]), int(e[1])
        active = bool(cfg.get("learn", True)) and avg is not None and hours >= cfg["learn_min_h"]
        duty = float(cfg["fallback_duty_pct"])
        if active and avg is not None:
            # a learned mean below 2 % = heating off: fallback duty 0 (as the script)
            duty = (
                0.0
                if avg < 2
                else min(max(avg, float(cfg["fallback_min_pct"])), float(cfg["fallback_max_pct"]))
            )
        out.append(
            {
                "sw": c["sw"],
                "name": c["name"],
                "thermostat": c.get("input") is not None,
                "average": avg,
                "hours": hours,
                "learned": active,
                "fallback_duty": round(duty, 1),
            }
        )
    return out


def problems(result: Mapping[str, Any]) -> list[str]:
    """What a check result says is wrong: ``stopped``, ``missing``, ``outdated``,
    ``changed`` (code differs from the role), ``fallback``, ``actuator`` (a channel reports no
    load or an overload), ``ble_off`` (a BLU sensor is configured but Bluetooth is disabled)."""
    out: list[str] = []
    if result.get("script") in ("stopped", "missing"):
        out.append(str(result["script"]))
    if result.get("script") != "missing":
        if not result.get("up_to_date"):
            out.append("outdated")
        elif not result.get("config_match"):
            out.append("changed")
    if result.get("mode") == "fallback":
        out.append("fallback")
    if any(p.get("state") in ("fault", "overload") for p in result.get("power") or []):
        out.append("actuator")
    if result.get("ble") is False:
        out.append("ble_off")
    return out


# ------------------------------------------------------------------------ export --


def _fallback_text(f: Mapping[str, Any] | None) -> str:
    if not f:
        return "?"
    if f.get("thermostat"):
        return "thermostat"
    if f.get("learned"):
        return f"{f['fallback_duty']:g} % learned ({f['average']:g} % avg, {f['hours']} h)"
    return f"{f['fallback_duty']:g} % fixed (learning {f.get('hours') or 0} h)"


def export_markdown(devices: Mapping[str, Mapping[str, Any]], version: str) -> str:
    """Per-installation device list for the electrician (English; stored roles)."""
    lines = [
        "# YAAC floor heating Shellies",
        "",
        f"Bundled script version: {version}. Swap a device: shelly/README.md, "
        '"Replace a device" (action `yaac.shelly_replace`).',
        "",
    ]
    for name in sorted(devices):
        d = devices[name]
        dev = d.get("device") or {}
        lines += [
            f"## {name}",
            "",
            f"- Device: {dev.get('model') or '?'} (gen {dev.get('gen') or '?'}), "
            f"MAC {dev.get('mac') or '?'}, host {d.get('host') or '?'}, "
            f"firmware {dev.get('fw') or '?'}",
            f"- Script: `{SCRIPT_NAME}` id {d.get('script_id', '?')}, version "
            f"{d.get('version') or '?'}, hash {d.get('hash') or '?'}",
            f"- Provisioned: {d.get('provisioned') or '?'}",
            f"- Heartbeat: number:{d.get('heartbeat')}, fallback flag: boolean:{d.get('mode')}",
        ]
        settings = d.get("settings") or {}
        if settings:
            lines.append(
                "- Settings: " + ", ".join(f"{k} {v}" for k, v in sorted(settings.items()))
            )
        fallback = {f.get("sw"): f for f in d.get("fallback") or []}
        lines += [
            "",
            "| Output | Room | Duty | Thermostat input | Fallback duty |",
            "| --- | --- | --- | --- | --- |",
        ]
        for c in d.get("channels") or []:
            inp = "-" if c.get("input") is None else f"SW{int(c['input']) + 1}"
            lines.append(
                f"| O{int(c['sw']) + 1} | {c.get('name')} | number:{c.get('duty')} | {inp} "
                f"| {_fallback_text(fallback.get(c['sw']))} |"
            )
        if d.get("fallback_at"):
            lines += ["", f"Fallback duties as of the check {d['fallback_at']}."]
        history = d.get("history") or []
        if history:
            lines += ["", "History:", ""]
        for h in history:
            lines.append(f"- {h.get('at')}: {h.get('action')} {h.get('mac') or ''}".rstrip())
        lines.append("")
    return "\n".join(lines)
