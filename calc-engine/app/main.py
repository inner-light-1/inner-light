# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light
# Uses Swiss Ephemeris under the AGPL option (Astrodienst AG).

from fastapi import FastAPI
from fastapi.responses import JSONResponse

from app.api.v1.panchang import router as panchang_router
from app.api.v1.vedic import router as vedic_router
from app.api.v1.western import router as western_router
from app.core.config import get_settings
from app.health import HealthReport, check_providers

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    summary="Internal REST facade for AGPL astrology calculation libraries",
    # Never take Settings.debug: a stray DEBUG=true must not enable
    # Starlette debug HTML tracebacks. Same pin as inner-light-api.
    debug=False,
)

app.include_router(western_router, prefix="/internal/v1")
app.include_router(vedic_router, prefix="/internal/v1")
app.include_router(panchang_router, prefix="/internal/v1")


@app.get("/health", response_model=HealthReport)
def health() -> HealthReport | JSONResponse:
    report = check_providers()
    if report.status == "ok":
        return report
    return JSONResponse(status_code=503, content=report.model_dump())
