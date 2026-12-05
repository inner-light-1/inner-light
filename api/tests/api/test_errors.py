import json
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from slowapi.errors import RateLimitExceeded
from starlette.requests import Request

from app.api.errors import rate_limit_error_handler
from app.main import app


def _request() -> Request:
    return Request(
        {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": "GET",
            "scheme": "http",
            "path": "/",
            "raw_path": b"/",
            "query_string": b"",
            "headers": [],
            "client": ("127.0.0.1", 123),
            "server": ("test", 80),
        }
    )


def test_rate_limit_handler_uses_error_envelope() -> None:
    limit = MagicMock()
    limit.error_message = "2 per 1 minute"
    response = rate_limit_error_handler(_request(), RateLimitExceeded(limit))
    assert response.status_code == 429
    body = json.loads(response.body)
    error = body["error"]
    assert error["code"] == "rate_limited"
    assert error["retryable"] is True
    assert error["message"] == "too many requests"
    assert error["details"] == []
    assert response.headers.get("retry-after") == "60"
    blob = json.dumps(body)
    assert "2 per 1 minute" not in blob
    assert "RateLimitExceeded" not in blob


def test_unknown_route_uses_error_envelope() -> None:
    with TestClient(app) as client:
        response = client.get("/no-such-route")
    assert response.status_code == 404
    error = response.json()["error"]
    assert error["code"] == "not_found"
    assert error["retryable"] is False


def test_fastapi_debug_is_hard_off() -> None:
    assert app.debug is False


def _preflight(client: TestClient, origin: str, method: str = "POST"):
    return client.options(
        "/api/v1/location/search",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": method,
            "Access-Control-Request-Headers": "content-type,authorization",
        },
    )


@pytest.mark.parametrize(
    "origin",
    [
        "https://inner-light.live",
        "https://www.inner-light.live",
        "https://inner-light-frontend.pages.dev",
        "https://abc123.inner-light-frontend.pages.dev",
    ],
)
def test_cors_preflight_allows_site_origins(origin: str) -> None:
    with TestClient(app) as client:
        response = _preflight(client, origin)
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
    allowed_methods = response.headers["access-control-allow-methods"]
    assert {"GET", "POST", "OPTIONS"} <= {m.strip() for m in allowed_methods.split(",")}
    assert "access-control-allow-credentials" not in response.headers


@pytest.mark.parametrize(
    "origin",
    [
        "https://evil.example",
        "http://inner-light.live",
        "https://inner-light.live.evil.example",
        "https://evil.inner-light-frontend.pages.dev.evil.example",
        "https://a.b.inner-light-frontend.pages.dev",
    ],
)
def test_cors_preflight_rejects_other_origins(origin: str) -> None:
    with TestClient(app) as client:
        response = _preflight(client, origin)
    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_cors_simple_request_carries_origin_header() -> None:
    with TestClient(app) as client:
        response = client.get("/no-such-route", headers={"Origin": "https://inner-light.live"})
    assert response.status_code == 404
    assert response.headers["access-control-allow-origin"] == "https://inner-light.live"
