# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.middleware import SlowAPIMiddleware

from app.api.errors import register_exception_handlers
from app.api.rate_limit import limiter
from app.api.v1.astrology import router as astrology_router
from app.api.v1.charts import router as charts_router
from app.api.v1.location import router as location_router
from app.api.v1.newsletter import router as newsletter_router
from app.api.v1.numerology import router as numerology_router
from app.api.v1.panchang import router as panchang_router
from app.api.v1.vedic import router as vedic_router
from app.core.config import get_settings
from app.health import check_health
from app.lifecycle import close_all_resources, open_web_resources
from app.schemas.health import HealthReport

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    open_web_resources()
    yield
    await close_all_resources()


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    summary="Inner Light product API: charts, panchang, numerology, newsletter",
    lifespan=lifespan,
    # Never take Settings.debug: a stray DEBUG=true in Coolify must not
    # enable Starlette debug HTML tracebacks.
    debug=False,
)
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)
# Added last so it is the outermost middleware: preflights are answered before
# rate limiting and 429/error responses still carry CORS headers. Auth is
# header-based (no cookies), so credentials stay disabled.
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_origin_regex=settings.cors_origin_regex,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    allow_credentials=False,
    max_age=600,
)
register_exception_handlers(app)

app.include_router(astrology_router, prefix="/api/v1")
app.include_router(charts_router, prefix="/api/v1")
app.include_router(location_router, prefix="/api/v1")
app.include_router(vedic_router, prefix="/api/v1")
app.include_router(panchang_router, prefix="/api/v1")
app.include_router(numerology_router, prefix="/api/v1")
app.include_router(newsletter_router, prefix="/api/v1")


@app.get("/health", response_model=HealthReport)
@limiter.exempt
async def health() -> HealthReport | JSONResponse:
    report = await check_health()
    if report.status == "ok":
        return report
    return JSONResponse(status_code=503, content=report.model_dump(mode="json"))
