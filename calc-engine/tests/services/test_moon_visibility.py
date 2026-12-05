import sys
from datetime import UTC, date, datetime, time

import pytest

from app.services.ephemeris import SwissEphemerisProvider, angular_separation_deg
from app.services.panchang import DrikPanchangProvider


def _require_real_astronomy() -> None:
    swiss = sys.modules.get("swisseph")
    panchanga = sys.modules.get("panchanga")
    if swiss is None or getattr(swiss, "__il_stub__", False):
        pytest.fail("Real Swiss Ephemeris is required for moon-visibility tests.")
    if panchanga is None or getattr(panchanga, "__il_stub__", False):
        pytest.fail("Real drik-panchanga is required for moon-visibility tests.")


def test_angular_separation_identity() -> None:
    assert angular_separation_deg(10.0, 5.0, 10.0, 5.0) == 0.0


def test_angular_separation_right_angle_on_equator() -> None:
    assert abs(angular_separation_deg(0.0, 0.0, 90.0, 0.0) - 90.0) < 1e-9


def test_angular_separation_antipodes() -> None:
    assert abs(angular_separation_deg(0.0, 0.0, 180.0, 0.0) - 180.0) < 1e-9


def test_full_moon_elongation_near_180_at_sunset() -> None:
    """2026-03-03 12:00 UTC is near opposition; Delhi sunset that day stays near 180°."""
    _require_real_astronomy()
    result = DrikPanchangProvider(SwissEphemerisProvider()).get_moon_visibility(
        date(2026, 3, 3),
        28.6139,
        77.2090,
        "Asia/Kolkata",
    )
    assert 170.0 <= result.elongation_degrees <= 180.0
    assert "visible" not in result.model_dump()


def test_near_new_moon_elongation_is_small_at_sunset() -> None:
    """2026-03-19 ~01:00 UTC conjunction; Riyadh sunset that evening is still a thin crescent."""
    _require_real_astronomy()
    result = DrikPanchangProvider(SwissEphemerisProvider()).get_moon_visibility(
        date(2026, 3, 19),
        24.7136,
        46.6753,
        "Asia/Riyadh",
    )
    assert 0.0 <= result.elongation_degrees <= 20.0
    assert result.sunset > time(0, 0)


def test_sunset_matches_panchang_for_same_place() -> None:
    _require_real_astronomy()
    provider = DrikPanchangProvider(SwissEphemerisProvider())
    civil = date(2026, 1, 15)
    lat, lon, tz = 12.9716, 77.5946, "Asia/Kolkata"
    panchang = provider.get_panchang(civil, lat, lon, tz)
    visibility = provider.get_moon_visibility(civil, lat, lon, tz)
    assert visibility.sunset == panchang.sunset
    assert visibility.date == civil


def test_moon_sun_at_horizon_rejects_naive_datetime() -> None:
    _require_real_astronomy()
    try:
        SwissEphemerisProvider().moon_sun_at_horizon(datetime(2026, 1, 15, 12, 0, 0), 0.0, 0.0)
    except ValueError as exc:
        assert "timezone-aware" in str(exc)
    else:
        raise AssertionError("expected ValueError for naive datetime")


def test_moon_sun_at_horizon_returns_finite_angles() -> None:
    _require_real_astronomy()
    elongation, altitude = SwissEphemerisProvider().moon_sun_at_horizon(
        datetime(2026, 3, 3, 12, 0, tzinfo=UTC),
        28.6139,
        77.2090,
    )
    assert 0.0 <= elongation <= 180.0
    assert -90.0 <= altitude <= 90.0
