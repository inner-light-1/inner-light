import json

from fastapi.testclient import TestClient
from pytest import MonkeyPatch

from app.health import HealthReport, check_providers
from app.main import app

_PROVIDER_LEAK = "SELECT 1 FROM secrets"


def _assert_no_health_leak(body: object) -> None:
    blob = json.dumps(body)
    for marker in ("RuntimeError", "SELECT", _PROVIDER_LEAK, "Traceback"):
        assert marker not in blob, f"leaked {marker!r} in {blob}"


class _BoomEphemeris:
    def get_planetary_positions(self, *_args: object, **_kwargs: object) -> object:
        raise RuntimeError(_PROVIDER_LEAK)


class _OkPanchang:
    def get_panchang(self, *_args: object, **_kwargs: object) -> object:
        return object()


class _OkVedic:
    def get_kundli(self, *_args: object, **_kwargs: object) -> object:
        return object()


class _OkWestern:
    def get_natal_chart(self, *_args: object, **_kwargs: object) -> object:
        return object()


def _patch_providers(monkeypatch: MonkeyPatch, ephemeris: object) -> None:
    monkeypatch.setattr("app.health.create_ephemeris_provider", lambda *_args, **_kwargs: ephemeris)
    monkeypatch.setattr("app.health.create_panchang_provider", lambda _ephemeris: _OkPanchang())
    monkeypatch.setattr("app.health.create_vedic_provider", lambda *_args, **_kwargs: _OkVedic())
    monkeypatch.setattr("app.health.create_western_provider", lambda _ephemeris: _OkWestern())


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    for name in (
        "ephemeris",
        "panchang",
        "vedic:jyotish_api",
        "vedic:pyhora",
        "western",
    ):
        assert body["checks"][name] == "ok"


def test_health_returns_503_when_a_provider_fails(monkeypatch: MonkeyPatch) -> None:
    def failing() -> HealthReport:
        return HealthReport(status="error", checks={"ephemeris": "unavailable"})

    monkeypatch.setattr("app.main.check_providers", failing)
    with TestClient(app) as test_client:
        response = test_client.get("/health")
    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "error"
    assert body["checks"]["ephemeris"] == "unavailable"
    _assert_no_health_leak(body)


def test_health_failed_probe_does_not_leak_exception_text(monkeypatch: MonkeyPatch) -> None:
    _patch_providers(monkeypatch, _BoomEphemeris())
    with TestClient(app) as test_client:
        response = test_client.get("/health")
    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "error"
    assert body["checks"]["ephemeris"] == "unavailable"
    _assert_no_health_leak(body)


def test_check_providers_does_not_leak_exception_text(monkeypatch: MonkeyPatch) -> None:
    _patch_providers(monkeypatch, _BoomEphemeris())
    report = check_providers()
    dumped = report.model_dump()
    assert report.status == "error"
    assert report.checks["ephemeris"] == "unavailable"
    _assert_no_health_leak(dumped)
