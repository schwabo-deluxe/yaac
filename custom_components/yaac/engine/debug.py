"""Debug view: what the plan manager and the recorder know about a block, as the websocket API
(``debug_ws.py``) serves it. Pure (no Home Assistant): the plan metadata for the recorder
(``plan_meta``), the subject index, the blocks that use an entity, the neighbours of a block and
the payloads (``build_payload`` / ``build_delta``)."""

from __future__ import annotations

import json
import math
import re
from collections.abc import Callable
from datetime import timedelta
from typing import TYPE_CHECKING, Any

from ..blocks import leaf_names
from ..blocks.base import COMMON_META, get_block_class
from ..blocks.descriptions import describe
from ..blocks.inout import _In
from ..blocks.jumps import JumpIn, JumpOut
from ..blocks.refs import RefIn, RefOut
from . import calendar as cal
from .trace import PLAN_EVENTS, PlanMeta, TraceRecorder, _field_meta

if TYPE_CHECKING:
    from .manager import Manager, PlanState

FORMAT = "yaac-debug/1"
_ENTITY = re.compile(r"^[a-z_]+\.[a-z0-9_]+$")
#: params that hold a service or a match text, never an entity
_NOT_ENTITY = frozenset({"service", "match", "attribute"})
#: most event log entries in a payload
LOG_LIMIT = 500
#: outputs that are empty on purpose in most setups: the block is "invalid" without them, the view
#: says so instead of presenting them as a missing value (THERMAL_ID: ``SP_STEP`` only has a value
#: while a radiator step test forces a setpoint)
OPTIONAL_OUT: dict[str, frozenset[str]] = {"THERMAL_ID": frozenset({"SP_STEP"})}


def entity_ids(params: dict[str, Any]) -> list[str]:
    """Entity ids in the params of a block (``entity_id`` / ``entity``, comma separated lists,
    and entities inside lists and dicts of params)."""
    found: list[str] = []

    def take(v: Any, depth: int) -> None:
        if isinstance(v, str):
            for part in v.split(","):
                part = part.strip()
                if _ENTITY.match(part) and part not in found:
                    found.append(part)
        elif depth < 2 and isinstance(v, list):
            for x in v:
                take(x, depth + 1)
        elif depth < 2 and isinstance(v, dict):
            for k, x in v.items():
                if k not in _NOT_ENTITY:
                    take(x, depth + 1)

    for key, val in params.items():
        if key not in _NOT_ENTITY and ("entity" in key or key == "entities"):
            take(val, 0)
    return found


def _unit(cls: Any, params: dict[str, Any], port: str) -> str | None:
    meta = cls.meta_for(params).get(port) or COMMON_META.get(port) or {}
    unit = meta.get("unit")
    return str(unit) if unit else None


def _sheet_names(plan: Any) -> tuple[dict[str, str], str]:
    names = {str(s.get("id", "")): str(s.get("name", "")) for s in plan.sheets}
    first = str(plan.sheets[0].get("id", "")) if plan.sheets else ""
    return names, first


def plan_meta(state: PlanState, tune: str | None = None) -> PlanMeta:
    """The structure of a running plan for the recorder (JSON): blocks with their ports, types,
    units, the wire that drives each input (or its constant), the entities and sheets, and the
    recording rules of each block class. Never changed after it was made. ``tune``: the id of a
    block whose params were changed in place (the plan did not restart)."""
    rt = state.runtime
    assert rt is not None
    plan = rt.plan
    names, first = _sheet_names(plan)
    src = {(w.dst, w.dst_port): (w.src, w.src_port, w.delay) for w in plan.wires}
    blocks: dict[str, Any] = {}
    for spec in plan.blocks:
        block = rt.blocks.get(spec.id)
        if block is None:
            continue
        cls = type(block)
        ents = entity_ids(spec.params)
        ins: dict[str, Any] = {}
        hidden: dict[str, Any] = {}
        for port, ptype in block.in_ports.items():
            if port in cls.hidden_ports:
                hidden[port] = {"type": ptype.value}
                continue
            drv = src.get((spec.id, port))
            info: dict[str, Any] = {"type": ptype.value, "src": [drv[0], drv[1]] if drv else None}
            if drv is not None and drv[2]:
                info["delay"] = True
            if drv is None:
                info["const"] = rt._consts.get(spec.id, {}).get(port)
            if port in spec.neg:
                info["neg"] = True
            unit = _unit(cls, spec.params, port)
            if unit:
                info["unit"] = unit
            ins[port] = info
        outs: dict[str, Any] = {}
        for port, ptype in block.out_ports.items():
            o: dict[str, Any] = {"type": ptype.value}
            unit = _unit(cls, spec.params, port)
            if unit:
                o["unit"] = unit
            outs[port] = o
        sheet = spec.sheet or first
        entry: dict[str, Any] = {
            "type": spec.type,
            "title": str(spec.params.get("title") or ""),
            "sheet": names.get(sheet) or None,
            "entity": ents[0] if ents else None,
            "entities": ents,
            "adapter": cls.debug_kind,
            "in": ins,
            "out": outs,
            "hidden": hidden,
        }
        if cls.debug_record != "all":
            entry["record"] = cls.debug_record
        if cls.debug_coarse:
            entry["coarse"] = sorted(cls.debug_coarse)
        data_modes = dict(cls.debug_data)
        if "_central" in cls.hidden_ports and "_central" not in data_modes:
            data_modes["_central"] = "summary"  # the claims of the central bus: size and hash
        if data_modes:
            entry["data"] = data_modes
        if cls.debug_kind:
            entry["dfields"] = cls.debug_fields
        if issubclass(cls, JumpIn | JumpOut):
            entry["mark"] = str(spec.params.get("name", ""))
        if issubclass(cls, RefIn | RefOut):
            entry["ref"] = {
                "name": str(spec.params.get("name", "")),
                "dir": "pub" if issubclass(cls, RefOut) else "sub",
            }
        blocks[spec.id] = entry
    meta: PlanMeta = {
        "plan": plan.id,
        "name": plan.name or plan.id,
        "rev": plan.rev,
        "sheets": names,
        "blocks": blocks,
    }
    if tune is not None:
        meta["tune"] = tune
    return meta


# -- index ----------------------------------------------------------------------------------
def _entity_dir(cls: Any) -> str:
    return "in" if issubclass(cls, _In) else "out"


def _plan_specs(state: PlanState) -> list[Any]:
    if state.runtime is not None:
        return list(state.runtime.plan.blocks)
    return list(state.plan.blocks) if state.plan is not None else []


def entity_blocks(mgr: Manager, entity: str) -> list[dict[str, str]]:
    """Blocks of the plans whose params hold ``entity`` (inputs, outputs, lamps ...)."""
    out: list[dict[str, str]] = []
    for state in mgr.plans.values():
        for spec in _plan_specs(state):
            if entity in entity_ids(spec.params):
                cls = get_block_class(spec.type)
                out.append(
                    {
                        "plan": state.id,
                        "block": spec.id,
                        "type": spec.type,
                        "dir": _entity_dir(cls) if cls is not None else "out",
                    }
                )
    return out


def subject_index(mgr: Manager, rec: TraceRecorder | None = None) -> dict[str, Any]:
    """Everything the subject picker offers: plans with their blocks, entities with the blocks
    that use them, and recorded blocks that are gone from the plans."""
    plans: list[dict[str, Any]] = []
    entities: dict[str, list[dict[str, str]]] = {}
    present: set[tuple[str, str]] = set()
    for state in mgr.plans.values():
        rt = state.runtime
        plan = rt.plan if rt is not None else state.plan
        if plan is None:
            continue
        names, first = _sheet_names(plan)
        blocks: list[dict[str, Any]] = []
        for spec in _plan_specs(state):
            cls = get_block_class(spec.type)
            ents = entity_ids(spec.params)
            st = rt.status.get(spec.id) if rt is not None else None
            blocks.append(
                {
                    "block": spec.id,
                    "type": spec.type,
                    "title": str(spec.params.get("title") or ""),
                    "sheet": names.get(spec.sheet or first) or None,
                    "entity": ents[0] if ents else None,
                    "adapter": cls.debug_kind if cls is not None else None,
                    "status": st if st in ("ok", "invalid", "error") else None,
                }
            )
            present.add((state.id, spec.id))
            for e in ents:
                entities.setdefault(e, []).append(
                    {
                        "plan": state.id,
                        "block": spec.id,
                        "type": spec.type,
                        "dir": _entity_dir(cls) if cls is not None else "out",
                    }
                )
        plans.append(
            {
                "plan": state.id,
                "name": str(state.data.get("name") or state.id),
                "running": rt is not None,
                "blocks": blocks,
            }
        )
    gone: list[dict[str, str]] = []
    if rec is not None:
        for plan_id, bid in sorted(rec.by_block):
            if (plan_id, bid) not in present:
                bm = rec.block_meta(plan_id, bid) or {}
                gone.append(
                    {
                        "plan": plan_id,
                        "block": bid,
                        "type": str(bm.get("type", "")),
                        "title": str(bm.get("title") or bid),
                    }
                )
    return {"plans": plans, "entities": entities, "recorded_only": gone}


# -- neighbours -----------------------------------------------------------------------------
def _ref(meta: PlanMeta, plan: str, bid: str, port: str, lang: str = "") -> dict[str, str]:
    b = meta["blocks"].get(bid, {})
    ref = {
        "plan": plan,
        "block": bid,
        "port": port,
        "title": str(b.get("title") or bid),
        "type": str(b.get("type", "")),
    }
    if not b.get("title") and lang:
        # without a title a block shows what it is: its jump / reference mark, else the type name
        shown = str(b.get("mark") or (b.get("ref") or {}).get("name") or "")
        if not shown and ref["type"] and not ref["type"].startswith("USER:"):
            shown = describe(ref["type"], [], lang)[0]
        if shown:
            ref["tname"] = shown
    name = leaf_names.display_port_name(ref["type"], port, lang) if lang else None
    if name:
        ref["pname"] = name
    return ref


def neighbours(
    mgr: Manager, meta: PlanMeta | None, plan: str, bid: str, lang: str = ""
) -> dict[str, Any]:
    """Blocks wired to ``bid`` (upstream per input, downstream per output), blocks linked over the
    central bus (``dir`` is what the listed block is: its ``source`` or ``target``) and the
    page references with the same name (the other side)."""
    ins: list[dict[str, Any]] = []
    outs: list[dict[str, Any]] = []
    links: list[dict[str, Any]] = []
    refs: list[dict[str, Any]] = []
    bm = meta["blocks"].get(bid) if meta is not None else None
    if meta is not None and bm is not None:
        for port, info in bm["in"].items():
            ent: dict[str, Any] = {
                "port": port,
                "from": (
                    _ref(meta, plan, info["src"][0], info["src"][1], lang) if info["src"] else None
                ),
            }
            pname = (
                leaf_names.display_port_name(str(bm.get("type", "")), port, lang) if lang else None
            )
            if pname:
                ent["pname"] = pname
            if not info["src"]:
                ent["const"] = info.get("const")
            ins.append(ent)
        for port in bm["out"]:
            to = [
                _ref(meta, plan, b, p, lang)
                for b, ob in meta["blocks"].items()
                for p, info in ob["in"].items()
                if info["src"] == [bid, port]
            ]
            out_ent: dict[str, Any] = {"port": port, "to": to}
            pname = (
                leaf_names.display_port_name(str(bm.get("type", "")), port, lang) if lang else None
            )
            if pname:
                out_ent["pname"] = pname
            outs.append(out_ent)
    hub = mgr.central_hub
    title_of = hub._central_name
    for ckey, (domain, targets) in hub._configured_all().items():
        if (plan, bid) in targets:
            links.append(
                {
                    "plan": ckey[0],
                    "block": ckey[1],
                    "title": title_of(ckey),
                    "domain": domain,
                    "dir": "source",
                }
            )
        if ckey == (plan, bid):
            links += [
                {
                    "plan": t[0],
                    "block": t[1],
                    "title": title_of(t),
                    "domain": domain,
                    "dir": "target",
                }
                for t in targets
            ]
    mine = (bm or {}).get("ref")
    if mine:
        for r in mgr.refs():
            if r["name"] == mine["name"] and (r["dir"] == "out") != (mine["dir"] == "pub"):
                refs.append(
                    {
                        "name": r["name"],
                        "plan": r["plan_id"],
                        "block": r["block_id"],
                        "dir": "pub" if r["dir"] == "out" else "sub",
                    }
                )
    return {"in": ins, "out": outs, "links": links, "refs": refs}


# -- display names ------------------------------------------------------------------------------
def annotate_block(
    b: dict[str, Any],
    lang: str,
    type_of: Callable[[str, str], str | None] | None = None,
) -> None:
    """Add the display data of the ports to a block trace (in place).

    Every track may get ``name`` (full name of the port), ``lname`` (name of the leaf of a DATA
    port), ``unit`` / ``fmt`` (unit or special format known for it) and ``vmap`` (labels of its
    text codes). Display only; a track without a name shows its raw name."""
    typ = str(b.get("type") or "")
    plan = str(b.get("plan") or "")
    fields = (b.get("adapter") or {}).get("fields") or []
    # the units of an adapter (``links`` of ``links.hand``): ``hand_links`` is the ``hand`` of it
    units = sorted(
        {str(f["port"]).split(".", 1)[0] for f in fields if "." in str(f.get("port"))},
        key=len,
        reverse=True,
    )
    for tr in [*b["ports"], *fields]:
        _annotate_track(tr, typ, plan, lang, type_of, units)


def _optional_outputs(typ: str) -> frozenset[str]:
    cls = get_block_class(typ)
    ignored = cls.status_ignore if cls is not None else frozenset()
    return OPTIONAL_OUT.get(typ, frozenset()) | ignored


def _annotate_track(
    tr: dict[str, Any],
    typ: str,
    plan: str,
    lang: str,
    type_of: Callable[[str, str], str | None] | None,
    units: list[str] | None = None,
) -> None:
    port, path = str(tr.get("port") or ""), tr.get("path")
    # an input shows the rows of the driving output: its leaves are named by this block's port
    # first, then by the block that drives it
    owners = [(typ, port)]
    src = tr.get("source")
    if src and type_of is not None:
        st = type_of(str(src.get("plan") or plan), str(src.get("block") or ""))
        if st:
            owners.append((st, str(src.get("port") or "")))
    name = leaf_names.display_port_name(typ, port, lang)
    if name:
        tr["name"] = name
    if tr.get("dir") == "out" and not path and port in _optional_outputs(typ):
        tr["optional"] = True
    if lang and not path and not tr.get("meta"):
        text = describe(typ, [port], lang)[2].get(port)
        if text:
            tr["desc"] = text
    if not tr.get("unit") and not path and tr.get("dir") == "in":
        cls = get_block_class(typ)
        unit = _unit(cls, {}, port) if cls is not None else None
        if unit:
            tr["unit"] = unit
    fmt: str | None = None
    for ot, op in owners:
        lpath = str(path) if path else ""
        if path:
            if "lname" not in tr:
                ln = leaf_names.leaf_name(ot, op, lpath, lang)
                if ln is None:
                    # ``hand_links`` of a unit ``links``: the name of ``hand`` (view adds the unit)
                    for u in units or []:
                        tail = f"_{u}"
                        if lpath.endswith(tail) and len(lpath) > len(tail):
                            base = lpath[: -len(tail)]
                            ln = leaf_names.leaf_name(ot, op, base, lang)
                            if ln:
                                tr["lunit"] = u
                                lpath = base
                                break
                if ln:
                    tr["lname"] = ln
            fmt = fmt or leaf_names.leaf_format(ot, op, lpath)
        else:
            fmt = fmt or leaf_names.port_format(ot, op)
        if "vmap" not in tr:
            vm = leaf_names.value_labels(ot, op, (lpath if path else None), lang)
            if vm:
                tr["vmap"] = vm
    if fmt:
        if fmt in leaf_names.SPECIAL_FORMATS:
            tr["fmt"] = fmt
        elif not tr.get("unit"):
            tr["unit"] = fmt


# -- adapters -----------------------------------------------------------------------------------
def current_adapter(mgr: Manager, plan: str, bid: str, lang: str = "en") -> dict[str, Any] | None:
    """A fresh adapter state of a running block (rendered), None without adapter or runtime.
    The queued events of the block are left alone."""
    state = mgr.plans.get(plan)
    rt = state.runtime if state is not None else None
    block = rt.blocks.get(bid) if rt is not None else None
    if rt is None or block is None or bid in rt.off or type(block).debug_kind is None:
        return None
    try:
        sample = block.debug_sample(drain=False)
    except Exception:  # noqa: BLE001 - a debug view must not fail the request
        return None
    if sample is None:
        return None
    cur = {**sample.get("state", {}), **(sample.get("current") or {})}
    return type(block).debug_render(cur, lang)


def _adapter_view(
    mgr: Manager, rec: TraceRecorder, plan: str, bid: str, adapter: dict[str, Any], lang: str
) -> None:
    """Complete an adapter trace of the recorder: field meta, rendered states, current."""
    bm = rec.block_meta(plan, bid) or {}
    dfields = bm.get("dfields") or {}
    cls = get_block_class(bm.get("type", ""))
    for f in adapter["fields"]:
        fm = _field_meta(dfields, f["port"])
        f["meta"] = {
            "kind": fm.get("kind", "line"),
            "group": fm.get("group", f["port"]),
            "label": fm.get("label", f["port"]),
            **({"unit": fm["unit"]} if fm.get("unit") else {}),
        }
        if fm.get("kind") == "colour":
            f["enc"] = "text"
    if cls is not None:
        adapter["state"]["v"] = [cls.debug_render(s, lang) for s in adapter["state"]["v"]]
    adapter["current"] = current_adapter(mgr, plan, bid, lang)


def _attach_sources(b: dict[str, Any], sources: dict[str, Any]) -> None:
    """The tracks that hold the owner of a lamp (``plan/block:scene``) or a text with it get the
    titles of the claiming blocks, so the view shows names instead of ids."""
    for tr in [*b["ports"], *b["adapter"]["fields"]]:
        port, path = tr.get("port"), tr.get("path")
        if (
            (not path and port in ("owner", "OWNER", "WHY", "why"))
            or (port == "STATUS" and path == "owner")
            or (port == "LEARN" and path == "src")
        ):
            tr["sources"] = sources


def _claim_sources(mgr: Manager, plan: str, nb: dict[str, Any]) -> dict[str, Any]:
    """Titles (and scene names) of the blocks that claim a lamp: the owner ``plan/block:scene``
    of a lamp is shown by them instead of the ids."""
    out: dict[str, Any] = {}
    for link in nb.get("links", []):
        if link.get("dir") != "source":
            continue
        entry: dict[str, Any] = {"title": link.get("title") or link["block"]}
        cur = current_adapter(mgr, link["plan"], link["block"])
        scenes = (cur or {}).get("scenes")
        if isinstance(scenes, dict):
            entry["scenes"] = {
                str(k): str(v.get("name", "")) for k, v in scenes.items() if isinstance(v, dict)
            }
        out[f"{link['plan']}/{link['block']}"] = entry
    return out


# -- payloads ---------------------------------------------------------------------------------
MAX_SUBJECT_BLOCKS = 6


def subject_blocks(mgr: Manager, subject: dict[str, Any]) -> list[tuple[str, str]]:
    kind = subject.get("kind")
    if kind == "entity":
        return [(b["plan"], b["block"]) for b in entity_blocks(mgr, str(subject["entity"]))]
    if kind == "blocks":
        seen: list[tuple[str, str]] = []
        for it in subject.get("items", []):
            pair = (str(it["plan"]), str(it["block"]))
            if pair not in seen:
                seen.append(pair)
        return seen[:MAX_SUBJECT_BLOCKS]
    return [(str(subject["plan"]), str(subject["block"]))]


def _block_log(mgr: Manager, subject: dict[str, Any], **kw: Any) -> list[dict[str, Any]]:
    """Event log entries of the blocks of a ``block`` / ``blocks`` subject."""
    limit = int(kw.pop("limit", LOG_LIMIT * 4))
    out: list[dict[str, Any]] = []
    for plan, bid in subject_blocks(mgr, subject):
        out += [e for e in mgr.log.query(plan=plan, limit=limit, **kw) if e.get("block") == bid]
    out.sort(key=lambda e: e["ts"])
    return out


def _sun(start: float, end: float) -> list[list[float | None]]:
    out: list[list[float | None]] = []
    day = cal.local(start).date()
    last = cal.local(end).date()
    while day <= last:
        out.append(list(cal.sun_events(day, cal.SITE.lat, cal.SITE.lon)))
        day += timedelta(days=1)
    return out


def _merge_events(*lists: list[list[Any]]) -> list[list[Any]]:
    seen: set[str] = set()
    out: list[list[Any]] = []
    for lst in lists:
        for e in lst:
            sig = json.dumps(e, sort_keys=True, default=str)
            if sig not in seen:
                seen.add(sig)
                out.append(e)
    out.sort(key=lambda e: e[0])
    return out


def build_payload(
    mgr: Manager,
    rec: TraceRecorder,
    subject: dict[str, Any],
    start: float | None = None,
    end: float | None = None,
    lang: str = "en",
    ports: list[str] | None = None,
) -> dict[str, Any]:
    """``DebugPayload`` (see ``debug_ws.py``) of a subject over ``[start, end]``."""
    now = rec.now()
    end = now if end is None else end
    start = end - rec.horizon_s if start is None else start
    blocks: list[dict[str, Any]] = []
    events: list[list[Any]] = []
    for plan, bid in subject_blocks(mgr, subject):
        res = rec.query({"plan": plan, "block": bid}, start, end, ports)
        b = res["block"]
        meta = rec.plan_meta(plan) or rec._last_meta(plan)
        b["neighbours"] = neighbours(mgr, meta, plan, bid, lang)
        if b["adapter"] is not None:
            _adapter_view(mgr, rec, plan, bid, b["adapter"], lang)
            b["adapter"]["sources"] = _claim_sources(mgr, plan, b["neighbours"])
        annotate_block(b, lang, lambda p, x: (rec.block_meta(p, x) or {}).get("type"))
        if b["adapter"] is not None and b["adapter"].get("sources"):
            _attach_sources(b, b["adapter"]["sources"])
        blocks.append(b)
        events = _merge_events(events, res["events"])
    return {
        "format": FORMAT,
        "now": now,
        "start": start,
        "end": end,
        "seq": rec.seq,
        "subject": subject,
        "blocks": blocks,
        "events": events,
        "sun": _sun(start, end),
    }


def meta_view(payload_block: dict[str, Any]) -> dict[str, Any]:
    """A block trace without rows (the ``meta`` message after a rewire)."""
    b = json.loads(json.dumps(payload_block, default=str))
    for p in b["ports"]:
        p["t"], p["v"] = [], []
    for c in ("status", "errors"):
        b[c] = {"t": [], "v": []}
    ad = b.get("adapter")
    if ad:
        for f in ad["fields"]:
            f["t"], f["v"] = [], []
        ad["state"] = {"t": [], "v": []}
        ad["events"] = []
    return b  # type: ignore[no-any-return]


def delta_empty(delta: dict[str, Any]) -> bool:
    """A delta without a row, an event or an adapter change (only worth sending when the fresh
    ``current`` of an adapter changed)."""
    if delta["events"]:
        return False
    for b in delta["blocks"]:
        if b["ports"] or b["status"]["t"] or b["errors"]["t"]:
            return False
        ad = b["adapter"]
        if ad is not None and (ad["fields"] or ad["state"]["t"] or ad["events"]):
            return False
    return True


def build_delta(
    mgr: Manager,
    rec: TraceRecorder,
    subject: dict[str, Any],
    seq: int,
    lang: str = "en",
    blocks_of: list[tuple[str, str]] | None = None,
    currents: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """The rows recorded after ``seq`` for the subject (``delta`` message of the subscription),
    with the fresh ``current`` of adapter blocks (``currents``: already computed, by
    ``plan/block``; ``blocks_of``: the blocks of the subject, already resolved)."""
    blocks: list[dict[str, Any]] = []
    events: list[list[Any]] = []
    for plan, bid in blocks_of if blocks_of is not None else subject_blocks(mgr, subject):
        res = rec.since({"plan": plan, "block": bid}, seq)
        b = res["block"]
        entry: dict[str, Any] = {
            "plan": plan,
            "block": bid,
            "ports": [{"key": p["key"], "t": p["t"], "v": p["v"]} for p in b["ports"] if p["t"]],
            "status": b["status"],
            "errors": b["errors"],
            "adapter": None,
        }
        ad = b["adapter"]
        if ad is not None:
            entry["adapter"] = {
                "fields": [
                    {"key": f["key"], "t": f["t"], "v": f["v"]} for f in ad["fields"] if f["t"]
                ],
                "state": {"t": ad["state"]["t"], "v": ad["state"]["v"]},
                "events": ad["events"],
                "current": (
                    currents[f"{plan}/{bid}"]
                    if currents is not None and f"{plan}/{bid}" in currents
                    else current_adapter(mgr, plan, bid, lang)
                ),
            }
            cls = get_block_class((rec.block_meta(plan, bid) or {}).get("type", ""))
            if cls is not None:
                entry["adapter"]["state"]["v"] = [
                    cls.debug_render(s, lang) for s in ad["state"]["v"]
                ]
        blocks.append(entry)
        events = _merge_events(events, res["events"])
    return {"delta": True, "seq": rec.seq, "now": rec.now(), "blocks": blocks, "events": events}


def export_payload(
    mgr: Manager,
    rec: TraceRecorder,
    subject: dict[str, Any],
    lang: str,
    version: str,
) -> dict[str, Any]:
    """The full 24 h payload plus what is needed to read it elsewhere: the plan metas, the event
    log entries of the subject and the time and version of the export."""
    payload = build_payload(mgr, rec, subject, lang=lang)
    plans = {p for p, _ in subject_blocks(mgr, subject)}
    payload["exported"] = rec.now()
    payload["version"] = version
    payload["metas"] = {p: [[t, m] for t, m in rec.metas.get(p, [])] for p in sorted(plans)}
    payload["log"] = [
        e
        for e in (
            mgr.log.query(kind=None, entity=str(subject["entity"]), limit=LOG_LIMIT)
            if subject.get("kind") == "entity"
            else _block_log(mgr, subject)
        )
    ]
    return payload


def finite(x: float) -> bool:
    return math.isfinite(x)


__all__ = [
    "PLAN_EVENTS",
    "build_delta",
    "build_payload",
    "current_adapter",
    "entity_blocks",
    "entity_ids",
    "export_payload",
    "meta_view",
    "neighbours",
    "plan_meta",
    "subject_blocks",
    "subject_index",
]
