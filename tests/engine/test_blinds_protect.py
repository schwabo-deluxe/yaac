"""BLINDS: frost, rain and icing protection, the position in wind, the simple mode (a manual
position lasts until the end of the day), the central FROST / RAIN states and the window types
(FakeClock, no HA). With nothing of it set the block behaves as before."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import cfg_schemas as cs
from custom_components.yaac.blocks.blind import Blinds
from custom_components.yaac.blocks.blind_texts import texts_for
from custom_components.yaac.engine.clock import FakeClock

from .test_blinds import CFG, FACADE, blinds, env, run
from .test_blinds_hold import ONE, Room
from .test_builtin_snippets import at, berlin  # noqa: F401 - fixture

TX = texts_for("en")


class CRoom(Room):
    """A Room whose block also gets the central bus value (``central``) and the facade."""

    def __init__(self, blk: Blinds, clock: FakeClock, cfg: dict[str, Any] | None = None) -> None:
        super().__init__(blk, clock, cfg)
        self.central: dict[str, Any] | None = None

    def step(self, dt: float, **kw: Any) -> dict[str, Any]:
        self.clock.advance(dt)
        self.t += dt
        e = env(**{"pos_a": self.pos, **kw})
        for k in ("pos_links", "pos_rechts"):
            e.pop(k, None)
        inp: dict[str, Any] = {"env": e, "facade": FACADE, "cfg": self.cfg}
        if self.central is not None:
            inp["_central"] = self.central
        self.out = run(self.blk, **inp)
        st = self.out["status"]
        if st["pos_a"] is not None:
            self.pos = st["pos_a"]
        return st


def bus(**states: bool) -> dict[str, Any]:
    """The value of the central bus for a blind: the given states on, nothing else."""
    return {"lock": False, "wind": False, "frost": False, "rain": False, "shade_off": False,
            "cmd": None, "seen": 0, "sources": [{"name": "c"}], **states}  # fmt: skip


def shaded(cfg: dict[str, Any] | None = None, specs: list[dict[str, Any]] | None = None) -> CRoom:
    """A blind that shades (down, 0 %) in the sun; the settings in ``cfg`` on top of ``CFG``."""
    clock = FakeClock(at(2026, 12, 3, 12, 0))
    r = CRoom(blinds(clock, blinds=specs or ONE), clock, {**CFG, **(cfg or {})})
    r.step(1.0)
    r.run(12 * 60)
    assert r.pos == 0.0 and r.out["status"]["shade_a"] is True
    return r


# -- nothing set = as before ----------------------------------------------------------------

NEUTRAL = {"wind_pos": 100.0, "t_frost": None, "pos_frost": 100.0, "ice_hold": False,
           "rain_retract": False, "pos_rain": 100.0, "t_rain_min": 10.0, "t_ice_min": 120.0,
           "tilt_deg": 90.0, "hand_day_end": False}  # fmt: skip


def test_nothing_set_is_identical_to_the_old_behaviour(berlin: None) -> None:  # noqa: F811
    """Neutral settings, an outdoor temperature and a rain sensor in env (but no feature on):
    every output of every step equals the run without them, through a day of sun, gusts, a hand
    move and a night."""

    def day(extra_cfg: dict[str, Any], extra_env: dict[str, Any]) -> list[Any]:
        clock = FakeClock(at(2026, 12, 3, 8, 0))
        r = CRoom(blinds(clock, blinds=ONE), clock, {**CFG, **extra_cfg})
        trace = []
        for i in range(24 * 60 // 2):
            kw: dict[str, Any] = dict(extra_env)
            kw["gust"] = 70.0 if 100 <= i < 130 else 10.0
            kw["elev"] = 25.0 if i < 600 else -10.0
            if i == 300:
                r.pos = 55.0  # a hand move
            st = r.step(120.0, **kw)
            trace.append(
                (st["pos_a"], st["tilt_a"], st["shade_a"], st["wind_a"], st["hand_a"], st["why_a"])
            )
        return trace

    plain = day({}, {})
    assert day(NEUTRAL, {"t_out": -20.0, "rain": 1, "wet": 1}) == plain
    assert any(row[3] for row in plain) and any(row[4] for row in plain)  # wind and hand ran


# -- frost ----------------------------------------------------------------------------------


def test_frost_keeps_the_blind_at_pos_frost_and_ends_with_hysteresis(berlin: None) -> None:  # noqa: F811
    r = shaded({"t_frost": 2.0})
    r.run(60, t_out=-3.0)  # not wired before: no frost; now frost
    assert r.pos == 100.0 and r.out["status"]["frost"] is True
    assert r.out["status"]["why_a"] == TX["why_frost"].replace("{pos}", "100")
    r.run(600, t_out=3.0)  # above t_frost but not yet t_frost + 2
    assert r.pos == 100.0
    r.run(120, t_out=4.0)  # frost over: the shading position again
    assert r.pos == 0.0 and r.out["status"]["frost"] is False


def test_frost_floor_is_pos_frost_not_always_up(berlin: None) -> None:  # noqa: F811
    r = shaded({"t_frost": 2.0, "pos_frost": 40.0})
    r.run(60, t_out=-1.0)
    assert abs(r.pos - 40.0) < 1.0


def test_frost_needs_t_frost_and_the_sensor(berlin: None) -> None:  # noqa: F811
    r = shaded()  # no t_frost: a cold sensor does nothing
    r.run(120, t_out=-20.0)
    assert r.pos == 0.0
    r = shaded({"t_frost": 2.0})  # no t_out in env: no frost
    r.run(120)
    assert r.pos == 0.0


def test_an_invalid_outdoor_temperature_keeps_the_frost_state(berlin: None) -> None:  # noqa: F811
    r = shaded({"t_frost": 2.0})
    r.run(60, t_out=-3.0)
    assert r.pos == 100.0
    r.run(120, t_out=None)  # sensor gone: stays
    assert r.pos == 100.0 and r.out["status"]["frost"] is True


def test_frost_ends_a_manual_position_below_pos_frost(berlin: None) -> None:  # noqa: F811
    r = shaded({"t_frost": 2.0})
    r.pos = 50.0  # moved by hand
    r.run(150)
    assert r.out["status"]["hand_a"] is True
    r.run(120, t_out=-5.0)  # frost wins over the hand: raised to pos_frost, hand cleared
    assert abs(r.pos - 100.0) < 1.0 and r.out["status"]["hand_a"] is False
    assert r.out["status"]["why_a"] == TX["why_frost"].replace("{pos}", "100")


def test_a_manual_position_at_or_above_pos_frost_stays_in_frost(berlin: None) -> None:  # noqa: F811
    r = shaded({"t_frost": 2.0, "pos_frost": 40.0})
    r.pos = 50.0
    r.run(150)
    r.run(120, t_out=-5.0)
    assert r.pos == 50.0 and r.out["status"]["hand_a"] is True


COOL = {"t_max": 5.0, "t_room": 5.0}


def iced(cfg: dict[str, Any], rain: int = 1) -> CRoom:
    """Frost with pos_frost 40: the shading blind is raised to 40, then the shading ends (an
    automatic move up) while it is wet (``rain``) or dry."""
    r = shaded(
        {"t_frost": 2.0, "pos_frost": 40.0, "t_ice_min": 30.0, "hold_after_shade": False, **cfg}
    )
    r.run(60, t_out=-5.0, rain=rain)
    assert abs(r.pos - 40.0) < 1.0  # the frost position is a protection move: it drives
    r.run(40 * 60, t_out=-5.0, rain=rain, **COOL)
    return r


def test_icing_holds_automatic_moves_until_it_dried(berlin: None) -> None:  # noqa: F811
    r = iced({"ice_hold": True})
    assert abs(r.pos - 40.0) < 1.0  # the shading ended but the blind is not driven up
    st = r.out["status"]
    assert st["pos_a"] is None and st["tilt_a"] is None and st["ice"] is True
    assert st["why_a"] == TX["why_ice"]
    r.run(40 * 60, t_out=-5.0, rain=0, **COOL)  # 30 min without rain / wet: drives on
    assert abs(r.pos - 100.0) < 1.0 and r.out["status"]["ice"] is False


def test_icing_needs_rain_or_wet_and_ice_hold(berlin: None) -> None:  # noqa: F811
    assert abs(iced({"ice_hold": True}, rain=0).pos - 100.0) < 1.0  # dry frost: up as usual
    assert abs(iced({}).pos - 100.0) < 1.0  # ice_hold off: rain does not hold
    r = shaded({"t_frost": 2.0, "pos_frost": 40.0, "ice_hold": True, "hold_after_shade": False})
    r.run(60, t_out=-5.0, wet=1)
    r.run(40 * 60, t_out=-5.0, wet=1, **COOL)  # the wet flag counts too
    assert abs(r.pos - 40.0) < 1.0 and r.out["status"]["ice"] is True


def test_icing_does_not_hold_wind_and_rain_protection(berlin: None) -> None:  # noqa: F811
    r = iced({"ice_hold": True})
    assert r.out["status"]["ice"] is True
    r.run(60, t_out=-5.0, rain=1, gust=80.0, **COOL)  # wind guard drives although it is icy
    assert abs(r.pos - 100.0) < 1.0 and r.out["status"]["ice"] is False
    cfg = {"t_frost": 2.0, "pos_frost": 40.0, "ice_hold": True, "hold_after_shade": False}
    r = shaded({**cfg, "rain_retract": True, "pos_rain": 90.0})
    r.run(60, t_out=-5.0, wet=1)
    r.run(40 * 60, t_out=-5.0, wet=1, **COOL)
    assert r.out["status"]["ice"] is True
    r.run(60, t_out=-5.0, rain=1, **COOL)  # so does the rain retraction
    assert abs(r.pos - 90.0) < 1.0


# -- rain and awnings -----------------------------------------------------------------------


def test_rain_retracts_and_comes_back_after_t_rain_min(berlin: None) -> None:  # noqa: F811
    r = shaded({"rain_retract": True, "t_rain_min": 10.0})
    r.run(60, rain=1)
    assert r.pos == 100.0 and r.out["status"]["rain"] is True
    assert r.out["status"]["why_a"] == TX["why_rain"]
    r.run(5 * 60, rain=0)  # held after the last rain
    assert r.pos == 100.0
    r.run(8 * 60, rain=0)
    assert r.pos == 0.0 and r.out["status"]["rain"] is False


def test_rain_is_ignored_without_rain_retract_and_pos_rain_is_used(berlin: None) -> None:  # noqa: F811
    r = shaded()
    r.run(120, rain=1)
    assert r.pos == 0.0 and r.out["status"]["rain"] is False
    r = shaded({"rain_retract": True, "pos_rain": 70.0})
    r.run(60, rain=1)
    assert abs(r.pos - 70.0) < 1.0


def test_wind_pos_is_the_position_in_wind_and_the_door_still_goes_up(berlin: None) -> None:  # noqa: F811
    r = shaded({"wind_pos": 60.0})
    r.run(60, gust=80.0)
    assert abs(r.pos - 60.0) < 1.0 and r.out["status"]["wind"] is True
    r = shaded({"wind_pos": 60.0}, specs=[{"name": "a", "window": 1, "door": True}])
    r.run(60, gust=80.0, door=True)  # the door wins: fully up
    assert r.pos == 100.0
    # wind and rain together: the higher (more retracted) position
    r = shaded({"wind_pos": 60.0, "rain_retract": True, "pos_rain": 80.0})
    r.run(60, gust=80.0, rain=1)
    assert abs(r.pos - 80.0) < 1.0


def test_awning_preset_retracts_in_wind_and_rain(berlin: None) -> None:  # noqa: F811
    cfg = cs.effective("blind", {"preset": "awning"})
    assert cfg["rain_retract"] is True and cfg["tilt_track"] is False
    r = shaded({k: v for k, v in cfg.items() if k in cs.SCHEMAS["blind"].presets["awning"]})
    r.run(60, rain=1)
    assert r.pos == 100.0
    r.run(15 * 60)  # dry again
    assert r.pos == 0.0
    r.run(60, gust=35.0)  # nobody there: wind_max_absent 25 km/h
    assert r.pos == 100.0 and r.out["status"]["wind"] is True


# -- central FROST / RAIN ---------------------------------------------------------------------


def test_central_frost_and_rain_states(berlin: None) -> None:  # noqa: F811
    r = shaded({"rain_retract": True})
    r.central = bus(frost=True)
    r.run(60)
    assert r.pos == 100.0 and r.out["status"]["central"] is True
    assert r.out["status"]["why_a"] == TX["why_central_frost"]
    assert blinds_report(r)["protect"] is True
    r.central = bus()
    r.run(120)
    assert r.pos == 0.0
    r.central = bus(rain=True)
    r.run(60)
    assert r.pos == 100.0 and r.out["status"]["why_a"] == TX["why_central_rain"]


def test_central_rain_only_moves_blinds_that_retract_for_rain(berlin: None) -> None:  # noqa: F811
    r = shaded()  # rain_retract off
    r.central = bus(rain=True)
    r.run(120)
    assert r.pos == 0.0 and blinds_report(r)["protect"] is False


def test_central_protection_ends_a_manual_position_unless_the_blind_opts_out(berlin: None) -> None:  # noqa: F811
    for opt, expect in ((None, 100.0), (False, 50.0)):
        spec: dict[str, Any] = {"name": "a", "window": 1}
        if opt is not None:
            spec["central_protect_hand"] = opt
        r = shaded(specs=[spec])
        r.central = bus()
        r.pos = 50.0  # by hand
        r.run(150)
        assert r.out["status"]["hand_a"] is True
        r.central = bus(frost=True)
        r.run(60)
        assert r.pos == expect, opt


def blinds_report(r: CRoom) -> dict[str, Any]:
    return r.blk.central_status()


# -- simple mode ------------------------------------------------------------------------------


def test_simple_mode_keeps_a_manual_position_until_the_end_of_the_day(berlin: None) -> None:  # noqa: F811
    for simple in (False, True):
        r = shaded({"hand_day_end": simple})
        r.pos = 50.0
        r.run(150)
        assert r.out["status"]["hand_a"] is True
        r.run(5 * 3600)  # 17:00: t_release_min (60 min) is long over
        assert r.out["status"]["hand_a"] is simple
        r.run(8 * 3600)  # 01:00: after midnight
        assert r.out["status"]["hand_a"] is False


def test_simple_preset_is_the_day_end_mode() -> None:
    eff = cs.effective("blind", {"preset": "simple"})
    assert eff["hand_day_end"] is True and eff["hand_end_on_leave"] is False


# -- schema: advanced flags, simple keys, window types -----------------------------------------


def test_blind_schema_basic_and_advanced_settings() -> None:
    s = cs.SCHEMAS["blind"]
    basic = [k for k, f in s.fields.items() if not f.advanced]
    assert 10 <= len(basic) < len(s.fields) / 2  # a short basic list, the rest advanced
    assert {"facade_az", "t_max_min", "pos_shade", "hand_day_end", "t_frost"} <= set(basic)
    assert set(s.simple) <= set(basic) and len(s.simple) == 4
    assert cs.field_meta(s.fields["slat_ratio"])["advanced"] is True
    assert "advanced" not in cs.field_meta(s.fields["facade_az"])
    assert s.groups[-2:] == ("protect", "presence")


def test_window_type_presets_are_valid_and_fill_defaults() -> None:
    s = cs.SCHEMAS["blind"]
    for name in ("simple", "south_window", "roof_window", "patio_door", "awning"):
        assert name in s.presets
        assert cs.problems("blind", {"preset": name}) == []
    assert cs.effective("blind", {"preset": "roof_window"})["tilt_deg"] < 90
    assert cs.effective("blind", {"preset": "patio_door"})["pos_shade"] == 30.0
    # an explicit value still wins over the preset
    assert cs.effective("blind", {"preset": "awning", "t_rain_min": 3})["t_rain_min"] == 3.0


def test_blinds_block_params_have_advanced_flags() -> None:
    cat = Blinds.catalog()
    adv = {k for k, m in cat["meta"].items() if m.get("advanced")}
    assert {"texts", "profiles", "elev_dark", "t_dark_min"} <= adv
    assert not adv & {"blinds", "lang", "title", "room"}
    assert "frost" in cat["central"]["features"] and "rain" in cat["central"]["features"]


@pytest.mark.parametrize("key", ["frost", "rain"])
def test_central_features_are_texts_of_the_frontend(key: str) -> None:
    assert key in Blinds.central.features  # type: ignore[union-attr]
