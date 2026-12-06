"""House mode: ``HOUSE_MODE`` decides what is going on in the house (present, away, sleep,
vacation, guests, own modes) and ``HOUSE_IN`` reads it in any plan. The decision (priority of the
sources, mode list with class fallback) is the pure core ``house_core``; this module holds the
timing (debounce, durations, wake-ups), the retained state, the Home Assistant select and the
house domain of the central bus. Must not import homeassistant."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.central import house_view
from ..engine.types import PortType
from . import house_core as core
from .base import Block, HouseCaps, Inputs, Outputs, register
from .central import target_problems
from .house_core import Facts, Manual, Mode, Resolved
from .select_expose import SelectHost, SelectSpec

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
TX = PortType.TEXT

LANGS = ("en", "de")
#: wake at least this often (DST changes, clock jumps)
MAX_SLEEP = 3600.0
#: length of the CHANGED pulse (s)
PULSE_S = 1.0
SELECT_NAME = {"en": "House mode", "de": "Hausmodus"}

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "manual": "{mode}: chosen manually",
        "manual_until": "{mode}: chosen manually until {end}",
        "calendar": "{mode}: calendar entry {text}",
        "period": "{mode}: period until {end}",
        "away": "{mode}: nobody home for {m:g} min",
        "dist": "{mode}: distance of the residents (DIST_MODE)",
        "vacation": "{mode}: away for {h:g} h",
        "vacation_kept": "{mode}: vacation, the return of the residents ends it",
        "sleep": "{mode}: sleeping",
        "default": "{mode}: automatic, somebody is home",
        "frozen": "{mode}: frozen (EN off)",
        "armed": ", return detection armed",
    },
    "de": {
        "manual": "{mode}: manuell gewählt",
        "manual_until": "{mode}: manuell gewählt bis {end}",
        "calendar": "{mode}: Kalendereintrag {text}",
        "period": "{mode}: Zeitraum bis {end}",
        "away": "{mode}: seit {m:g} min niemand zu Hause",
        "dist": "{mode}: Entfernung der Bewohner (DIST_MODE)",
        "vacation": "{mode}: seit {h:g} h abwesend",
        "vacation_kept": "{mode}: Urlaub, erst die Rückkehr der Bewohner beendet ihn",
        "sleep": "{mode}: Schlafenszeit",
        "default": "{mode}: Automatik, jemand ist zu Hause",
        "frozen": "{mode}: eingefroren (EN aus)",
        "armed": ", Rückkehr-Erkennung scharf",
    },
}


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float):
        return None
    return float(v)


def _modes_of(params: dict[str, Any]) -> list[Mode]:
    """The modes of a block's params (the defaults when the list is not usable)."""
    modes, problems = core.parse_modes(params.get("modes"))
    return modes if not problems else core.parse_modes(core.DEFAULT_MODES)[0]


def _lang(params: dict[str, Any]) -> str:
    return params.get("lang") if params.get("lang") in LANGS else "en"  # type: ignore[return-value]


def _iso(ts: float) -> str | None:
    """A wall time as ISO string in UTC (None for 0 = none)."""
    if ts <= 0:
        return None
    return datetime.fromtimestamp(ts, tz=UTC).isoformat()


def _stamp(ts: float, lang: str) -> str:
    t = cal.local(ts)
    return t.strftime("%d.%m. %H:%M" if lang == "de" else "%m-%d %H:%M")


@register("HOUSE_MODE", "control", "HOME")
class HouseMode(SelectHost, Block):
    """The mode of the house (present / away / sleep / vacation / guests / own modes) from manual
    choice, calendar, periods and presence; the single source of the house domain of the central
    bus. A vacation ends only when the residents return (``DIST``). ``AUTO_MODE`` (from
    ``DIST_MODE``) is an automatic source above presence and below manual / calendar / period; a
    vacation that comes from it is ended by ``DIST_MODE``, not by ``return_km``."""

    retain = True
    handles_invalid = True
    bus_domain: ClassVar[str | None] = "house"

    inputs: ClassVar[dict[str, PortType]] = {
        "SET": TX,
        "GO_AWAY": B,
        "GOOD_NIGHT": B,
        "AUTO": B,
        "HOME": B,
        "DIST": R,
        "AUTO_MODE": TX,
        "ASLEEP": B,
        "CAL": TX,
        "CAL_END": R,
        "HVAC": D,
        "EN": B,
        "_select": D,
    }
    hidden_ports: ClassVar[tuple[str, ...]] = ("_select",)
    outputs: ClassVar[dict[str, PortType]] = {
        "MODE": TX,
        "CLASS": TX,
        "PRESENT": B,
        "AWAY": B,
        "SLEEP": B,
        "VACATION": B,
        "GUESTS": B,
        "MANUAL": B,
        "SOURCE": TX,
        "UNTIL": R,
        "WHY": TX,
        "HOUSE": D,
        "CHANGED": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("HVAC",), "out": ("HOUSE",)}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "modes": core.DEFAULT_MODES,
        "t_away_min": 10.0,
        "t_home_s": 0.0,
        "sleep_program": "",
        "vacation_after_h": 0.0,
        "return_km": 10.0,
        "return_min": 2.0,
        "manual_until": "next_auto",
        "manual_h": 0.0,
        "periods": [],
        "cal_map": {},
        "targets": [],
        "expose": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the block in lists and of the Home Assistant select"},
        "modes": {"kind": "json", "desc": "the modes: [{id, class, label_en, label_de, ...}]"},
        "t_away_min": {"unit": "min", "min": 0, "max": 1440, "desc": "nobody home this long: away"},
        "t_home_s": {
            "unit": "s",
            "min": 0,
            "max": 3600,
            "desc": "somebody home this long: present",
        },
        "sleep_program": {"desc": "SCHEDULE syntax, 1 = sleeping, e.g. 22:30=1; 06:30=0"},
        "vacation_after_h": {
            "unit": "h",
            "min": 0,
            "max": 8760,
            "desc": "away this long: vacation (0 = never)",
        },
        "return_km": {"unit": "km", "min": 0, "max": 1000, "desc": "closer than this: returned"},
        "return_min": {"unit": "min", "min": 0, "max": 1440, "desc": "this long closer: returned"},
        "manual_until": {
            "options": list(core.MANUAL_RULES),
            "desc": "how long a manual mode lasts",
        },
        "manual_h": {"unit": "h", "min": 0, "max": 8760, "desc": "default duration (0 = open)"},
        "periods": {"kind": "json", "desc": "fixed periods: [{from, to, mode}]"},
        "cal_map": {"kind": "json", "desc": "calendar text part -> mode id"},
        "targets": {"kind": "central_targets", "desc": "blocks that read the house mode"},
        "expose": {"kind": "bool", "desc": "offer the select and the button to Home Assistant"},
        "lang": {"options": list(LANGS), "desc": "language of WHY and of the select"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.modes: list[Mode] = _modes_of(self.p)
        #: the decision of the last run and what the bus carries
        self.cur: Resolved | None = None
        self._state: dict[str, Any] = {}
        self._mode_id: str | None = None
        self._since = 0.0
        self._seq = 0
        self._until = 0.0
        self._source = ""
        self._hvac: dict[str, Any] = {}
        #: manual choice: (mode, since, until, auto at that time)
        self._manual: Manual | None = None
        #: presence: raw input, since when, debounced value, since when it is False
        self._raw: bool | None = None
        self._raw_since = 0.0
        self._deb: bool | None = None
        self._away_since = 0.0
        #: away for so long that the automatic is the vacation (kept while HOME blips)
        self._vac_auto = False
        #: the mode ``AUTO_MODE`` asks for (None = none or unknown id)
        self._dist_mode: Mode | None = None
        #: the residents left during the vacation: their return is detected from now on
        self._armed = False
        self._ret_since: float | None = None
        #: the residents returned: a vacation of the calendar / a period is off until it ends
        self._released = False
        self._set_prev: str | None = None
        self._edges: dict[str, bool | None] = {}
        self._pulse_until = 0.0
        self._cal_text = ""
        #: choices from Home Assistant (select, button, actions): ("set", mode id, until) with
        #: until None = the rule of the block, 0 = open, else the end (wall time);
        #: ("auto", "", None) ends the manual mode
        self._pending: list[tuple[str, str, float | None]] = []

    # -- checks ---------------------------------------------------------------------------
    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        modes, out = core.parse_modes(params.get("modes", core.DEFAULT_MODES))
        out = list(out)
        if not out:
            _, bad = core.parse_periods(params.get("periods", []), modes)
            out += bad
            cm = params.get("cal_map", {})
            if not isinstance(cm, dict):
                out.append("cal_map: a dict {text: mode id}")
            else:
                ids = {m.id for m in modes}
                out += [f"cal_map: unknown mode {v}" for v in cm.values() if v not in ids]
        out += target_problems(params.get("targets", []))
        for k, lo, hi in (
            ("t_away_min", 0, 1440),
            ("t_home_s", 0, 3600),
            ("vacation_after_h", 0, 8760),
            ("return_km", 0, 1000),
            ("return_min", 0, 1440),
            ("manual_h", 0, 8760),
        ):
            v = params.get(k, cls.params[k])
            if isinstance(v, bool) or not isinstance(v, int | float) or not lo <= v <= hi:
                out.append(f"{k}: a number from {lo:g} to {hi:g}")
        if params.get("manual_until", "next_auto") not in core.MANUAL_RULES:
            out.append(f"manual_until: one of {', '.join(core.MANUAL_RULES)}")
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        try:
            cal.parse_program(str(params.get("sleep_program") or ""))
        except (ValueError, TypeError) as err:
            out.append(f"sleep_program: {err}")
        return out

    # -- select (Home Assistant) ----------------------------------------------------------
    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        lang = _lang(params)
        modes = _modes_of(params)
        name = str(params.get("title") or "") or SELECT_NAME[lang]
        return [SelectSpec("mode", name, tuple(m.label(lang) for m in modes), "mdi:home-account")]

    def select_current(self, key: str) -> str | None:
        mode = self.cur.mode if self.cur is not None else core.by_id(self.modes, self._mode_id)
        return mode.label(_lang(self.p)) if key == "mode" and mode is not None else None

    def select_apply(self, key: str, option: str) -> None:
        lang = _lang(self.p)
        mode = next((m for m in self.modes if m.label(lang) == option), None)
        if key == "mode" and mode is not None:
            self._pending.append(("set", mode.id, None))

    def select_attributes(self, key: str) -> dict[str, Any]:
        """State attributes for the dashboard card: mode, source, reason, since / until (ISO,
        UTC), the manual flag and the mode list (id, class, label, icon)."""
        if key != "mode":
            return {}
        lang = _lang(self.p)
        res = self.cur
        return {
            "mode": res.mode.id if res is not None else self._mode_id,
            "mode_class": res.mode.cls if res is not None else None,
            "source": res.source if res is not None else None,
            "why": self._why(res, lang) if res is not None else None,
            "since": _iso(self._since),
            "until": _iso(res.until if res is not None else 0.0),
            "manual": self._manual is not None,
            "modes": [
                {"id": m.id, "class": m.cls, "label": m.label(lang), "icon": m.icon}
                for m in self.modes
            ],
        }

    def request_auto(self) -> None:
        """The Home Assistant button: end the manual mode (the manager recomputes the block)."""
        self._pending.append(("auto", "", None))

    def request_set(self, mode_id: str, until: float | None = None) -> None:
        """Choose ``mode_id`` manually (action ``set_house_mode``): until ``until`` (wall time)
        regardless of the automatic, 0 = open, None = the rule of the block."""
        self._pending.append(("set", mode_id, until))

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> Any:
        m = self._manual
        return {
            "mode": self._mode_id,
            "source": self._source,
            "since": self._since,
            "until": self._until,
            "seq": self._seq,
            "hvac": self._hvac,
            "manual": None
            if m is None
            else {
                "mode": m.mode,
                "since": m.since,
                "until": m.until,
                "auto": m.auto,
                "fixed": m.fixed,
            },
            "raw": self._raw,
            "raw_since": self._raw_since,
            "deb": self._deb,
            "away_since": self._away_since,
            "vac_auto": self._vac_auto,
            "armed": self._armed,
            "released": self._released,
            "set_prev": self._set_prev,
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        mid = state.get("mode")
        if isinstance(mid, str) and core.by_id(self.modes, mid) is not None:
            self._mode_id = mid
            self._source = str(state.get("source") or "")
            self._since = _num(state.get("since")) or 0.0
            self._until = _num(state.get("until")) or 0.0
            self._seq = int(_num(state.get("seq")) or 0)
        if isinstance(state.get("hvac"), dict):
            self._hvac = core.clean_hvac(state["hvac"])
        m = state.get("manual")
        if isinstance(m, dict) and core.by_id(self.modes, m.get("mode")) is not None:
            self._manual = Manual(
                str(m["mode"]),
                _num(m.get("since")) or 0.0,
                _num(m.get("until")) or 0.0,
                str(m.get("auto") or ""),
                m.get("fixed") is True,
            )
        for key, attr in (("raw", "_raw"), ("deb", "_deb")):
            if isinstance(state.get(key), bool):
                setattr(self, attr, state[key])
        self._raw_since = _num(state.get("raw_since")) or 0.0
        self._away_since = _num(state.get("away_since")) or 0.0
        self._vac_auto = state.get("vac_auto") is True
        self._armed = state.get("armed") is True
        self._released = state.get("released") is True
        sp = state.get("set_prev")
        self._set_prev = sp if isinstance(sp, str) else None

    @classmethod
    def bus_preload(cls, retained: Any, params: dict[str, Any]) -> dict[str, Any] | None:
        """The house state a restart starts from: the retained mode, before any plan runs."""
        if not isinstance(retained, dict) or not isinstance(retained.get("mode"), str):
            return None
        modes = _modes_of(params)
        mode = core.by_id(modes, retained["mode"])
        if mode is None:
            return None
        res = Resolved(
            mode, str(retained.get("source") or "default"), _num(retained.get("until")) or 0.0, mode
        )
        return core.house_state(
            res,
            int(_num(retained.get("seq")) or 0),
            _num(retained.get("since")) or 0.0,
            core.clean_hvac(retained.get("hvac")),
        )

    # -- for the manager (house domain of the central bus) --------------------------------
    def target_list(self) -> list[tuple[str, str]]:
        raw = self.p.get("targets")
        if not isinstance(raw, list) or target_problems(raw):
            return []
        return [(str(t["plan"]), str(t["block"])) for t in raw]

    def bus_states(self) -> dict[str, Any]:
        return dict(self._state)

    def take_cmds(self) -> list[Any]:
        return []

    # -- execution ------------------------------------------------------------------------
    def _in(self, inp: Inputs, port: str) -> Any:
        """An optional input: None while it is neither wired nor set (an unwired input would
        show the type default, e.g. false = nobody home)."""
        return inp.get(port) if port in self.wired_inputs or port in self.p else None

    def _edge(self, name: str, value: Any) -> bool:
        """A rising edge of an input (not at the start, not for an invalid value)."""
        prev = self._edges.get(name)
        cur = value if isinstance(value, bool) else None
        self._edges[name] = cur
        return cur is True and prev is False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        lang = _lang(self.p)
        modes = self.modes
        p = self.p
        wakes: list[float] = []
        pending, self._pending = self._pending, []
        if self._in(inp, "EN") is False and self.cur is not None:  # frozen: the last state stays
            return self._outputs(self.cur, now, lang, wakes, frozen=True)

        # presence, debounced
        arrived = self._presence(self._in(inp, "HOME"), now, wakes)
        home = self._deb
        self._dist_mode = core.find(modes, self._in(inp, "AUTO_MODE"))
        h_vac = float(p.get("vacation_after_h") or 0)
        if (
            h_vac > 0
            and not self._vac_auto
            and home is False
            and self._away_since > 0
            and not self._guests_manual()
        ):
            if now - self._away_since >= h_vac * 3600:
                self._vac_auto = True
            else:
                wakes.append(self._away_since + h_vac * 3600)

        # sleeping
        sleeping = self._in(inp, "ASLEEP") is True
        points = cal.parse_program(str(p.get("sleep_program") or ""))
        if points:
            prog, nxt = core.program_value(points, now)
            sleeping = sleeping or prog
            if nxt is not None:
                wakes.append(nxt)

        # calendar and periods
        cal_mode = core.match_calendar(modes, self._in(inp, "CAL"), p.get("cal_map"))
        cal_end = _num(self._in(inp, "CAL_END")) or 0.0
        if cal_mode is not None and 0 < cal_end <= now:
            cal_mode = None
        if cal_mode is not None and cal_end > now:
            wakes.append(cal_end)
        periods, _ = core.parse_periods(p.get("periods", []), modes)
        per_id, per_end, per_next = core.period_at(periods, now)
        if per_next is not None:
            wakes.append(per_next)
        per_mode = core.by_id(modes, per_id)

        rule = str(p.get("manual_until") or "next_auto")

        # choices: edges of the inputs and Home Assistant
        fresh = False
        text = inp.get("SET")
        text = text.strip() if isinstance(text, str) else ""
        if text and text != self._set_prev:
            mode = core.find(modes, text)
            if mode is not None:
                pending.append(("set", mode.id, None))
        if text:
            self._set_prev = text
        if self._edge("AUTO", inp.get("AUTO")):
            pending.append(("auto", "", None))
        if self._edge("GO_AWAY", inp.get("GO_AWAY")):
            pending.append(("set", core.for_class(modes, "away").id, None))
        if self._edge("GOOD_NIGHT", inp.get("GOOD_NIGHT")):
            pending.append(("set", core.for_class(modes, "sleep").id, None))
        for kind, mid, req_until in pending:
            if kind == "auto":
                self._manual = None
            else:
                fixed = req_until is not None
                if req_until is None:
                    until = core.manual_until(rule, float(p.get("manual_h") or 0), now)
                else:
                    until = req_until if req_until > now else 0.0
                chosen = core.by_id(modes, mid)
                auto_set = self._auto_id(home, sleeping, bool(chosen and chosen.guests))
                self._manual = Manual(mid, now, until, auto_set, fixed)
                fresh = True
                if chosen is not None and chosen.cls == "vacation":
                    self._released = False
                    self._armed = False
                    self._ret_since = None

        # the end of a manual choice
        m = self._manual
        if m is not None and not fresh:
            mm = core.by_id(modes, m.mode)
            suppress = bool(mm and mm.guests)
            auto_now = self._auto_id(home, sleeping, suppress)
            if arrived and core.ends_on_arrival(mm):
                self._manual = None
            elif core.manual_end(m, modes, rule, now, auto_now) is not None:
                self._manual = None
        if self._manual is not None and self._manual.until > now:
            wakes.append(self._manual.until)

        def facts() -> Facts:
            return Facts(
                manual=self._manual.mode if self._manual is not None else None,
                manual_until=self._manual.until if self._manual is not None else 0.0,
                calendar=cal_mode.id if cal_mode is not None else None,
                calendar_until=cal_end if cal_end > now else 0.0,
                period=per_id,
                period_until=per_end,
                home=home,
                vacation_auto=self._vac_auto,
                sleeping=sleeping,
                released=self._released,
                dist_mode=self._dist_mode.id if self._dist_mode is not None else None,
            )

        res = core.resolve(modes, facts())
        # the return of the residents ends a vacation (not one of AUTO_MODE: DIST_MODE ends it)
        vac = res.mode.cls == "vacation" and res.source != "dist"
        if self._returned(_num(self._in(inp, "DIST")), now, wakes, vac):
            res = core.resolve(modes, facts())
        if self._released and not any(
            md is not None and md.cls == "vacation" for md in (cal_mode, per_mode)
        ):
            self._released = False
        hv = core.clean_hvac(self._in(inp, "HVAC"))
        if hv:
            self._hvac = hv
        if self._mode_id is None:
            self._since = now
        elif res.mode.id != self._mode_id:
            self._seq += 1
            self._since = now
            self._pulse_until = now + PULSE_S
        self._mode_id = res.mode.id
        self._source = res.source
        self._until = res.until
        self.cur = res
        self._state = core.house_state(res, self._seq, self._since, self._hvac)
        if res.source == "calendar":
            self._cal_text = str(self._in(inp, "CAL") or "")
        return self._outputs(res, now, lang, wakes)

    def _guests_manual(self) -> bool:
        mm = core.by_id(self.modes, self._manual.mode) if self._manual is not None else None
        return bool(mm and mm.guests)

    def _auto_id(self, home: bool | None, sleeping: bool, suppress: bool | None = None) -> str:
        if suppress is None:
            suppress = self._guests_manual()
        return core.automatic(
            self.modes, home, self._vac_auto, sleeping, suppress, self._dist_mode
        )[0].id

    def _presence(self, raw: Any, now: float, wakes: list[float]) -> bool:
        """Debounce HOME; True when somebody arrived (away -> home) in this run."""
        t_away = float(self.p.get("t_away_min") or 0) * 60
        t_home = float(self.p.get("t_home_s") or 0)
        arrived = False
        if isinstance(raw, bool):
            if raw != self._raw:
                self._raw, self._raw_since = raw, now
            if self._deb is None:  # first knowledge: no delay
                self._deb = raw
                if raw is False:
                    self._away_since = now
            elif raw is True and self._deb is not True:
                if now - self._raw_since >= t_home:
                    self._deb, arrived = True, True
                    self._away_since = 0.0
                else:
                    wakes.append(self._raw_since + t_home)
            elif raw is False and self._deb is not False:
                if now - self._raw_since >= t_away:
                    self._deb = False
                    self._away_since = now
                else:
                    wakes.append(self._raw_since + t_away)
        return arrived

    def _returned(self, dist: float | None, now: float, wakes: list[float], vac: bool) -> bool:
        """The residents come back (their distance to the home zone): the vacation ends (True).
        Armed only after they were farther away than ``return_km`` during the vacation."""
        km = float(self.p.get("return_km") or 0)
        need = float(self.p.get("return_min") or 0) * 60
        if not vac:
            self._armed, self._ret_since = False, None
            return False
        if dist is None:
            self._ret_since = None
            return False
        if dist > km:
            self._armed, self._ret_since = True, None
            return False
        if not self._armed:
            return False
        if self._ret_since is None:
            self._ret_since = now
        if now - self._ret_since < need:
            wakes.append(self._ret_since + need)
            return False
        mm = core.by_id(self.modes, self._manual.mode) if self._manual else None
        if mm is not None and mm.cls == "vacation":
            self._manual = None
        self._released = True
        self._armed, self._ret_since = False, None
        self._vac_auto = False
        self._away_since = now if self._deb is False else 0.0
        return True

    # -- outputs --------------------------------------------------------------------------
    def _why(self, res: Resolved, lang: str, frozen: bool = False) -> str:
        tx = _WHY[lang]
        mode = res.mode.label(lang)
        if frozen:
            return tx["frozen"].format(mode=mode)
        if res.source == "manual":
            if res.until > 0:
                return tx["manual_until"].format(mode=mode, end=_stamp(res.until, lang))
            if res.mode.cls == "vacation":
                return tx["vacation_kept"].format(mode=mode)
            return tx["manual"].format(mode=mode)
        if res.source == "calendar":
            return tx["calendar"].format(mode=mode, text=self._cal_text)
        if res.source == "period":
            return tx["period"].format(mode=mode, end=_stamp(res.until, lang))
        if res.source == "presence":
            if res.mode.cls == "vacation":
                return tx["vacation"].format(
                    mode=mode, h=float(self.p.get("vacation_after_h") or 0)
                )
            return tx["away"].format(mode=mode, m=float(self.p.get("t_away_min") or 0))
        if res.source == "dist":
            return tx["dist"].format(mode=mode)
        if res.source == "sleep":
            return tx["sleep"].format(mode=mode)
        why = tx["default"].format(mode=mode)
        return why + (tx["armed"] if self._armed else "")

    def _outputs(
        self, res: Resolved, now: float, lang: str, wakes: list[float], frozen: bool = False
    ) -> Outputs:
        mode = res.mode
        if now < self._pulse_until:
            wakes.append(self._pulse_until)
        due = [w - now for w in wakes if w > now]
        self.schedule(min([*due, MAX_SLEEP]) + 0.001)
        flags = mode.flags()
        return {
            "MODE": mode.id,
            "CLASS": mode.cls,
            "PRESENT": flags["present"],
            "AWAY": flags["away"],
            "SLEEP": flags["sleep"],
            "VACATION": flags["vacation"],
            "GUESTS": flags["guests"],
            "MANUAL": self._manual is not None,
            "SOURCE": res.source,
            "UNTIL": res.until,
            "WHY": self._why(res, lang, frozen),
            "HOUSE": dict(self._state),
            "CHANGED": now < self._pulse_until,
        }


@register("HOUSE_IN", "io", "HIN")
class HouseIn(Block):
    """Reads the house mode of ``HOUSE_MODE`` (house domain of the central bus) in a plan; the
    block must be in the target list of the HOUSE_MODE block. Without a house state it shows
    ``fallback_mode`` (everybody present)."""

    handles_invalid = True
    house: ClassVar[HouseCaps | None] = HouseCaps(frozenset({"mode", "hvac"}))
    inputs: ClassVar[dict[str, PortType]] = {"_house": D}
    hidden_ports: ClassVar[tuple[str, ...]] = ("_house",)
    outputs: ClassVar[dict[str, PortType]] = {
        "MODE": TX,
        "CLASS": TX,
        "PRESENT": B,
        "AWAY": B,
        "SLEEP": B,
        "VACATION": B,
        "GUESTS": B,
        "HEAT": B,
        "COOL": B,
        "UNTIL": R,
        "STALE": B,
        "CHANGED": B,
        "HOUSE": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("HOUSE",)}
    params: ClassVar[dict[str, Any]] = {"title": "", "fallback_mode": "present"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the block in lists and in the target dialog"},
        "fallback_mode": {
            "options": list(core.CLASSES),
            "desc": "the class shown while the house mode is unknown",
        },
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._seq: int | None = None
        self._pulse_until = 0.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        if params.get("fallback_mode", "present") not in core.CLASSES:
            return [f"fallback_mode: one of {', '.join(core.CLASSES)}"]
        return []

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        v = house_view(inp.get("_house"))
        now = cal.wall(self.clock)
        if not v["known"]:
            cls = str(self.p.get("fallback_mode") or "present")
            v = {
                **v,
                "mode": cls,
                "class": cls,
                "flags": {**dict.fromkeys(core.CLASSES, False), cls: True, "guests": False},
            }
        seq = int(v["seq"]) if isinstance(v["seq"], int | float) else 0
        if self._seq is not None and seq != self._seq:
            self._pulse_until = now + PULSE_S
            self.schedule(PULSE_S + 0.001)
        self._seq = seq
        flags = v["flags"] if isinstance(v["flags"], dict) else {}
        hv = v["hvac"] if isinstance(v["hvac"], dict) else {}
        until = _num(v["until"]) or 0.0
        return {
            "MODE": str(v["mode"]),
            "CLASS": str(v["class"]),
            "PRESENT": flags.get("present") is True,
            "AWAY": flags.get("away") is True,
            "SLEEP": flags.get("sleep") is True,
            "VACATION": flags.get("vacation") is True,
            "GUESTS": flags.get("guests") is True,
            "HEAT": hv.get("heat") is True if "heat" in hv else None,
            "COOL": hv.get("cool") is True if "cool" in hv else None,
            "UNTIL": until,
            "STALE": v["stale"] is True,
            "CHANGED": now < self._pulse_until,
            "HOUSE": v,
        }
