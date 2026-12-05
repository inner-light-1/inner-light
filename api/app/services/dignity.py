# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sign-level graha dignity (exalted / debilitated / own_sign).

Same classical tables as calc-engine ``vendor.vedic_jyotish.constants.grahas``.
Used when the API builds graha rows from date-only positions (no kundli call).
"""

from __future__ import annotations

from typing import Literal

Dignity = Literal["exalted", "debilitated", "own_sign"]

EXALTATION: dict[str, int] = {
    "Sun": 1,
    "Moon": 2,
    "Mars": 10,
    "Mercury": 6,
    "Jupiter": 4,
    "Venus": 12,
    "Saturn": 7,
    "Rahu": 3,
    "Ketu": 9,
}

DEBILITATION: dict[str, int] = {
    "Sun": 7,
    "Moon": 8,
    "Mars": 4,
    "Mercury": 12,
    "Jupiter": 10,
    "Venus": 6,
    "Saturn": 1,
    "Rahu": 9,
    "Ketu": 3,
}

OWN_SIGNS: dict[str, set[int]] = {
    "Sun": {5},
    "Moon": {4},
    "Mars": {1, 8},
    "Mercury": {3, 6},
    "Jupiter": {9, 12},
    "Venus": {2, 7},
    "Saturn": {10, 11},
    "Rahu": {11},
    "Ketu": {8},
}


def dignity_for_rashi(graha: str, rashi: int) -> Dignity | None:
    if EXALTATION.get(graha) == rashi:
        return "exalted"
    if DEBILITATION.get(graha) == rashi:
        return "debilitated"
    if rashi in OWN_SIGNS.get(graha, set()):
        return "own_sign"
    return None


def graha_dignity(graha: str, longitude: float) -> Dignity | None:
    rashi = int(longitude / 30) % 12 + 1
    return dignity_for_rashi(graha, rashi)
