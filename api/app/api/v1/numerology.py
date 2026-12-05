# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from fastapi import APIRouter

from app.api.v1.deps import NumerologyDep
from app.api.v1.openapi_responses import RATE_LIMITED_RESPONSES, VALIDATION_RESPONSES
from app.schemas.numerology import (
    LifePathRequest,
    LifePathResult,
    NumerologyProfileRequest,
    NumerologyProfileResult,
    PersonalDayRequest,
    PersonalDayResult,
)

router = APIRouter(
    prefix="/numerology",
    tags=["numerology"],
    responses={**RATE_LIMITED_RESPONSES, **VALIDATION_RESPONSES},
)


@router.post("/life-path", response_model=LifePathResult)
async def life_path(body: LifePathRequest, service: NumerologyDep) -> LifePathResult:
    return await service.life_path(body)


@router.post("/profile", response_model=NumerologyProfileResult)
async def numerology_profile(
    body: NumerologyProfileRequest, service: NumerologyDep
) -> NumerologyProfileResult:
    return await service.profile(body)


@router.post("/personal-day", response_model=PersonalDayResult)
async def personal_day(body: PersonalDayRequest, service: NumerologyDep) -> PersonalDayResult:
    return await service.personal_day(body)
