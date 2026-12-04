"""Feed-in rules of new PV installations (pure, no Home Assistant).

Solarspitzengesetz (in force 2025-02-25), EEG 2023:

* §51 EEG: at a negative spot price the feed-in remuneration is 0. Installations of 100 kW and
  above immediately; 2 kW to below 100 kW only from the end of the calendar year in which a smart
  meter (iMSys) was installed; below 2 kW only after a BNetzA determination (treated as not
  affected here).
* §9 Abs. 2 EEG: new installations below 100 kW with a feed-in tariff may export at most 60 % of
  their peak power until iMSys and control device are installed and the remote control is tested.
  From 100 kW the installation must be remotely controllable instead (no cap here). Plug-in solar
  (up to 2 kW / 800 VA) is exempt.

Sources: https://www.gesetze-im-internet.de/eeg_2014/__51.html and ..._9.html. Installations
commissioned before the cut-off date are not affected.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

#: commissioning on or after this date: the rules apply
CUTOFF = date(2025, 2, 25)
EXPORT_SHARE = 0.6


@dataclass(frozen=True)
class FeedInRules:
    #: export limit in W, None = no limit
    export_max_w: float | None
    #: feed-in value 0 in stages with a negative spot price
    zero_on_negative: bool


def feed_in_rules(
    kwp: float,
    commissioned: date,
    today: date,
    imsys: bool = False,
    imsys_year: int | None = None,
    control_tested: bool = False,
    feed_in_tariff: bool = True,
    plug_in: bool = False,
) -> FeedInRules:
    """Rules for one installation of ``kwp`` kWp commissioned on ``commissioned``, valid on
    ``today``. ``imsys`` smart meter installed (in ``imsys_year``; unknown = this year, so the
    cut-off for 2 to < 100 kW has not started), ``control_tested`` iMSys control device installed
    and remote control tested, ``feed_in_tariff`` the energy is paid by a feed-in tariff (the
    60 % cap applies to those), ``plug_in`` plug-in solar (exempt from the cap)."""
    if commissioned < CUTOFF or kwp <= 0:
        return FeedInRules(None, False)
    if kwp >= 100:
        zero = True
    elif kwp >= 2 and imsys:
        year = today.year if imsys_year is None else imsys_year
        zero = today.year > year
    else:
        zero = False
    cap: float | None = None
    exempt = (plug_in and kwp <= 2) or (imsys and control_tested)
    if kwp < 100 and feed_in_tariff and not exempt:
        cap = EXPORT_SHARE * kwp * 1000.0
    return FeedInRules(cap, zero)
