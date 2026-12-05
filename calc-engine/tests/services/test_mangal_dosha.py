"""Mangal / Kuja Dosha: published charts plus sourced cancellation rules.

Expected presence/absence for named natives comes from published kundlis,
not from this engine. House arithmetic from those published signs is
whole-sign counting (the classical "from Lagna / Moon / Venus" method).
"""

from __future__ import annotations

import sys
from datetime import UTC, datetime

import pytest

from app.schemas.vedic import MangalDoshaResult
from app.services.ephemeris import SwissEphemerisProvider
from app.services.factory import create_vedic_provider
from app.services.mangal_dosha import evaluate_mangal_dosha, whole_sign_house

# Albert Einstein — Kalmanas (https://www.kalmanas.com/chart/albert-einstein):
# Gemini Lagna; Mars Capricorn house 8 from Lagna, "activating Manglik Dosha";
# "Mars is exalted — reduces negative effects". Moon Scorpio, Venus Pisces
# (same table). Signs also in calc-engine charts.json (swetest Lahiri).
_EINSTEIN_SIGNS = {
    "lagna": "Gemini",
    "Moon": "Scorpio",
    "Venus": "Pisces",
    "Mars": "Capricorn",
    "Jupiter": "Aquarius",
    "Mercury": "Pisces",
}

# Lionel Messi — Kalmanas (https://www.kalmanas.com/chart/lionel-messi):
# Capricorn Lagna (prose); Mars Gemini house 6 from Lagna and house 2 from
# Moon, "activating Manglik Dosha". Table: Moon Taurus, Venus Taurus,
# Mercury Gemini (conjunct Mars), Jupiter Aries.
_MESSI_SIGNS = {
    "lagna": "Capricorn",
    "Moon": "Taurus",
    "Venus": "Taurus",
    "Mars": "Gemini",
    "Jupiter": "Aries",
    "Mercury": "Gemini",
}


def _evaluate(published: dict[str, str]) -> MangalDoshaResult:
    lagna = published["lagna"]
    grahas = {name: sign for name, sign in published.items() if name != "lagna"}
    return evaluate_mangal_dosha(lagna_sign=lagna, graha_signs=grahas)


def test_whole_sign_house_wraps_from_pisces_to_aries() -> None:
    assert whole_sign_house("Pisces", "Aries") == 2
    assert whole_sign_house("Aries", "Aries") == 1
    assert whole_sign_house("Gemini", "Capricorn") == 8


def test_dosha_houses_are_1_2_4_7_8_12_only() -> None:
    """Placement rule the user asked for; BPHS 80.47 omits 2, later practice adds it."""
    lagna = "Aries"
    # Keep Jupiter/Mercury off Mars so cancellation does not hide presence.
    base = {
        "Moon": "Leo",
        "Venus": "Sagittarius",
        "Jupiter": "Leo",
        "Mercury": "Leo",
    }
    present = {1: "Aries", 2: "Taurus", 4: "Cancer", 7: "Libra", 8: "Scorpio", 12: "Pisces"}
    absent = {3: "Gemini", 5: "Leo", 6: "Virgo", 9: "Sagittarius", 10: "Capricorn", 11: "Aquarius"}
    for house, mars in present.items():
        result = evaluate_mangal_dosha(lagna_sign=lagna, graha_signs={"Mars": mars, **base})
        assert result.from_lagna.house_from_reference == house
        assert result.from_lagna.dosha_present is True
    for house, mars in absent.items():
        result = evaluate_mangal_dosha(lagna_sign=lagna, graha_signs={"Mars": mars, **base})
        assert result.from_lagna.house_from_reference == house
        assert result.from_lagna.dosha_present is False
        assert result.from_lagna.cancellation_applied is False
        assert result.from_lagna.cancellation_rules == []


def test_einstein_published_kalmanas_lagna_present_exalted_moon_venus_absent() -> None:
    result = _evaluate(_EINSTEIN_SIGNS)
    assert result.from_lagna.house_from_reference == 8
    assert result.from_lagna.dosha_present is True
    assert result.from_lagna.cancellation_applied is True
    assert "mars_exalted" in result.from_lagna.cancellation_rules
    assert "jataka_chandrika_movable_sign" in result.from_lagna.cancellation_rules
    # Moon Scorpio → Mars Capricorn = 3rd; Venus Pisces → Mars Capricorn = 11th.
    assert result.from_moon.house_from_reference == 3
    assert result.from_moon.dosha_present is False
    assert result.from_moon.cancellation_applied is False
    assert result.from_venus.house_from_reference == 11
    assert result.from_venus.dosha_present is False
    assert result.from_lagna.dosha_present != result.from_moon.dosha_present


def test_messi_published_kalmanas_lagna_absent_moon_present() -> None:
    result = _evaluate(_MESSI_SIGNS)
    assert result.from_lagna.house_from_reference == 6
    assert result.from_lagna.dosha_present is False
    assert result.from_moon.house_from_reference == 2
    assert result.from_moon.dosha_present is True
    # Jataka Parijata: Mercury conjunct Mars (both Gemini on the published table).
    assert result.from_moon.cancellation_applied is True
    assert "mercury_conjunction_or_aspect" in result.from_moon.cancellation_rules
    assert result.from_venus.house_from_reference == 2
    assert result.from_venus.dosha_present is True
    assert result.from_lagna.dosha_present is False
    assert result.from_moon.dosha_present is True


def test_jupiter_aspect_is_5_7_9_not_the_reverse_mars_aspect() -> None:
    # Jupiter in Sagittarius aspects Aries (5th). Mars in 1st from Aries Lagna.
    result = evaluate_mangal_dosha(
        lagna_sign="Aries",
        graha_signs={
            "Mars": "Aries",
            "Moon": "Leo",
            "Venus": "Leo",
            "Jupiter": "Sagittarius",
            "Mercury": "Leo",
        },
    )
    assert result.from_lagna.dosha_present is True
    assert "jupiter_conjunction_or_aspect" in result.from_lagna.cancellation_rules
    # Mars in Sagittarius does not mean Jupiter in Aries is aspected *by* Jupiter.
    reverse = evaluate_mangal_dosha(
        lagna_sign="Aries",
        graha_signs={
            "Mars": "Sagittarius",
            "Moon": "Leo",
            "Venus": "Leo",
            "Jupiter": "Aries",
            "Mercury": "Leo",
        },
    )
    assert reverse.from_lagna.house_from_reference == 9
    assert reverse.from_lagna.dosha_present is False


def test_muhurta_chintamani_4th_or_7th_exempt_signs() -> None:
    result = evaluate_mangal_dosha(
        lagna_sign="Aries",
        graha_signs={
            "Mars": "Cancer",  # 4th, Karka — named in the MC verse
            "Moon": "Leo",
            "Venus": "Leo",
            "Jupiter": "Leo",
            "Mercury": "Leo",
        },
    )
    assert result.from_lagna.house_from_reference == 4
    assert result.from_lagna.dosha_present is True
    assert "muhurta_chintamani_4_or_7_exempt_sign" in result.from_lagna.cancellation_rules
    assert "mars_debilitated" in result.from_lagna.cancellation_rules


def test_no_cancellation_when_mars_in_2nd_taurus_without_guru_or_budha() -> None:
    result = evaluate_mangal_dosha(
        lagna_sign="Aries",
        graha_signs={
            "Mars": "Taurus",
            "Moon": "Leo",
            "Venus": "Leo",
            "Jupiter": "Leo",
            "Mercury": "Leo",
        },
    )
    assert result.from_lagna.house_from_reference == 2
    assert result.from_lagna.dosha_present is True
    assert result.from_lagna.cancellation_applied is False
    assert result.from_lagna.cancellation_rules == []


def _real_pysweph() -> bool:
    swe = sys.modules.get("swisseph")
    return swe is not None and not getattr(swe, "__il_stub__", False)


@pytest.mark.skipif(not _real_pysweph(), reason="needs real Swiss Ephemeris, not the test stub")
def test_einstein_kundli_field_matches_kalmanas() -> None:
    provider = create_vedic_provider("jyotish_api", SwissEphemerisProvider())
    kundli = provider.get_kundli(datetime(1879, 3, 14, 10, 50, tzinfo=UTC), 48.4, 10.0)
    mars = next(graha for graha in kundli.grahas if graha.name == "Mars")
    assert kundli.lagna.sign == "Gemini"
    assert mars.sign == "Capricorn"
    md = kundli.mangal_dosha
    assert md.from_lagna.house_from_reference == 8
    assert md.from_lagna.dosha_present is True
    assert md.from_lagna.cancellation_applied is True
    assert "mars_exalted" in md.from_lagna.cancellation_rules
    assert md.from_moon.dosha_present is False
    assert md.from_venus.dosha_present is False
    # Equal-house cusp numbering can put this Mars in the 7th; Kuja Dosha is
    # whole-sign, which is the 8th (Kalmanas / BPHS house count).
    assert mars.house != 8 or md.from_lagna.house_from_reference == 8
    assert md.from_lagna.house_from_reference == 8
