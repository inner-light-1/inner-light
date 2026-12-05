# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.v1.deps import get_panchang_provider
from app.schemas.panchang import ChoghadiyaPeriod, MoonVisibilityResult, PanchangResult
from app.services.protocols import IPanchangProvider

router = APIRouter(tags=["panchang"])

PanchangDep = Annotated[IPanchangProvider, Depends(get_panchang_provider)]

_UNCOMPUTABLE = (
    "panchang cannot be computed for this date and location "
    "(no civil sunrise/sunset or an unusable ephemeris instant)"
)


def _panchang_or_uncomputable(
    provider: IPanchangProvider,
    civil_date: date,
    lat: float,
    lon: float,
    tz: str,
) -> PanchangResult:
    try:
        return provider.get_panchang(civil_date, lat, lon, tz)
    except (OverflowError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=422, detail=_UNCOMPUTABLE) from exc


@router.get("/panchang/moon-visibility", response_model=MoonVisibilityResult)
def get_moon_visibility(
    provider: PanchangDep,
    date: Annotated[date, Query(description="Civil date (YYYY-MM-DD)")],
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
    tz: Annotated[str, Query(description="IANA timezone name")],
) -> MoonVisibilityResult:
    try:
        return provider.get_moon_visibility(date, lat, lon, tz)
    except (OverflowError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=422, detail=_UNCOMPUTABLE) from exc


@router.get("/panchang/choghadiya", response_model=list[ChoghadiyaPeriod])
def get_choghadiya(
    provider: PanchangDep,
    date: Annotated[date, Query(description="Civil date (YYYY-MM-DD)")],
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
    tz: Annotated[str, Query(description="IANA timezone name")],
) -> list[ChoghadiyaPeriod]:
    return _panchang_or_uncomputable(provider, date, lat, lon, tz).choghadiya


@router.get("/panchang", response_model=PanchangResult)
def get_panchang(
    provider: PanchangDep,
    date: Annotated[date, Query(description="Civil date (YYYY-MM-DD)")],
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
    tz: Annotated[str, Query(description="IANA timezone name")],
) -> PanchangResult:
    return _panchang_or_uncomputable(provider, date, lat, lon, tz)
