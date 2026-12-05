"""Exhaustive classical rashi / nakshatra lord tables for display rows."""

from __future__ import annotations

from app.services.lords import (
    NAKSHATRA_SPAN,
    RASHI_LORDS,
    VIMSHOTTARI_ORDER,
    nakshatra_lord_from_longitude,
    rashi_lord_from_longitude,
)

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
        assert rashi_lord_from_longitude(longitude) == lord
        assert rashi_lord_from_longitude(sign_index * 30.0) == lord
        assert rashi_lord_from_longitude(sign_index * 30.0 + 29.9999) == lord


def test_nakshatra_lords_are_the_vimshottari_map_for_all_twenty_seven() -> None:
    assert VIMSHOTTARI_ORDER == CLASSICAL_NAKSHATRA_LORDS[:9]
    table = tuple(VIMSHOTTARI_ORDER[i % 9] for i in range(27))
    assert table == CLASSICAL_NAKSHATRA_LORDS
    for nak_index, lord in enumerate(CLASSICAL_NAKSHATRA_LORDS):
        longitude = nak_index * NAKSHATRA_SPAN + NAKSHATRA_SPAN / 2.0
        assert nakshatra_lord_from_longitude(longitude) == lord
        assert nakshatra_lord_from_longitude(nak_index * NAKSHATRA_SPAN + 0.001) == lord
