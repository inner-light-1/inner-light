# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sign-level graha dignity from vendored exaltation / debilitation / own-sign tables.

Priority matches upstream vedic-jyotish-api ``calculations/grahas._dignity``:
exalted, then debilitated, then own_sign. Mercury in Virgo is exalted (not
own_sign). Comparison with PyJHora is sign-level — that library defaults to
deep-exaltation degree and must have that strictness disabled.
"""

from __future__ import annotations

from typing import Literal

from vendor.vedic_jyotish.constants.grahas import DEBILITATION, EXALTATION, OWN_SIGNS
from vendor.vedic_jyotish.constants.rashis import longitude_to_rashi

Dignity = Literal["exalted", "debilitated", "own_sign"]


def dignity_for_rashi(graha: str, rashi: int) -> Dignity | None:
    """Return dignity for a graha in rashi 1–12, or None if none of the three."""
    if EXALTATION.get(graha) == rashi:
        return "exalted"
    if DEBILITATION.get(graha) == rashi:
        return "debilitated"
    if rashi in OWN_SIGNS.get(graha, set()):
        return "own_sign"
    return None


def graha_dignity(graha: str, longitude: float) -> Dignity | None:
    return dignity_for_rashi(graha, longitude_to_rashi(longitude))
