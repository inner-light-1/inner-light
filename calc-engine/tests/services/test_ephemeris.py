"""Reference charts from Astrodienst swetest (Swiss Ephemeris 2.10.03).

Source: https://www.astro.com/cgi/swetest.cgi
Flags: -eswe -p0123456t  (true node) and  -eswe -sid1 -p0123456t  (Lahiri).
Mean node: -eswe -pm / -eswe -sid1 -pm.
Default NODE_MODE is mean; tests that use these true-node charts construct
SwissEphemerisProvider(node_mode="true"). Ketu is Rahu + 180°.

Expected longitudes are stored as DMS from swetest and converted with full
precision. Assertions compare raw floats and fail with the exact delta — values
are never rounded to make a test pass.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from datetime import UTC, datetime

import pytest

from app.schemas.ephemeris import EclipticLongitude, PlanetaryPositions
from app.services.ephemeris import SwissEphemerisProvider

TOLERANCE_DEG = 0.01


def dms(degrees: int, minutes: int, seconds: float) -> float:
    return degrees + minutes / 60.0 + seconds / 3600.0


def _ketu(rahu: float) -> float:
    return (rahu + 180.0) % 360.0


def _lon(tropical: float, sidereal: float) -> EclipticLongitude:
    return EclipticLongitude(tropical=tropical, sidereal=sidereal)


@dataclass(frozen=True)
class ReferenceChart:
    name: str
    when_utc: datetime
    latitude: float
    longitude: float
    expected: PlanetaryPositions


# J2000 noon UT, geocentric (lat/lon unused for longitude).
_J2000_RAHU_T = dms(123, 57, 14.4822)
_J2000_RAHU_S = dms(100, 6, 2.8813)
_J2000 = ReferenceChart(
    name="J2000 12:00 UT (astro.com swetest)",
    when_utc=datetime(2000, 1, 1, 12, 0, 0, tzinfo=UTC),
    latitude=0.0,
    longitude=0.0,
    expected=PlanetaryPositions(
        sun=_lon(dms(280, 22, 8.1072), dms(256, 30, 56.5063)),
        moon=_lon(dms(223, 19, 25.5052), dms(199, 28, 13.9043)),
        mercury=_lon(dms(271, 53, 21.3974), dms(248, 2, 9.7964)),
        venus=_lon(dms(241, 33, 56.8382), dms(217, 42, 45.2372)),
        mars=_lon(dms(327, 57, 47.8891), dms(304, 6, 36.2881)),
        jupiter=_lon(dms(25, 15, 11.1138), dms(1, 23, 59.5129)),
        saturn=_lon(dms(40, 23, 44.3886), dms(16, 32, 32.7876)),
        rahu=_lon(_J2000_RAHU_T, _J2000_RAHU_S),
        ketu=_lon(_ketu(_J2000_RAHU_T), _ketu(_J2000_RAHU_S)),
        lahiri_ayanamsha=dms(23, 51, 11.6009),
    ),
)

# Albert Einstein, Ulm, 14 Mar 1879 11:30 LMT = 10:50 UT at 10e00.
_EIN_RAHU_T = dms(302, 43, 52.5926)
_EIN_RAHU_S = dms(280, 33, 25.3262)
_EINSTEIN = ReferenceChart(
    name="Einstein 1879-03-14 10:50 UT Ulm (astro.com swetest)",
    when_utc=datetime(1879, 3, 14, 10, 50, 0, tzinfo=UTC),
    latitude=48.4,
    longitude=10.0,
    expected=PlanetaryPositions(
        sun=_lon(dms(353, 30, 27.8914), dms(331, 20, 0.6249)),
        moon=_lon(dms(254, 31, 33.2806), dms(232, 21, 6.0141)),
        mercury=_lon(dms(3, 8, 37.9861), dms(340, 58, 10.7197)),
        venus=_lon(dms(16, 59, 6.0362), dms(354, 48, 38.7697)),
        mars=_lon(dms(296, 54, 51.2010), dms(274, 44, 23.9346)),
        jupiter=_lon(dms(327, 29, 2.7613), dms(305, 18, 35.4948)),
        saturn=_lon(dms(4, 11, 23.3833), dms(342, 0, 56.1169)),
        rahu=_lon(_EIN_RAHU_T, _EIN_RAHU_S),
        ketu=_lon(_ketu(_EIN_RAHU_T), _ketu(_EIN_RAHU_S)),
        lahiri_ayanamsha=dms(22, 10, 27.2664),
    ),
)

# Apollo 11 lunar landing time (20 Jul 1969 20:17:40 UT).
_AP_RAHU_T = dms(352, 28, 36.6490)
_AP_RAHU_S = dms(329, 2, 39.6491)
_APOLLO = ReferenceChart(
    name="Apollo 11 landing 1969-07-20 20:17:40 UT (astro.com swetest)",
    when_utc=datetime(1969, 7, 20, 20, 17, 40, tzinfo=UTC),
    latitude=0.67408,
    longitude=23.47297,
    expected=PlanetaryPositions(
        sun=_lon(dms(117, 54, 40.2661), dms(94, 28, 43.2662)),
        moon=_lon(dms(187, 52, 46.7529), dms(164, 26, 49.7530)),
        mercury=_lon(dms(115, 50, 38.0383), dms(92, 24, 41.0384)),
        venus=_lon(dms(75, 2, 16.5547), dms(51, 36, 19.5547)),
        mars=_lon(dms(242, 46, 24.1423), dms(219, 20, 27.1424)),
        jupiter=_lon(dms(180, 44, 46.7134), dms(157, 18, 49.7135)),
        saturn=_lon(dms(38, 5, 52.8829), dms(14, 39, 55.8829)),
        rahu=_lon(_AP_RAHU_T, _AP_RAHU_S),
        ketu=_lon(_ketu(_AP_RAHU_T), _ketu(_AP_RAHU_S)),
        lahiri_ayanamsha=dms(23, 25, 56.9999),
    ),
)

REFERENCE_CHARTS = (_J2000, _EINSTEIN, _APOLLO)


def _circular_delta(actual: float, expected: float) -> float:
    return abs((actual - expected + 180.0) % 360.0 - 180.0)


def _require_real_pysweph() -> None:
    module = sys.modules.get("swisseph")
    if module is None or getattr(module, "__il_stub__", False):
        pytest.fail(
            "Real pysweph (import swisseph) is required for reference-chart tests; "
            "the AGPL stub was installed because the package is missing. "
            "Install pysweph and re-run."
        )


@pytest.mark.parametrize("chart", REFERENCE_CHARTS, ids=lambda c: c.name)
def test_positions_match_astro_com_swetest(chart: ReferenceChart) -> None:
    _require_real_pysweph()
    actual = SwissEphemerisProvider(node_mode="true").get_planetary_positions(
        chart.when_utc,
        chart.latitude,
        chart.longitude,
    )
    mismatches: list[str] = []
    for body in ("sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "rahu", "ketu"):
        got = getattr(actual, body)
        exp = getattr(chart.expected, body)
        for frame in ("tropical", "sidereal"):
            value = getattr(got, frame)
            target = getattr(exp, frame)
            delta = _circular_delta(value, target)
            if delta > TOLERANCE_DEG:
                mismatches.append(
                    f"{chart.name} {body} {frame}: "
                    f"expected {target:.10f} got {value:.10f} delta={delta:.10f} "
                    f"(max {TOLERANCE_DEG})"
                )
    ayan_delta = abs(actual.lahiri_ayanamsha - chart.expected.lahiri_ayanamsha)
    if ayan_delta > TOLERANCE_DEG:
        mismatches.append(
            f"{chart.name} lahiri_ayanamsha: "
            f"expected {chart.expected.lahiri_ayanamsha:.10f} "
            f"got {actual.lahiri_ayanamsha:.10f} delta={ayan_delta:.10f} "
            f"(max {TOLERANCE_DEG})"
        )
    assert mismatches == [], "Ephemeris mismatch vs astro.com swetest:\n" + "\n".join(mismatches)


# swetest 2.10.03 -b1.01.2000 -ut12:00:00 -eswe -pm / -sid1 -pm
_J2000_MEAN_RAHU_T = dms(125, 2, 26.3258)
_J2000_MEAN_RAHU_S = dms(101, 11, 14.7249)


def test_mean_and_true_node_match_swetest() -> None:
    """Both NODE_MODE values independently match swetest for J2000 noon UT."""
    _require_real_pysweph()
    when = _J2000.when_utc
    true_got = SwissEphemerisProvider(node_mode="true").get_planetary_positions(when, 0.0, 0.0)
    mean_got = SwissEphemerisProvider(node_mode="mean").get_planetary_positions(when, 0.0, 0.0)
    mismatches: list[str] = []
    cases = (
        ("true", true_got, _J2000.expected.rahu, _J2000.expected.ketu),
        (
            "mean",
            mean_got,
            _lon(_J2000_MEAN_RAHU_T, _J2000_MEAN_RAHU_S),
            _lon(_ketu(_J2000_MEAN_RAHU_T), _ketu(_J2000_MEAN_RAHU_S)),
        ),
    )
    for mode, actual, rahu, ketu in cases:
        for body, exp in (("rahu", rahu), ("ketu", ketu)):
            got = getattr(actual, body)
            for frame in ("tropical", "sidereal"):
                value = getattr(got, frame)
                target = getattr(exp, frame)
                delta = _circular_delta(value, target)
                if delta > TOLERANCE_DEG:
                    mismatches.append(
                        f"{mode} {body} {frame}: expected {target:.10f} "
                        f"got {value:.10f} delta={delta:.10f} (max {TOLERANCE_DEG})"
                    )
    assert true_got.rahu.tropical != mean_got.rahu.tropical
    assert mismatches == [], "Node mode mismatch vs astro.com swetest:\n" + "\n".join(mismatches)


def test_unknown_node_mode_is_rejected() -> None:
    try:
        SwissEphemerisProvider(node_mode="osculating")
    except ValueError as exc:
        assert "NODE_MODE" in str(exc)
    else:
        raise AssertionError("expected ValueError for unknown node_mode")
