"""Compare kerykeion natal longitudes to SwissEphemerisProvider reference charts.

Kerykeion does not accept an injectable IEphemerisProvider; it calls Swiss
Ephemeris on its own. These tests document that split:

- Planet longitudes (Sun–Saturn) should match our tropical ephemeris within
  0.05°. Larger drift means the two Swiss Ephemeris bindings/data files have
  diverged and should be revisited.
- Sign/house/aspect mismatches at longitude boundaries are logged, not treated
  as raw equality failures.
- Aspect pairs that are tighter than 2° in our independent calculation must
  appear in kerykeion's major-aspect list (or the reverse), with disagreements
  logged.

Reference longitudes: Astrodienst swetest 2.10.03, same charts as
tests/services/test_ephemeris.py.
"""

from __future__ import annotations

import logging
import sys
from datetime import UTC, datetime

import pytest

from app.schemas.ephemeris import PlanetaryPositions
from app.schemas.western import AspectHit, NatalChartResult, NatalPlanet, WesternChartQuery
from app.services.ephemeris import SwissEphemerisProvider
from app.services.western import MAJOR_ASPECTS, MAJOR_ORBS, KerykeionWesternProvider

logger = logging.getLogger(__name__)

LONGITUDE_TOLERANCE_DEG = 0.05
TIGHT_ASPECT_DEG = 2.0

_ORB_BY_ASPECT = {str(item["name"]): float(item["orb"]) for item in MAJOR_ORBS}

REFERENCE_CHARTS: tuple[tuple[str, datetime, float, float], ...] = (
    ("J2000 12:00 UT", datetime(2000, 1, 1, 12, 0, tzinfo=UTC), 0.0, 0.0),
    ("Einstein 1879-03-14 10:50 UT Ulm", datetime(1879, 3, 14, 10, 50, tzinfo=UTC), 48.4, 10.0),
)

_COMPARE_BODIES: tuple[tuple[str, str], ...] = (
    ("Sun", "sun"),
    ("Moon", "moon"),
    ("Mercury", "mercury"),
    ("Venus", "venus"),
    ("Mars", "mars"),
    ("Jupiter", "jupiter"),
    ("Saturn", "saturn"),
)


def _real_kerykeion() -> bool:
    """True when production providers already loaded real kerykeion and pysweph."""
    kerykeion = sys.modules.get("kerykeion")
    swe = sys.modules.get("swisseph")
    return (
        kerykeion is not None
        and not getattr(kerykeion, "__il_stub__", False)
        and swe is not None
        and not getattr(swe, "__il_stub__", False)
    )


def circ_delta(left: float, right: float) -> float:
    delta = abs((left - right) % 360.0)
    return min(delta, 360.0 - delta)


def _planet(chart: NatalChartResult, name: str) -> NatalPlanet | None:
    for planet in chart.planets:
        if planet.name.lower() == name.lower():
            return planet
    return None


def _independent_aspects(positions: PlanetaryPositions) -> list[AspectHit]:
    named = [(label, getattr(positions, field).tropical) for label, field in _COMPARE_BODIES]
    hits: list[AspectHit] = []
    for index, (name_a, lon_a) in enumerate(named):
        for name_b, lon_b in named[index + 1 :]:
            diff = circ_delta(lon_a, lon_b)
            for aspect, angle in MAJOR_ASPECTS.items():
                orb = circ_delta(diff, angle)
                if orb <= _ORB_BY_ASPECT[aspect]:
                    hits.append(
                        AspectHit(
                            planet_a=name_a,
                            planet_b=name_b,
                            aspect=aspect,  # type: ignore[arg-type]
                            angle=angle,
                            orb=orb,
                        )
                    )
                    break
    return hits


def _pair_key(hit: AspectHit) -> tuple[str, str, str]:
    left, right = sorted((hit.planet_a.lower(), hit.planet_b.lower()))
    return left, right, hit.aspect


@pytest.mark.skipif(
    not _real_kerykeion(),
    reason="requires real kerykeion and pysweph, not test stubs",
)
@pytest.mark.parametrize("name,when,lat,lon", REFERENCE_CHARTS)
def test_kerykeion_matches_ephemeris_reference(
    name: str,
    when: datetime,
    lat: float,
    lon: float,
) -> None:
    ephemeris = SwissEphemerisProvider()
    expected = ephemeris.get_planetary_positions(when, lat, lon)
    natal = KerykeionWesternProvider(ephemeris).get_natal_chart(when, lat, lon, "P")
    failures: list[str] = []

    assert natal.houses.system == "Placidus"
    assert natal.houses.system_code == "P"
    assert len(natal.houses.cusps) == 12
    assert natal.ephemeris_source == "kerykeion-swisseph"

    for label, field in _COMPARE_BODIES:
        planet = _planet(natal, label)
        if planet is None:
            msg = f"{name}: kerykeion missing planet {label}"
            logger.warning(msg)
            failures.append(msg)
            continue
        want = float(getattr(expected, field).tropical)
        delta = circ_delta(planet.longitude, want)
        message = (
            f"{name}: {label} kerykeion={planet.longitude:.6f} "
            f"ephemeris={want:.6f} delta={delta:.6f} (tol={LONGITUDE_TOLERANCE_DEG})"
        )
        if delta > LONGITUDE_TOLERANCE_DEG:
            logger.warning(message)
            failures.append(message)
        else:
            logger.info(message)

    ours = {_pair_key(hit): hit for hit in _independent_aspects(expected)}
    body_names = {label.lower() for label, _field in _COMPARE_BODIES}
    theirs = {
        _pair_key(hit): hit
        for hit in natal.aspects
        if hit.planet_a.lower() in body_names and hit.planet_b.lower() in body_names
    }
    for key, hit in ours.items():
        if hit.orb > TIGHT_ASPECT_DEG:
            continue
        other = theirs.get(key)
        if other is None:
            msg = (
                f"{name}: tight {hit.aspect} {hit.planet_a}/{hit.planet_b} "
                f"orb={hit.orb:.4f} in ephemeris, missing from kerykeion"
            )
            logger.warning(msg)
            failures.append(msg)
        elif abs(other.orb - hit.orb) > 0.5:
            logger.warning(
                "%s: %s %s/%s orb ephemeris=%.4f kerykeion=%.4f",
                name,
                hit.aspect,
                hit.planet_a,
                hit.planet_b,
                hit.orb,
                other.orb,
            )
    for key, hit in theirs.items():
        if hit.orb > TIGHT_ASPECT_DEG:
            continue
        if key not in ours:
            msg = (
                f"{name}: tight {hit.aspect} {hit.planet_a}/{hit.planet_b} "
                f"orb={hit.orb:.4f} in kerykeion, missing from ephemeris majors"
            )
            logger.warning(msg)
            failures.append(msg)

    assert failures == [], "kerykeion vs ephemeris disagreements:\n" + "\n".join(failures)


@pytest.mark.skipif(
    not _real_kerykeion(),
    reason="requires real kerykeion and pysweph, not test stubs",
)
def test_synastry_between_reference_charts() -> None:
    provider = KerykeionWesternProvider()
    chart_a = WesternChartQuery(
        datetime_utc=datetime(2000, 1, 1, 12, 0, tzinfo=UTC),
        latitude=0.0,
        longitude=0.0,
    )
    chart_b = WesternChartQuery(
        datetime_utc=datetime(1879, 3, 14, 10, 50, tzinfo=UTC),
        latitude=48.4,
        longitude=10.0,
    )
    result = provider.get_synastry(chart_a, chart_b)
    assert result.backend == "kerykeion"
    assert result.aspects, "expected at least one major synastry aspect"
    logger.info(
        "synastry J2000 vs Einstein: %s",
        [f"{hit.planet_a} {hit.aspect} {hit.planet_b} orb={hit.orb:.3f}" for hit in result.aspects],
    )
