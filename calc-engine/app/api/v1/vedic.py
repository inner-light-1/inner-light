# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.v1.deps import get_vedic_provider
from app.schemas.vedic import (
    DashaTimeline,
    GunaMilanResult,
    KundliResult,
    VedicPairQuery,
    VedicQuery,
)
from app.services.protocols import IVedicProvider

router = APIRouter(prefix="/vedic", tags=["vedic"])

VedicDep = Annotated[IVedicProvider, Depends(get_vedic_provider)]


@router.post("/kundli", response_model=KundliResult)
def vedic_kundli(body: VedicQuery, provider: VedicDep) -> KundliResult:
    return provider.get_kundli(body.datetime_utc, body.latitude, body.longitude)


@router.post("/dasha", response_model=DashaTimeline)
def vedic_dasha(body: VedicQuery, provider: VedicDep) -> DashaTimeline:
    return provider.get_vimshottari_dasha(body.datetime_utc, body.latitude, body.longitude)


@router.post("/guna-milan", response_model=GunaMilanResult)
def vedic_guna_milan(body: VedicPairQuery, provider: VedicDep) -> GunaMilanResult:
    """Ashta Koota from both Moons. person_a = groom, person_b = bride."""
    return provider.get_guna_milan(
        body.person_a.datetime_utc,
        body.person_a.latitude,
        body.person_a.longitude,
        body.person_b.datetime_utc,
        body.person_b.latitude,
        body.person_b.longitude,
    )
