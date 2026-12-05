# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import BirthEventRequest, MomentLocation

MAJOR_ASPECT = Literal["conjunction", "opposition", "trine", "square", "sextile"]


class WesternChartQuery(MomentLocation):
    house_system: str = Field(
        default="P",
        description="House system letter (P=Placidus) or name. Default Placidus.",
    )


class SynastryRequest(BaseModel):
    person_a: BirthEventRequest
    person_b: BirthEventRequest


class NatalPlanet(BaseModel):
    name: str
    sign: str
    degree: float
    longitude: float
    house: int | None = Field(default=None, ge=1, le=12)
    retrograde: bool = False
    rashi_lord: str
    nakshatra_lord: str


class HouseCusp(BaseModel):
    number: int = Field(ge=1, le=12)
    longitude: float
    sign: str


class HouseCusps(BaseModel):
    system: str
    system_code: str
    cusps: list[HouseCusp] = Field(min_length=12, max_length=12)


class AspectHit(BaseModel):
    planet_a: str
    planet_b: str
    aspect: MAJOR_ASPECT
    angle: float
    orb: float


class NatalChartResult(BaseModel):
    planets: list[NatalPlanet]
    houses: HouseCusps | None = None
    aspects: list[AspectHit] | None = None
    backend: str
    ephemeris_source: str
    houses_available: bool = True
    note: str | None = None


class SynastryResult(BaseModel):
    aspects: list[AspectHit]
    backend: str
    ephemeris_source: str
    person_a_houses_available: bool = True
    person_b_houses_available: bool = True


class EclipticLongitude(BaseModel):
    tropical: float
    sidereal: float


class PlanetaryPositions(BaseModel):
    sun: EclipticLongitude
    moon: EclipticLongitude
    mercury: EclipticLongitude
    venus: EclipticLongitude
    mars: EclipticLongitude
    jupiter: EclipticLongitude
    saturn: EclipticLongitude
    rahu: EclipticLongitude
    ketu: EclipticLongitude
    lahiri_ayanamsha: float
    precision_note: str | None = None
