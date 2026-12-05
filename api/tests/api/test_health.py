import json
from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient
from pytest import MonkeyPatch
from sqlalchemy.exc import OperationalError

from app.health import _probe_calc_engine, _probe_db, _probe_redis, check_health
from app.main import app
from app.schemas.health import DependencyHealth, HealthReport

_DB_LEAK = "SELECT 1 FROM users WHERE password='supersecret'"
_REDIS_LEAK = "ConnectionError: redis://:supersecret@localhost"
_CALC_LEAK = "connection refused to calc-engine.internal:8080"


def _assert_no_health_leak(body: object) -> None:
    blob = json.dumps(body)
    for marker in (
        "OperationalError",
        "ConnectionError",
        "RuntimeError",
        "SELECT",
        "supersecret",
        "connection refused",
        _DB_LEAK,
        _REDIS_LEAK,
        _CALC_LEAK,
        "calc-engine status not ok",
    ):
        assert marker not in blob, f"leaked {marker!r} in {blob}"


def test_health(monkeypatch: MonkeyPatch) -> None:
    async def ok() -> HealthReport:
        return HealthReport(
            status="ok",
            database=DependencyHealth(status="ok"),
            redis=DependencyHealth(status="ok"),
            calc_engine=DependencyHealth(status="ok"),
        )

    monkeypatch.setattr("app.main.check_health", ok)
    with TestClient(app) as test_client:
        response = test_client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == {"status": "ok", "detail": None}
    assert body["redis"] == {"status": "ok", "detail": None}
    assert body["calc_engine"] == {"status": "ok", "detail": None}


def test_health_returns_503_when_a_dependency_fails(monkeypatch: MonkeyPatch) -> None:
    async def failing() -> HealthReport:
        return HealthReport(
            status="error",
            database=DependencyHealth(status="error", detail="unavailable"),
            redis=DependencyHealth(status="ok"),
            calc_engine=DependencyHealth(status="ok"),
        )

    monkeypatch.setattr("app.main.check_health", failing)
    with TestClient(app) as test_client:
        response = test_client.get("/health")
    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "error"
    assert body["database"]["status"] == "error"
    assert body["database"]["detail"] == "unavailable"
    assert body["redis"]["status"] == "ok"
    assert body["calc_engine"]["status"] == "ok"
    _assert_no_health_leak(body)


def test_health_failed_probes_do_not_leak_exception_text(monkeypatch: MonkeyPatch) -> None:
    class BoomEngine:
        def connect(self) -> object:
            raise OperationalError(_DB_LEAK, {}, Exception("down"))

    async def boom_redis() -> None:
        raise ConnectionError(_REDIS_LEAK)

    class BoomCalc:
        async def health(self) -> bool:
            raise RuntimeError(_CALC_LEAK)

    monkeypatch.setattr("app.health.get_engine", lambda: BoomEngine())
    monkeypatch.setattr("app.health.ping_redis", boom_redis)
    monkeypatch.setattr("app.health.get_calc_engine_client", lambda: BoomCalc())

    with TestClient(app) as test_client:
        response = test_client.get("/health")

    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "error"
    assert body["database"] == {"status": "error", "detail": "unavailable"}
    assert body["redis"] == {"status": "error", "detail": "unavailable"}
    assert body["calc_engine"] == {"status": "error", "detail": "unavailable"}
    _assert_no_health_leak(body)


def test_health_unhealthy_calc_engine_is_generic(monkeypatch: MonkeyPatch) -> None:
    class UnhealthyCalc:
        async def health(self) -> bool:
            return False

    monkeypatch.setattr(
        "app.health._probe_db",
        AsyncMock(return_value=DependencyHealth(status="ok")),
    )
    monkeypatch.setattr(
        "app.health._probe_redis",
        AsyncMock(return_value=DependencyHealth(status="ok")),
    )
    monkeypatch.setattr("app.health.get_calc_engine_client", lambda: UnhealthyCalc())

    with TestClient(app) as test_client:
        response = test_client.get("/health")

    assert response.status_code == 503
    body = response.json()
    assert body["calc_engine"]["detail"] == "unavailable"
    _assert_no_health_leak(body)


@pytest.mark.asyncio
async def test_check_health_reports_each_dependency_separately(monkeypatch: MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.health._probe_db",
        AsyncMock(return_value=DependencyHealth(status="ok")),
    )
    monkeypatch.setattr(
        "app.health._probe_redis",
        AsyncMock(return_value=DependencyHealth(status="error", detail="unavailable")),
    )
    monkeypatch.setattr(
        "app.health._probe_calc_engine",
        AsyncMock(return_value=DependencyHealth(status="ok")),
    )

    report = await check_health()

    assert report.status == "error"
    assert report.database.status == "ok"
    assert report.redis.status == "error"
    assert report.redis.detail == "unavailable"
    assert report.calc_engine.status == "ok"


@pytest.mark.asyncio
async def test_probe_db_sanitizes_exception(monkeypatch: MonkeyPatch) -> None:
    class BoomEngine:
        def connect(self) -> object:
            raise OperationalError(_DB_LEAK, {}, Exception("down"))

    monkeypatch.setattr("app.health.get_engine", lambda: BoomEngine())
    result = await _probe_db()
    assert result.status == "error"
    assert result.detail == "unavailable"
    assert "OperationalError" not in (result.detail or "")
    assert "SELECT" not in (result.detail or "")


@pytest.mark.asyncio
async def test_probe_redis_sanitizes_exception(monkeypatch: MonkeyPatch) -> None:
    async def boom() -> None:
        raise ConnectionError(_REDIS_LEAK)

    monkeypatch.setattr("app.health.ping_redis", boom)
    result = await _probe_redis()
    assert result.status == "error"
    assert result.detail == "unavailable"
    assert "ConnectionError" not in (result.detail or "")
    assert "supersecret" not in (result.detail or "")


@pytest.mark.asyncio
async def test_probe_calc_engine_sanitizes_exception(monkeypatch: MonkeyPatch) -> None:
    class BoomCalc:
        async def health(self) -> bool:
            raise RuntimeError(_CALC_LEAK)

    monkeypatch.setattr("app.health.get_calc_engine_client", lambda: BoomCalc())
    result = await _probe_calc_engine()
    assert result.status == "error"
    assert result.detail == "unavailable"
    assert "RuntimeError" not in (result.detail or "")
    assert "connection refused" not in (result.detail or "")
