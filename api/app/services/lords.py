# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sign and nakshatra lords for planet/graha display rows.

Rashi rulers are the classical 12-sign table. Nakshatra lords are the
Vimshottari 9-lord cycle repeated three times (Ashwini→Revati) — the same
mapping used to sequence mahadasha, not a second 27-entry table.
"""

# Aries → Pisces. Same values as vendor.vedic_jyotish.constants.rashis.RASHI_LORDS.
RASHI_LORDS: dict[int, str] = {
    1: "Mars",
    2: "Venus",
    3: "Mercury",
    4: "Moon",
    5: "Sun",
    6: "Mercury",
    7: "Venus",
    8: "Mars",
    9: "Jupiter",
    10: "Saturn",
    11: "Saturn",
    12: "Jupiter",
}

# Vimshottari mahadasha order. Nakshatra 1..27 lords are this cycle × 3.
VIMSHOTTARI_ORDER: tuple[str, ...] = (
    "Ketu",
    "Venus",
    "Sun",
    "Moon",
    "Mars",
    "Rahu",
    "Jupiter",
    "Saturn",
    "Mercury",
)

NAKSHATRA_SPAN = 360.0 / 27.0


def rashi_lord_from_longitude(longitude: float) -> str:
    return RASHI_LORDS[int(longitude / 30) % 12 + 1]


def nakshatra_lord_from_longitude(longitude: float) -> str:
    nakshatra_index = int(longitude / NAKSHATRA_SPAN) % 27
    return VIMSHOTTARI_ORDER[nakshatra_index % 9]
