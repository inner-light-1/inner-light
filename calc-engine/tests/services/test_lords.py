"""Exhaustive classical rashi / nakshatra lord tables.

These lookups are fixed: 12 sign rulers and the 27 nakshatra lords used by
Vimshottari mahadasha. The response helpers must use those same tables, not a
forked copy.
"""

from __future__ import annotations

from datetime import UTC, datetime

from app.services.lords import (
    DASHA_ORDER,
    NAKSHATRA_LORDS,
    NAKSHATRA_SPAN,
    RASHI_LORDS,
    nakshatra_lord_from_longitude,
    rashi_lord_from_longitude,
    vimshottari_nakshatra_lord_sequence,
)
from vendor.vedic_jyotish.calculations import dasha
from vendor.vedic_jyotish.constants.nakshatras import longitude_to_nakshatra
from vendor.vedic_jyotish.constants.rashis import longitude_to_rashi

# Brihat Parashara / standard Jyotish: Aries→Pisces rulers.
CLASSICAL_RASHI_LORDS: tuple[str, ...] = (
    "Mars",
    "Venus",
    "Mercury",
    "Moon",
    "Sun",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Saturn",
    "Jupiter",
)

# Ashwini→Revati: Vimshottari order (Ketu…Mercury) repeated three times.
CLASSICAL_NAKSHATRA_LORDS: tuple[str, ...] = (
    "Ketu",
    "Venus",
    "Sun",
    "Moon",
    "Mars",
    "Rahu",
    "Jupiter",
    "Saturn",
    "Mercury",
) * 3


def test_rashi_lords_match_classical_table_for_all_twelve_signs() -> None:
    assert tuple(RASHI_LORDS[i] for i in range(1, 13)) == CLASSICAL_RASHI_LORDS
    for sign_index, lord in enumerate(CLASSICAL_RASHI_LORDS):
        longitude = sign_index * 30.0 + 15.0
        assert longitude_to_rashi(longitude) == sign_index + 1
        assert rashi_lord_from_longitude(longitude) == lord
        assert rashi_lord_from_longitude(sign_index * 30.0) == lord
        assert rashi_lord_from_longitude(sign_index * 30.0 + 29.9999) == lord


def test_nakshatra_lords_are_the_vimshottari_map_for_all_twenty_seven() -> None:
    table = tuple(NAKSHATRA_LORDS[i] for i in range(1, 28))
    assert table == CLASSICAL_NAKSHATRA_LORDS
    assert table == vimshottari_nakshatra_lord_sequence()
    assert table == tuple(DASHA_ORDER[i % 9] for i in range(27))
    assert dasha.NAKSHATRA_LORDS is NAKSHATRA_LORDS

    birth = datetime(2000, 1, 1, tzinfo=UTC)
    for nak_index, lord in enumerate(CLASSICAL_NAKSHATRA_LORDS):
        longitude = nak_index * NAKSHATRA_SPAN + NAKSHATRA_SPAN / 2.0
        assert longitude_to_nakshatra(longitude) == nak_index + 1
        assert nakshatra_lord_from_longitude(longitude) == lord
        assert nakshatra_lord_from_longitude(nak_index * NAKSHATRA_SPAN + 0.001) == lord
        periods = dasha.compute_mahadasha(longitude, birth, levels=1)
        assert periods[0]["lord"] == lord
