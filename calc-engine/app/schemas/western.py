# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

MAJOR_ASPECT = Literal["conjunction", "opposition", "trine", "square", "sextile"]


class WesternChartQuery(BaseModel):
    """UTC instant plus coordinates for a tropical natal chart."""

    datetime_utc: datetime
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    house_system: str = Field(
        default="P",
        description="House system letter (P=Placidus) or name. Default Placidus.",
    )


class SynastryRequest(BaseModel):
    chart_a: WesternChartQuery
    chart_b: WesternChartQuery


class NatalPlanet(BaseModel):
    name: str
    sign: str
    degree: float
    longitude: float
    house: int = Field(ge=1, le=12)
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
    houses: HouseCusps
    aspects: list[AspectHit]
    backend: str
    ephemeris_source: str


class SynastryResult(BaseModel):
    aspects: list[AspectHit]
    backend: str
    ephemeris_source: str
