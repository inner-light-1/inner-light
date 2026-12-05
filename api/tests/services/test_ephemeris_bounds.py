from datetime import date

import pytest

from app.services.ephemeris_bounds import (
    PanchangPolarDayNightError,
    require_panchang_civil_sun,
    solar_declination_deg,
)


def test_june_solstice_declination_near_obliquity() -> None:
    delta = solar_declination_deg(date(2026, 6, 21))
    assert 23.4 < delta < 23.46


def test_require_civil_sun_allows_below_polar_circle_in_midsummer() -> None:
    require_panchang_civil_sun(date(2026, 6, 21), 66.5)


def test_require_civil_sun_rejects_polar_day() -> None:
    with pytest.raises(PanchangPolarDayNightError, match="polar day or polar night"):
        require_panchang_civil_sun(date(2026, 6, 21), 66.6)


def test_require_civil_sun_allows_high_latitude_near_equinox() -> None:
    require_panchang_civil_sun(date(2026, 3, 20), 89.0)
