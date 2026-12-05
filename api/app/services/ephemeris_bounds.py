# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Bounds for panchang: Swiss Ephemeris civil dates and civil sunrise/sunset.

Default ``EPHE_PATH`` is empty. pysweph then searches the library path
(``/usr/local/share/swisseph`` in the calc-engine image). Packed ``sepl_YY.se1``
files are not always present for the requested century; when they are missing
pysweph falls back to the **Moshier** ephemeris.

Moshier's published window is 3000 BCE–3000 CE. Python ``datetime.date`` cannot
represent BCE, so this API accepts Gregorian **0001-01-01 through 3000-12-31**.
Dates after 3000-12-31 fail inside Swiss Ephemeris (e.g. 3541 looks for
``sepl_30.se1`` and raises). That is not retryable.

Panchang and choghadiya are civil-sunrise based (drik-panchanga). When a
latitude/date pair is in polar day or polar night, sunrise JD is unusable and
calc-engine raises ``OverflowError``. That is not retryable either — reject
with 422 before calling calc-engine.
"""

from __future__ import annotations

import math
from datetime import date

# Inclusive civil bounds. See module docstring.
PANCHANG_DATE_MIN = date(1, 1, 1)
PANCHANG_DATE_MAX = date(3000, 12, 31)

# Cooper (1969) mean-obliquity approximation used to detect polar day/night.
_OBLIQUITY_DEG = 23.45
_DAYS_IN_YEAR = 365.0
_DECLINATION_EPOCH_DAY = 81  # ~March 22
_POLAR_LIMIT_DEG = 90.0

PANCHANG_DATE_RANGE_DESCRIPTION = (
    "Civil date (YYYY-MM-DD). Defaults to today in the place timezone. "
    "Supported range is 0001-01-01 through 3000-12-31 — the Gregorian overlap "
    "with Swiss Ephemeris Moshier (3000 BCE–3000 CE), which is used when "
    "EPHE_PATH is unset or packed se1 files do not cover the date. "
    "The place must also have a civil sunrise and sunset on this date; "
    "polar day and polar night are rejected (HTTP 422)."
)


class PanchangDateOutOfRangeError(Exception):
    """Civil date is outside the Swiss Ephemeris window this deployment can compute."""

    def __init__(self, civil_date: date) -> None:
        self.civil_date = civil_date
        super().__init__(
            f"panchang date {civil_date.isoformat()} is outside the supported "
            f"Swiss Ephemeris range {PANCHANG_DATE_MIN.isoformat()} to "
            f"{PANCHANG_DATE_MAX.isoformat()} (Moshier ephemeris when EPHE_PATH "
            "is unset). This request will never succeed on retry."
        )


class PanchangPolarDayNightError(Exception):
    """No civil sunrise/sunset at this latitude on this date."""

    def __init__(self, civil_date: date, latitude: float) -> None:
        self.civil_date = civil_date
        self.latitude = latitude
        super().__init__(
            f"panchang at latitude {latitude} on {civil_date.isoformat()} has no "
            "civil sunrise or sunset (polar day or polar night). Sunrise-based "
            "panchang cannot be computed. This request will never succeed on retry."
        )


def require_panchang_date(civil_date: date) -> date:
    if civil_date < PANCHANG_DATE_MIN or civil_date > PANCHANG_DATE_MAX:
        raise PanchangDateOutOfRangeError(civil_date)
    return civil_date


def solar_declination_deg(civil_date: date) -> float:
    """Approximate geocentric sun declination in degrees (Cooper 1969)."""
    day_of_year = civil_date.timetuple().tm_yday
    return _OBLIQUITY_DEG * math.sin(
        math.radians((360.0 / _DAYS_IN_YEAR) * (day_of_year - _DECLINATION_EPOCH_DAY))
    )


def require_panchang_civil_sun(civil_date: date, latitude: float) -> None:
    """Reject latitude/date pairs with no civil sunrise or sunset."""
    if abs(latitude) + abs(solar_declination_deg(civil_date)) >= _POLAR_LIMIT_DEG:
        raise PanchangPolarDayNightError(civil_date, latitude)
