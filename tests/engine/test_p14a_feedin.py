"""§14a minimum power (engine.p14a) and feed-in rules (engine.feedin, slots.build spot)."""

from __future__ import annotations

from datetime import date

import pytest

from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.feedin import FeedInRules, feed_in_rules
from custom_components.yaac.engine.p14a import Device, gzf, p14a_min_w

T0 = 1_780_000_000 - 1_780_000_000 % 86400


def test_gzf_table() -> None:
    got = [gzf(n) for n in (1, 2, 3, 4, 5, 6, 7, 8, 9, 20)]
    assert got == [1.0, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.45]


def test_ems_example_hp6_wallbox11() -> None:
    devs = [Device("heat_pump", 6000), Device("wallbox", 11000)]
    assert p14a_min_w(devs, ems=True) == pytest.approx(7560.0)
    assert p14a_min_w(devs, ems=False) == pytest.approx(8400.0)


def test_single_and_empty() -> None:
    assert p14a_min_w([]) == 0.0
    assert p14a_min_w([Device("wallbox", 11000)]) == 4200.0


def test_big_heat_pump_and_ac_rule() -> None:
    devs = [Device("heat_pump", 14000), Device("ac", 13000), Device("wallbox", 11000)]
    assert p14a_min_w(devs, ems=True) == pytest.approx(0.4 * 14000 + 2 * 0.75 * 4200)
    # direct control: 0.4 x connection power for each big one, 4.2 kW otherwise
    assert p14a_min_w(devs, ems=False) == pytest.approx(5600 + 5200 + 4200)
    # exactly 11 kW is not above the threshold
    assert p14a_min_w([Device("heat_pump", 11000)], ems=False) == 4200.0


def test_many_devices_use_lowest_factor() -> None:
    devs = [Device("other", 3000)] * 10
    assert p14a_min_w(devs) == pytest.approx(4200 + 9 * 0.45 * 4200)


NEW = date(2025, 3, 1)
TODAY = date(2026, 6, 1)


@pytest.mark.parametrize(
    ("kwp", "cap"), [(1.9, 1140.0), (2.0, 1200.0), (10.0, 6000.0), (99.0, 59400.0), (100.0, None)]
)
def test_export_cap_thresholds(kwp: float, cap: float | None) -> None:
    assert feed_in_rules(kwp, NEW, TODAY).export_max_w == cap


def test_zero_on_negative_thresholds() -> None:
    assert feed_in_rules(100.0, NEW, TODAY).zero_on_negative
    assert feed_in_rules(150.0, NEW, TODAY).zero_on_negative
    for kwp in (1.9, 10.0, 99.0):
        assert not feed_in_rules(kwp, NEW, TODAY).zero_on_negative  # no iMSys
    # iMSys: from the end of the year of installation
    end = feed_in_rules(10.0, NEW, date(2026, 12, 31), imsys=True, imsys_year=2026)
    assert not end.zero_on_negative
    nxt = date(2027, 1, 1)
    assert feed_in_rules(10.0, NEW, nxt, imsys=True, imsys_year=2026).zero_on_negative
    assert feed_in_rules(99.0, NEW, nxt, imsys=True, imsys_year=2026).zero_on_negative
    # below 2 kW never (BNetzA determination pending)
    late = feed_in_rules(1.9, NEW, date(2030, 1, 1), imsys=True, imsys_year=2026)
    assert not late.zero_on_negative


def test_commissioning_cutoff() -> None:
    assert feed_in_rules(10.0, date(2025, 2, 24), TODAY) == FeedInRules(None, False)
    assert feed_in_rules(10.0, date(2025, 2, 25), TODAY).export_max_w == 6000.0
    assert feed_in_rules(150.0, date(2025, 2, 24), TODAY) == FeedInRules(None, False)


def test_cap_lifted_with_imsys_and_tested_control() -> None:
    assert feed_in_rules(10.0, NEW, TODAY, imsys=True, imsys_year=2026).export_max_w == 6000.0
    assert feed_in_rules(10.0, NEW, TODAY, imsys=True, control_tested=True).export_max_w is None
    assert feed_in_rules(10.0, NEW, TODAY, feed_in_tariff=False).export_max_w is None
    assert feed_in_rules(1.8, NEW, TODAY, plug_in=True).export_max_w is None


def test_ledger_zero_feed_in_on_negative_spot() -> None:
    st = sl.Stages(T0, (3600, 3600))
    prices = {"t0": T0, "step": 3600, "v": [20.0, 20.0]}
    spot = {"t0": T0, "step": 3600, "v": [-2.0, 5.0]}
    pv = {"t0": T0, "step": 3600, "v": [0.0, 0.0]}
    assert sl.build(st, prices, pv=pv, feed_in=8.0, spot=spot).feed_in == (8.0, 8.0)
    led = sl.build(st, prices, pv=pv, feed_in=8.0, spot=spot, zero_feed_in_on_negative=True)
    assert led.feed_in == (0.0, 8.0)
    led = sl.build(st, prices, pv=pv, feed_in=8.0, zero_feed_in_on_negative=True)
    assert led.feed_in == (8.0, 8.0)
