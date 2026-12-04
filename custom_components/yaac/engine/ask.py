"""Questions with buttons (block ASK) through the Companion app or Home Assistant repairs.

HA-free. A question goes out on one or both channels (``channel`` param):

* ``push``: a notification with action buttons (``data.actions``), sent with each notify
  action of the block (``notify.mobile_app_<phone>``). Every button carries an action id of
  the form ``YAAC:<plan>:<block>:<nonce>:<BUTTON>``: the nonce is new for every question, so a
  tap on an older notification of the same block is not taken for the current question. The
  Home Assistant adapter listens for the bus event ``mobile_app_notification_action`` and hands
  every action id that starts with ``action_prefix(plan, block)`` to the manager, which feeds
  the answer to the block (``Runtime.deliver``). All notifications of a block share one tag
  (``tag`` param, else ``yaac_<plan>_<block>``): a new question replaces the one before on the
  phone, and ``clear_notification`` with that tag removes it when the question ends.
* ``repair``: a fixable issue in Settings → Repairs (``issue_id(plan, block)``); its fix flow
  offers the buttons and answers the same way. The issue is removed when the question ends
  and survives a restart of Home Assistant (the block's open question is retained).

With both channels the first answer anywhere counts; the other channel is cleared.
"""

from __future__ import annotations

import math
import re
from typing import Any

#: first part of every action id of an ASK block
PREFIX = "YAAC"
#: answer keys in button order; the output port of each is the key in upper case
BUTTONS = ("yes", "no", "alt", "alt2", "alt3")
#: label params of the buttons (empty ``alt``, ``alt2``, ``alt3`` = button not shown)
LABELS = {
    "yes": "yes_label",
    "no": "no_label",
    "alt": "alt_label",
    "alt2": "alt2_label",
    "alt3": "alt3_label",
}
#: where a question is asked
CHANNELS = ("push", "repair", "both")
#: the bus event the Companion app fires for a tapped notification button
EVENT = "mobile_app_notification_action"
#: message of the call that removes a notification (Companion app)
CLEAR = "clear_notification"
#: longest timeout (7 days)
MAX_TIMEOUT = 7 * 86400.0
#: timeout of ``timeout_s`` -1 (automatic) when the question goes to the phone
AUTO_TIMEOUT = 1800.0
#: first part of the repair issue ids of ASK blocks
ISSUE_PREFIX = "ask_"
#: why no notification goes out in dev mode (the repair channel works there)
DEV_BLOCKED = "blocked (dev mode: no phone notifications, use the repair channel)"

_SERVICE = re.compile(r"notify\.[a-z0-9_]+")
_TAG = re.compile(r"[A-Za-z0-9_.-]{1,64}")


def channel(params: dict[str, Any]) -> str:
    value = str(params.get("channel") or "push")
    return value if value in CHANNELS else "push"


def uses_push(params: dict[str, Any]) -> bool:
    return channel(params) in ("push", "both")


def uses_repair(params: dict[str, Any]) -> bool:
    return channel(params) in ("repair", "both")


def services(params: dict[str, Any]) -> list[str]:
    """The notify actions of the block: ``service`` split at commas, semicolons or spaces,
    without duplicates (order kept)."""
    raw = str(params.get("service") or "")
    out: list[str] = []
    for part in re.split(r"[\s,;]+", raw):
        name = part.strip()
        if name and name not in out:
            out.append(name)
    return out


def buttons(params: dict[str, Any]) -> list[tuple[str, str]]:
    """``(key, label)`` of the buttons shown: yes, no and each alt button whose label is set."""
    out: list[tuple[str, str]] = []
    for key in BUTTONS:
        label = str(params.get(LABELS[key]) or "").strip()
        if key.startswith("alt") and not label:
            continue
        out.append((key, label or key.capitalize()))
    return out


def button_of(value: Any, params: dict[str, Any]) -> str:
    """The answer key a simulated answer ``value`` means (``yes``, ``YES``, the button label);
    ValueError when it is none of the buttons shown."""
    text = str(value if value is not None else "").strip()
    for key, label in buttons(params):
        if text.lower() == key or text == label:
            return key
    keys = ", ".join(k for k, _ in buttons(params))
    raise ValueError(f"answer must be one of {keys}")


def timeout(params: dict[str, Any]) -> float:
    """Seconds a question waits for an answer (0 = until answered or withdrawn). -1 (or any
    negative value) is automatic: ``AUTO_TIMEOUT`` with the push channel, none with repairs
    only."""
    try:
        value = float(params.get("timeout_s", -1))
    except (TypeError, ValueError):
        value = -1.0
    if not math.isfinite(value):
        return 0.0
    if value < 0:
        return AUTO_TIMEOUT if uses_push(params) else 0.0
    return min(value, MAX_TIMEOUT)


def action_prefix(plan_id: str, block_id: str) -> str:
    """Start of the action ids of one block: the adapter routes by it."""
    return f"{PREFIX}:{plan_id}:{block_id}:"


def action_id(plan_id: str, block_id: str, nonce: str, key: str) -> str:
    return f"{action_prefix(plan_id, block_id)}{nonce}:{key.upper()}"


def parse_action(action: Any, prefix: str) -> tuple[str, str] | None:
    """``(nonce, key)`` of an action id of the block with ``prefix`` (None: not one of its)."""
    if not isinstance(action, str) or not action.startswith(prefix):
        return None
    nonce, sep, key = action[len(prefix) :].rpartition(":")
    key = key.lower()
    if not sep or not nonce or key not in BUTTONS:
        return None
    return nonce, key


def _safe(text: str) -> str:
    return re.sub(r"[^A-Za-z0-9_.-]", "_", text)


def tag(params: dict[str, Any], plan_id: str, block_id: str) -> str:
    """Tag of the block's notifications (own ``tag`` or one per plan and block)."""
    own = str(params.get("tag") or "").strip()
    if own:
        return own
    return _safe(f"yaac_{plan_id}_{block_id}")[:64]


def issue_id(plan_id: str, block_id: str) -> str:
    """Id of the repair issue of one block (one per plan and block)."""
    return f"{ISSUE_PREFIX}{_safe(plan_id)}__{_safe(block_id)}"


def title(params: dict[str, Any]) -> str:
    return str(params.get("title") or "").strip()


def message(params: dict[str, Any]) -> str:
    return str(params.get("message") or "").strip()


def ask_data(params: dict[str, Any], plan_id: str, block_id: str, nonce: str) -> dict[str, Any]:
    """Data of the notify action that asks the question."""
    data: dict[str, Any] = {"message": message(params)}
    if title(params):
        data["title"] = title(params)
    data["data"] = {
        "tag": tag(params, plan_id, block_id),
        "actions": [
            {"action": action_id(plan_id, block_id, nonce, key), "title": label}
            for key, label in buttons(params)
        ],
    }
    return data


def clear_data(params: dict[str, Any], plan_id: str, block_id: str) -> dict[str, Any]:
    """Data of the notify action that removes the question from the phone."""
    return {"message": CLEAR, "data": {"tag": tag(params, plan_id, block_id)}}


def issue(params: dict[str, Any], nonce: str) -> dict[str, Any]:
    """What the repair issue of a question shows and answers with."""
    return {
        "title": title(params),
        "message": message(params),
        "buttons": [list(b) for b in buttons(params)],
        "nonce": nonce,
    }


def missing(params: dict[str, Any]) -> str | None:
    """What a question still needs before it can be sent (None: complete)."""
    if uses_push(params) and not services(params):
        return "no notify service set"
    if not message(params):
        return "no message set"
    return None


def check_params(params: dict[str, Any]) -> list[str]:
    """Errors of the params (an empty service or message is no error: nothing is sent)."""
    errors = [
        f"service must be a notify action (notify.<name>): {name!r}"
        for name in services(params)
        if not _SERVICE.fullmatch(name)
    ]
    if str(params.get("channel") or "push") not in CHANNELS:
        errors.append(f"channel must be one of {', '.join(CHANNELS)}")
    raw = params.get("timeout_s")
    if raw not in (None, "") and (
        isinstance(raw, bool)
        or not isinstance(raw, int | float)
        or not math.isfinite(raw)
        or not -1 <= raw <= MAX_TIMEOUT
    ):
        errors.append(f"timeout_s must be a number -1..{int(MAX_TIMEOUT)}")
    own = str(params.get("tag") or "").strip()
    if own and not _TAG.fullmatch(own):
        errors.append("tag: 1–64 letters, digits, _ . or -")
    labels = [label for _, label in buttons(params)]
    if len(set(labels)) != len(labels):
        errors.append("the button labels must differ")
    return errors
