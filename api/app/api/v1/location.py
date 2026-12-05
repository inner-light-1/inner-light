# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Annotated

from fastapi import APIRouter, Query

from app.api.v1.deps import LocationDep
from app.api.v1.openapi_responses import RATE_LIMITED_RESPONSES, VALIDATION_RESPONSES
from app.schemas.location import LocationCandidate

router = APIRouter(
    prefix="/location",
    tags=["location"],
    responses={**RATE_LIMITED_RESPONSES, **VALIDATION_RESPONSES},
)


@router.get("/search", response_model=list[LocationCandidate])
async def search_locations(
    service: LocationDep,
    query: Annotated[
        str,
        Query(min_length=1, max_length=100, description="City name or 'city, country'"),
    ],
    limit: Annotated[
        int,
        Query(ge=1, le=8, description="Max ranked Nominatim candidates (1–8). Default 8."),
    ] = 8,
) -> list[LocationCandidate]:
    return await service.search(query, limit=limit)
