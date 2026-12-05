# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.v1.deps import get_ephemeris_provider, get_western_provider
from app.schemas.ephemeris import PlanetaryPositions, PlanetaryPositionsRequest
from app.schemas.western import (
    NatalChartResult,
    SynastryRequest,
    SynastryResult,
    WesternChartQuery,
)
from app.services.protocols import IEphemerisProvider, IWesternProvider

router = APIRouter(prefix="/western", tags=["western"])

EphemerisDep = Annotated[IEphemerisProvider, Depends(get_ephemeris_provider)]
WesternDep = Annotated[IWesternProvider, Depends(get_western_provider)]


@router.post("/positions", response_model=PlanetaryPositions)
def planetary_positions(
    body: PlanetaryPositionsRequest,
    provider: EphemerisDep,
) -> PlanetaryPositions:
    return provider.get_planetary_positions(body.datetime_utc, body.latitude, body.longitude)


@router.post("/natal-chart", response_model=NatalChartResult)
def natal_chart(body: WesternChartQuery, provider: WesternDep) -> NatalChartResult:
    return provider.get_natal_chart(
        body.datetime_utc,
        body.latitude,
        body.longitude,
        body.house_system,
    )


@router.post("/synastry", response_model=SynastryResult)
def synastry(body: SynastryRequest, provider: WesternDep) -> SynastryResult:
    return provider.get_synastry(body.chart_a, body.chart_b)
