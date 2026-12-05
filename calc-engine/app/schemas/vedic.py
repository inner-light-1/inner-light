# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class VedicQuery(BaseModel):
    """UTC instant plus geographic coordinates for a D1 kundli or dasha request."""

    datetime_utc: datetime
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class Lagna(BaseModel):
    sign: str
    degree: float
    longitude: float
    nakshatra: str
    pada: int = Field(ge=1, le=4)


class GrahaPosition(BaseModel):
    name: str
    sign: str
    degree: float
    longitude: float
    house: int = Field(ge=1, le=12)
    retrograde: bool
    nakshatra: str
    pada: int = Field(ge=1, le=4)
    rashi_lord: str
    nakshatra_lord: str
    dignity: str | None = Field(
        default=None,
        description="Sign-level: exalted, debilitated, own_sign, or omitted/null.",
    )


class Bhava(BaseModel):
    house: int = Field(ge=1, le=12)
    cusp_longitude: float
    sign: str
    lord: str


class DivisionalPlacement(BaseModel):
    """One graha in a varga chart — sign only (what upstream D9 tests assert)."""

    name: str
    sign: str


class DivisionalLagna(BaseModel):
    sign: str


class DivisionalChart(BaseModel):
    """Navamsha (D9) signs.

    Built from the same D1 sidereal longitudes as ``grahas`` (including Rahu/Ketu
    under the configured ``NODE_MODE``). Degrees are omitted: validation is
    sign-level, matching vedic-jyotish-api / Deva.guru.
    """

    lagna: DivisionalLagna
    grahas: list[DivisionalPlacement] = Field(min_length=9, max_length=9)


class MangalDoshaCheck(BaseModel):
    """One school's count: Mars from Lagna, from Moon, or from Venus.

    ``dosha_present`` is the raw placement (houses 1, 2, 4, 7, 8, 12,
    whole-sign). Cancellation is reported beside it, never folded into a
    single yes/no — schools disagree on which of the three counts, and on
    which nivarana rules apply.
    """

    reference: Literal["lagna", "moon", "venus"]
    house_from_reference: int = Field(ge=1, le=12)
    dosha_present: bool
    cancellation_applied: bool
    cancellation_rules: list[str] = Field(default_factory=list)


class MangalDoshaResult(BaseModel):
    """Mangal / Kuja Dosha for a single D1 kundli. Three checks, not one."""

    house_counting: Literal["whole_sign"] = "whole_sign"
    dosha_houses: tuple[int, int, int, int, int, int] = (1, 2, 4, 7, 8, 12)
    from_lagna: MangalDoshaCheck
    from_moon: MangalDoshaCheck
    from_venus: MangalDoshaCheck


class KundliResult(BaseModel):
    """D1 (Rasi) chart plus sign-only D9 Navamsha.

    ``grahas`` are D1. ``d9`` is Navamsha signs for lagna and the same nine
    grahas, using those D1 longitudes (not a second ephemeris pass).
    ``mangal_dosha`` is whole-sign Mars from Lagna, Moon, and Venus separately.
    """

    lagna: Lagna
    grahas: list[GrahaPosition] = Field(min_length=9, max_length=9)
    bhavas: list[Bhava] = Field(min_length=12, max_length=12)
    d9: DivisionalChart
    mangal_dosha: MangalDoshaResult
    backend: str


class DashaPeriod(BaseModel):
    lord: str
    start: datetime
    end: datetime
    duration_years: float
    antardasha: list[DashaPeriod] = Field(default_factory=list)
    pratyantardasha: list[DashaPeriod] = Field(
        default_factory=list,
        description="Present on antardasha rows when dasha is computed to levels=3.",
    )


class DashaTimeline(BaseModel):
    system: str = "vimshottari"
    periods: list[DashaPeriod]
    backend: str


class VedicPairQuery(BaseModel):
    """Two timed moments. person_a is the groom (vara), person_b the bride (vadhu)."""

    person_a: VedicQuery
    person_b: VedicQuery


class GunaMilanMoon(BaseModel):
    nakshatra: str
    sign: str
    pada: int = Field(ge=1, le=4)
    nadi: str
    gana: str
    yoni: str
    varna: str
    vashya: str
    rashi_lord: str


class KootaScore(BaseModel):
    name: Literal[
        "varna",
        "vashya",
        "tara",
        "yoni",
        "graha_maitri",
        "gana",
        "bhakoot",
        "nadi",
    ]
    obtained: float
    maximum: float
    detail: str


class GunaMilanResult(BaseModel):
    """Ashta Koota / 36-point Guna Milan. Separate from Western aspect synastry.

    ``person_a`` is scored as the groom, ``person_b`` as the bride. Varna, Vashya,
    Gana, Yoni, and Graha Maitri are directional — swapping the two people can
    change the total. ``nadi_dosha`` is the raw same-Nadi flag; it is not folded
    into a vague yes/no with the 36-point total.
    """

    person_a: GunaMilanMoon
    person_b: GunaMilanMoon
    kootas: list[KootaScore] = Field(min_length=8, max_length=8)
    total: float
    maximum: float = 36
    nadi_dosha: bool
    nadi_dosha_note: str
    backend: str
