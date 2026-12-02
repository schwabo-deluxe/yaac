"""Fit the building model (engine/thermal.py) to a Home Assistant's history. Read-only.

Pulls hourly long-term statistics (room temperatures, outdoor temperature, measured global
irradiance, heating duty, mean valve level, window-open flags) and optionally the recorder state
history of the single floor-heating valve levels over SSH (``scripts/ha_ws.py`` run inside the
SSH add-on, settings from ``.env``: HA_HOST, HA_SSH_PORT, HA_SSH_USER, HA_SSH_KEY), fits
``engine/thermal_id.fit`` per room and for the whole flat, prints a table and writes
``fit.json`` plus one CSV per fit (measured vs. simulated) to ``--out``.

Heat input ``--heat``: ``duty`` = LTS of the duty-cycle sensor (``duty``), ``valves`` = LTS of
the mean valve level per room (``valve``, a template sensor in %, kept as long as the
statistics), ``valves_history`` = recorder state history of the single valve levels
(``valves``, only as far back as the recorder keeps states).

    python scripts/thermal_identify.py --days 60 --heat valves --out <dir>
    python scripts/thermal_identify.py --load <dir>/raw.json --heat duty    # offline re-run

Re-run it as the duty-cycle statistics grow; the result is provisional until the checks pass
and the validation meets the acceptance (RMSE at +24 h <= 0.5 K and <= 70 % of persistence).
The room table (``ROOMS``) holds this installation's entity ids; ``--rooms-json`` replaces it.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import math
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from custom_components.yaac.engine import thermal_id as tid  # noqa: E402

HOUR = 3600.0
OUTDOOR = "sensor.schwabisch_gmund_stundlich_temperatur"
SUN = "sensor.dwd_globalstrahlung_gemessen"
_VALVE = "number.{room}_fussbodenheizungsaktor_level_ch{ch}"
#: template sensor: mean valve level of the room in % (state_class measurement -> hourly LTS)
_VALVE_MEAN = "sensor.ventil_mittel_{room}"
ROOMS: dict[str, dict[str, Any]] = {
    "wohnzimmer": {
        "temp": "sensor.wohnzimmer_wandthermostat_temperatur",
        "duty": "sensor.heizung_aktiv_wohnzimmer",
        "valve": _VALVE_MEAN.format(room="wohnzimmer"),
        "valves": [_VALVE.format(room="wohnzimmer", ch=c) for c in (6, 7)],
        "window": "sensor.yaac_wohnzimmer_fenster_offen",
        "weight": 1.0,
    },
    "schlafzimmer": {
        "temp": "sensor.schlafzimmer_wandthermostat_temperatur",
        "duty": "sensor.heizung_aktiv_schlafzimmer",
        "valve": _VALVE_MEAN.format(room="schlafzimmer"),
        "valves": [_VALVE.format(room="schlafzimmer", ch=8)],
        "window": "sensor.yaac_schlafzimmer_fenster_offen",
        "weight": 1.0,
    },
    "arbeitszimmer": {
        "temp": "sensor.arbeitszimmer_wandthermostat_temperatur",
        "duty": "sensor.heizung_aktiv_arbeitszimmer",
        "valve": _VALVE_MEAN.format(room="arbeitszimmer"),
        "valves": [_VALVE.format(room="arbeitszimmer", ch=c) for c in (2, 3)],
        "window": "sensor.yaac_arbeitszimmer_fenster_offen",
        "weight": 1.0,
    },
    "badezimmer": {
        "temp": "sensor.badezimmer_wandthermostat_temperatur",
        "duty": "sensor.heizung_aktiv_badezimmer",
        "valve": _VALVE_MEAN.format(room="badezimmer"),
        "valves": [_VALVE.format(room="badezimmer", ch=c) for c in (4, 5)],
        "window": "sensor.yaac_bad_fenster_offen",
        "weight": 1.0,
    },
    # own wall thermostat since 2026-12-01 (also sensor.heizung_kuche_temperatur of
    # climate.heizung_kuche); FBH channel 1 (area "kuche", the mean sensor is spelt "kueche");
    # no duty or window sensor yet
    "kueche": {
        "temp": "sensor.kuche_wandthermostat_temperatur",
        "valve": _VALVE_MEAN.format(room="kueche"),
        "valves": [_VALVE.format(room="kuche", ch=1)],
        "weight": 1.0,
    },
}


# ---------------------------------------------------------------- fetching


def _env() -> dict[str, str]:
    env = dict(os.environ)
    path = ROOT / ".env"
    if not path.exists():  # agent worktrees: fall back to the main checkout
        for parent in ROOT.parents:
            if (parent / ".env").exists() and (parent / "scripts" / "ha_ws.py").exists():
                path = parent / ".env"
                break
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            key, sep, val = line.strip().partition("=")
            if sep and not key.startswith("#"):
                env.setdefault(key.strip(), val.strip().strip('"'))
    return env


def ws(commands: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Run websocket commands on HA through SSH + ha_ws.py; results in order."""
    env = _env()
    key = os.path.expanduser(env.get("HA_SSH_KEY", "~/.ssh/id_ed25519"))
    cmd = [
        "ssh", "-i", key, "-p", env.get("HA_SSH_PORT", "22"),
        "-o", "Ciphers=aes256-gcm@openssh.com", "-o", "BatchMode=yes",
        f"{env.get('HA_SSH_USER', 'root')}@{env['HA_HOST']}",
        f"python3 - '{json.dumps(commands, separators=(',', ':'))}'",
    ]  # fmt: skip
    script = (ROOT / "scripts" / "ha_ws.py").read_bytes()
    proc = subprocess.run(cmd, input=script, capture_output=True, timeout=300)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.decode(errors="replace")[-2000:])
    out = []
    for line in proc.stdout.decode().splitlines():
        line = line.strip()
        if line.startswith("{"):
            msg = json.loads(line)
            if not msg.get("success"):
                raise RuntimeError(f"ws error: {msg.get('error')}")
            out.append(msg["result"])
    return out


def _iso(ts: float) -> str:
    return dt.datetime.fromtimestamp(ts, dt.UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def fetch(rooms: dict[str, dict[str, Any]], days: float, history: bool) -> dict[str, Any]:
    """Raw data: hourly LTS means and (optionally) valve state history, JSON-serialisable."""
    end = math.floor(dt.datetime.now(dt.UTC).timestamp() / HOUR) * HOUR
    start = end - days * 24 * HOUR
    ids = [OUTDOOR, SUN]
    for r in rooms.values():
        ids += [r[k] for k in ("temp", "duty", "valve", "window") if r.get(k)]
    cmds: list[dict[str, Any]] = [
        {
            "type": "recorder/statistics_during_period",
            "start_time": _iso(start),
            "end_time": _iso(end),
            "period": "hour",
            "types": ["mean"],
            "statistic_ids": ids,
        }
    ]
    valves = [v for r in rooms.values() for v in r.get("valves", [])]
    if history and valves:
        cmds.append(
            {
                "type": "history/history_during_period",
                "start_time": _iso(start),
                "end_time": _iso(end),
                "entity_ids": valves,
                "minimal_response": True,
                "no_attributes": True,
            }
        )
    res = ws(cmds)
    stats = {
        sid: [[p["start"] / 1000.0, p.get("mean")] for p in rows] for sid, rows in res[0].items()
    }
    hist: dict[str, list[list[Any]]] = {}
    if len(res) > 1:
        for eid, rows in res[1].items():
            pts = []
            for p in rows:
                try:
                    v: float | None = float(p["s"])
                except (TypeError, ValueError):
                    v = None
                pts.append([p.get("lu") or p.get("lc"), v])
            hist[eid] = pts
    return {"start": start, "end": end, "stats": stats, "history": hist, "rooms": rooms}


# ---------------------------------------------------------------- preparation


def _lts(raw: dict[str, Any], sid: str, n: int) -> list[float | None]:
    out: list[float | None] = [None] * n
    for ts, v in raw["stats"].get(sid, []):
        k = int(round((ts - raw["start"]) / HOUR))
        if 0 <= k < n and v is not None:
            out[k] = float(v)
    return out


def room_series(raw: dict[str, Any], name: str, heat: str) -> dict[str, list[Any]]:
    n = int(round((raw["end"] - raw["start"]) / HOUR))
    r = raw["rooms"][name]
    temp = tid.fill_gaps(_lts(raw, r["temp"], n))
    if heat in ("duty", "valves"):
        sid = r.get("duty" if heat == "duty" else "valve")
        lts = tid.fill_gaps(_lts(raw, sid, n)) if sid else [None] * n
        u = tid.heat_input("duty", lts)  # both in % (0..100)
    else:  # valves_history
        chans = []
        for v in r.get("valves", []):
            pts = [(float(t), x) for t, x in raw["history"].get(v, []) if t is not None]
            chans.append(tid.grid_means(pts, raw["start"], n) if pts else [None] * n)
        u = tid.heat_input("duty", tid.combine(chans)) if chans else [None] * n
    win = _lts(raw, r["window"], n) if r.get("window") else [None] * n
    return {"temp": temp, "u": u, "exclude": tid.expand_exclude(win, after=2)}


def common(raw: dict[str, Any]) -> tuple[list[float | None], list[float | None]]:
    n = int(round((raw["end"] - raw["start"]) / HOUR))
    return tid.fill_gaps(_lts(raw, OUTDOOR, n)), tid.fill_gaps(_lts(raw, SUN, n))


# ---------------------------------------------------------------- report


def _fmt(v: Any, nd: int = 3) -> str:
    if v is None:
        return "-"
    if isinstance(v, float):
        return f"{v:.{nd}g}"
    return str(v)


def report(name: str, res: tid.FitResult, valid_h: int, u_from: str) -> str:
    lines = [f"== {name}  (heat: {u_from}, valid hours {valid_h})"]
    b = res.building
    if b is None:
        lines.append("   no fit: " + "; ".join(res.warnings))
        return "\n".join(lines)
    se = res.stderr
    lo, hi = res.tau_range
    lines.append(
        f"   tau_h {b.tau_h:.1f} h [{_fmt(lo)}..{_fmt(hi)}]  tau_floor_h {b.tau_floor_h:g}"
    )
    for k in ("k_h", "k_s", "k_0"):
        v = getattr(b, k)
        lines.append(f"   {k:4} {v:.4g} ± {_fmt(se.get(k))}")
    f, v = res.fit, res.validation
    lines.append(
        f"   fit: rmse {f['rmse']:.3f} K, bias {f['bias']:+.3f}, n {int(f['n'])}, "
        f"n_eff {f['n_eff']:.0f}, windows {int(f['windows'])}"
    )
    if v:
        lines.append(
            f"   validation ({v['folds_used']}/{v['folds']} folds of {_fmt(v['fold_h'])} h): "
            f"rmse24 {_fmt(v['rmse24'])} K (n {v['n24']}), rmse48 {_fmt(v['rmse48'])} K, "
            f"persistence24 {_fmt(v['persistence24'])} K, bias24 {_fmt(v['bias24'])}"
        )
    if res.arx:
        a = res.arx
        lines.append(
            f"   arx: tau {a['tau_h']:.1f} h, k_h {a['k_h']:.3g}, k_s {a['k_s']:.3g}, "
            f"k_0 {a['k_0']:.3g}"
        )
    bad = [f"{c.key}={_fmt(c.value)} ({c.limit})" for c in res.checks if not c.ok]
    lines.append("   checks failed: " + (", ".join(bad) if bad else "none"))
    lines.append("   ACCEPTED" if res.accepted else "   PROVISIONAL (not accepted for planning)")
    for w in res.warnings:
        lines.append("   warning: " + w)
    return "\n".join(lines)


def write_csv(path: Path, data: tid.IdData, res: tid.FitResult) -> None:
    sim = res.series.get("sim") or [None] * len(data)
    with path.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["time", "temp", "sim", "t_out", "sun", "u", "excluded"])
        for k in range(len(data)):
            w.writerow(
                [
                    _iso(data.t0 + k * HOUR),
                    data.temp[k],
                    None if sim[k] is None else round(sim[k], 3),
                    data.t_out[k],
                    data.sun[k],
                    None if data.u[k] is None else round(data.u[k], 4),
                    int(bool(data.exclude and data.exclude[k])),
                ]
            )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--days", type=float, default=60.0, help="history span (default 60)")
    ap.add_argument(
        "--heat",
        choices=("duty", "valves", "valves_history"),
        default="duty",
        help="heat input: duty LTS (heizung_aktiv), mean valve level LTS (ventil_mittel) "
        "or the single valve levels' state history",
    )
    ap.add_argument("--out", type=Path, default=Path("thermal_fit"), help="output folder")
    ap.add_argument("--load", type=Path, help="use a raw.json from an earlier run (offline)")
    ap.add_argument("--rooms-json", type=Path, help="room table replacing the built-in one")
    ap.add_argument("--only", help="comma-separated room names")
    ap.add_argument("--q-nom", type=float, default=8000.0, help="W at u = 1 (only scales UA/C)")
    ap.add_argument("--fix-ks", type=float, help="pin k_s (K per W/m²)")
    ap.add_argument("--min-len", type=float, default=48.0, help="minimum segment hours")
    args = ap.parse_args()

    rooms = ROOMS
    if args.rooms_json:
        rooms = json.loads(args.rooms_json.read_text(encoding="utf-8"))
    if args.only:
        rooms = {k: v for k, v in rooms.items() if k in args.only.split(",")}
    args.out.mkdir(parents=True, exist_ok=True)
    if args.load:
        raw = json.loads(args.load.read_text(encoding="utf-8"))
        # the stored room table wins; keys added since (e.g. "valve") come from the current one
        rooms = {k: {**rooms[k], **v} for k, v in raw["rooms"].items() if k in rooms}
        raw["rooms"] = rooms
    else:
        raw = fetch(rooms, args.days, history=args.heat == "valves_history")
        (args.out / "raw.json").write_text(json.dumps(raw), encoding="utf-8")
    t_out, sun = common(raw)
    fixed = {"k_s": args.fix_ks} if args.fix_ks is not None else {}

    results: dict[str, Any] = {
        "created": _iso(dt.datetime.now(dt.UTC).timestamp()),
        "span": [_iso(raw["start"]), _iso(raw["end"])],
        "heat": args.heat,
        "fixed": fixed,
        "fits": {},
    }
    per_room: dict[str, dict[str, list[Any]]] = {}
    for name in rooms:
        per_room[name] = room_series(raw, name, args.heat)
    house = {
        "temp": tid.combine([s["temp"] for s in per_room.values()],
                            [rooms[k].get("weight", 1.0) for k in per_room]),
        "u": tid.combine([s["u"] for s in per_room.values()],
                         [rooms[k].get("weight", 1.0) for k in per_room]),
        "exclude": [any(s["exclude"][k] for s in per_room.values())
                    for k in range(len(t_out))],
    }  # fmt: skip
    targets = dict(per_room)
    if len(per_room) > 1:
        targets["house"] = house
    for name, s in targets.items():
        data = tid.IdData(s["temp"], t_out, sun, s["u"], s["exclude"], raw["start"], 1.0)
        res = tid.fit(data, q_nom_w=args.q_nom, fixed=fixed, min_len_h=args.min_len)
        valid_h = sum(data.valid())
        print(report(name, res, valid_h, args.heat))
        out = res.to_dict()
        out.pop("series")
        out["valid_hours"] = valid_h
        results["fits"][name] = out
        write_csv(args.out / f"fit_{name}_{args.heat}.csv", data, res)
    path = args.out / f"fit_{args.heat}.json"
    path.write_text(json.dumps(results, indent=1), encoding="utf-8")
    print(f"-> {path}")


if __name__ == "__main__":
    main()
