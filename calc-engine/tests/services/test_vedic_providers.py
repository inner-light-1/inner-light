"""Compare Jyotish-API and PyHora D1 / Vimshottari on the same reference charts.

Tolerances (documented, not rounded away):
- Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, lagna: 1.5° circular.
  These backends can differ on ayanamsha flavour (Lahiri via pysweph vs PyHora
  default) and on equal-house cusp implementation.
- Rahu / Ketu: 2.5° circular. Our ephemeris uses True Node; classic Jyotish and
  many PyHora defaults use Mean Node (~1–2° apart).
- Nakshatra / pada / sign / house mismatches are logged even when longitude is
  within tolerance (boundary cases).
- Vimshottari: first mahadasha lord should match unless the Moon is within 0.5°
  of a nakshatra boundary; start-time delta is logged and only fails above 400
  days when lords match.
- Retrograde (especially Saturn near a station): logged, never a hard fail.
  Providers can disagree on the flag at ~0.001° longitude difference because
  jyotish_api uses IEphemerisProvider while PyHora calls swe.calc_ut separately.

Assertions are not a raw equality check — disagreements are printed first.
"""

from __future__ import annotations

import logging
import sys
from datetime import UTC, datetime

import pytest

from app.schemas.vedic import DashaTimeline, GrahaPosition, KundliResult
from app.services.ephemeris import SwissEphemerisProvider
from app.services.factory import create_vedic_provider
from app.services.pyhora import PyHoraVedicProvider
from vendor.vedic_jyotish.constants.nakshatras import NAKSHATRA_SPAN

logger = logging.getLogger(__name__)

PLANET_TOLERANCE_DEG = 1.5
NODE_TOLERANCE_DEG = 2.5
DASHA_START_TOLERANCE_DAYS = 400.0
NAKSHATRA_EDGE_DEG = 0.5

REFERENCE_CHARTS: tuple[tuple[str, datetime, float, float], ...] = (
    ("J2000 12:00 UT", datetime(2000, 1, 1, 12, 0, tzinfo=UTC), 0.0, 0.0),
    ("Einstein 1879-03-14 10:50 UT Ulm", datetime(1879, 3, 14, 10, 50, tzinfo=UTC), 48.4, 10.0),
)


def _real_backends() -> bool:
    """True when production providers already loaded real pysweph and PyJHora."""
    loaded_via_provider = PyHoraVedicProvider.__module__ == "app.services.pyhora"
    swe = sys.modules.get("swisseph")
    jhora = sys.modules.get("jhora")
    return (
        loaded_via_provider
        and swe is not None
        and not getattr(swe, "__il_stub__", False)
        and jhora is not None
        and not getattr(jhora, "__il_stub__", False)
    )


def circ_delta(left: float, right: float) -> float:
    delta = abs((left - right) % 360.0)
    return min(delta, 360.0 - delta)


def _graha(kundli: KundliResult, name: str) -> GrahaPosition:
    for graha in kundli.grahas:
        if graha.name == name:
            return graha
    raise AssertionError(f"missing graha {name}")


def _log_and_collect(
    chart: str,
    label: str,
    delta: float,
    left: object,
    right: object,
    tolerance: float | None,
) -> str | None:
    message = f"{chart}: {label} jyotish_api={left!r} pyhora={right!r} " f"delta={delta:.6f}" + (
        f" (tol={tolerance})" if tolerance is not None else ""
    )
    if tolerance is None:
        if left != right:
            logger.warning(message)
            return message
        return None
    if delta > tolerance:
        logger.warning(message)
        return message
    if left != right:
        logger.info(message)
    return None


@pytest.mark.skipif(
    not _real_backends(),
    reason="requires real pysweph and PyJHora, not test stubs",
)
@pytest.mark.parametrize("name,when,lat,lon", REFERENCE_CHARTS)
def test_providers_agree_within_tolerance(
    name: str,
    when: datetime,
    lat: float,
    lon: float,
) -> None:
    ephemeris = SwissEphemerisProvider()
    jyotish = create_vedic_provider("jyotish_api", ephemeris)
    pyhora = create_vedic_provider("pyhora", ephemeris)

    left = jyotish.get_kundli(when, lat, lon)
    right = pyhora.get_kundli(when, lat, lon)
    failures: list[str] = []

    failures.extend(
        _compare_kundli(
            name,
            left,
            right,
            jyotish.get_vimshottari_dasha(when, lat, lon),
            pyhora.get_vimshottari_dasha(when, lat, lon),
        )
    )
    assert failures == [], "provider disagreements beyond tolerance:\n" + "\n".join(failures)


def _compare_kundli(
    chart: str,
    left: KundliResult,
    right: KundliResult,
    left_dasha: DashaTimeline,
    right_dasha: DashaTimeline,
) -> list[str]:
    failures: list[str] = []
    lagna_delta = circ_delta(left.lagna.longitude, right.lagna.longitude)
    hard = _log_and_collect(
        chart,
        "lagna longitude",
        lagna_delta,
        left.lagna.longitude,
        right.lagna.longitude,
        PLANET_TOLERANCE_DEG,
    )
    if hard:
        failures.append(hard)
    for field in ("sign", "nakshatra", "pada"):
        note = _log_and_collect(
            chart,
            f"lagna {field}",
            0.0,
            getattr(left.lagna, field),
            getattr(right.lagna, field),
            None,
        )
        if note:
            logger.warning(note)

    for graha_name, _field in (
        ("Sun", "sun"),
        ("Moon", "moon"),
        ("Mars", "mars"),
        ("Mercury", "mercury"),
        ("Jupiter", "jupiter"),
        ("Venus", "venus"),
        ("Saturn", "saturn"),
        ("Rahu", "rahu"),
        ("Ketu", "ketu"),
    ):
        a = _graha(left, graha_name)
        b = _graha(right, graha_name)
        tol = NODE_TOLERANCE_DEG if graha_name in {"Rahu", "Ketu"} else PLANET_TOLERANCE_DEG
        delta = circ_delta(a.longitude, b.longitude)
        hard = _log_and_collect(
            chart,
            f"{graha_name} longitude",
            delta,
            a.longitude,
            b.longitude,
            tol,
        )
        if hard:
            failures.append(hard)
        for field in (
            "sign",
            "nakshatra",
            "pada",
            "house",
            "retrograde",
            "rashi_lord",
            "nakshatra_lord",
        ):
            # Saturn (and other bodies near a station) can disagree on
            # retrograde while longitude differs by ~0.001°: jyotish_api uses
            # IEphemerisProvider; PyHora calls swe.calc_ut on its own path.
            # That is an expected edge case, not a dasha/kundli correctness bug.
            # Field mismatches are logged only; they do not fail the test.
            note = _log_and_collect(
                chart,
                f"{graha_name} {field}",
                0.0,
                getattr(a, field),
                getattr(b, field),
                None,
            )
            if note:
                logger.warning("%s (longitude delta=%.6f°)", note, delta)

    failures.extend(_compare_dasha(chart, left, left_dasha, right_dasha))
    return failures


def _moon_near_nakshatra_edge(moon_longitude: float) -> bool:
    offset = moon_longitude % NAKSHATRA_SPAN
    return offset < NAKSHATRA_EDGE_DEG or offset > (NAKSHATRA_SPAN - NAKSHATRA_EDGE_DEG)


def _compare_dasha(
    chart: str,
    kundli: KundliResult,
    left: DashaTimeline,
    right: DashaTimeline,
) -> list[str]:
    failures: list[str] = []
    if not left.periods or not right.periods:
        msg = (
            f"{chart}: empty dasha timeline "
            f"jyotish={len(left.periods)} pyhora={len(right.periods)}"
        )
        logger.warning(msg)
        return [msg]
    left_lords = [period.lord for period in left.periods]
    right_lords = [period.lord for period in right.periods]
    if left_lords != right_lords:
        logger.warning(
            "%s: mahadasha sequence jyotish_api=%s pyhora=%s",
            chart,
            left_lords,
            right_lords,
        )
    moon = _graha(kundli, "Moon").longitude
    if left.periods[0].lord != right.periods[0].lord:
        msg = (
            f"{chart}: first mahadasha lord jyotish_api={left.periods[0].lord} "
            f"pyhora={right.periods[0].lord} moon={moon:.6f}"
        )
        logger.warning(msg)
        if not _moon_near_nakshatra_edge(moon):
            failures.append(msg)
        return failures
    start_delta_days = abs(
        (left.periods[0].start - right.periods[0].start).total_seconds() / 86400.0
    )
    hard = _log_and_collect(
        chart,
        "first mahadasha start (days)",
        start_delta_days,
        left.periods[0].start.isoformat(),
        right.periods[0].start.isoformat(),
        DASHA_START_TOLERANCE_DAYS,
    )
    if hard:
        failures.append(hard)
    return failures


def test_jyotish_api_kundli_shape() -> None:
    ephemeris = SwissEphemerisProvider()
    provider = create_vedic_provider("jyotish_api", ephemeris)
    when = datetime(2000, 1, 1, 12, 0, tzinfo=UTC)
    kundli = provider.get_kundli(when, 0.0, 0.0)
    assert kundli.backend == "jyotish_api"
    assert len(kundli.grahas) == 9
    assert len(kundli.bhavas) == 12
    assert kundli.d9.lagna.sign
    assert len(kundli.d9.grahas) == 9
    assert kundli.mangal_dosha.from_lagna.reference == "lagna"
    assert kundli.mangal_dosha.from_moon.reference == "moon"
    assert kundli.mangal_dosha.from_venus.reference == "venus"
    dasha = provider.get_vimshottari_dasha(when, 0.0, 0.0)
    assert dasha.periods
    assert dasha.backend == "jyotish_api"
    assert dasha.periods[0].antardasha
    assert dasha.periods[0].antardasha[0].pratyantardasha


def test_compute_mahadasha_back_calculates_start_from_nakshatra_balance() -> None:
    """Moon halfway through Ashwini (Ketu, 7y) → first mahadasha began 3.5y before birth."""
    from vendor.vedic_jyotish.calculations.dasha import compute_mahadasha
    from vendor.vedic_jyotish.constants.nakshatras import NAKSHATRA_SPAN

    birth = datetime(2000, 1, 1, 12, 0, tzinfo=UTC)
    moon = NAKSHATRA_SPAN / 2.0
    periods = compute_mahadasha(moon, birth, levels=1)
    start = datetime.fromisoformat(periods[0]["start"])
    end = datetime.fromisoformat(periods[0]["end"])
    assert periods[0]["lord"] == "Ketu"
    assert start < birth < end
    elapsed_days = (birth - start).total_seconds() / 86400.0
    remaining_days = (end - birth).total_seconds() / 86400.0
    assert elapsed_days == pytest.approx(3.5 * 365.25, rel=1e-4)
    assert remaining_days == pytest.approx(3.5 * 365.25, rel=1e-4)
    assert periods[0]["duration_years"] == pytest.approx(7.0)


def test_pratyantardasha_nested_inside_backdated_antardasha() -> None:
    """Pratyantar bounds sit inside antar; first pratyantar starts at the true maha start.

    The mahadasha start is back-dated from birth by the nakshatra balance.
    Sub-periods must chain from that start, not from birth.
    """
    from datetime import timedelta

    from app.services.vedic import dasha_from_vendor
    from vendor.vedic_jyotish.calculations.dasha import compute_mahadasha
    from vendor.vedic_jyotish.constants.nakshatras import NAKSHATRA_SPAN

    birth = datetime(2000, 1, 1, 12, 0, tzinfo=UTC)
    moon = NAKSHATRA_SPAN / 2.0
    raw = compute_mahadasha(moon, birth, levels=3)
    timeline = dasha_from_vendor(raw, "test")
    maha = timeline.periods[0]
    assert maha.start < birth
    assert maha.antardasha
    first_antar = maha.antardasha[0]
    assert first_antar.start == maha.start
    assert first_antar.start != birth
    assert first_antar.pratyantardasha
    first_praty = first_antar.pratyantardasha[0]
    assert first_praty.start == first_antar.start
    assert first_praty.start < birth

    slack = timedelta(seconds=2)
    for antar in maha.antardasha:
        assert antar.start >= maha.start - slack
        assert antar.end <= maha.end + slack
        children = antar.pratyantardasha
        assert len(children) == 9
        assert children[0].start == antar.start
        for index, child in enumerate(children):
            assert child.start >= antar.start - slack
            assert child.end <= antar.end + slack
            if index + 1 < len(children):
                assert child.end == children[index + 1].start
        assert children[-1].end <= antar.end + slack
    assert maha.antardasha[-1].end <= maha.end + slack
