# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import BirthEventRequest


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
    house: int | None = Field(default=None, ge=1, le=12)
    retrograde: bool
    nakshatra: str | None = None
    pada: int | None = Field(default=None, ge=1, le=4)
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
    """One graha in a varga chart — sign only."""

    name: str
    sign: str


class DivisionalLagna(BaseModel):
    sign: str


class DivisionalChart(BaseModel):
    """Navamsha (D9) signs from the same D1 longitudes as ``grahas``.

    Timed kundlis include lagna. Date-only kundlis omit lagna (houses are
    unavailable) but still return graha D9 signs from midnight longitudes.
    """

    lagna: DivisionalLagna | None = None
    grahas: list[DivisionalPlacement] = Field(min_length=9, max_length=9)


class MangalDoshaCheck(BaseModel):
    """One school's count: Mars from Lagna, from Moon, or from Venus."""

    reference: Literal["lagna", "moon", "venus"]
    house_from_reference: int = Field(ge=1, le=12)
    dosha_present: bool
    cancellation_applied: bool
    cancellation_rules: list[str] = Field(default_factory=list)


class MangalDoshaResult(BaseModel):
    """Mangal / Kuja Dosha. Three checks, never collapsed to one yes/no."""

    house_counting: Literal["whole_sign"] = "whole_sign"
    dosha_houses: tuple[int, int, int, int, int, int] = (1, 2, 4, 7, 8, 12)
    from_lagna: MangalDoshaCheck
    from_moon: MangalDoshaCheck
    from_venus: MangalDoshaCheck


class KundliResult(BaseModel):
    lagna: Lagna | None = None
    grahas: list[GrahaPosition] = Field(min_length=9, max_length=9)
    bhavas: list[Bhava] | None = None
    d9: DivisionalChart | None = Field(
        default=None,
        description=(
            "Sign-only Navamsha (D9). Same Rahu/Ketu node_mode as D1 grahas. "
            "Present on timed kundlis from calc-engine; omitted when birth time "
            "is unknown (no lagna to map)."
        ),
    )
    mangal_dosha: MangalDoshaResult | None = Field(
        default=None,
        description=(
            "Whole-sign Mars from Lagna, Moon, and Venus separately. "
            "Omitted when birth time is unknown (no Lagna; Moon sign at midnight "
            "would also be dishonest)."
        ),
    )
    backend: str
    houses_available: bool = True
    note: str | None = None


class DashaPeriod(BaseModel):
    lord: str
    start: datetime
    end: datetime
    duration_years: float
    antardasha: list[DashaPeriod] = Field(default_factory=list)
    pratyantardasha: list[DashaPeriod] = Field(
        default_factory=list,
        description="Nested under each antardasha when calc-engine returns levels=3.",
    )


class DashaTimeline(BaseModel):
    system: str = "vimshottari"
    periods: list[DashaPeriod]
    backend: str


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

    person_a is the groom (vara), person_b the bride (vadhu). Directional kootas
    can change if the two people are swapped. nadi_dosha is the raw same-Nadi flag.
    """

    person_a: GunaMilanMoon
    person_b: GunaMilanMoon
    kootas: list[KootaScore] = Field(min_length=8, max_length=8)
    total: float
    maximum: float = 36
    nadi_dosha: bool
    nadi_dosha_note: str
    backend: str


class GunaMilanRequest(BaseModel):
    """Two birth events. person_a is the groom (vara), person_b the bride (vadhu).

    Separate from POST /api/v1/astrology/western/synastry (Western aspects). Guna Milan
    uses only each person's Moon nakshatra and Moon sign.
    """

    person_a: BirthEventRequest
    person_b: BirthEventRequest
