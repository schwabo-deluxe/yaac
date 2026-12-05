"""ASK: a question with buttons on the phone or in Home Assistant repairs. No homeassistant.

The block decides when a question is asked, withdrawn or times out; it does no I/O itself.
The manager sets ``asker`` (``asker(op, nonce)`` with op ``ask`` or ``clear``), asks through
the I/O adapter (notification and/or repair issue, ``engine/ask.py``) and feeds the chosen
button back with ``Runtime.deliver`` (``{"answer": {"nonce": n, "button": key}}``); a failed
send comes back as ``{"error": text}``. A simulation records the questions and takes answers by
hand (``Simulation.answer``).
"""

from __future__ import annotations

import secrets
from collections.abc import Callable
from typing import Any, ClassVar

from ..engine import ask
from ..engine.calendar import wall
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
#: a deadline this close counts as reached (a timer may fire a bit early)
_EPS = 1e-3
#: what ANSWER shows after a question ended without a button
ENDINGS = ("timeout", "cancel")


@register("ASK", "io", "ASK")
class Ask(Block):
    """Asks a question with buttons, YES/NO/ALT/ALT2/ALT3 pulse with the answer."""

    handles_invalid = True
    soft_error = True
    #: an open question survives a restart: a tap after it still counts
    retain = True
    inputs = {"TRIG": B, "EN": B, "CANCEL": B, "MSG": PortType.TEXT}
    input_defaults = {"EN": True, "CANCEL": False}
    outputs = {
        "YES": B,
        "NO": B,
        "ALT": B,
        "ALT2": B,
        "ALT3": B,
        "TIMEOUT": B,
        "OPEN": B,
        "ANSWER": PortType.TEXT,
    }
    optional_outputs = {"ALT": "alt_label", "ALT2": "alt2_label", "ALT3": "alt3_label"}
    params: ClassVar[dict[str, Any]] = {
        "channel": "push",
        "service": "",
        "title": "",
        "message": "",
        "yes_label": "Yes",
        "no_label": "No",
        "alt_label": "",
        "alt2_label": "",
        "alt3_label": "",
        "timeout_s": -1.0,
        "tag": "",
        "clear": True,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "channel": {
            "options": list(ask.CHANNELS),
            "desc": "push = phone, repair = Settings → Repairs",
        },
        "service": {"desc": "notify action(s), comma-separated"},
        "message": {"desc": "the question (MSG replaces it when wired and not empty)"},
        "timeout_s": {
            "unit": "s",
            "min": -1,
            "max": ask.MAX_TIMEOUT,
            "desc": "-1 = automatic (30 min with push), 0 = no timeout",
        },
        "alt_label": {"desc": "third button, empty = none"},
        "alt2_label": {"desc": "fourth button, empty = none"},
        "alt3_label": {"desc": "fifth button, empty = none"},
        "tag": {"desc": "notification tag, empty = automatic"},
        "clear": {"desc": "remove the phone notification when the question ends"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: set by the manager (live) or the simulation: ``asker(op, nonce)``
        self.asker: Callable[[str, str], None] | None = None
        self.open = False
        #: id of the open (or last) question; part of its action ids
        self.nonce = ""
        #: epoch seconds when the open question times out (None: never)
        self.deadline: float | None = None
        #: ANSWER: yes/no/alt/alt2/alt3/timeout/cancel of the last ended question ("" = none)
        self.answer = ""
        self.asked = 0
        #: question text taken from MSG when the open (or last) question was asked ("" = message)
        self.msg = ""
        #: a chosen button waiting for the next execution
        self.pending = ""
        self.fault: str | None = None
        self._trig: bool | None = None
        #: a trigger (rising edge, or TRIG already true at the plan start) not asked yet:
        #: waits while the question is not allowed and after a withdrawal while TRIG stays true
        self._want = False

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        return ask.check_params({**cls.params, **params})

    @property
    def qp(self) -> dict[str, Any]:
        """Params of the open (or next) question: ``message`` is the text MSG had when it was
        asked, else the static param."""
        return {**self.p, "message": self.msg} if self.msg else dict(self.p)

    def _now(self) -> float:
        return wall(self.clock) if self.clock is not None else 0.0

    def _send(self, op: str) -> None:
        if self.asker is not None:
            self.asker(op, self.nonce)

    def _end(self, answer: str) -> None:
        """The question is over: the adapter removes it from every channel."""
        self.open, self.deadline, self.answer = False, None, answer
        self._send("clear")

    def accept(self, result: Any) -> None:
        """A chosen button (only the first one for the open question counts) or a send error."""
        if not isinstance(result, dict):
            return
        if "error" in result:
            self.fault = str(result["error"]) if result["error"] else None
        got = result.get("answer")
        if not isinstance(got, dict) or not self.open or self.pending:
            return
        keys = {k for k, _ in ask.buttons(self.p)}
        if got.get("nonce") == self.nonce and got.get("button") in keys:
            self.pending = str(got["button"])

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self._now()
        trig = bool(inp.get("TRIG"))
        # a rising edge, or TRIG already true at the plan start with no question open (an open
        # one survives the restart and is not asked a second time)
        rising = trig and (self._trig is False or (self._trig is None and not self.open))
        self._trig = trig
        if not trig:
            self._want = False
        elif rising:
            self._want = True
        allowed = bool(inp.get("EN")) and not inp.get("CANCEL")
        pulse = ""
        if self.open and self.pending:
            pulse = self.pending
            self._end(pulse)
        self.pending = ""
        if self.open and self.deadline is not None and now >= self.deadline - _EPS:
            pulse = "timeout"
            self._end(pulse)
        if self.open and not allowed:
            # withdrawn = no answer: while TRIG stays true the question comes again as soon
            # as it is allowed (a learner would otherwise keep a question nobody ever asks)
            self._end("cancel")
            self._want = trig
        if self._want and allowed:
            self._want = False
            # a new question; one still open is replaced (same tag/issue), its answers no
            # longer count and its timeout starts again
            self.nonce = secrets.token_hex(4)
            text = inp.get("MSG")
            self.msg = text.strip() if isinstance(text, str) else ""
            self.open, self.fault = True, None
            self.asked += 1
            wait = ask.timeout(self.p)
            self.deadline = now + wait if wait > 0 else None
            self._send("ask")
        if pulse:
            self.schedule(0.0)  # the pulse lasts one evaluation
        elif self.open and self.deadline is not None:
            self.schedule(max(self.deadline - now, 0.0))
        out: Outputs = {
            "YES": pulse == "yes",
            "NO": pulse == "no",
            "TIMEOUT": pulse == "timeout",
            "OPEN": self.open,
            "ANSWER": self.answer,
        }
        for port in ("ALT", "ALT2", "ALT3"):
            if port in self.out_ports:
                out[port] = pulse == port.lower()
        return out

    def error(self) -> str | None:
        return self.fault

    def timer(self) -> float | None:
        return ask.timeout(self.p) if self.open and self.deadline is not None else None

    def get_state(self) -> Any:
        return {
            "open": self.open,
            "nonce": self.nonce,
            "deadline": self.deadline,
            "answer": self.answer,
            "asked": self.asked,
            "msg": self.msg if self.open else "",
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        self.open = state.get("open") is True and bool(state.get("nonce"))
        self.nonce = str(state.get("nonce") or "") if self.open else ""
        deadline = state.get("deadline")
        self.deadline = (
            float(deadline)
            if self.open and isinstance(deadline, int | float) and not isinstance(deadline, bool)
            else None
        )
        answer = state.get("answer")
        self.answer = answer if answer in (*ask.BUTTONS, *ENDINGS) else ""
        msg = state.get("msg")
        self.msg = msg if self.open and isinstance(msg, str) else ""
        asked = state.get("asked")
        self.asked = asked if isinstance(asked, int) and not isinstance(asked, bool) else 0
