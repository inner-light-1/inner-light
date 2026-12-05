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
from app.services.panchang import DrikPanchangProvider, tithi_index_from_longitudes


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
