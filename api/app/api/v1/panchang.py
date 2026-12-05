# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError

from app.api.v1.deps import PanchangDep
from app.api.v1.openapi_responses import (
    NOT_FOUND_RESPONSES,
    PANCHANG_VALIDATION_RESPONSES,
    RATE_LIMITED_RESPONSES,
)
from app.schemas.common import PlaceInput
from app.schemas.panchang import ChoghadiyaPeriod, MoonVisibilityResult, PanchangResult
from app.schemas.tithi_scan import TithiScanRequest, TithiScanResult
from app.services.ephemeris_bounds import PANCHANG_DATE_RANGE_DESCRIPTION
from app.services.tithi_scan import scan_panchang_tithi

router = APIRouter(
    tags=["panchang"],
    responses={**RATE_LIMITED_RESPONSES, **NOT_FOUND_RESPONSES, **PANCHANG_VALIDATION_RESPONSES},
)


def place_from_query(
    city: Annotated[str | None, Query()] = None,
    country: Annotated[str | None, Query()] = None,
    latitude: Annotated[float | None, Query(ge=-90, le=90)] = None,
    longitude: Annotated[float | None, Query(ge=-180, le=180)] = None,
) -> PlaceInput:
    try:
        return PlaceInput(city=city, country=country, latitude=latitude, longitude=longitude)
    except ValidationError as exc:
        raise RequestValidationError(exc.errors()) from exc


@router.get("/panchang/choghadiya", response_model=list[ChoghadiyaPeriod])
async def get_choghadiya(
    service: PanchangDep,
    place: Annotated[PlaceInput, Depends(place_from_query)],
    date: Annotated[
        date | None,
        Query(description=PANCHANG_DATE_RANGE_DESCRIPTION),
    ] = None,
) -> list[ChoghadiyaPeriod]:
    """Day/night choghadiya periods for a place and civil date.

    Same date window and polar-sun constraints as ``GET /panchang``.
    """
    return await service.get_choghadiya(date, place)


@router.get("/panchang/moon-visibility", response_model=MoonVisibilityResult)
async def get_moon_visibility(
    service: PanchangDep,
    place: Annotated[PlaceInput, Depends(place_from_query)],
    date: Annotated[
        date | None,
        Query(description=PANCHANG_DATE_RANGE_DESCRIPTION),
    ] = None,
) -> MoonVisibilityResult:
    """Moon–Sun elongation and apparent Moon altitude at local sunset.

    Factual angles only. Official moon-sighting verdicts differ by authority
    (Odeh, MABIMS, and others) and are not returned.
    Same date window and polar-sun constraints as ``GET /panchang``.
    """
    return await service.get_moon_visibility(date, place)


@router.get("/panchang", response_model=PanchangResult)
async def get_panchang(
    service: PanchangDep,
    place: Annotated[PlaceInput, Depends(place_from_query)],
    date: Annotated[
        date | None,
        Query(description=PANCHANG_DATE_RANGE_DESCRIPTION),
    ] = None,
) -> PanchangResult:
    """Civil panchang (tithi, nakshatra, yoga, karana, sunrise limbs, choghadiya).

    Dates outside 0001-01-01..3000-12-31 (Swiss Ephemeris Moshier) or
    latitude/date pairs in polar day or polar night return HTTP 422 with
    ``retryable: false`` and are never forwarded to calc-engine.
    """
    return await service.get_panchang(date, place)


@router.post(
    "/panchang/scan",
    response_model=TithiScanResult,
    include_in_schema=False,
)
async def scan_panchang_tithis(
    body: TithiScanRequest,
    service: PanchangDep,
) -> TithiScanResult:
    """Internal: iterate existing panchang days and return those matching a tithi."""
    return await scan_panchang_tithi(
        service,
        body.place,
        body.start,
        body.end,
        body.condition(),
    )
