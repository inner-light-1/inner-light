import json

from fastapi.testclient import TestClient
from sqlalchemy.exc import DataError, IntegrityError, InvalidRequestError, OperationalError

from app.api.v1.deps import get_astrology_service
from app.clients.calc_engine import CalcEngineError
from app.main import app
from app.schemas.astrology import NatalChartResult
from app.schemas.common import BirthEventRequest
from tests.conftest import BIRTH_BODY

_SQL_LEAK = "SELECT 1 FROM users WHERE password='supersecret'"
_INTEGRITY_LEAK = "Key (email)=(secret@leak.test) already exists"
_TXN_LEAK = "A transaction is already begun on this Session."
_UPSTREAM_LEAK = "<html>Traceback (most recent call last): sqlalchemy.exc"


def _assert_safe_error_json(response_json: object, *extra_leaks: str) -> None:
    blob = json.dumps(response_json)
    for marker in (
        "IntegrityError",
        "OperationalError",
        "InvalidRequestError",
        "SQLAlchemyError",
        "Traceback",
        "sqlalchemy",
        _SQL_LEAK,
        _INTEGRITY_LEAK,
        _TXN_LEAK,
        _UPSTREAM_LEAK,
        "circuit open",
        *extra_leaks,
    ):
        assert marker not in blob, f"leaked {marker!r} in {blob}"


class _FailingAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise CalcEngineError(503, "calc-engine circuit open", retryable=True)


class _LeakyCalcEngineAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise CalcEngineError(400, _UPSTREAM_LEAK, retryable=False)


class _UncomputableAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise CalcEngineError(422, _UPSTREAM_LEAK, retryable=False)


class _DataErrorAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise DataError(
            "INSERT ...", {}, Exception('invalid byte sequence for encoding "UTF8": 0x00')
        )


class _DbDownAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise OperationalError(_SQL_LEAK, {}, Exception("down"))


class _ConflictAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise IntegrityError(
            "INSERT INTO users ...", {"email": "secret@leak.test"}, Exception(_INTEGRITY_LEAK)
        )


class _GenericDbAstrology:
    async def natal_chart(self, _query: BirthEventRequest) -> NatalChartResult:
        raise InvalidRequestError(_TXN_LEAK)


def test_calc_engine_outage_returns_503_retryable() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _FailingAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 503
    body = response.json()
    error = body["error"]
    assert error["retryable"] is True
    assert error["code"] == "calc_engine_error"
    assert error["message"] == "calc-engine is temporarily unavailable"
    assert error["details"] == []
    _assert_safe_error_json(body)


def test_calc_engine_client_error_does_not_leak_upstream_body() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _LeakyCalcEngineAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 502
    body = response.json()
    error = body["error"]
    assert error["code"] == "calc_engine_error"
    assert error["retryable"] is False
    assert error["message"] == "calc-engine request failed"
    assert error["details"] == []
    _assert_safe_error_json(body)


def test_calc_engine_uncomputable_input_returns_422_not_5xx() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _UncomputableAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 422
    body = response.json()
    error = body["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
    assert error["message"] == "calculation cannot be completed for this input"
    assert error["details"] == []
    _assert_safe_error_json(body)


def test_database_outage_returns_503_retryable() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _DbDownAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 503
    body = response.json()
    error = body["error"]
    assert error["code"] == "database_unavailable"
    assert error["retryable"] is True
    assert error["message"] == "database is temporarily unavailable"
    assert error["details"] == []
    _assert_safe_error_json(body, "down")


def test_database_data_error_returns_422_not_5xx() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _DataErrorAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 422
    body = response.json()
    error = body["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
    assert error["message"] == "request contains values that cannot be stored"
    assert error["details"] == []
    _assert_safe_error_json(body, "UTF8", "0x00")


def test_integrity_error_does_not_leak_constraint_text() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _ConflictAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 409
    body = response.json()
    error = body["error"]
    assert error["code"] == "database_conflict"
    assert error["message"] == "resource already exists"
    assert error["details"] == []
    _assert_safe_error_json(body, "secret@leak.test")


def test_sqlalchemy_error_does_not_leak_exception_text() -> None:
    app.dependency_overrides[get_astrology_service] = lambda: _GenericDbAstrology()
    try:
        with TestClient(app) as test_client:
            response = test_client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 500
    body = response.json()
    error = body["error"]
    assert error["code"] == "database_error"
    assert error["message"] == "a database error occurred"
    assert error["details"] == []
    _assert_safe_error_json(body)


def test_validation_error_uses_same_envelope(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/western/birth-chart", json={})
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
    assert error["details"]
