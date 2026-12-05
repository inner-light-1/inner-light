# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from uuid import UUID

from fastapi import APIRouter, status

from app.api.v1.deps import AstrologyDep
from app.api.v1.openapi_responses import NOT_FOUND_RESPONSES, RATE_LIMITED_RESPONSES
from app.schemas.astrology import (
    NatalChartResult,
    PlanetaryPositions,
    SynastryRequest,
    SynastryResult,
)
from app.schemas.common import BirthEventRequest, BirthProfileCreate, BirthProfileRead

router = APIRouter(
    prefix="/astrology/western",
    tags=["astrology"],
    responses={**RATE_LIMITED_RESPONSES, **NOT_FOUND_RESPONSES},
)


@router.post(
    "/positions",
    response_model=PlanetaryPositions,
    response_model_exclude_none=True,
)
async def planetary_positions(body: BirthEventRequest, service: AstrologyDep) -> PlanetaryPositions:
    return await service.planetary_positions(body)


@router.post("/birth-chart", response_model=NatalChartResult, response_model_exclude_none=True)
@router.post(
    "/natal-chart",
    response_model=NatalChartResult,
    response_model_exclude_none=True,
    include_in_schema=False,
)
async def birth_chart(body: BirthEventRequest, service: AstrologyDep) -> NatalChartResult:
    return await service.natal_chart(body)


@router.post("/synastry", response_model=SynastryResult)
async def synastry(body: SynastryRequest, service: AstrologyDep) -> SynastryResult:
    return await service.synastry(body)


@router.post("/profiles", response_model=BirthProfileRead, status_code=status.HTTP_201_CREATED)
async def create_profile(body: BirthProfileCreate, service: AstrologyDep) -> BirthProfileRead:
    return await service.create_profile_with_natal_chart(body)


@router.get(
    "/profiles/{profile_id}",
    response_model=BirthProfileRead,
    responses=NOT_FOUND_RESPONSES,
)
async def get_profile(profile_id: UUID, service: AstrologyDep) -> BirthProfileRead:
    return await service.get_profile(profile_id)
