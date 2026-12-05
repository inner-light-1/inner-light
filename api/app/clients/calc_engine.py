# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""HTTP client for inner-light-calc-engine.

This module is the only place that knows the calc-engine base URL, paths, and
HTTP contract. Other packages call methods on ``CalcEngineClient``.
"""

from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Awaitable, Callable
from datetime import date, datetime
from typing import Protocol

import httpx

from app.core.config import Settings, get_settings
from app.schemas.astrology import (
    NatalChartResult,
    PlanetaryPositions,
    SynastryResult,
    WesternChartQuery,
)
from app.schemas.panchang import ChoghadiyaPeriod, MoonVisibilityResult, PanchangResult
from app.schemas.vedic import DashaTimeline, GunaMilanResult, KundliResult

_HEALTH = "/health"
_WESTERN_POSITIONS = "/internal/v1/western/positions"
_WESTERN_NATAL = "/internal/v1/western/natal-chart"
_WESTERN_SYNASTRY = "/internal/v1/western/synastry"
_VEDIC_KUNDLI = "/internal/v1/vedic/kundli"
_VEDIC_DASHA = "/internal/v1/vedic/dasha"
_VEDIC_GUNA_MILAN = "/internal/v1/vedic/guna-milan"
_PANCHANG = "/internal/v1/panchang"
_PANCHANG_CHOGHADIYA = "/internal/v1/panchang/choghadiya"
_PANCHANG_MOON_VISIBILITY = "/internal/v1/panchang/moon-visibility"

_RETRYABLE_STATUS = frozenset({408, 429, 500, 502, 503, 504})
_DEFAULT_RETRY_ATTEMPTS = 3
_CLIENT_UNAVAILABLE = "calc-engine is temporarily unavailable"
_CLIENT_FAILED = "calc-engine request failed"

logger = logging.getLogger(__name__)

Sleep = Callable[[float], Awaitable[None]]


class CalcEngineError(Exception):
    """Raised when calc-engine cannot satisfy a request.

    ``retryable=True`` is mapped to HTTP 503 by the API so callers can back off
    instead of seeing a raw upstream exception.
    """

    def __init__(self, status_code: int, detail: str, *, retryable: bool) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail
        self.retryable = retryable


class _CircuitBreaker:
    """Fail-fast after consecutive retryable failures; half-open after reset."""

    def __init__(self, failure_threshold: int, reset_seconds: float) -> None:
        self._failure_threshold = failure_threshold
        self._reset_seconds = reset_seconds
        self._failures = 0
        self._opened_at: float | None = None
        self._half_open = False

    def allow(self) -> bool:
        if self._opened_at is None:
            return True
        if time.monotonic() - self._opened_at >= self._reset_seconds:
            self._half_open = True
            return True
        return False

    def record_success(self) -> None:
        self._failures = 0
        self._opened_at = None
        self._half_open = False

    def record_failure(self) -> None:
        self._failures += 1
        if self._half_open or self._failures >= self._failure_threshold:
            self._opened_at = time.monotonic()
            self._half_open = False


class ICalcEngineClient(Protocol):
    async def health(self) -> bool: ...

    async def get_planetary_positions(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> PlanetaryPositions: ...

    async def get_natal_chart(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult: ...

    async def get_synastry(
        self,
        chart_a: WesternChartQuery,
        chart_b: WesternChartQuery,
    ) -> SynastryResult: ...

    async def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult: ...

    async def get_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline: ...

    async def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult: ...

    async def get_panchang(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult: ...

    async def get_choghadiya(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> list[ChoghadiyaPeriod]: ...

    async def get_moon_visibility(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult: ...

    async def aclose(self) -> None: ...


class CalcEngineClient:
    def __init__(
        self,
        base_url: str,
        timeout: float,
        *,
        client: httpx.AsyncClient | None = None,
        retry_attempts: int = _DEFAULT_RETRY_ATTEMPTS,
        retry_backoff_seconds: float = 0.1,
        circuit_failure_threshold: int = 5,
        circuit_reset_seconds: float = 30.0,
        sleep: Sleep | None = None,
    ) -> None:
        self._own_client = client is None
        self._client = client or httpx.AsyncClient(
            base_url=base_url.rstrip("/"),
            timeout=timeout,
        )
        self._retry_attempts = max(1, retry_attempts)
        self._retry_backoff_seconds = retry_backoff_seconds
        self._sleep: Sleep = sleep if sleep is not None else asyncio.sleep
        self._breaker = _CircuitBreaker(circuit_failure_threshold, circuit_reset_seconds)

    @classmethod
    def from_settings(cls, settings: Settings | None = None) -> CalcEngineClient:
        cfg = settings or get_settings()
        return cls(
            cfg.calc_engine_base_url,
            cfg.calc_engine_timeout_seconds,
            retry_attempts=cfg.calc_engine_retry_attempts,
            retry_backoff_seconds=cfg.calc_engine_retry_backoff_seconds,
            circuit_failure_threshold=cfg.calc_engine_circuit_failure_threshold,
            circuit_reset_seconds=cfg.calc_engine_circuit_reset_seconds,
        )

    async def health(self) -> bool:
        payload = await self._request("GET", _HEALTH)
        return isinstance(payload, dict) and payload.get("status") == "ok"

    async def get_planetary_positions(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> PlanetaryPositions:
        payload = await self._request(
            "POST",
            _WESTERN_POSITIONS,
            json=_moment_body(datetime_utc, latitude, longitude),
        )
        return PlanetaryPositions.model_validate(payload)

    async def get_natal_chart(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult:
        body = _moment_body(datetime_utc, latitude, longitude)
        body["house_system"] = house_system
        payload = await self._request("POST", _WESTERN_NATAL, json=body)
        return NatalChartResult.model_validate(payload)

    async def get_synastry(
        self,
        chart_a: WesternChartQuery,
        chart_b: WesternChartQuery,
    ) -> SynastryResult:
        payload = await self._request(
            "POST",
            _WESTERN_SYNASTRY,
            json={
                "chart_a": chart_a.model_dump(mode="json"),
                "chart_b": chart_b.model_dump(mode="json"),
            },
        )
        return SynastryResult.model_validate(payload)

    async def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult:
        payload = await self._request(
            "POST",
            _VEDIC_KUNDLI,
            json=_moment_body(datetime_utc, latitude, longitude),
        )
        return KundliResult.model_validate(payload)

    async def get_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline:
        payload = await self._request(
            "POST",
            _VEDIC_DASHA,
            json=_moment_body(datetime_utc, latitude, longitude),
        )
        return DashaTimeline.model_validate(payload)

    async def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult:
        payload = await self._request(
            "POST",
            _VEDIC_GUNA_MILAN,
            json={
                "person_a": _moment_body(datetime_utc_a, latitude_a, longitude_a),
                "person_b": _moment_body(datetime_utc_b, latitude_b, longitude_b),
            },
        )
        return GunaMilanResult.model_validate(payload)

    async def get_panchang(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult:
        payload = await self._request(
            "GET",
            _PANCHANG,
            params=_panchang_params(civil_date, latitude, longitude, timezone),
        )
        return PanchangResult.model_validate(payload)

    async def get_choghadiya(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> list[ChoghadiyaPeriod]:
        payload = await self._request(
            "GET",
            _PANCHANG_CHOGHADIYA,
            params=_panchang_params(civil_date, latitude, longitude, timezone),
        )
        if not isinstance(payload, list):
            raise CalcEngineError(503, "choghadiya response was not a list", retryable=True)
        return [ChoghadiyaPeriod.model_validate(item) for item in payload]

    async def get_moon_visibility(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult:
        payload = await self._request(
            "GET",
            _PANCHANG_MOON_VISIBILITY,
            params=_panchang_params(civil_date, latitude, longitude, timezone),
        )
        return MoonVisibilityResult.model_validate(payload)

    async def aclose(self) -> None:
        if self._own_client:
            await self._client.aclose()

    async def _request(
        self,
        method: str,
        path: str,
        *,
        json: dict[str, object] | None = None,
        params: dict[str, str] | None = None,
    ) -> object:
        if not self._breaker.allow():
            raise CalcEngineError(503, "calc-engine circuit open", retryable=True)

        last_error: CalcEngineError | None = None
        for attempt in range(self._retry_attempts):
            try:
                response = await self._client.request(method, path, json=json, params=params)
            except httpx.HTTPError as exc:
                logger.warning("calc-engine HTTP error path=%s: %s", path, exc)
                last_error = CalcEngineError(503, _CLIENT_UNAVAILABLE, retryable=True)
            else:
                if not response.is_error:
                    try:
                        payload: object = response.json()
                    except ValueError as exc:
                        logger.warning("calc-engine invalid JSON path=%s: %s", path, exc)
                        last_error = CalcEngineError(503, _CLIENT_UNAVAILABLE, retryable=True)
                    else:
                        self._breaker.record_success()
                        return payload
                else:
                    retryable = response.status_code in _RETRYABLE_STATUS
                    logger.warning(
                        "calc-engine HTTP %s path=%s body=%s",
                        response.status_code,
                        path,
                        response.text,
                    )
                    last_error = CalcEngineError(
                        response.status_code,
                        _CLIENT_UNAVAILABLE if retryable else _CLIENT_FAILED,
                        retryable=retryable,
                    )
                    if not retryable:
                        raise last_error
            if attempt + 1 < self._retry_attempts:
                await self._sleep(self._retry_backoff_seconds * (2**attempt))

        self._breaker.record_failure()
        assert last_error is not None
        raise last_error


def _moment_body(datetime_utc: datetime, latitude: float, longitude: float) -> dict[str, object]:
    return {
        "datetime_utc": datetime_utc.isoformat(),
        "latitude": latitude,
        "longitude": longitude,
    }


def _panchang_params(
    civil_date: date,
    latitude: float,
    longitude: float,
    timezone: str,
) -> dict[str, str]:
    return {
        "date": civil_date.isoformat(),
        "lat": str(latitude),
        "lon": str(longitude),
        "tz": timezone,
    }


_client: CalcEngineClient | None = None


def get_calc_engine_client() -> CalcEngineClient:
    global _client
    if _client is None:
        _client = CalcEngineClient.from_settings()
    return _client


async def close_calc_engine_client() -> None:
    global _client
    if _client is not None:
        await _client.aclose()
        _client = None
