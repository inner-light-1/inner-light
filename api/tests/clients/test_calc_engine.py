from collections.abc import AsyncIterator, Iterator
from datetime import UTC, date, datetime

import httpx
import pytest
import respx

from app.clients.calc_engine import CalcEngineClient, CalcEngineError
from tests.conftest import FakeCalcEngine

BASE_URL = "http://calc.test"
MOMENT = datetime(2000, 1, 1, 12, tzinfo=UTC)


async def _noop_sleep(_seconds: float) -> None:
    return None


def _client(
    *,
    retry_attempts: int = 3,
    retry_backoff_seconds: float = 0.1,
    circuit_failure_threshold: int = 5,
    circuit_reset_seconds: float = 30.0,
) -> CalcEngineClient:
    return CalcEngineClient(
        BASE_URL,
        timeout=5.0,
        sleep=_noop_sleep,
        retry_attempts=retry_attempts,
        retry_backoff_seconds=retry_backoff_seconds,
        circuit_failure_threshold=circuit_failure_threshold,
        circuit_reset_seconds=circuit_reset_seconds,
    )


@pytest.fixture
def calc_http() -> Iterator[respx.MockRouter]:
    with respx.mock(base_url=BASE_URL, assert_all_called=False) as router:
        yield router


@pytest.fixture
async def engine(calc_http: respx.MockRouter) -> AsyncIterator[CalcEngineClient]:
    client = _client()
    yield client
    await client.aclose()


@pytest.mark.asyncio
async def test_get_natal_chart(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    natal = await FakeCalcEngine().get_natal_chart(MOMENT, 0.0, 0.0)
    route = calc_http.post("/internal/v1/western/natal-chart").mock(
        return_value=httpx.Response(200, json=natal.model_dump(mode="json"))
    )
    result = await engine.get_natal_chart(MOMENT, 0.0, 0.0, "P")
    assert result.backend == "fake"
    assert route.call_count == 1


@pytest.mark.asyncio
async def test_get_kundli(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    kundli = await FakeCalcEngine().get_kundli(MOMENT, 0.0, 0.0)
    calc_http.post("/internal/v1/vedic/kundli").mock(
        return_value=httpx.Response(200, json=kundli.model_dump(mode="json"))
    )
    result = await engine.get_kundli(MOMENT, 0.0, 0.0)
    assert result.backend == "fake"
    assert len(result.grahas) == 9


@pytest.mark.asyncio
async def test_get_dasha(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    dasha = await FakeCalcEngine().get_dasha(MOMENT, 0.0, 0.0)
    calc_http.post("/internal/v1/vedic/dasha").mock(
        return_value=httpx.Response(200, json=dasha.model_dump(mode="json"))
    )
    result = await engine.get_dasha(MOMENT, 0.0, 0.0)
    assert result.system == "vimshottari"
    assert result.periods[0].lord == "Ketu"


@pytest.mark.asyncio
async def test_get_guna_milan(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    guna = await FakeCalcEngine().get_guna_milan(MOMENT, 0.0, 0.0, MOMENT, 0.0, 0.0)
    calc_http.post("/internal/v1/vedic/guna-milan").mock(
        return_value=httpx.Response(200, json=guna.model_dump(mode="json"))
    )
    result = await engine.get_guna_milan(MOMENT, 0.0, 0.0, MOMENT, 0.0, 0.0)
    assert result.total == 28
    assert result.nadi_dosha is True
    assert len(result.kootas) == 8


@pytest.mark.asyncio
async def test_get_panchang(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    panchang = await FakeCalcEngine().get_panchang(date(2026, 1, 15), 12.97, 77.59, "Asia/Kolkata")
    calc_http.get("/internal/v1/panchang").mock(
        return_value=httpx.Response(200, json=panchang.model_dump(mode="json"))
    )
    result = await engine.get_panchang(date(2026, 1, 15), 12.97, 77.59, "Asia/Kolkata")
    assert result.tithi.name == "Prathama"


@pytest.mark.asyncio
async def test_get_choghadiya(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    periods = await FakeCalcEngine().get_choghadiya(date(2026, 1, 15), 12.97, 77.59, "Asia/Kolkata")
    calc_http.get("/internal/v1/panchang/choghadiya").mock(
        return_value=httpx.Response(
            200,
            json=[item.model_dump(mode="json") for item in periods],
        )
    )
    result = await engine.get_choghadiya(date(2026, 1, 15), 12.97, 77.59, "Asia/Kolkata")
    assert len(result) == 16
    assert result[0].session == "day"


@pytest.mark.asyncio
async def test_get_moon_visibility(calc_http: respx.MockRouter, engine: CalcEngineClient) -> None:
    visibility = await FakeCalcEngine().get_moon_visibility(
        date(2026, 3, 19), 24.71, 46.67, "Asia/Riyadh"
    )
    calc_http.get("/internal/v1/panchang/moon-visibility").mock(
        return_value=httpx.Response(200, json=visibility.model_dump(mode="json"))
    )
    result = await engine.get_moon_visibility(date(2026, 3, 19), 24.71, 46.67, "Asia/Riyadh")
    assert result.elongation_degrees == 12.0
    assert result.moon_altitude_degrees == 5.0
    assert "visible" not in result.model_dump()


@pytest.mark.asyncio
async def test_retries_transient_failures_three_times(calc_http: respx.MockRouter) -> None:
    natal = await FakeCalcEngine().get_natal_chart(MOMENT, 0.0, 0.0)
    delays: list[float] = []

    async def record_sleep(seconds: float) -> None:
        delays.append(seconds)

    route = calc_http.post("/internal/v1/western/natal-chart").mock(
        side_effect=[
            httpx.Response(503),
            httpx.Response(503),
            httpx.Response(200, json=natal.model_dump(mode="json")),
        ]
    )
    client = CalcEngineClient(
        BASE_URL,
        timeout=5.0,
        retry_attempts=3,
        retry_backoff_seconds=0.1,
        sleep=record_sleep,
    )
    try:
        result = await client.get_natal_chart(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert result.backend == "fake"
    assert route.call_count == 3
    assert delays == [0.1, 0.2]


@pytest.mark.asyncio
async def test_connect_error_retries_then_raises_retryable(calc_http: respx.MockRouter) -> None:
    route = calc_http.post("/internal/v1/vedic/kundli").mock(
        side_effect=httpx.ConnectError("connection refused")
    )
    client = _client(retry_attempts=3)
    try:
        with pytest.raises(CalcEngineError) as exc_info:
            await client.get_kundli(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert exc_info.value.retryable is True
    assert exc_info.value.status_code == 503
    assert exc_info.value.detail == "calc-engine is temporarily unavailable"
    assert "connection refused" not in exc_info.value.detail
    assert route.call_count == 3


@pytest.mark.asyncio
async def test_client_error_is_not_retried(calc_http: respx.MockRouter) -> None:
    leak = "<html>Traceback (most recent call last): SELECT 1 FROM users"
    route = calc_http.post("/internal/v1/vedic/dasha").mock(
        return_value=httpx.Response(400, text=leak)
    )
    client = _client(retry_attempts=3)
    try:
        with pytest.raises(CalcEngineError) as exc_info:
            await client.get_dasha(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert exc_info.value.retryable is False
    assert exc_info.value.detail == "calc-engine request failed"
    assert leak not in exc_info.value.detail
    assert "Traceback" not in exc_info.value.detail
    assert "SELECT" not in exc_info.value.detail
    assert route.call_count == 1


@pytest.mark.asyncio
async def test_server_error_body_is_not_in_detail(calc_http: respx.MockRouter) -> None:
    leak = "<html>Internal Server Error traceback sqlalchemy.exc"
    route = calc_http.post("/internal/v1/vedic/kundli").mock(
        return_value=httpx.Response(503, text=leak)
    )
    client = _client(retry_attempts=1)
    try:
        with pytest.raises(CalcEngineError) as exc_info:
            await client.get_kundli(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert exc_info.value.retryable is True
    assert exc_info.value.detail == "calc-engine is temporarily unavailable"
    assert leak not in exc_info.value.detail
    assert route.call_count == 1


@pytest.mark.asyncio
async def test_invalid_json_is_not_in_detail(calc_http: respx.MockRouter) -> None:
    leak = "not-json {SELECT 1 FROM users traceback}"
    route = calc_http.post("/internal/v1/vedic/kundli").mock(
        return_value=httpx.Response(200, text=leak)
    )
    client = _client(retry_attempts=1)
    try:
        with pytest.raises(CalcEngineError) as exc_info:
            await client.get_kundli(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert exc_info.value.retryable is True
    assert exc_info.value.detail == "calc-engine is temporarily unavailable"
    assert leak not in exc_info.value.detail
    assert "JSON" not in exc_info.value.detail
    assert route.call_count == 1


@pytest.mark.asyncio
async def test_circuit_breaker_fails_fast_after_threshold(calc_http: respx.MockRouter) -> None:
    route = calc_http.post("/internal/v1/vedic/kundli").mock(return_value=httpx.Response(503))
    client = _client(retry_attempts=1, circuit_failure_threshold=2, circuit_reset_seconds=60.0)
    try:
        with pytest.raises(CalcEngineError):
            await client.get_kundli(MOMENT, 0.0, 0.0)
        with pytest.raises(CalcEngineError):
            await client.get_kundli(MOMENT, 0.0, 0.0)
        with pytest.raises(CalcEngineError) as exc_info:
            await client.get_kundli(MOMENT, 0.0, 0.0)
    finally:
        await client.aclose()
    assert exc_info.value.retryable is True
    assert exc_info.value.detail == "calc-engine circuit open"
    assert route.call_count == 2
