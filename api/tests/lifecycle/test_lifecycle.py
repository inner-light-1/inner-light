import pytest
from fastapi.testclient import TestClient

from app.lifecycle import close_all_resources, open_web_resources
from app.main import app


def test_open_web_resources_creates_process_clients(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[str] = []
    monkeypatch.setattr("app.lifecycle.get_engine", lambda: calls.append("engine"))
    monkeypatch.setattr("app.lifecycle.get_session_factory", lambda: calls.append("factory"))
    monkeypatch.setattr("app.lifecycle.get_redis", lambda: calls.append("redis"))
    monkeypatch.setattr("app.lifecycle.get_redis_sync", lambda: calls.append("redis_sync"))
    monkeypatch.setattr("app.lifecycle.get_calc_engine_client", lambda: calls.append("calc"))

    open_web_resources()

    assert calls == ["engine", "factory", "redis", "redis_sync", "calc"]


@pytest.mark.asyncio
async def test_close_all_resources_closes_every_client(monkeypatch: pytest.MonkeyPatch) -> None:
    order: list[str] = []

    async def _close_calc() -> None:
        order.append("calc")

    async def _close_redis() -> None:
        order.append("redis")

    async def _dispose() -> None:
        order.append("engine")

    monkeypatch.setattr("app.lifecycle.close_calc_engine_client", _close_calc)
    monkeypatch.setattr("app.lifecycle.close_redis", _close_redis)
    monkeypatch.setattr("app.lifecycle.close_redis_sync", lambda: order.append("redis_sync"))
    monkeypatch.setattr("app.lifecycle.dispose_engine", _dispose)

    await close_all_resources()

    assert order == ["calc", "redis", "redis_sync", "engine"]


def test_fastapi_lifespan_opens_then_closes(monkeypatch: pytest.MonkeyPatch) -> None:
    opened: list[int] = []
    closed: list[int] = []
    monkeypatch.setattr("app.main.open_web_resources", lambda: opened.append(1))

    async def _close() -> None:
        closed.append(1)

    monkeypatch.setattr("app.main.close_all_resources", _close)

    assert opened == []
    with TestClient(app) as _client:
        assert opened == [1]
        assert closed == []
    assert closed == [1]
