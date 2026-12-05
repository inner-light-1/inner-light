# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from fastapi import APIRouter

from app.api.v1.deps import VedicDep
from app.api.v1.openapi_responses import NOT_FOUND_RESPONSES, RATE_LIMITED_RESPONSES
from app.schemas.common import BirthEventRequest
from app.schemas.vedic import DashaTimeline, GunaMilanRequest, GunaMilanResult, KundliResult

router = APIRouter(
    prefix="/astrology/vedic",
    tags=["astrology"],
    responses={**RATE_LIMITED_RESPONSES, **NOT_FOUND_RESPONSES},
)


@router.post("/kundli", response_model=KundliResult, response_model_exclude_none=True)
async def vedic_kundli(body: BirthEventRequest, service: VedicDep) -> KundliResult:
    return await service.kundli(body)


@router.post("/dasha", response_model=DashaTimeline)
async def vedic_dasha(body: BirthEventRequest, service: VedicDep) -> DashaTimeline:
    return await service.dasha(body)


@router.post("/synastry/guna-milan", response_model=GunaMilanResult)
async def vedic_guna_milan(body: GunaMilanRequest, service: VedicDep) -> GunaMilanResult:
    """Ashta Koota from both Moons. Separate from POST /astrology/western/synastry."""
    return await service.guna_milan(body.person_a, body.person_b)
