"""Ashta Koota / Guna Milan against published pair totals and classical tables.

Same-nakshatra totals of 28/36 with Nadi Dosha are independently published
(e.g. GrahaGuru) and equal the arithmetic 1+2+3+4+5+6+7+0 when both Moons
share nakshatra and sign. Bharani–Krittika in Aries = 29 is the same source
with Krittika's first-pada (Aries) sign.
"""

from __future__ import annotations

import sys
from datetime import UTC, datetime

import pytest

from app.schemas.vedic import GunaMilanResult
from app.services.ephemeris import SwissEphemerisProvider
from app.services.factory import create_vedic_provider
from app.services.guna_milan import MoonKey, evaluate_guna_milan

_MAX = {
    "varna": 1,
    "vashya": 2,
    "tara": 3,
    "yoni": 4,
    "graha_maitri": 5,
    "gana": 6,
    "bhakoot": 7,
    "nadi": 8,
}


def _score(groom: MoonKey, bride: MoonKey) -> GunaMilanResult:
    return evaluate_guna_milan(groom, bride, backend="test")


def _koota(result: GunaMilanResult, name: str) -> float:
    for item in result.kootas:
        if item.name == name:
            return item.obtained
    raise AssertionError(name)


def test_eight_kootas_sum_to_thirty_six_maximum() -> None:
    assert sum(_MAX.values()) == 36


def test_same_nakshatra_same_sign_is_28_with_nadi_dosha() -> None:
    """GrahaGuru same-star chart: Ashwini, Bharani, Rohini, Magha = 28/36."""
    pairs = (
        MoonKey("Ashwini", "Aries", 1, 5.0),
        MoonKey("Bharani", "Aries", 1, 20.0),
        MoonKey("Rohini", "Taurus", 1, 10.0),
        MoonKey("Magha", "Leo", 1, 5.0),
        MoonKey("Hasta", "Virgo", 1, 5.0),
        MoonKey("Revati", "Pisces", 1, 20.0),
        MoonKey("Anuradha", "Scorpio", 1, 10.0),
        MoonKey("Shravana", "Capricorn", 1, 20.0),
    )
    for moon in pairs:
        result = _score(moon, moon)
        assert result.total == 28
        assert result.nadi_dosha is True
        assert _koota(result, "varna") == 1
        assert _koota(result, "vashya") == 2
        assert _koota(result, "tara") == 3
        assert _koota(result, "yoni") == 4
        assert _koota(result, "graha_maitri") == 5
        assert _koota(result, "gana") == 6
        assert _koota(result, "bhakoot") == 7
        assert _koota(result, "nadi") == 0


def test_bharani_krittika_aries_is_29() -> None:
    """GrahaGuru Bharani–Krittika 29/36 with Krittika pada 1 in Aries."""
    result = _score(
        MoonKey("Bharani", "Aries", 4, 25.0),
        MoonKey("Krittika", "Aries", 1, 2.0),
    )
    assert result.total == 29
    assert result.nadi_dosha is False
    assert _koota(result, "nadi") == 8
    assert _koota(result, "gana") == 0


def test_krittika_rohini_same_nadi_flags_nadi_dosha() -> None:
    """Both Antya Nadi (Ishvaram / cyclic table). Raw Nadi koota 0."""
    result = _score(
        MoonKey("Krittika", "Taurus", 4, 20.0),
        MoonKey("Rohini", "Taurus", 1, 10.0),
    )
    assert result.nadi_dosha is True
    assert _koota(result, "nadi") == 0
    assert "Nadi Dosha" in result.nadi_dosha_note


def test_aries_taurus_is_bhakoot_dosha_2_12() -> None:
    result = _score(
        MoonKey("Ashwini", "Aries", 1, 5.0),
        MoonKey("Rohini", "Taurus", 1, 10.0),
    )
    assert _koota(result, "bhakoot") == 0
    assert result.nadi_dosha is False
    assert _koota(result, "nadi") == 8


def test_nadi_membership_matches_published_adi_madhya_antya_lists() -> None:
    adi = {
        "Ashwini",
        "Ardra",
        "Punarvasu",
        "Uttara Phalguni",
        "Hasta",
        "Jyeshtha",
        "Moola",
        "Shatabhisha",
        "Purva Bhadrapada",
    }
    madhya = {
        "Bharani",
        "Mrigashira",
        "Pushya",
        "Purva Phalguni",
        "Chitra",
        "Anuradha",
        "Purva Ashadha",
        "Dhanishtha",
        "Uttara Bhadrapada",
    }
    antya = {
        "Krittika",
        "Rohini",
        "Ashlesha",
        "Magha",
        "Swati",
        "Vishakha",
        "Uttara Ashadha",
        "Shravana",
        "Revati",
    }
    from vendor.vedic_jyotish.constants.nakshatras import NAKSHATRA_NAMES

    for name in NAKSHATRA_NAMES.values():
        moon = _score(MoonKey(name, "Aries", 1, 5.0), MoonKey(name, "Aries", 1, 5.0)).person_a
        if name in adi:
            assert moon.nadi == "Adi", name
        elif name in madhya:
            assert moon.nadi == "Madhya", name
        elif name in antya:
            assert moon.nadi == "Antya", name
        else:
            raise AssertionError(name)


def test_published_pair_totals_match_grahaguru_and_asksoma() -> None:
    """Ground truth like SAV=337: published pair scores, not self-generated.

    Same-star 28 and Bharani-Krittika 29 are GrahaGuru's 27×27 chart
    (https://grahaguru.in/nakshatra-compatibility/). AskSoma publishes
    Rohini-Mrigashira 36/36, Ashwini-Bharani 34/36, and Magha-Purva Phalguni
    83% (=30/36) at https://asksoma.ai/nakshatra-compatibility. Spanning-sign
    nakshatras are only used when the published page and the Moon sign agree
    (Krittika pada 1 in Aries; Mrigashira pada 1 in Taurus).
    """
    published = (
        (MoonKey("Ashwini", "Aries", 1, 5.0), MoonKey("Ashwini", "Aries", 1, 5.0), 28, True),
        (MoonKey("Bharani", "Aries", 1, 20.0), MoonKey("Bharani", "Aries", 1, 20.0), 28, True),
        (MoonKey("Krittika", "Aries", 1, 2.0), MoonKey("Krittika", "Aries", 1, 2.0), 28, True),
        (MoonKey("Rohini", "Taurus", 1, 10.0), MoonKey("Rohini", "Taurus", 1, 10.0), 28, True),
        (MoonKey("Magha", "Leo", 1, 5.0), MoonKey("Magha", "Leo", 1, 5.0), 28, True),
        (MoonKey("Hasta", "Virgo", 1, 5.0), MoonKey("Hasta", "Virgo", 1, 5.0), 28, True),
        (
            MoonKey("Bharani", "Aries", 4, 25.0),
            MoonKey("Krittika", "Aries", 1, 2.0),
            29,
            False,
        ),
        (
            MoonKey("Bharani", "Aries", 1, 20.0),
            MoonKey("Ashwini", "Aries", 1, 5.0),
            34,
            False,
        ),
        (
            MoonKey("Rohini", "Taurus", 2, 15.0),
            MoonKey("Mrigashira", "Taurus", 1, 25.0),
            36,
            False,
        ),
        (
            MoonKey("Magha", "Leo", 1, 5.0),
            MoonKey("Purva Phalguni", "Leo", 1, 20.0),
            30,
            False,
        ),
        (
            MoonKey("Purva Phalguni", "Leo", 1, 20.0),
            MoonKey("Magha", "Leo", 1, 5.0),
            30,
            False,
        ),
    )
    for groom, bride, total, nadi_dosha in published:
        result = _score(groom, bride)
        assert result.total == total, (groom.nakshatra, bride.nakshatra, result.total)
        assert result.nadi_dosha is nadi_dosha
        assert result.maximum == 36


def test_guna_milan_is_directional_for_gana() -> None:
    ashwini = MoonKey("Ashwini", "Aries", 1, 5.0)  # Deva
    bharani = MoonKey("Bharani", "Aries", 1, 20.0)  # Manushya
    groom_deva = _score(ashwini, bharani)
    groom_manushya = _score(bharani, ashwini)
    assert _koota(groom_deva, "gana") == 5
    assert _koota(groom_manushya, "gana") == 6
    assert groom_deva.total != groom_manushya.total


def _real_pysweph() -> bool:
    swe = sys.modules.get("swisseph")
    return swe is not None and not getattr(swe, "__il_stub__", False)


@pytest.mark.skipif(not _real_pysweph(), reason="needs real Swiss Ephemeris, not the test stub")
def test_einstein_matched_to_himself_is_28_with_nadi_dosha() -> None:
    """Same Moon twice is the published same-nakshatra 28 + Nadi Dosha case."""
    provider = create_vedic_provider("jyotish_api", SwissEphemerisProvider())
    when = datetime(1879, 3, 14, 10, 50, tzinfo=UTC)
    result = provider.get_guna_milan(when, 48.4, 10.0, when, 48.4, 10.0)
    assert result.person_a.nakshatra == result.person_b.nakshatra
    assert result.person_a.sign == result.person_b.sign
    assert result.total == 28
    assert result.nadi_dosha is True
    assert result.kootas[-1].name == "nadi"
    assert result.kootas[-1].obtained == 0
