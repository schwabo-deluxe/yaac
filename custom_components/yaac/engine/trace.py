"""Debug recording: a 24 h ring buffer of every block output of the running plans.

The runtime collects what changed in a ``RecTap`` (``Runtime.tap``); the manager drains it after
each evaluation into a ``RecBatch`` and hands it to the ``TraceRecorder``, which keeps one track
per output port (DATA ports: one track per scalar leaf), per status, per adapter field and a
state history per adapter block. The recorder is pure (clock in, no Home Assistant): the
integration persists it (``trace_store.py``) and serves it (``debug_ws.py``).

Rows are stored compactly (``array('d')``), values are thinned by a deadband and a minimum
interval, a budget keeps the memory below a cap (see ``TraceRecorder.sweep``).
"""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
import math
import sys
from array import array
from bisect import bisect_left, bisect_right
from collections import deque
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from . import calendar as cal
from .clock import Clock, Timer

_LOGGER = logging.getLogger(__name__)

Key = tuple[str, str]
PlanMeta = dict[str, Any]

FORMAT = "yaac-trace/1"
HORIZON_S = 86400.0
MAX_BYTES = 32_000_000
#: the sweep (coalescing commit, prune, decimation) runs this often (s)
SWEEP_S = 10.0
#: REAL tracks: shortest time between two rows (s); coarse tracks
MIN_GAP_S = 5.0
COARSE_GAP_S = 60.0
#: a track that would get more rows than this in 24 h is thinned (rows older than 1 h)
DECIMATE_ROWS = 4000
DECIMATE_AFTER_S = 3600.0
DECIMATE_BUCKET_S = 60.0
#: budget escalation: rows older than this are thinned into 5 min buckets
OLD_AFTER_S = 6 * 3600.0
OLD_BUCKET_S = 300.0
#: burst limit: at most this many rows per second and track
BURST_ROWS = 4
LEAF_MAX = 40
LEAF_DEPTH = 3
LIST_HEAD = 4
TEXT_MAX = 200
STATE_MAX = 8192
#: state fields that change all the time (``debug_fields["@state"]["volatile"]``) are committed
#: at most this often (s)
VOLATILE_S = 300.0
#: events that belong to the plan; every other kind is an adapter event of one block
PLAN_EVENTS = frozenset({"start", "stop", "restart", "save", "force", "hand", "stats"})

NAN = float("nan")


# -- what the runtime hands over ----------------------------------------------------------
@dataclass
class RecTap:
    """What changed in a runtime since the last drain (the manager drains after each
    evaluation); ``Runtime.tap`` is None while nothing records (simulation, replay ...)."""

    values: set[Key] = field(default_factory=set)
    status: set[str] = field(default_factory=set)
    hidden: set[Key] = field(default_factory=set)
    adapters: set[str] = field(default_factory=set)
    marks: list[tuple[str, dict[str, Any]]] = field(default_factory=list)

    @property
    def empty(self) -> bool:
        return not (self.values or self.status or self.hidden or self.adapters or self.marks)


@dataclass
class RecBatch:
    """One drain: the values of the changed ports (read when drained), the status of the blocks
    whose status changed, hidden inputs, adapter samples and marks (force, hand)."""

    values: list[tuple[str, str, Any]] = field(default_factory=list)
    status: list[tuple[str, str | None, str | None]] = field(default_factory=list)
    hidden: list[tuple[str, str, Any]] = field(default_factory=list)
    samples: list[tuple[str, str, dict[str, Any]]] = field(default_factory=list)
    marks: list[tuple[str, dict[str, Any]]] = field(default_factory=list)
    #: the first batch of a plan start: every value and status
    full: bool = False


# -- flattening of DATA values --------------------------------------------------------------
def _scalar(v: Any) -> bool:
    return v is None or isinstance(v, bool | int | float | str)


def flatten(value: Any) -> dict[str, Any]:
    """Scalar leaves of a DATA value as ``{path: scalar}`` (path joined by ``.``, depth up to
    ``LEAF_DEPTH``, at most ``LEAF_MAX`` leaves). A list gives ``path.#len`` and its first
    ``LIST_HEAD`` scalars; what does not fit is counted in ``#rest``."""
    out: dict[str, Any] = {}
    rest = 0

    def put(path: str, v: Any) -> None:
        nonlocal rest
        if len(out) >= LEAF_MAX:
            rest += 1
        else:
            out[path] = v

    def walk(v: Any, parts: list[str]) -> None:
        nonlocal rest
        path = ".".join(parts)
        if _scalar(v):
            put(path, v)
        elif isinstance(v, dict):
            if len(parts) >= LEAF_DEPTH:
                rest += 1
                return
            for k, x in v.items():
                walk(x, [*parts, str(k)])
        elif isinstance(v, list | tuple):
            put(f"{path}.#len" if path else "#len", len(v))
            for i, x in enumerate(v[:LIST_HEAD]):
                if _scalar(x):
                    put(f"{path}.{i}" if path else str(i), x)
                else:
                    rest += 1
        else:
            rest += 1

    walk(value, [])
    if rest:
        out["#rest"] = rest
    return out


def summarise(value: Any) -> dict[str, Any]:
    """``summary`` mode: the size of the value as JSON and a short hash (change detection)."""
    try:
        js = json.dumps(value, sort_keys=True, default=str, separators=(",", ":"))
    except (TypeError, ValueError):
        js = repr(value)
    return {"#size": len(js), "#hash": hashlib.md5(js.encode()).hexdigest()[:8]}  # noqa: S324


# -- tracks -----------------------------------------------------------------------------------
def _round(v: float) -> float:
    """4 significant digits, at least one decimal (the stored form)."""
    if v != v or v in (math.inf, -math.inf) or v == 0:
        return v
    dec = max(1, 3 - int(math.floor(math.log10(abs(v)))))
    return round(v, dec)


class NumTrack:
    """REAL / INT / BOOL values: ``t`` and ``v`` arrays (invalid = NaN), ``s`` the sequence
    number of each row (for the delta of a subscription)."""

    __slots__ = (
        "agg_t0", "bid", "coarse", "db", "dropped", "gap", "kind", "path", "pend", "plan",
        "port", "recent", "role", "s", "t", "unit", "v",
    )  # fmt: skip

    def __init__(
        self,
        plan: str,
        bid: str,
        role: str,
        port: str,
        path: str | None,
        kind: str,
        unit: str | None = None,
        coarse: bool = False,
        db: float | None = None,
        gap: float | None = None,
    ) -> None:
        self.plan, self.bid, self.role, self.port, self.path = plan, bid, role, port, path
        self.kind = kind  # real | int | bool
        self.unit = unit
        self.coarse = coarse
        self.db = db  # absolute deadband of an adapter field (None: by unit)
        self.gap = gap  # shortest time between rows of an adapter field (None: default)
        self.t = array("d")
        self.v = array("d")
        self.s = array("I")
        #: coalescing: [t, value, seq] of the newest value that is not committed yet
        self.pend: list[float] | None = None
        self.recent: deque[float] = deque(maxlen=BURST_ROWS)
        self.dropped = 0
        #: rows before this time are min/max aggregates
        self.agg_t0: float | None = None

    enc = "num"

    @property
    def nbytes(self) -> int:
        return len(self.t) * 20 + 200

    def deadband(self, ref: float) -> float:
        mul = 5.0 if self.coarse else 1.0
        a = abs(ref) if ref == ref else 0.0
        if self.db is not None:
            return self.db * mul
        unit = self.unit
        if unit == "%":
            d = 0.2
        elif unit == "°C":
            d = 0.05
        elif unit == "lx":
            d = max(2.0, 0.05 * a)
        elif unit == "W":
            d = max(5.0, 0.01 * a)
        else:
            d = max(1e-3, 0.002 * a)
        return d * mul

    def window(self) -> float:
        if self.gap is not None:
            return self.gap * (COARSE_GAP_S / MIN_GAP_S if self.coarse else 1.0)
        return COARSE_GAP_S if self.coarse else MIN_GAP_S

    def _commit(self, t: float, v: float, seq: int) -> bool:
        if len(self.recent) == BURST_ROWS and t - self.recent[0] < 1.0:
            self.dropped += 1
            return False
        self.recent.append(t)
        self.t.append(t)
        self.v.append(v)
        self.s.append(seq)
        return True

    def flush(self, now: float, seq: int, force: bool = False) -> bool:
        """Commit the pending value when its window has passed (or ``force``)."""
        p = self.pend
        if p is None:
            return False
        if not force and self.t and now - self.t[-1] < self.window():
            return False
        self.pend = None
        if self.t and self.v[-1] == p[1]:
            return True  # went back to the committed value: the tail row disappears
        self._commit(p[0], p[1], seq)
        return True

    def add(self, t: float, value: Any, seq: int) -> bool:
        """Record ``value`` at ``t``; True when something a reader should see changed."""
        try:
            v = NAN if value is None else float(value)
        except (TypeError, ValueError):
            v = NAN
        if v in (math.inf, -math.inf):
            v = NAN
        if self.kind == "int" and v == v and v != int(v):
            self.kind = "real"  # a leaf that turned out to be fractional
        changed = False
        if self.pend is not None and self.t and t - self.t[-1] >= self.window():
            changed = self.flush(t, seq)
        nan = v != v
        n = len(self.t)
        last = self.v[-1] if n else None
        if self.kind != "real":
            if n and (last == v or (nan and last != last)):
                return changed
            return self._commit(t, v, seq) or changed
        if n == 0:
            return self._commit(t, v, seq)
        assert last is not None
        last_nan = last != last
        if nan or last_nan:
            if nan and last_nan:
                if self.pend is not None:
                    self.pend = None
                    return True
                return changed
            self.pend = None
            return self._commit(t, v, seq) or changed
        if abs(v - last) <= self.deadband(last):
            if self.pend is not None and self.pend[1] != last:
                self.pend[1], self.pend[2] = last, seq  # back to the committed value
                return True
            return changed
        if t - self.t[-1] >= self.window():
            self.pend = None
            return self._commit(t, v, seq) or changed
        if self.pend is None:
            self.pend = [t, v, seq]
        elif self.pend[1] == v:
            return changed
        else:
            self.pend[1], self.pend[2] = v, seq
        return True

    def decimate(self, lo: float, hi: float, bucket: float) -> None:
        """Replace the rows in ``[lo, hi)`` by the minimum and the maximum of each bucket (in
        time order); invalid rows stay."""
        t = self.t
        i0, i1 = bisect_left(t, lo), bisect_left(t, hi)
        if i1 - i0 < 3:
            return
        nt, nv, ns = array("d"), array("d"), array("I")
        i = i0
        while i < i1:
            b = math.floor(t[i] / bucket)
            j = i
            while j < i1 and math.floor(t[j] / bucket) == b:
                j += 1
            keep: set[int] = set()
            vals = [(self.v[k], k) for k in range(i, j) if self.v[k] == self.v[k]]
            keep.update(k for k in range(i, j) if self.v[k] != self.v[k])
            if vals:
                keep.add(min(vals)[1])
                keep.add(max(vals, key=lambda x: (x[0], -x[1]))[1])
            for k in sorted(keep):
                nt.append(t[k])
                nv.append(self.v[k])
                ns.append(self.s[k])
            i = j
        self.t = t[:i0] + nt + t[i1:]
        self.v = self.v[:i0] + nv + self.v[i1:]
        self.s = self.s[:i0] + ns + self.s[i1:]
        self.agg_t0 = max(self.agg_t0 or 0.0, hi)

    def drop_oldest(self, n: int) -> None:
        n = min(n, max(len(self.t) - 1, 0))
        if n > 0:
            del self.t[:n], self.v[:n], self.s[:n]

    def prune(self, cutoff: float) -> None:
        i = bisect_left(self.t, cutoff)
        if i > 1:
            self.drop_oldest(i - 1)

    def out(self, v: float) -> Any:
        if v != v:
            return None
        return int(v) if self.kind != "real" else v


class TextTrack:
    """TEXT values (and statuses, errors, colours of adapter fields): change-only."""

    __slots__ = ("bid", "dropped", "path", "plan", "port", "recent", "role", "s", "t", "v")

    def __init__(self, plan: str, bid: str, role: str, port: str, path: str | None) -> None:
        self.plan, self.bid, self.role, self.port, self.path = plan, bid, role, port, path
        self.t = array("d")
        self.v: list[str | None] = []
        self.s = array("I")
        self.recent: deque[float] = deque(maxlen=BURST_ROWS)
        self.dropped = 0

    enc = "text"
    kind = "text"
    unit = None
    coarse = False
    agg_t0: float | None = None
    pend = None

    @property
    def nbytes(self) -> int:
        return len(self.t) * 28 + 200

    def flush(self, now: float, seq: int, force: bool = False) -> bool:
        return False

    def add(self, t: float, value: Any, seq: int) -> bool:
        v: str | None
        if value is None or (isinstance(value, float) and value != value):
            v = None
        else:
            v = sys.intern(str(value)[:TEXT_MAX])
        if self.t and self.v[-1] == v:
            return False
        if len(self.recent) == BURST_ROWS and t - self.recent[0] < 1.0:
            self.dropped += 1
            return False
        self.recent.append(t)
        self.t.append(t)
        self.v.append(v)
        self.s.append(seq)
        return True

    def drop_oldest(self, n: int) -> None:
        n = min(n, max(len(self.t) - 1, 0))
        if n > 0:
            del self.t[:n], self.v[:n], self.s[:n]

    def prune(self, cutoff: float) -> None:
        i = bisect_left(self.t, cutoff)
        if i > 1:
            self.drop_oldest(i - 1)

    def decimate(self, lo: float, hi: float, bucket: float) -> None:
        return None

    def out(self, v: Any) -> Any:
        return v


Track = NumTrack | TextTrack


def _strip(value: Any, patterns: list[list[str]]) -> Any:
    """``value`` without the paths of ``patterns`` (``*`` matches any key or list index)."""
    if not patterns:
        return value
    if isinstance(value, dict):
        out: dict[str, Any] = {}
        for k, x in value.items():
            sub = [p[1:] for p in patterns if p and p[0] in ("*", str(k))]
            if any(not p for p in sub):
                continue
            out[k] = _strip(x, sub)
        return out
    if isinstance(value, list):
        res: list[Any] = []
        for i, x in enumerate(value):
            sub = [p[1:] for p in patterns if p and p[0] in ("*", str(i))]
            if any(not p for p in sub):
                continue
            res.append(_strip(x, sub))
        return res
    return value


def bounded_state(state: dict[str, Any]) -> tuple[dict[str, Any], str]:
    """``state`` as canonical JSON (at most ``STATE_MAX`` bytes: the largest top-level entries
    are dropped and ``_cut`` is set) and the dict that matches it."""
    js = json.dumps(state, sort_keys=True, default=str, separators=(",", ":"))
    if len(js) <= STATE_MAX:
        return state, js
    parts = {k: json.dumps(v, default=str, separators=(",", ":")) for k, v in state.items()}
    cut = dict(state)
    for k in sorted(parts, key=lambda k: -len(parts[k])):
        del cut[k]
        cut["_cut"] = True
        js = json.dumps(cut, sort_keys=True, default=str, separators=(",", ":"))
        if len(js) <= STATE_MAX:
            break
    return cut, js


class StateTrack:
    """History of the state of an adapter block: ``(t, dict)`` snapshots, deduplicated."""

    __slots__ = ("bid", "last_js", "last_sig", "pend", "plan", "s", "size", "t", "v")

    def __init__(self, plan: str, bid: str) -> None:
        self.plan, self.bid = plan, bid
        self.t = array("d")
        self.v: list[dict[str, Any]] = []
        self.s = array("I")
        self.size: list[int] = []
        self.last_js = ""
        self.last_sig = ""
        #: [t, state, seq, js, sig]
        self.pend: list[Any] | None = None

    @property
    def nbytes(self) -> int:
        return sum(self.size) + len(self.t) * 40 + 200

    def _commit(self, t: float, state: dict[str, Any], seq: int, js: str, sig: str) -> None:
        self.t.append(t)
        self.v.append(json.loads(js))
        self.s.append(seq)
        self.size.append(len(js))
        self.last_js, self.last_sig = js, sig
        self.pend = None

    def flush(self, now: float, seq: int, force: bool = False) -> bool:
        p = self.pend
        if p is None:
            return False
        if not force and self.t and now - self.t[-1] < VOLATILE_S:
            return False
        self._commit(p[0], p[1], seq, p[3], p[4])
        return True

    def add(self, t: float, state: dict[str, Any], volatile: list[list[str]], seq: int) -> bool:
        state, js = bounded_state(state)
        shown = self.pend[3] if self.pend is not None else self.last_js
        if self.t and js == shown:
            return False
        stripped = _strip(state, volatile) if volatile else state
        sig = hashlib.md5(  # noqa: S324
            json.dumps(stripped, sort_keys=True, default=str, separators=(",", ":")).encode()
        ).hexdigest()
        if not self.t or sig != self.last_sig:
            self._commit(t, state, seq, js, sig)
            return True
        if t - self.t[-1] >= VOLATILE_S:
            self._commit(t, state, seq, js, sig)
            return True
        if self.pend is None:
            self.pend = [t, state, seq, js, sig]
        else:
            self.pend[1:] = [state, seq, js, sig]
        return True

    def drop_oldest(self, n: int) -> None:
        n = min(n, max(len(self.t) - 1, 0))
        if n > 0:
            del self.t[:n], self.s[:n], self.v[:n], self.size[:n]

    def prune(self, cutoff: float) -> None:
        i = bisect_left(self.t, cutoff)
        if i > 1:
            self.drop_oldest(i - 1)


# -- the recorder ---------------------------------------------------------------------------
def track_key(plan: str, bid: str, role: str, port: str, path: str | None = None) -> str:
    base = f"{plan}/{bid}#"
    if role == "status":
        return base + "!status"
    if role == "error":
        return base + "!error"
    if role == "field":
        return f"{base}~{port}"
    return f"{base}{port}" + (f".{path}" if path else "")


def _field_meta(fields: dict[str, Any], name: str) -> dict[str, Any]:
    if name in fields:
        return fields[name]  # type: ignore[no-any-return]
    for pat, meta in fields.items():
        if "*" in pat and len(pat) > 1:
            a, _, b = pat.partition("*")
            if name.startswith(a) and name.endswith(b) and len(name) >= len(a) + len(b):
                return meta  # type: ignore[no-any-return]
    return {}


@dataclass
class Snap:
    """A copy of the recorder (made in the event loop, encoded in an executor)."""

    saved: float
    t0: float
    seq: int
    metas: dict[str, list[tuple[float, PlanMeta | None]]]
    events: dict[str, list[list[Any]]]
    num: dict[str, NumTrack]
    text: dict[str, TextTrack]
    state: dict[str, StateTrack]


class TraceRecorder:
    def __init__(
        self,
        clock: Clock,
        *,
        horizon_s: float = HORIZON_S,
        max_bytes: int = MAX_BYTES,
        on_dirty: Callable[[], None] | None = None,
        decimate_rows: int = DECIMATE_ROWS,
    ) -> None:
        self.clock = clock
        self.horizon_s = horizon_s
        self.max_bytes = max_bytes
        self.on_dirty = on_dirty
        self.decimate_rows = decimate_rows
        self.tracks: dict[str, Track] = {}
        self.states: dict[str, StateTrack] = {}
        self.by_block: dict[Key, list[str]] = {}
        self.metas: dict[str, list[tuple[float, PlanMeta | None]]] = {}
        self.events: dict[str, list[list[Any]]] = {}
        self._ev_seq: dict[str, list[int]] = {}
        #: DATA ports: (plan, bid, port) -> the leaf paths with a track
        self._leaves: dict[tuple[str, str, str], set[str]] = {}
        self.seq = 0
        self._last_t = 0.0
        self.dirty = False
        self.saved: float | None = None
        self.warnings: list[str] = []
        self._warned_day = ""
        self._timer: Timer | None = None
        self._closed = False

    # -- time ---------------------------------------------------------------------------
    def now(self) -> float:
        t = round(cal.wall(self.clock), 1)
        if t < self._last_t:
            t = self._last_t
        self._last_t = t
        return t

    def _touch(self) -> None:
        if not self.dirty:
            self.dirty = True
            if self.on_dirty is not None:
                self.on_dirty()

    def _bump(self) -> int:
        self.seq += 1
        return self.seq

    # -- meta ---------------------------------------------------------------------------
    def block_meta(self, plan: str, bid: str, at: float | None = None) -> dict[str, Any] | None:
        """The meta entry of a block in the newest meta that has it (at or before ``at``)."""
        for t_from, m in reversed(self.metas.get(plan, [])):
            if m is not None and (at is None or t_from <= at):
                b = m["blocks"].get(bid)
                if b is not None:
                    return b  # type: ignore[no-any-return]
        return None

    def plan_meta(self, plan: str) -> PlanMeta | None:
        """The meta of the plan now (None: it is not running)."""
        hist = self.metas.get(plan)
        return hist[-1][1] if hist else None

    def meta(self, plan: str, meta: PlanMeta | None) -> None:
        """A plan started with ``meta`` (blocks, wires ...) or stopped (None)."""
        t = self.now()
        hist = self.metas.setdefault(plan, [])
        last = hist[-1][1] if hist else None
        if meta is None:
            if not hist or last is None:
                return
            self._flush_plan(plan, force=True)
            hist.append((t, None))
            self._event(plan, t, "stop", {})
        else:
            prev = next((m for _, m in reversed(hist) if m is not None), None)
            if prev is not None and prev.get("rev") != meta.get("rev"):
                self._event(plan, t, "save", {"rev": meta.get("rev")})
            hist.append((t, meta))
            self._event(plan, t, "start", {"rev": meta.get("rev")})
        self._touch()

    def _event(self, plan: str, t: float, kind: str, data: dict[str, Any]) -> None:
        self.events.setdefault(plan, []).append([t, kind, data])
        self._ev_seq.setdefault(plan, []).append(self._bump())
        self._touch()

    # -- recording ----------------------------------------------------------------------
    def _track(
        self,
        plan: str,
        bid: str,
        role: str,
        port: str,
        path: str | None,
        sample: Any,
        unit: str | None = None,
        coarse: bool = False,
        db: float | None = None,
        gap: float | None = None,
        want: str | None = None,
    ) -> Track | None:
        key = track_key(plan, bid, role, port, path)
        tr = self.tracks.get(key)
        if tr is not None:
            return tr
        kind = want
        if kind is None:
            if isinstance(sample, bool):
                kind = "bool"
            elif isinstance(sample, int):
                kind = "int"
            elif isinstance(sample, float):
                kind = "real"
            elif isinstance(sample, str):
                kind = "text"
            elif sample is None:
                return None  # nothing to record yet, the type is unknown
            else:
                kind = "text"
        new: Track
        if kind == "text":
            new = TextTrack(plan, bid, role, port, path)
        else:
            new = NumTrack(plan, bid, role, port, path, kind, unit, coarse, db, gap)
        self.tracks[key] = new
        self.by_block.setdefault((plan, bid), []).append(key)
        return new

    def _put(self, tr: Track, t: float, value: Any) -> bool:
        seq = self.seq + 1
        if isinstance(tr, TextTrack) and isinstance(value, bool | int | float):
            value = str(value)
        if tr.add(t, value, seq):
            self.seq = seq
            return True
        return False

    def record(self, plan: str, batch: RecBatch) -> None:
        """Record a drained batch of a running plan (ignored while the plan has no meta)."""
        meta = self.plan_meta(plan)
        if meta is None:
            return
        t = self.now()
        blocks = meta["blocks"]
        changed = False
        for bid, port, value in batch.values:
            bm = blocks.get(bid)
            if bm is not None:
                changed |= self._port(plan, bid, bm, port, value, t, "out")
        for bid, port, value in batch.hidden:
            bm = blocks.get(bid)
            if bm is not None:
                changed |= self._port(plan, bid, bm, port, value, t, "hidden")
        for bid, status, error in batch.status:
            bm = blocks.get(bid)
            if bm is None or bm.get("record") == "off":
                continue
            for role, val in (("status", status), ("error", error)):
                tr = self._track(
                    plan, bid, role, "", None, val if val is not None else "", want="text"
                )
                if tr is not None:
                    changed |= self._put(tr, t, val)
        for bid, kind, sample in batch.samples:
            bm = blocks.get(bid)
            if bm is not None:
                changed |= self._sample(plan, bid, bm, kind, sample, t)
        for kind, data in batch.marks:
            self._event(plan, t, kind, data)
        if changed:
            self._touch()

    def _port(
        self, plan: str, bid: str, bm: dict[str, Any], port: str, value: Any, t: float, side: str
    ) -> bool:
        rec = bm.get("record", "all")
        if rec == "off":
            return False
        info = bm.get(side, {}).get(port)
        if info is None:
            return False
        ptype = info["type"] if isinstance(info, dict) else str(info)
        unit = info.get("unit") if isinstance(info, dict) else None
        coarse = rec == "coarse" or port in bm.get("coarse", ())
        if ptype != "DATA":
            want = {"REAL": "real", "INT": "int", "BOOL": "bool", "TEXT": "text"}[ptype]
            tr = self._track(plan, bid, "port", port, None, value, unit, coarse, want=want)
            return self._put(tr, t, value) if tr is not None else False
        modes = bm.get("data", {})
        mode = modes.get(port) or modes.get("*") or "flat"
        if mode == "off":
            return False
        leaves = summarise(value) if mode == "summary" else flatten(value)
        base = (plan, bid, port)
        known = self._leaves.setdefault(base, set())
        changed = False
        for path, leaf in leaves.items():
            tr = self._track(plan, bid, "port", port, path or None, leaf, None, coarse)
            if tr is not None:
                known.add(path)
                changed |= self._put(tr, t, leaf)
        for path in known - leaves.keys():  # a leaf that is gone is invalid
            tr = self.tracks.get(track_key(plan, bid, "port", port, path or None))
            if tr is not None:
                changed |= self._put(tr, t, None)
        return changed

    def _sample(
        self, plan: str, bid: str, bm: dict[str, Any], kind: str, sample: dict[str, Any], t: float
    ) -> bool:
        changed = False
        dfields = bm.get("dfields") or {}
        for name, value in (sample.get("fields") or {}).items():
            fm = _field_meta(dfields, name)
            if fm.get("kind") == "colour":
                value = None if value is None else json.dumps(value, separators=(",", ":"))
                want: str | None = "text"
            elif isinstance(value, bool):
                want = "bool"
            elif isinstance(value, str):
                want = "text"
            elif value is None:
                want = None
            else:
                want = "real" if isinstance(value, float) or fm.get("kind") == "line" else "int"
            before = None
            if kind == "lamp" and name == "hand":
                tr0 = self.tracks.get(track_key(plan, bid, "field", name))
                before = bool(tr0.v[-1]) if isinstance(tr0, NumTrack) and tr0.t else False
            tr = self._track(
                plan, bid, "field", name, None, value, fm.get("unit"), False,
                fm.get("db"), fm.get("window_s"), want,
            )  # fmt: skip
            if tr is not None:
                changed |= self._put(tr, t, value)
            if before is not None and bool(value) != before:
                self._event(plan, t, "hand_on" if value else "hand_off", {"block": bid})
        state = sample.get("state")
        if isinstance(state, dict):
            st = self.states.get(f"{plan}/{bid}")
            if st is None:
                st = self.states[f"{plan}/{bid}"] = StateTrack(plan, bid)
            vol = [p.split(".") for p in (dfields.get("@state") or {}).get("volatile", [])]
            seq = self.seq + 1
            if st.add(t, state, vol, seq):
                self.seq = seq
                changed = True
        for ev in sample.get("events") or []:
            if isinstance(ev, dict) and ev.get("kind"):
                data = {k: v for k, v in ev.items() if k != "kind"}
                self._event(plan, t, str(ev["kind"]), {"block": bid, **data})
                changed = True
        return changed

    # -- housekeeping ---------------------------------------------------------------------
    def _flush_plan(self, plan: str, force: bool = False) -> None:
        now = self.now()
        for (p, bid), keys in self.by_block.items():
            if p != plan:
                continue
            for k in keys:
                self._flush_track(self.tracks[k], now, force)
            st = self.states.get(f"{p}/{bid}")
            if st is not None:
                self._flush_track(st, now, force)

    def _flush_track(self, tr: Track | StateTrack, now: float, force: bool = False) -> None:
        if tr.pend is not None:
            seq = self.seq + 1
            if tr.flush(now, seq, force):
                self.seq = seq
                self._touch()

    def start(self) -> None:
        """Run the sweep every ``SWEEP_S`` seconds (on the clock)."""
        self._closed = False
        if self._timer is None:
            self._timer = self.clock.call_later(SWEEP_S, self._tick)

    def close(self) -> None:
        self._closed = True
        if self._timer is not None:
            self._timer.cancel()
            self._timer = None

    def _tick(self) -> None:
        self._timer = None
        if self._closed:
            return
        try:
            self.sweep()
        except Exception:  # noqa: BLE001 - the recording must never stop the plans
            _LOGGER.exception("debug recording sweep failed")
        self._timer = self.clock.call_later(SWEEP_S, self._tick)

    def size_bytes(self) -> int:
        return sum(t.nbytes for t in self.tracks.values()) + sum(
            s.nbytes for s in self.states.values()
        )

    def sweep(self) -> None:
        """Commit values whose window passed, prune what is older than the horizon, thin tracks
        with too many rows and keep the memory below the cap."""
        now = self.now()
        for tr in self.tracks.values():
            if tr.pend is not None:
                self._flush_track(tr, now)
        for st in self.states.values():
            if st.pend is not None:
                self._flush_track(st, now)
        cutoff = now - self.horizon_s
        for key in list(self.tracks):
            tr = self.tracks[key]
            tr.prune(cutoff)
            if len(tr.t) == 1 and tr.t[0] < cutoff and tr.pend is None:
                last = tr.v[-1]
                if last is None or (isinstance(last, float) and last != last):
                    self._remove(key)
        for st in self.states.values():
            st.prune(cutoff)
        for hist in self.metas.values():
            i = bisect_left([h[0] for h in hist], cutoff)
            if i > 1:
                del hist[: i - 1]
        for plan, evs in self.events.items():
            i = bisect_left([e[0] for e in evs], cutoff)
            if i:
                del evs[:i]
                del self._ev_seq[plan][:i]
        cut = now - DECIMATE_AFTER_S
        for tr in self.tracks.values():
            if isinstance(tr, NumTrack) and len(tr.t) > self.decimate_rows:
                lo = tr.agg_t0 if tr.agg_t0 is not None else tr.t[0]
                if lo < cut:
                    tr.decimate(lo, cut, DECIMATE_BUCKET_S)
                    tr.agg_t0 = max(tr.agg_t0 or 0.0, cut)
        self._budget(now)

    def _remove(self, key: str) -> None:
        tr = self.tracks.pop(key, None)
        if tr is None:
            return
        keys = self.by_block.get((tr.plan, tr.bid))
        if keys is not None and key in keys:
            keys.remove(key)
            if not keys:
                del self.by_block[(tr.plan, tr.bid)]
        if tr.role == "port" and tr.path is not None:
            leaves = self._leaves.get((tr.plan, tr.bid, tr.port))
            if leaves is not None:
                leaves.discard(tr.path)

    def _budget(self, now: float) -> None:
        total = self.size_bytes()
        if total <= self.max_bytes:
            return
        big = sorted(self.tracks.values(), key=lambda t: -t.nbytes)[:20]
        for tr in big:
            if isinstance(tr, NumTrack) and tr.t:
                tr.coarse = True
                tr.decimate(tr.t[0], now - OLD_AFTER_S, OLD_BUCKET_S)
        total = self.size_bytes()
        text = "memory cap reached: the 20 largest tracks are recorded coarsely"
        for _ in range(2000):
            if total <= self.max_bytes:
                break
            cands: list[Track | StateTrack] = [
                *self.tracks.values(),
                *self.states.values(),
            ]
            biggest = max(cands, key=lambda t: t.nbytes)
            n = max(len(biggest.t) // 4, 1)
            if len(biggest.t) <= 1:
                break
            biggest.drop_oldest(n)
            total = self.size_bytes()
            text = "memory cap reached: the oldest rows of the largest tracks were dropped"
        self._warn(now, text, big)

    def _warn(self, now: float, text: str, tracks: list[Track]) -> None:
        day = cal.local(now).date().isoformat()
        if self._warned_day == day:
            return
        self._warned_day = day
        self.warnings.append(f"{day}: {text}")
        del self.warnings[:-20]
        for plan in {t.plan for t in tracks}:
            self._event(plan, now, "stats", {"text": text})

    # -- reading --------------------------------------------------------------------------
    def _rows(
        self, tr: Track, start: float, end: float, since: int | None = None
    ) -> tuple[list[float], list[Any]]:
        t = tr.t
        if since is not None:
            i0 = bisect_right(tr.s, since)
            i1 = len(t)
        else:
            i1 = bisect_right(t, end)
            i0 = bisect_left(t, start)
            if i0 > 0 and (i0 >= len(t) or t[i0] > start):
                i0 -= 1
        tt = list(t[i0:i1])
        if isinstance(tr, NumTrack):
            vv = [tr.out(x) for x in tr.v[i0:i1]]
        else:
            vv = list(tr.v[i0:i1])
        p = tr.pend
        if p is not None and (since is None or p[2] > since) and p[0] <= end:
            tt.append(p[0])
            vv.append(tr.out(p[1]) if isinstance(tr, NumTrack) else p[1])
        return tt, vv

    def _port_trace(
        self,
        tr: Track,
        key: str,
        direction: str,
        start: float,
        end: float,
        since: int | None,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        t, v = self._rows(tr, start, end, since)
        out: dict[str, Any] = {
            "key": key,
            "port": tr.port,
            "path": tr.path,
            "dir": direction,
            "type": {"real": "REAL", "int": "INT", "bool": "BOOL", "text": "TEXT"}[tr.kind],
            "enc": tr.enc,
            "t": t,
            "v": v,
        }
        if tr.unit:
            out["unit"] = tr.unit
        if tr.agg_t0 is not None:
            out["agg_t0"] = tr.agg_t0
        if tr.coarse:
            out["coarse"] = True
        if tr.dropped:
            out["dropped"] = tr.dropped
        if extra:
            out.update(extra)
        return out

    def _cols(
        self, plan: str, bid: str, role: str, start: float, end: float, since: int | None
    ) -> dict[str, Any]:
        tr = self.tracks.get(track_key(plan, bid, role, ""))
        if tr is None:
            return {"t": [], "v": []}
        t, v = self._rows(tr, start, end, since)
        return {"t": t, "v": v}

    def _state_rows(
        self, plan: str, bid: str, start: float, end: float, since: int | None
    ) -> dict[str, Any]:
        st = self.states.get(f"{plan}/{bid}")
        if st is None:
            return {"t": [], "v": []}
        if since is not None:
            i0, i1 = bisect_right(st.s, since), len(st.t)
        else:
            i1 = bisect_right(st.t, end)
            i0 = bisect_left(st.t, start)
            if i0 > 0 and (i0 >= len(st.t) or st.t[i0] > start):
                i0 -= 1
        t, v = list(st.t[i0:i1]), list(st.v[i0:i1])
        p = st.pend
        if p is not None and (since is None or p[2] > since) and p[0] <= end:
            t.append(p[0])
            v.append(json.loads(p[3]))
        return {"t": t, "v": v}

    def _segments(
        self, plan: str, start: float, end: float
    ) -> list[tuple[float, float, PlanMeta | None]]:
        hist = self.metas.get(plan, [])
        segs: list[tuple[float, float, PlanMeta | None]] = []
        for i, (t0, m) in enumerate(hist):
            t1 = hist[i + 1][0] if i + 1 < len(hist) else math.inf
            if t1 < start or t0 > end:
                continue
            segs.append((max(t0, start), min(t1, end), m))
        return segs

    def query(
        self,
        subject: dict[str, Any],
        start: float,
        end: float,
        ports: list[str] | None = None,
        since: int | None = None,
    ) -> dict[str, Any]:
        """The recorded rows of one block: ``{"seq", "now", "block": BlockTrace without
        neighbours, "events": plan events}``. ``since``: only the rows newer than that
        sequence number (``since()``)."""
        plan, bid = str(subject["plan"]), str(subject["block"])
        now = self.now()
        keys = list(self.by_block.get((plan, bid), []))
        latest = self.block_meta(plan, bid)
        meta = self.plan_meta(plan)
        ptraces: list[dict[str, Any]] = []
        fields: list[dict[str, Any]] = []
        for key in keys:
            tr = self.tracks[key]
            if tr.role == "field":
                fields.append(self._port_trace(tr, key, "out", start, end, since))
            elif tr.role == "port":
                if ports is not None and tr.port not in ports:
                    continue
                direction = (
                    "hidden"
                    if latest is not None and tr.port in latest.get("hidden", {})
                    else "out"
                )
                ptraces.append(self._port_trace(tr, key, direction, start, end, since))
        ptraces.extend(self._inputs(plan, bid, latest, start, end, ports, since))
        block: dict[str, Any] = {
            "plan": plan,
            "plan_name": (meta or self._last_meta(plan) or {}).get("name", plan),
            "block": bid,
            "type": (latest or {}).get("type", ""),
            "title": (latest or {}).get("title", bid),
            "sheet": (latest or {}).get("sheet"),
            "running": meta is not None and bid in meta["blocks"],
            "ports": ptraces,
            "status": self._cols(plan, bid, "status", start, end, since),
            "errors": self._cols(plan, bid, "error", start, end, since),
        }
        kind = (latest or {}).get("adapter")
        if kind:
            block["adapter"] = {
                "kind": kind,
                "v": 1,
                "fields": fields,
                "state": self._state_rows(plan, bid, start, end, since),
                "events": self._adapter_events(plan, bid, start, end, since),
            }
        else:
            block["adapter"] = None
        return {
            "seq": self.seq,
            "now": now,
            "block": block,
            "events": self._plan_events(plan, bid, start, end, since),
        }

    def _last_meta(self, plan: str) -> PlanMeta | None:
        return next((m for _, m in reversed(self.metas.get(plan, [])) if m is not None), None)

    def _inputs(
        self,
        plan: str,
        bid: str,
        latest: dict[str, Any] | None,
        start: float,
        end: float,
        ports: list[str] | None,
        since: int | None,
    ) -> list[dict[str, Any]]:
        """Inputs: the rows of the driving output (per time the wire existed), or the constant."""
        if latest is None:
            return []
        out: list[dict[str, Any]] = []
        segs = self._segments(plan, start, end)
        for port, info in latest.get("in", {}).items():
            if ports is not None and port not in ports:
                continue
            groups: list[list[Any]] = []  # [src (bid, port) | None, t0, t1]
            for t0, t1, m in segs:
                bm = m["blocks"].get(bid) if m is not None else None
                pi = bm["in"].get(port) if bm is not None else None
                if pi is None:
                    continue
                src = tuple(pi["src"]) if pi.get("src") else None
                if groups and groups[-1][0] == src and groups[-1][2] >= t0 - 1e-9:
                    groups[-1][2] = t1
                else:
                    groups.append([src, t0, t1])
            if not groups:
                groups = [[tuple(info["src"]) if info.get("src") else None, start, end]]
            if since is not None:
                groups = groups[-1:]
            last = len(groups) - 1
            for gi, (src, t0, t1) in enumerate(groups):
                suffix = "" if gi == last else f"@{int(t0)}"
                key = track_key(plan, bid, "port", port) + suffix
                if src is None:
                    if gi == last:
                        out.append(
                            {
                                "key": key, "port": port, "path": None, "dir": "in",
                                "type": info["type"], "enc": "num", "t": [], "v": [],
                                "const": info.get("const"),
                            }
                        )  # fmt: skip
                    continue
                sb, sp = src
                for k in self.by_block.get((plan, sb), []):
                    tr = self.tracks[k]
                    if tr.role != "port" or tr.port != sp:
                        continue
                    ik = track_key(plan, bid, "port", port, tr.path) + suffix
                    out.append(
                        self._port_trace(
                            tr,
                            ik,
                            "in",
                            t0,
                            t1,
                            since,
                            {"source": {"plan": plan, "block": sb, "port": sp}, "port": port},
                        )  # fmt: skip
                    )
        return out

    def _plan_events(
        self, plan: str, bid: str, start: float, end: float, since: int | None
    ) -> list[list[Any]]:
        out: list[list[Any]] = []
        seqs = self._ev_seq.get(plan, [])
        for i, e in enumerate(self.events.get(plan, [])):
            if e[1] not in PLAN_EVENTS:
                continue
            if since is not None:
                if seqs[i] <= since:
                    continue
            elif not start <= e[0] <= end:
                continue
            if e[1] in ("force", "hand") and e[2].get("block") != bid:
                continue
            out.append(e)
        return out

    def _adapter_events(
        self, plan: str, bid: str, start: float, end: float, since: int | None
    ) -> list[list[Any]]:
        out: list[list[Any]] = []
        seqs = self._ev_seq.get(plan, [])
        for i, e in enumerate(self.events.get(plan, [])):
            if e[1] in PLAN_EVENTS or e[2].get("block") != bid:
                continue
            if since is not None:
                if seqs[i] <= since:
                    continue
            elif not start <= e[0] <= end:
                continue
            out.append(e)
        return out

    def since(self, subject: dict[str, Any], seq: int) -> dict[str, Any]:
        """What was recorded for the block after sequence number ``seq`` (same shape as
        ``query``, rows only)."""
        return self.query(subject, 0.0, math.inf, since=seq)

    # -- management -----------------------------------------------------------------------
    def stats(self) -> dict[str, Any]:
        rows = sum(len(t.t) for t in self.tracks.values()) + sum(
            len(s.t) for s in self.states.values()
        )
        top = sorted(self.tracks.items(), key=lambda kv: -kv[1].nbytes)[:20]
        return {
            "bytes": self.size_bytes(),
            "rows": rows,
            "tracks": len(self.tracks) + len(self.states),
            "top": [{"key": k, "rows": len(t.t), "bytes": t.nbytes} for k, t in top],
            "saved": self.saved,
            "warnings": list(self.warnings),
        }

    def clear(self, subject: dict[str, Any] | None = None) -> None:
        """Forget the recording of one block, or of everything (the plans keep recording)."""
        if subject is None:
            for key in list(self.tracks):
                self._remove(key)
            self.states.clear()
            self.events.clear()
            self._ev_seq.clear()
            for hist in self.metas.values():
                del hist[:-1]
        else:
            plan, bid = str(subject["plan"]), str(subject["block"])
            for key in list(self.by_block.get((plan, bid), [])):
                self._remove(key)
            self.states.pop(f"{plan}/{bid}", None)
            evs = self.events.get(plan, [])
            seqs = self._ev_seq.get(plan, [])
            keep = [i for i, e in enumerate(evs) if e[2].get("block") != bid]
            self.events[plan] = [evs[i] for i in keep]
            self._ev_seq[plan] = [seqs[i] for i in keep]
        self._bump()
        self._touch()

    # -- persistence ----------------------------------------------------------------------
    def snapshot(self) -> Snap:
        """A copy of everything (fast: array copies), to be encoded in an executor. Pending
        values are included as rows."""
        num: dict[str, NumTrack] = {}
        text: dict[str, TextTrack] = {}
        t0 = math.inf
        for key, tr in self.tracks.items():
            if isinstance(tr, NumTrack):
                cp = NumTrack(
                    tr.plan, tr.bid, tr.role, tr.port, tr.path, tr.kind, tr.unit, tr.coarse
                )
                cp.t, cp.v = array("d", tr.t), array("d", tr.v)
                if tr.pend is not None and (not tr.t or tr.pend[1] != tr.v[-1]):
                    cp.t.append(tr.pend[0])
                    cp.v.append(tr.pend[1])
                cp.agg_t0 = tr.agg_t0
                num[key] = cp
                if cp.t:
                    t0 = min(t0, cp.t[0])
            else:
                tc = TextTrack(tr.plan, tr.bid, tr.role, tr.port, tr.path)
                tc.t, tc.v = array("d", tr.t), list(tr.v)
                text[key] = tc
                if tc.t:
                    t0 = min(t0, tc.t[0])
        states: dict[str, StateTrack] = {}
        for key, st in self.states.items():
            sc = StateTrack(st.plan, st.bid)
            sc.t, sc.v = array("d", st.t), list(st.v)
            if st.pend is not None:
                sc.t.append(st.pend[0])
                sc.v.append(json.loads(st.pend[3]))
            states[key] = sc
            if sc.t:
                t0 = min(t0, sc.t[0])
        now = self.now()
        return Snap(
            saved=now,
            t0=t0 if t0 != math.inf else now,
            seq=self.seq,
            metas={p: list(h) for p, h in self.metas.items()},
            events={p: [list(e) for e in evs] for p, evs in self.events.items()},
            num=num,
            text=text,
            state=states,
        )

    @staticmethod
    def encode(snap: Snap) -> bytes:
        """The file content (gzip, JSON, times delta-coded in deciseconds)."""

        def dts(ts: array[float]) -> list[int]:
            out, prev = [], round(snap.t0 * 10)
            for x in ts:
                n = round(x * 10)
                out.append(n - prev)
                prev = n
            return out

        num: dict[str, Any] = {}
        for key, tr in snap.num.items():
            ent: dict[str, Any] = {
                "dt": dts(tr.t),
                "v": [None if x != x else _round(x) for x in tr.v],
                "k": tr.kind,
            }
            if tr.unit:
                ent["u"] = tr.unit
            if tr.agg_t0 is not None:
                ent["agg_t0"] = tr.agg_t0
            if tr.coarse:
                ent["coarse"] = True
            num[key] = ent
        doc = {
            "format": FORMAT,
            "saved": snap.saved,
            "t0": snap.t0,
            "seq": snap.seq,
            "metas": {p: [[t, m] for t, m in h] for p, h in snap.metas.items()},
            "events": snap.events,
            "num": num,
            "text": {k: {"dt": dts(tr.t), "v": tr.v} for k, tr in snap.text.items()},
            "state": {k: {"dt": dts(st.t), "v": st.v} for k, st in snap.state.items()},
        }
        raw = json.dumps(doc, separators=(",", ":"), default=str).encode()
        return gzip.compress(raw, compresslevel=3)

    def restore(self, data: bytes) -> bool:
        """Load a file made by ``encode``; what is older than the horizon is dropped and every
        plan gets a ``restart`` event. False when the data cannot be read."""
        cb, self.on_dirty = self.on_dirty, None  # may run in an executor: no callbacks
        try:
            doc = json.loads(gzip.decompress(data))
            if doc.get("format") != FORMAT:
                return False
            self._restore(doc)
        except (OSError, ValueError, KeyError, TypeError, EOFError):
            _LOGGER.warning("debug recording cannot be read, starting empty", exc_info=True)
            return False
        finally:
            self.on_dirty = cb
        return True

    def _restore(self, doc: dict[str, Any]) -> None:
        now = self.now()
        cutoff = now - self.horizon_s
        t0 = float(doc["t0"])
        self.seq = max(self.seq, int(doc.get("seq", 0)))

        def times(dt: list[int]) -> list[float]:
            out, cur = [], round(t0 * 10)
            for d in dt:
                cur += d
                out.append(cur / 10)
            return out

        def keep_from(ts: list[float]) -> int:
            i = bisect_left(ts, cutoff)
            return max(i - 1, 0)

        for key, ent in doc.get("num", {}).items():
            plan, rest = key.split("/", 1)
            bid, tail = rest.split("#", 1)
            role, port, path = _parse_tail(tail)
            tr = NumTrack(plan, bid, role, port, path, ent.get("k", "real"), ent.get("u"),
                          bool(ent.get("coarse")))  # fmt: skip
            ts = times(ent["dt"])
            i = keep_from(ts)
            tr.t = array("d", ts[i:])
            tr.v = array("d", [NAN if x is None else float(x) for x in ent["v"][i:]])
            tr.s = array("I", [0] * len(tr.t))
            tr.agg_t0 = ent.get("agg_t0")
            if tr.t:
                self._adopt(key, tr)
        for key, ent in doc.get("text", {}).items():
            plan, rest = key.split("/", 1)
            bid, tail = rest.split("#", 1)
            role, port, path = _parse_tail(tail)
            tx = TextTrack(plan, bid, role, port, path)
            ts = times(ent["dt"])
            i = keep_from(ts)
            tx.t = array("d", ts[i:])
            tx.v = [sys.intern(x) if isinstance(x, str) else None for x in ent["v"][i:]]
            tx.s = array("I", [0] * len(tx.t))
            if tx.t:
                self._adopt(key, tx)
        for key, ent in doc.get("state", {}).items():
            plan, bid = key.split("/", 1)
            st = StateTrack(plan, bid)
            ts = times(ent["dt"])
            i = keep_from(ts)
            st.t = array("d", ts[i:])
            st.v = list(ent["v"][i:])
            st.s = array("I", [0] * len(st.t))
            st.size = [len(json.dumps(v, separators=(",", ":"))) for v in st.v]
            if st.v:
                st.last_js = json.dumps(
                    st.v[-1], sort_keys=True, default=str, separators=(",", ":")
                )
            if st.t:
                self.states[key] = st
        for plan, hist in doc.get("metas", {}).items():
            h = [(float(t), m) for t, m in hist]
            i = max(bisect_left([x[0] for x in h], cutoff) - 1, 0)
            self.metas[plan] = h[i:]
            if self.metas[plan] and self.metas[plan][-1][1] is not None:
                self.metas[plan].append((now, None))
        for plan, evs in doc.get("events", {}).items():
            kept = [e for e in evs if e[0] >= cutoff]
            self.events[plan] = kept
            self._ev_seq[plan] = [0] * len(kept)
        for plan in self.metas:
            self._event(plan, now, "restart", {})
        self.saved = float(doc.get("saved", now))

    def _adopt(self, key: str, tr: Track) -> None:
        self.tracks[key] = tr
        self.by_block.setdefault((tr.plan, tr.bid), []).append(key)
        if tr.role == "port" and tr.path is not None:
            self._leaves.setdefault((tr.plan, tr.bid, tr.port), set()).add(tr.path)


def _parse_tail(tail: str) -> tuple[str, str, str | None]:
    if tail == "!status":
        return "status", "", None
    if tail == "!error":
        return "error", "", None
    if tail.startswith("~"):
        return "field", tail[1:], None
    port, _, path = tail.partition(".")
    return "port", port, path or None
