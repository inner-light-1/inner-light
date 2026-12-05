# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from fastapi import APIRouter

from app.api.v1.deps import ChartsDep
from app.api.v1.openapi_responses import NOT_FOUND_RESPONSES, RATE_LIMITED_RESPONSES
from app.schemas.charts import ChartRequest, CombinedChartResult

router = APIRouter(
    prefix="/astrology",
    tags=["astrology"],
    responses={**RATE_LIMITED_RESPONSES, **NOT_FOUND_RESPONSES},
)


@router.post("/charts", response_model=CombinedChartResult, response_model_exclude_none=True)
async def get_charts(body: ChartRequest, service: ChartsDep) -> CombinedChartResult:
    """Western natal, Vedic kundli, or both — one birth-moment resolution.

    Does not replace ``POST /astrology/western/birth-chart`` or ``POST /astrology/vedic/kundli``.
    ``system=both`` geocodes and converts to UTC once, then calls those services.
    """
    return await service.get_charts(body)
