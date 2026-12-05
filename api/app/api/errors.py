# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""One JSON error envelope for the whole API. Routes must not catch these."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from sqlalchemy.exc import DataError, IntegrityError, OperationalError, SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.clients.calc_engine import CalcEngineError
from app.schemas.errors import ErrorBody, ErrorResponse
from app.services.astrology import ProfileNotFoundError, UserNotFoundError
from app.services.ephemeris_bounds import (
    PanchangDateOutOfRangeError,
    PanchangPolarDayNightError,
)
from app.services.location import LocationNotFoundError, TimezoneNotFoundError
from app.services.newsletter import DuplicateSubscriberError, SubscriberNotFoundError
from app.services.vedic import BirthTimeRequiredError

logger = logging.getLogger(__name__)

_CALC_ENGINE_UNAVAILABLE = "calc-engine is temporarily unavailable"
_CALC_ENGINE_FAILED = "calc-engine request failed"
_RATE_LIMITED = "too many requests"


def error_payload(
    *,
    code: str,
    message: str,
    retryable: bool,
    details: list[Any] | None = None,
) -> dict[str, Any]:
    return ErrorResponse(
        error=ErrorBody(
            code=code,
            message=message,
            retryable=retryable,
            details=details or [],
        )
    ).model_dump()


def register_exception_handlers(app: FastAPI) -> None:
    handlers: list[tuple[type[Exception], object]] = [
        (CalcEngineError, calc_engine_error_handler),
        (RequestValidationError, validation_error_handler),
        (IntegrityError, integrity_error_handler),
        (DataError, data_error_handler),
        (OperationalError, operational_error_handler),
        (SQLAlchemyError, database_error_handler),
        (RateLimitExceeded, rate_limit_error_handler),
        (UserNotFoundError, user_not_found_handler),
        (ProfileNotFoundError, profile_not_found_handler),
        (LocationNotFoundError, location_not_found_handler),
        (TimezoneNotFoundError, timezone_not_found_handler),
        (BirthTimeRequiredError, birth_time_required_handler),
        (PanchangDateOutOfRangeError, panchang_date_out_of_range_handler),
        (PanchangPolarDayNightError, panchang_polar_day_night_handler),
        (DuplicateSubscriberError, duplicate_subscriber_handler),
        (SubscriberNotFoundError, subscriber_not_found_handler),
        (StarletteHTTPException, http_exception_handler),
    ]
    for exc_type, handler in handlers:
        app.add_exception_handler(exc_type, handler)  # type: ignore[arg-type]


async def calc_engine_error_handler(_request: Request, exc: CalcEngineError) -> JSONResponse:
    if exc.status_code == 422:
        return JSONResponse(
            status_code=422,
            content=error_payload(
                code="validation_error",
                message="calculation cannot be completed for this input",
                retryable=False,
            ),
        )
    retryable = exc.retryable
    logger.exception(
        "calc-engine error status=%s retryable=%s detail=%s",
        exc.status_code,
        retryable,
        exc.detail,
        exc_info=exc,
    )
    return JSONResponse(
        status_code=503 if retryable else 502,
        content=error_payload(
            code="calc_engine_error",
            message=_CALC_ENGINE_UNAVAILABLE if retryable else _CALC_ENGINE_FAILED,
            retryable=retryable,
        ),
    )


async def validation_error_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message="request validation failed",
            retryable=False,
            details=jsonable_encoder(list(exc.errors())),
        ),
    )


async def data_error_handler(_request: Request, exc: DataError) -> JSONResponse:
    logger.warning("database rejected request values: %s", exc)
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message="request contains values that cannot be stored",
            retryable=False,
        ),
    )


async def integrity_error_handler(_request: Request, exc: IntegrityError) -> JSONResponse:
    logger.exception("database integrity error", exc_info=exc)
    return JSONResponse(
        status_code=409,
        content=error_payload(
            code="database_conflict",
            message="resource already exists",
            retryable=False,
        ),
    )


async def operational_error_handler(_request: Request, exc: OperationalError) -> JSONResponse:
    logger.exception("database operational error", exc_info=exc)
    return JSONResponse(
        status_code=503,
        content=error_payload(
            code="database_unavailable",
            message="database is temporarily unavailable",
            retryable=True,
        ),
    )


async def database_error_handler(_request: Request, exc: SQLAlchemyError) -> JSONResponse:
    logger.exception("database error", exc_info=exc)
    return JSONResponse(
        status_code=500,
        content=error_payload(
            code="database_error",
            message="a database error occurred",
            retryable=False,
        ),
    )


def rate_limit_error_handler(_request: Request, exc: RateLimitExceeded) -> JSONResponse:
    # Sync: SlowAPIMiddleware.sync_check_limits ignores async handlers and
    # would otherwise return SlowAPI's default {"error": "<string>"} body.
    logger.warning("rate limited: %s", exc)
    return JSONResponse(
        status_code=429,
        content=error_payload(
            code="rate_limited",
            message=_RATE_LIMITED,
            retryable=True,
        ),
        headers={"Retry-After": "60"},
    )


async def user_not_found_handler(_request: Request, _exc: UserNotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content=error_payload(code="not_found", message="user not found", retryable=False),
    )


async def profile_not_found_handler(_request: Request, _exc: ProfileNotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content=error_payload(code="not_found", message="profile not found", retryable=False),
    )


async def location_not_found_handler(_request: Request, exc: LocationNotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content=error_payload(
            code="not_found",
            message=f"place not found: {exc}",
            retryable=False,
        ),
    )


async def timezone_not_found_handler(_request: Request, exc: TimezoneNotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message=str(exc),
            retryable=False,
        ),
    )


async def birth_time_required_handler(
    _request: Request, exc: BirthTimeRequiredError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message=str(exc),
            retryable=False,
        ),
    )


async def panchang_date_out_of_range_handler(
    _request: Request, exc: PanchangDateOutOfRangeError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message=str(exc),
            retryable=False,
        ),
    )


async def panchang_polar_day_night_handler(
    _request: Request, exc: PanchangPolarDayNightError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content=error_payload(
            code="validation_error",
            message=str(exc),
            retryable=False,
        ),
    )


async def duplicate_subscriber_handler(
    _request: Request, _exc: DuplicateSubscriberError
) -> JSONResponse:
    return JSONResponse(
        status_code=409,
        content=error_payload(
            code="conflict",
            message="email already subscribed",
            retryable=False,
        ),
    )


async def subscriber_not_found_handler(
    _request: Request, _exc: SubscriberNotFoundError
) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content=error_payload(code="not_found", message="subscriber not found", retryable=False),
    )


async def http_exception_handler(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
    detail = exc.detail
    message = detail if isinstance(detail, str) else str(detail)
    retryable = exc.status_code in {408, 429, 500, 502, 503, 504}
    return JSONResponse(
        status_code=exc.status_code,
        content=error_payload(
            code=_http_code(exc.status_code),
            message=message,
            retryable=retryable,
        ),
    )


def _http_code(status_code: int) -> str:
    if status_code == 404:
        return "not_found"
    if status_code == 409:
        return "conflict"
    if status_code == 429:
        return "rate_limited"
    return "http_error"
