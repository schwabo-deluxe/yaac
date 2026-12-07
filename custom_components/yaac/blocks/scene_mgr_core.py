"""Pure core of the ``LIGHT_SCENE_MGR`` block: scenes, triggers and the claims it sends to the
``LAMP`` blocks over the central bus domain ``lamp``. No clock, no engine, no Home Assistant.

Scene kinds: ``base`` (no claim), ``auto`` (chosen by the house mode, presence and lux), ``manual``
(select, ``SCENE``, ``TAP``), ``time`` (later phase, ignored here). A lamp that is not in a scene
is not claimed by it (it stays as it is); "off" is an explicit ``bri: 0``.

Claims (one per lamp and kind): the manual scene (priority 50) and the automatic scene (20) are
both sent, so the lamp arbitrates: a manual scene wins where it has the lamp, the automatic one
keeps the others and takes over when the manual one ends. A hand change at a lamp is learned
into the scene (``LEARN``): the level is stored as an override on top of the param level, valid
as long as the param level of that scene and lamp stays the same.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import Any, TypeGuard

from . import light_core as core

KINDS = ("base", "auto", "manual", "time")
DEFAULT_PRIO = {"manual": 50.0, "auto": 20.0, "time": 10.0}
HOUSE_MODES = ("present", "sleep", "guests", "away", "vacation")
DEFAULT_AUTO: dict[str, int] = dict.fromkeys(HOUSE_MODES, 0)
#: picks of the select / the ``SCENE`` input that are not a scene id
PICK_AUTO, PICK_OFF = -1, 0
#: seconds added to the longest fade-down of the room-empty claim before it is released
HOLD_EXTRA_S = 3.0
LEVEL_KEYS = ("bri", *core.COLOR_KEYS)


def num(v: Any) -> float | None:
    return core.num(v)


def is_id(v: Any) -> TypeGuard[int]:
    return isinstance(v, int) and not isinstance(v, bool) and v >= 1


# -- scenes -------------------------------------------------------------------------------
def check_scenes(raw: Any) -> list[str]:
    if not isinstance(raw, list):
        return ["scenes must be a list"]
    out: list[str] = []
    seen: set[int] = set()
    for i, s in enumerate(raw, 1):
        where = f"scenes[{i}]"
        if not isinstance(s, dict):
            out.append(f"{where} must be an object")
            continue
        sid = s.get("id")
        if not is_id(sid):
            out.append(f"{where}.id must be an integer >= 1")
        elif sid in seen:
            out.append(f"{where}.id {sid} twice")
        else:
            seen.add(sid)
        if s.get("kind") not in KINDS:
            out.append(f"{where}.kind: one of {', '.join(KINDS)}")
        if s.get("name") is not None and not isinstance(s.get("name"), str):
            out.append(f"{where}.name must be a text")
        p = s.get("prio")
        if p is not None and (num(p) is None or isinstance(p, bool)):
            out.append(f"{where}.prio must be a number")
        lamps = s.get("lamps", {})
        if not isinstance(lamps, dict):
            out.append(f"{where}.lamps must be an object {{lamp id: level}}")
            continue
        if s.get("kind") in ("base", "time"):
            continue  # (no claim in this phase)
        for lamp, lev in lamps.items():
            out += _check_level(f"{where}.lamps[{lamp}]", lev)
    return out


def _check_level(where: str, lev: Any) -> list[str]:
    if not isinstance(lev, dict):
        return [f"{where} must be an object"]
    out: list[str] = []
    b = num(lev.get("bri"))
    if b is None or isinstance(lev.get("bri"), bool) or not 0 <= b <= 100:
        out.append(f"{where}.bri must be 0..100")
    cols = [k for k in core.COLOR_KEYS if lev.get(k) is not None]
    if len(cols) > 1:
        out.append(f"{where}: one colour only ({', '.join(cols)})")
    if cols:
        got = core.level_from_data({"bri": 50, cols[0]: lev[cols[0]]})
        if got is None or cols[0] not in got:
            out.append(f"{where}.{cols[0]} is malformed")
    for k in ("up_s", "down_s"):
        if lev.get(k) is not None and (num(lev[k]) is None or num(lev[k]) < 0):  # type: ignore[operator]
            out.append(f"{where}.{k} must be a number >= 0")
    return out


@dataclass
class Scene:
    id: int
    name: str
    kind: str
    prio: float
    #: lamp id -> {level (bri + colour), up_s, down_s}
    lamps: dict[str, dict[str, Any]] = field(default_factory=dict)


def parse_scenes(raw: Any) -> dict[int, Scene]:
    out: dict[int, Scene] = {}
    for s in raw if isinstance(raw, list) else []:
        if not isinstance(s, dict) or not is_id(s.get("id")) or s["id"] in out:
            continue
        kind = s.get("kind") if s.get("kind") in KINDS else "manual"
        prio = num(s.get("prio"))
        lamps: dict[str, dict[str, Any]] = {}
        if kind in ("auto", "manual") and isinstance(s.get("lamps"), dict):
            for lamp, lev in s["lamps"].items():
                if not _check_level("", lev):
                    lamps[str(lamp)] = dict(lev)
        out[s["id"]] = Scene(
            id=s["id"],
            name=str(s.get("name") or "").strip() or f"Scene {s['id']}",
            kind=str(kind),
            prio=prio if prio is not None else DEFAULT_PRIO.get(str(kind), 0.0),
            lamps=lamps,
        )
    return out


def param_level(entry: dict[str, Any]) -> dict[str, Any]:
    """The level (bri + colour) of a lamp entry as the claim carries it."""
    lev = core.level_from_data({k: entry[k] for k in LEVEL_KEYS if entry.get(k) is not None})
    return lev or {"bri": 0.0}


def level_sig(entry: dict[str, Any]) -> str:
    """Version of a lamp entry's level: a learned override is valid for this signature only."""
    return json.dumps(param_level(entry), sort_keys=True)


def check_auto_map(raw: Any, scenes: dict[int, Scene]) -> list[str]:
    if not isinstance(raw, dict):
        return ["auto_scene must be an object {house mode: scene id}"]
    out = []
    for k, v in raw.items():
        ok = isinstance(v, int) and not isinstance(v, bool) and (v == 0 or v in scenes)
        if not ok or (v != 0 and scenes[v].kind != "auto"):
            out.append(f"auto_scene[{k}]: 0 or the id of an auto scene")
    return out


# -- the logic ----------------------------------------------------------------------------
@dataclass
class Cfg:
    scenes: dict[int, Scene] = field(default_factory=dict)
    auto_scene: dict[str, int] = field(default_factory=lambda: dict(DEFAULT_AUTO))
    lux_on: float = 30.0
    t_run_on: float = 900.0
    manual_timeout: float = 14400.0
    learn: bool = True


@dataclass
class Ev:
    now: float
    #: PRES / MOT (None = unwired or invalid)
    pres: bool | None = None
    mot: bool | None = None
    lux: float | None = None
    house: dict[str, Any] = field(default_factory=dict)
    en: bool = True
    #: SCENE input value (None = unwired)
    scene_in: float | None = None
    tap: bool = False
    end: bool = False
    clear: bool = False
    #: a pick of the Home Assistant select: PICK_AUTO, PICK_OFF or a scene id
    pick: int | None = None
    #: learn messages (``{src, scene, lamp, level, ...}``) addressed to this block
    learn: list[dict[str, Any]] = field(default_factory=list)


@dataclass
class Out:
    claims: list[dict[str, Any]]
    scene: int
    why: str
    args: dict[str, Any]
    status: dict[str, Any]
    wake: float | None


@dataclass
class MgrLogic:
    cfg: Cfg
    #: the manual scene (None = none, 0 = off, else a scene id), when it started
    manual: int | None = None
    manual_t: float = 0.0
    manual_ts: float = 0.0
    last_manual: int | None = None
    auto_on: bool = False
    auto_id: int = 0
    auto_ts: float = 0.0
    #: the room-empty claim is held until this time (0 = none): scene, ts
    hold_until: float = 0.0
    hold_id: int = 0
    hold_ts: float = 0.0
    fall_t: float | None = None
    raw_present: bool = False
    #: scene id (text) -> lamp -> {sig, level}
    learned: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    # not retained: edge memory
    _prev: dict[str, Any] = field(default_factory=dict)
    _why: str = ""

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> dict[str, Any]:
        return {
            "manual": self.manual,
            "manual_t": self.manual_t,
            "manual_ts": self.manual_ts,
            "last_manual": self.last_manual,
            "auto_on": self.auto_on,
            "auto_id": self.auto_id,
            "auto_ts": self.auto_ts,
            "learned": self.learned,
        }

    def set_state(self, st: Any) -> None:
        if not isinstance(st, dict):
            return
        m = st.get("manual")
        self.manual = m if isinstance(m, int) and not isinstance(m, bool) and m >= 0 else None
        for key in ("manual_t", "manual_ts", "auto_ts"):
            v = num(st.get(key))
            setattr(self, key, v if v is not None else 0.0)
        lm = st.get("last_manual")
        self.last_manual = lm if is_id(lm) else None
        self.auto_on = st.get("auto_on") is True
        ai = st.get("auto_id")
        self.auto_id = ai if is_id(ai) else 0
        if self.auto_id == 0:
            self.auto_on = False
        self.learned = {}
        raw = st.get("learned")
        for sid, lamps in (raw if isinstance(raw, dict) else {}).items():
            if not isinstance(lamps, dict):
                continue
            for lamp, ent in lamps.items():
                if isinstance(ent, dict) and isinstance(ent.get("sig"), str):
                    lev = core.level_from_data(ent.get("level"))
                    if lev is not None:
                        self.learned.setdefault(str(sid), {})[str(lamp)] = {
                            "sig": ent["sig"],
                            "level": lev,
                        }

    # -- helpers --------------------------------------------------------------------------
    def effective(self, sc: Scene, lamp: str) -> dict[str, Any]:
        """The level of a lamp in a scene: the learned override while it is still valid."""
        ent = sc.lamps[lamp]
        got = self.learned.get(str(sc.id), {}).get(lamp)
        return dict(got["level"]) if got and got["sig"] == level_sig(ent) else param_level(ent)

    def _prune_learned(self) -> None:
        for sid in list(self.learned):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            for lamp in list(self.learned[sid]):
                if (
                    sc is None
                    or lamp not in sc.lamps
                    or (self.learned[sid][lamp]["sig"] != level_sig(sc.lamps[lamp]))
                ):
                    del self.learned[sid][lamp]
            if not self.learned[sid]:
                del self.learned[sid]

    def _desired(self, house: dict[str, Any]) -> int:
        mode, cls = str(house.get("mode", "present")), str(house.get("class", "present"))
        table = self.cfg.auto_scene
        v = table.get(mode, table.get(cls, table.get("present", 0)))
        sc = self.cfg.scenes.get(v)
        return v if sc is not None and sc.kind == "auto" else 0

    def _edge(self, key: str, value: Any) -> bool:
        """A rising edge of a BOOL input (the value at the first run is no edge)."""
        was = self._prev.get(key, value)
        self._prev[key] = value
        return bool(value) and not was

    def _claims(self, sc: Scene, source: str, ts: float, empty: bool = False) -> list[Any]:
        out = []
        for lamp, ent in sc.lamps.items():
            lev = {"bri": 0.0} if empty else self.effective(sc, lamp)
            c: dict[str, Any] = {
                "source": source,
                "scene": sc.id,
                "prio": sc.prio,
                "kind": source,
                "level": lev,
                "up_s": num(ent.get("up_s")),
                "down_s": num(ent.get("down_s")),
                "ts": ts,
                "room_empty": empty,
                "lamp": lamp,
            }
            out.append(c)
        return out

    def _off_claims(self, now_ts: float) -> list[dict[str, Any]]:
        """The select option "Off": brightness 0 on every lamp of the manager."""
        lamps = dict.fromkeys(lamp for s in self.cfg.scenes.values() for lamp in s.lamps)
        prio = DEFAULT_PRIO["manual"]
        return [
            {
                "source": "manual",
                "scene": 0,
                "prio": prio,
                "kind": "manual",
                "level": {"bri": 0.0},
                "up_s": None,
                "down_s": None,
                "ts": now_ts,
                "room_empty": False,
                "lamp": lamp,
            }
            for lamp in lamps
        ]

    def _end_manual(self) -> None:
        self.manual = None

    # -- one step -------------------------------------------------------------------------
    def step(self, ev: Ev) -> Out:  # noqa: C901 (one state machine)
        cfg, now = self.cfg, ev.now
        wakes: list[float] = []
        why, args = "", {}
        self._prune_learned()
        if self.manual is not None and self.manual > 0 and self.manual not in cfg.scenes:
            self.manual = None
        if self.auto_on and self.auto_id not in cfg.scenes:
            self.auto_on, self.auto_id = False, 0

        # -- learning --
        for m in ev.learn if cfg.learn else []:
            sid = m.get("scene")
            sc = cfg.scenes.get(sid) if is_id(sid) else None
            lamp = str(m.get("lamp") or "")
            lev = core.level_from_data(m.get("level"))
            if sc is not None and lamp in sc.lamps and lev is not None:
                self.learned.setdefault(str(sc.id), {})[lamp] = {
                    "sig": level_sig(sc.lamps[lamp]),
                    "level": lev,
                }
                why, args = "learned", {"scene": sc.name, "lamp": lamp}
        if ev.clear and self.learned:
            self.learned = {}
            why = "learn_cleared"

        # -- the manual scene --
        pick = ev.pick
        if ev.scene_in is not None:
            prev = self._prev.get("scene_in")
            self._prev["scene_in"] = ev.scene_in
            if prev is not None and prev != ev.scene_in and pick is None:
                pick = int(ev.scene_in) if ev.scene_in >= 1 else PICK_AUTO  # 0: back to automatic
        if self._edge("tap", ev.tap) and pick is None:
            if self.manual is not None:
                pick = PICK_AUTO
                why = "tap_end"
            else:
                first = next((s.id for s in cfg.scenes.values() if s.kind == "manual"), None)
                last = self.last_manual if self.last_manual in cfg.scenes else first
                pick = last
        if self._edge("end", ev.end) and self.manual is not None:
            pick = PICK_AUTO
            why = "end"
        if pick is not None:
            sc = cfg.scenes.get(pick)
            if pick == PICK_AUTO:
                if self.manual is not None:
                    why = why or "manual_auto"
                self._end_manual()
            elif pick == PICK_OFF:  # (the SCENE input never picks it: 0 is automatic)
                self._start_manual(0, now)
                why = "manual_off"
            elif sc is not None and sc.kind == "manual":
                self._start_manual(pick, now)
                why = why or "manual"
                args = {"scene": sc.name}
        if self.manual is not None and cfg.manual_timeout > 0:
            end = self.manual_t + cfg.manual_timeout
            if now >= end:
                self._end_manual()
                why = "manual_timeout"
            else:
                wakes.append(end - now)

        # -- presence and the automatic scene --
        raw = ev.pres is True or ev.mot is True
        known = ev.pres is not None or ev.mot is not None
        if known:
            if self.raw_present and not raw:
                self.fall_t = now
            if raw:
                self.fall_t = None
            self.raw_present = raw
        present = self.raw_present
        if not present and self.fall_t is not None:
            left = self.fall_t + cfg.t_run_on - now
            if left > 0:
                present = True
                wakes.append(left)
            else:
                self.fall_t = None
        desired = self._desired(ev.house)
        auto_why = ""
        if self.hold_until and (present or now >= self.hold_until):
            self.hold_until = 0.0
        if not ev.en:
            if self.auto_on:
                self.auto_on, self.auto_id = False, 0
            self.hold_until = 0.0
            auto_why = "disabled"
        elif self.auto_on:
            if not present:
                self.auto_on = False
                self.hold_id, self.hold_ts = self.auto_id, now
                self.hold_until = now + self._hold_s(cfg.scenes[self.auto_id])
                auto_why = "auto_off"
            elif desired == 0:
                self.auto_on, self.auto_id = False, 0
                auto_why = "idle_away"
            elif desired != self.auto_id:
                self.auto_id, self.auto_ts = desired, now
                args = {"scene": cfg.scenes[desired].name}
                auto_why = "auto_scene"
        elif present:
            if desired == 0:
                auto_why = "idle_away"
            elif ev.lux is not None and ev.lux > cfg.lux_on:
                auto_why = "bright"
            else:
                self.auto_on, self.auto_id, self.auto_ts = True, desired, now
                args = {"scene": cfg.scenes[desired].name}
                auto_why = "auto_on"
        else:
            auto_why = "idle"
        if self.hold_until and now < self.hold_until:
            wakes.append(self.hold_until - now)
        why = why or auto_why
        if not why:
            why = "idle"

        # -- the claims --
        claims: list[dict[str, Any]] = []
        if ev.en:
            if self.auto_on:
                claims += self._claims(cfg.scenes[self.auto_id], "auto", self.auto_ts)
            elif self.hold_until and self.hold_id in cfg.scenes:
                claims += self._claims(cfg.scenes[self.hold_id], "auto", self.hold_ts, True)
            if self.manual is not None:
                if self.manual == 0:
                    claims += self._off_claims(now_ts=self.manual_ts)
                else:
                    claims += self._claims(cfg.scenes[self.manual], "manual", self.manual_ts)
        scene = self.manual if self.manual is not None else self.auto_id if self.auto_on else 0
        status = {
            "manual": self.manual,
            "auto": self.auto_id if self.auto_on else None,
            "present": present,
            "claims": len(claims),
            "learn": cfg.learn,
            "learned": {
                sid: {lamp: e["level"] for lamp, e in lamps.items()}
                for sid, lamps in self.learned.items()
            },
        }
        self._why = why
        return Out(
            claims=claims,
            scene=scene,
            why=why,
            args=args,
            status=status,
            wake=min((w for w in wakes if w > 0), default=None),
        )

    def _start_manual(self, scene: int, now: float) -> None:
        if self.manual != scene:
            self.manual_ts = now
        self.manual, self.manual_t = scene, now
        if scene > 0:
            self.last_manual = scene

    def _hold_s(self, sc: Scene) -> float:
        downs = [num(e.get("down_s")) or 0.0 for e in sc.lamps.values()]
        return max(downs, default=0.0) + HOLD_EXTRA_S
