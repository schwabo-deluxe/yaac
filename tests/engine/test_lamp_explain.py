"""``LampLogic.explain``: every claim with its state and reasons, mirroring ``step`` (FakeClock-free
pure logic: the time comes in with the events)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import lamp_core as core

T = 1_000_000.0


def light(bri: float, ct: int | None = None) -> dict[str, Any]:
    return {"on": bri > 0, "bri": bri, "mode": "ct" if ct else "bri", "ct": ct, "hs": None,
            "rgb": None}  # fmt: skip


def claim(
    source: str = "a", prio: float = 50, kind: str = "manual", scene: Any = 1, src: str = "p/m",
    ts: float | None = None, **extra: Any,
) -> dict[str, Any]:  # fmt: skip
    c: dict[str, Any] = {"src": src, "source": source, "scene": scene, "prio": prio,
                         "kind": kind, "level": {"bri": 60, "ct": 2700}}  # fmt: skip
    if ts is not None:
        c["ts"] = ts
    return {**c, **extra}


def logic() -> core.LampLogic:
    return core.LampLogic(core.Cfg(lamp="l", up_s=0, down_s=0, hand_settle=1.0))


def step(lg: core.LampLogic, t: float, claims: list[Any], state: Any = None, **kw: Any) -> core.Out:
    return lg.step(core.Ev(now=T + t, claims=claims, state=state, **kw))


def hand_change(lg: core.LampLogic, claims: list[Any], to: float = 20) -> None:
    step(lg, 0, claims)
    step(lg, 2, claims, light(60, 2700))
    step(lg, 10, claims, light(to, 2700))
    out = step(lg, 16, claims, light(to, 2700))
    assert out.hand


def view(lg: core.LampLogic, **kw: Any) -> dict[str, tuple[str, list[str]]]:
    return {
        c["source"]: (c["state"], c["reasons"])
        for c in lg.explain(kw.get("central"), kw.get("en", True))
    }


def test_win_and_lost_by_priority_and_age() -> None:
    lg = logic()
    cl = [claim("a", 50), claim("b", 30, src="p/n"), claim("c", 50, src="p/o", ts=T - 5),
          claim("d", 50, src="p/q", ts=T)]  # fmt: skip
    step(lg, 0, cl)
    v = view(lg)
    assert v["d"] == ("win", [])  # the newest of the highest priority
    assert v["b"] == ("lost", ["lower_prio"])
    assert v["a"][0] == "lost" and v["c"] == ("lost", ["older"])


def test_release_claim_without_level() -> None:
    lg = logic()
    step(lg, 0, [claim("a", 50), {"src": "p/n", "source": "e", "scene": 2, "kind": "auto",
                                  "room_empty": True}])  # fmt: skip
    v = view(lg)
    assert v["e"] == ("release", ["room_empty"]) and v["a"][0] == "win"


def test_hand_pause_suppresses_automatic_claims() -> None:
    lg = logic()
    cl = [claim("a", 50, "auto"), claim("b", 30, "auto", src="p/n")]
    hand_change(lg, cl)
    v = view(lg)
    assert v["a"] == ("suppressed", ["hand_pause", "hand_kept"])
    assert v["b"] == ("suppressed", ["hand_pause", "hand_kept"])
    # a new automatic claim that arrives after the change is paused, not kept
    new = [*cl, claim("n", 90, "auto", src="p/z")]
    step(lg, 20, new, light(20, 2700))
    assert view(lg)["n"] == ("suppressed", ["hand_pause"])


def test_a_manual_claim_is_not_paused() -> None:
    lg = logic()
    cl = [claim("a", 50, "auto")]
    hand_change(lg, cl)
    step(lg, 20, [*cl, claim("m", 60, "manual", src="p/z")], light(20, 2700))
    assert view(lg)["m"] == ("win", [])


def test_yielding_manual_claim_and_hand_open() -> None:
    lg = logic()
    cl = [claim("y", 15, "manual"), claim("a", 10, "auto", src="p/n")]  # the yielding one wins
    hand_change(lg, cl)
    v = view(lg)
    assert "yielded" in v["y"][1] and v["y"][0] == "suppressed" and "hand_kept" in v["y"][1]
    assert v["a"][0] == "suppressed"  # active at the hand change
    # an automatic claim that comes later passes the pause: the hand change overrode a yielding scene
    step(lg, 20, [*cl, claim("b", 12, "auto", src="p/z")], light(20, 2700))
    assert view(lg)["b"] == ("win", ["hand_open"])


def test_follow_claim_passes_the_pause() -> None:
    lg = logic()
    cl = [claim("a", 50, "auto")]
    hand_change(lg, cl)
    t = claim("t", 10, "time", src="p/t", follow=True)
    step(lg, 20, [*cl, t], light(20, 2700))
    assert view(lg)["t"] == ("win", ["follow"])


def test_central_lock_off_on_and_disabled() -> None:
    lg = logic()
    step(lg, 0, [claim("a", 50)])
    v = lg.explain({"lock": True, "off": True, "on": False})
    assert [(c["source"], c["state"], c["reasons"]) for c in v] == [
        ("central", "win", ["lock"]),
        ("central", "overridden", ["central_off"]),
        ("a", "overridden", ["lock"]),
    ]
    assert all(c["kind"] == "central" for c in v[:2]) and v[0]["src"] == "central"
    v = lg.explain({"off": True, "on": True})
    assert [(c["state"], c["reasons"]) for c in v] == [
        ("win", ["central_off"]), ("overridden", ["central_on"]), ("overridden", ["central_off"]),
    ]  # fmt: skip
    assert v[0]["level"] == {"bri": 0.0}
    v = lg.explain({"on": True})
    assert v[0]["state"] == "win" and v[0]["level"]["bri"] == 100.0
    assert view(lg, en=False)["a"] == ("overridden", ["disabled"])
    assert lg.explain({"lock": False}, True)[0]["state"] == "win"


def test_pseudo_claims_can_be_switched_off(monkeypatch: Any) -> None:
    lg = logic()
    step(lg, 0, [claim("a", 50)])
    monkeypatch.setattr(core, "CENTRAL_PSEUDO", False)
    assert [c["source"] for c in lg.explain({"lock": True})] == ["a"]


def test_claim_dict_shape() -> None:
    lg = logic()
    step(lg, 0, [claim("a", 50, "time", ts=T - 1, follow=True)])
    (c,) = lg.explain(None)
    assert set(c) == {"src", "source", "scene", "kind", "prio", "level", "ts", "state", "reasons",
                      "follow"}  # fmt: skip
    assert c["level"] == {"bri": 60.0, "ct": 2700} and c["ts"] == T - 1


def test_colour_list() -> None:
    assert core.colour_list({"bri": 50, "ct": 2700}) == ["ct", 2700]
    assert core.colour_list({"bri": 50, "hs": [10.0, 50.0]}) == ["hs", 10.0, 50.0]
    assert core.colour_list({"bri": 50, "rgb": [1, 2, 3]}) == ["rgb", 1, 2, 3]
    assert core.colour_list({"bri": 50, "rgbww": [1, 2, 3, 4, 5]}) == ["rgbww", 1, 2, 3, 4, 5]
    assert core.colour_list({"bri": 50}) is None and core.colour_list(None) is None
