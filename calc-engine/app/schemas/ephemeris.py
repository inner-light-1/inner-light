# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import datetime

from pydantic import BaseModel, Field


class EclipticLongitude(BaseModel):
    tropical: float
    sidereal: float


class PlanetaryPositions(BaseModel):
    """Geocentric ecliptic longitudes. Sidereal uses Lahiri ayanamsha."""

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


class PlanetaryPositionsRequest(BaseModel):
    datetime_utc: datetime
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
