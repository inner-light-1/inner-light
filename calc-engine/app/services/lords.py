# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sign and nakshatra lords for planet/graha rows.

Rashi rulers are the classical 12-sign table (``RASHI_LORDS``). Nakshatra
lords are ``NAKSHATRA_LORDS`` — the same 27-entry map Vimshottari mahadasha
uses to pick the starting dasha lord from the Moon. Do not fork a second list.
"""

from vendor.vedic_jyotish.constants.dashas import DASHA_ORDER
from vendor.vedic_jyotish.constants.nakshatras import (
    NAKSHATRA_LORDS,
    NAKSHATRA_SPAN,
    longitude_to_nakshatra,
)
from vendor.vedic_jyotish.constants.rashis import RASHI_LORDS, longitude_to_rashi


def rashi_lord_from_longitude(longitude: float) -> str:
    return RASHI_LORDS[longitude_to_rashi(longitude)]


def nakshatra_lord_from_longitude(longitude: float) -> str:
    return NAKSHATRA_LORDS[longitude_to_nakshatra(longitude)]


def vimshottari_nakshatra_lord_sequence() -> tuple[str, ...]:
    """The 27 nakshatra lords as three repeats of the Vimshottari order."""
    return tuple(DASHA_ORDER[i % 9] for i in range(27))


__all__ = (
    "DASHA_ORDER",
    "NAKSHATRA_LORDS",
    "NAKSHATRA_SPAN",
    "RASHI_LORDS",
    "nakshatra_lord_from_longitude",
    "rashi_lord_from_longitude",
    "vimshottari_nakshatra_lord_sequence",
)
