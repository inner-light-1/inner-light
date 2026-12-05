"""Panchang reference checks against published Hindu almanac data.

Sources (civil sunrise panchanga; names at local sunrise):
- Bengaluru 2026-01-15: tithi/nakshatra/yoga from monthlycalendars.in;
  sunrise/sunset from sunrise.am (apparent, refraction).
- New Delhi 2026-01-26: tithi/nakshatra/yoga from monthlycalendars.in;
  sunrise/sunset from timeanddate.com / AstroSage (apparent, refraction).

Rise/set use Swiss Ephemeris default (upper limb + refraction ≈ −0.833°).
Clock limbs allow a few minutes of slack for rounding and station coordinates.
Tithi / nakshatra / vaara names are asserted exactly.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from datetime import UTC, date, datetime, time
from zoneinfo import ZoneInfo

import pytest

from app.services.ephemeris import SwissEphemerisProvider
from app.services.panchang import DrikPanchangProvider, _to_time, tithi_index_from_longitudes


@dataclass(frozen=True)
class PublishedPanchang:
    name: str
    date: date
    latitude: float
    longitude: float
    timezone: str
    vaara: str
    tithi: str
    nakshatra: str
    yoga: str
    sunrise: time
    sunset: time
    rahu_start: time
    abhijit_around_noon: bool


# Thursday, Bengaluru — Krishna Dwadashi, Jyeshtha, Vriddhi.
_BENGALURU = PublishedPanchang(
    name="Bengaluru 2026-01-15",
    date=date(2026, 1, 15),
    latitude=12.9716,
    longitude=77.5946,
    timezone="Asia/Kolkata",
    vaara="Thursday",
    tithi="Dwadashi",
    nakshatra="Jyeshtha",
    yoga="Vriddhi",
    sunrise=time(6, 45),
    sunset=time(18, 12),
    rahu_start=time(13, 55),
    abhijit_around_noon=True,
)

# Monday, New Delhi — Shukla Ashtami, Ashwini, Sadhya (until ~09:11).
_DELHI = PublishedPanchang(
    name="New Delhi 2026-01-26",
    date=date(2026, 1, 26),
    latitude=28.6139,
    longitude=77.2090,
    timezone="Asia/Kolkata",
    vaara="Monday",
    tithi="Ashtami",
    nakshatra="Ashwini",
    yoga="Sadhya",
    sunrise=time(7, 12),
    sunset=time(17, 55),
    rahu_start=time(8, 32),
    abhijit_around_noon=True,
)


def _require_real_panchanga() -> None:
    module = sys.modules.get("panchanga")
    if module is None or getattr(module, "__il_stub__", False):
        pytest.fail("Real drik-panchanga (import panchanga) is required for reference tests.")


def _minutes(value: time) -> int:
    return value.hour * 60 + value.minute + value.second // 60


def _assert_near(label: str, actual: time, expected: time, slack_minutes: int) -> None:
    delta = abs(_minutes(actual) - _minutes(expected))
    delta = min(delta, 24 * 60 - delta)
    assert delta <= slack_minutes, (
        f"{label}: expected ~{expected.isoformat()} got {actual.isoformat()} "
        f"(delta {delta} min, max {slack_minutes})"
    )


@pytest.mark.parametrize("published", (_BENGALURU, _DELHI), ids=lambda item: item.name)
def test_panchang_matches_published_almanac(published: PublishedPanchang) -> None:
    _require_real_panchanga()
    result = DrikPanchangProvider(SwissEphemerisProvider()).get_panchang(
        published.date,
        published.latitude,
        published.longitude,
        published.timezone,
    )
    assert result.vaara.name == published.vaara
    assert (
        result.tithi.name == published.tithi
    ), f"{published.name} tithi: expected {published.tithi} got {result.tithi.name}"
    assert (
        result.nakshatra.name == published.nakshatra
    ), f"{published.name} nakshatra: expected {published.nakshatra} got {result.nakshatra.name}"
    assert (
        result.yoga.name == published.yoga
    ), f"{published.name} yoga: expected {published.yoga} got {result.yoga.name}"
    _assert_near("sunrise", result.sunrise, published.sunrise, slack_minutes=3)
    _assert_near("sunset", result.sunset, published.sunset, slack_minutes=3)
    _assert_near("rahu_kaal.start", result.rahu_kaal.start, published.rahu_start, slack_minutes=3)
    assert len(result.choghadiya) == 16
    assert sum(1 for item in result.choghadiya if item.session == "day") == 8
    assert sum(1 for item in result.choghadiya if item.session == "night") == 8
    if published.abhijit_around_noon:
        assert 11 <= result.abhijit_muhurta.start.hour <= 12
        assert 12 <= result.abhijit_muhurta.end.hour <= 13


def test_tithi_uses_ephemeris_sun_moon_at_sunrise() -> None:
    _require_real_panchanga()
    ephemeris = SwissEphemerisProvider()
    provider = DrikPanchangProvider(ephemeris)
    on = date(2026, 1, 15)
    lat, lon = 12.9716, 77.5946
    tz_name = "Asia/Kolkata"
    result = provider.get_panchang(on, lat, lon, tz_name)
    sunrise_local = datetime(
        on.year,
        on.month,
        on.day,
        result.sunrise.hour,
        result.sunrise.minute,
        result.sunrise.second,
        tzinfo=ZoneInfo(tz_name),
    )
    positions = ephemeris.get_planetary_positions(sunrise_local.astimezone(UTC), lat, lon)
    expected = tithi_index_from_longitudes(positions.sun.sidereal, positions.moon.sidereal)
    assert result.tithi.index == expected, (
        f"Panchang tithi {result.tithi.index} disagrees with ephemeris-derived "
        f"tithi {expected} at sunrise (sun={positions.sun.sidereal:.6f}, "
        f"moon={positions.moon.sidereal:.6f})"
    )


# 2026-11-02 04:30 local is before sunrise in every zone below (sunrise is
# about 06:04–08:02). That morning is the first full Pacific Standard Time
# day: America/Los_Angeles is UTC−8, and drik's karana end crosses midnight.
@dataclass(frozen=True)
class _AlmanacCity:
    slug: str
    latitude: float
    longitude: float
    timezone: str


# Pacific and Mountain cities that 422'd once the offset reached UTC−8,
# plus Eastern and Central controls. Coordinates match the site city list.
_BEFORE_SUNRISE_CITIES: tuple[_AlmanacCity, ...] = (
    _AlmanacCity("vancouver", 49.2608724, -123.113952, "America/Vancouver"),
    _AlmanacCity("surrey", 49.1913033, -122.849143, "America/Vancouver"),
    _AlmanacCity("seattle", 47.6038321, -122.330062, "America/Los_Angeles"),
    _AlmanacCity("bellevue", 47.6144219, -122.192337, "America/Los_Angeles"),
    _AlmanacCity("portland", 45.5202471, -122.674194, "America/Los_Angeles"),
    _AlmanacCity("san-francisco", 37.7879363, -122.4075201, "America/Los_Angeles"),
    _AlmanacCity("san-jose", 37.3361663, -121.890591, "America/Los_Angeles"),
    _AlmanacCity("fremont", 37.5482697, -121.988571, "America/Los_Angeles"),
    _AlmanacCity("sunnyvale", 37.3688301, -122.036349, "America/Los_Angeles"),
    _AlmanacCity("sacramento", 38.5810606, -121.493895, "America/Los_Angeles"),
    _AlmanacCity("los-angeles", 34.0536909, -118.242766, "America/Los_Angeles"),
    _AlmanacCity("san-diego", 32.7174202, -117.162772, "America/Los_Angeles"),
    _AlmanacCity("irvine", 33.6856969, -117.825981, "America/Los_Angeles"),
    _AlmanacCity("phoenix", 33.4484367, -112.074141, "America/Phoenix"),
    _AlmanacCity("las-vegas", 36.1674263, -115.1484131, "America/Los_Angeles"),
    _AlmanacCity("chicago", 41.8755616, -87.6244212, "America/Chicago"),
    _AlmanacCity("houston", 29.7589382, -95.3676974, "America/Chicago"),
    _AlmanacCity("new-york", 40.7127281, -74.0060152, "America/New_York"),
)

# One absolute instant. Local clocks differ by the zone offset.
_KARANA_END_UTC = datetime(2026, 11, 2, 18, 59, 52, tzinfo=UTC)


def test_to_time_borrows_negative_minutes_before_midnight() -> None:
    """``[0, -18, -59]`` is the raw Los Angeles karana end from drik on this date."""
    assert _to_time([0, -18, -59]) == time(23, 41, 1)
    assert _to_time([24, 40, 39]) == time(0, 40, 39)
    assert _to_time([26, 26, 35]) == time(2, 26, 35)


@pytest.mark.parametrize("city", _BEFORE_SUNRISE_CITIES, ids=lambda city: city.slug)
def test_panchang_before_local_sunrise(city: _AlmanacCity) -> None:
    _require_real_panchanga()
    zone = ZoneInfo(city.timezone)
    local_now = datetime(2026, 11, 2, 4, 30, tzinfo=zone)
    civil = local_now.date()
    # West of UTC, a pre-sunrise morning is already the same UTC date.
    # The request must use that local civil date, not the previous evening.
    assert civil == date(2026, 11, 2)
    assert local_now.astimezone(UTC).date() == civil

    result = DrikPanchangProvider(SwissEphemerisProvider()).get_panchang(
        civil,
        city.latitude,
        city.longitude,
        city.timezone,
    )
    sunrise_at = datetime.combine(civil, result.sunrise, tzinfo=zone)
    assert local_now < sunrise_at, (
        f"{city.slug}: 04:30 local is not before sunrise {result.sunrise.isoformat()}"
    )
    assert result.date == civil
    assert result.karana.ends_at is not None
    assert result.karana.index == 47
    assert result.karana.name == "Taitila"
    expected_end = _KARANA_END_UTC.astimezone(zone).time()
    _assert_near(f"{city.slug} karana.ends_at", result.karana.ends_at, expected_end, 1)
    assert result.sunset > result.sunrise
