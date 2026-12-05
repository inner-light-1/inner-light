"""Live user journeys against a running docker-compose stack.

Requires `docker compose up` in this repo (API on :8001, Redis, Postgres, worker)
and inner-light-calc-engine on :8000. Not collected by the default pytest run.

    poetry run pytest tests/integration -m integration
"""

from __future__ import annotations

import json
import subprocess
import time
from collections.abc import Iterator
from pathlib import Path
from uuid import uuid4

import httpx
import pytest

from app.cache.redis_cache import make_cache_key

pytestmark = pytest.mark.integration

API_BASE = "http://localhost:8001"
API_ROOT = Path(__file__).resolve().parents[2]
CALC_ROOT = API_ROOT.parent / "calc-engine"

BIRTH_KNOWN = {
    "birth_date": "2000-01-01",
    "birth_time": "12:00:00",
    "birth_time_unknown": False,
    "place": {"latitude": 0.0, "longitude": 0.0},
    "house_system": "P",
}
BIRTH_UNKNOWN = {
    "birth_date": "2000-01-01",
    "birth_time_unknown": True,
    "place": {"latitude": 0.0, "longitude": 0.0},
}


def _compose(cwd: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess[str]:
    result = subprocess.run(
        ["docker", "compose", *args],
        cwd=cwd,
        check=False,
        capture_output=True,
        text=True,
    )
    if check and result.returncode != 0:
        pytest.fail(
            f"docker compose {' '.join(args)} failed in {cwd}:\n"
            f"{result.stderr or result.stdout}"
        )
    return result


def _redis_cli(*args: str) -> str:
    result = _compose(API_ROOT, "exec", "-T", "redis", "redis-cli", *args)
    return result.stdout.strip()


def _insert_user(email: str) -> str:
    user_id = str(uuid4())
    sql = "INSERT INTO users (id, email, created_at) " f"VALUES ('{user_id}', '{email}', NOW());"
    _compose(
        API_ROOT, "exec", "-T", "postgres", "psql", "-U", "postgres", "-d", "inner_light", "-c", sql
    )
    return user_id


def _wait_http(url: str, *, attempts: int = 30) -> None:
    for _ in range(attempts):
        try:
            response = httpx.get(url, timeout=2.0)
        except httpx.RequestError:
            time.sleep(1)
            continue
        if response.status_code in {200, 503}:
            return
        time.sleep(1)
    pytest.fail(f"timed out waiting for {url}")


@pytest.fixture(scope="module")
def api() -> Iterator[httpx.Client]:
    with httpx.Client(base_url=API_BASE, timeout=60.0) as client:
        try:
            client.get("/health")
        except httpx.RequestError as exc:
            pytest.fail(
                f"API is not reachable at {API_BASE}. "
                f"Start the stack with `docker compose up` first. ({exc})"
            )
        yield client


def test_location_search(api: httpx.Client) -> None:
    response = api.get("/api/v1/location/search", params={"query": "Bengaluru"})
    assert response.status_code == 200
    body = response.json()
    assert body
    assert body[0]["city"]
    assert "latitude" in body[0]
    assert "longitude" in body[0]


def test_anand_location_search_returns_distinct_indian_regions(api: httpx.Client) -> None:
    response = api.get("/api/v1/location/search", params={"query": "Anand", "limit": 8})
    assert response.status_code == 200
    body = response.json()
    india = [
        item
        for item in body
        if isinstance(item, dict) and str(item.get("country", "")).casefold() == "india"
    ]
    assert len(india) >= 2, f"expected multiple India hits for Anand, got {body!r}"
    display_names = {str(item.get("display_name") or "") for item in india}
    coords = {(item.get("latitude"), item.get("longitude")) for item in india}
    assert len(display_names) == len(india), f"Anand hits must be visually distinct, got {india!r}"
    assert len(coords) == len(india), f"Anand hits must be separately selectable, got {india!r}"
    for item in india:
        assert item.get("city"), f"missing city on {item!r}"
        assert item.get("region"), f"missing region on {item!r}"
        assert item.get("display_name")
        assert "latitude" in item
        assert "longitude" in item


def test_birth_chart_known_and_unknown_time(api: httpx.Client) -> None:
    known = api.post("/api/v1/astrology/western/birth-chart", json=BIRTH_KNOWN)
    assert known.status_code == 200
    known_body = known.json()
    assert known_body["houses_available"] is True
    assert known_body["houses"]["cusps"]
    assert known_body["backend"]

    unknown = api.post("/api/v1/astrology/western/birth-chart", json=BIRTH_UNKNOWN)
    assert unknown.status_code == 200
    unknown_body = unknown.json()
    assert unknown_body["houses_available"] is False
    assert "houses" not in unknown_body
    assert unknown_body.get("note")


def test_profile_creation_and_vedic_status_poll(api: httpx.Client) -> None:
    user_id = _insert_user(f"flow-{uuid4().hex[:12]}@example.com")
    created = api.post(
        "/api/v1/astrology/western/profiles",
        json={
            "user_id": user_id,
            "date": "2000-01-01",
            "time": "12:00:00",
            "timezone": "UTC",
            "latitude": 0.0,
            "longitude": 0.0,
            "house_system": "P",
        },
    )
    assert created.status_code == 201, created.text
    profile = created.json()
    profile_id = profile["id"]
    systems = {chart["system"] for chart in profile["charts"]}
    assert "western" in systems
    vedic_status = profile["vedic_status"]
    assert vedic_status in {"pending", "ready"}
    deadline = time.monotonic() + 45
    polled_body = profile
    while vedic_status != "ready" and time.monotonic() < deadline:
        time.sleep(1)
        polled = api.get(f"/api/v1/astrology/western/profiles/{profile_id}")
        assert polled.status_code == 200
        polled_body = polled.json()
        vedic_status = polled_body["vedic_status"]
    assert vedic_status == "ready", "worker did not persist a vedic chart in time"
    systems = {chart["system"] for chart in polled_body["charts"]}
    assert "vedic" in systems


def test_dasha_unknown_time_returns_422(api: httpx.Client) -> None:
    response = api.post("/api/v1/astrology/vedic/dasha", json=BIRTH_UNKNOWN)
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert "dasha" in error["message"].lower()
    assert "birth time" in error["message"].lower()


def test_guna_milan_unknown_time_returns_422(api: httpx.Client) -> None:
    response = api.post(
        "/api/v1/astrology/vedic/synastry/guna-milan",
        json={"person_a": BIRTH_UNKNOWN, "person_b": BIRTH_KNOWN},
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert "guna milan" in error["message"].lower()
    assert "birth time" in error["message"].lower()


def test_panchang_caching_via_redis_cli(api: httpx.Client) -> None:
    params = {"date": "2026-01-15", "latitude": 12.972, "longitude": 77.594}
    first = api.get("/api/v1/panchang", params=params)
    assert first.status_code == 200
    body = first.json()
    key = make_cache_key(
        "panchang",
        {
            "date": body["date"],
            "latitude": body["latitude"],
            "longitude": body["longitude"],
            "timezone": body["timezone"],
        },
    )
    cached = _redis_cli("GET", key)
    assert cached, f"expected redis-cli GET {key} to return a payload"
    payload = json.loads(cached)
    assert payload["date"] == body["date"]
    ttl = int(_redis_cli("TTL", key))
    assert ttl > 0
    second = api.get("/api/v1/panchang", params=params)
    assert second.status_code == 200
    assert second.json()["tithi"]["name"] == first.json()["tithi"]["name"]


def test_circuit_breaker_when_calc_engine_stopped_and_restarted(api: httpx.Client) -> None:
    if not CALC_ROOT.is_dir():
        pytest.fail(f"calc-engine repo not found at {CALC_ROOT}")
    unique = {
        "birth_date": "1991-06-15",
        "birth_time": "08:15:00",
        "place": {"latitude": 12.97, "longitude": 77.59},
    }
    try:
        _compose(CALC_ROOT, "stop", "calc-engine")
        statuses: list[int] = []
        for index in range(6):
            unique["birth_time"] = f"08:{15 + index:02d}:00"
            started = time.monotonic()
            response = api.post("/api/v1/astrology/western/birth-chart", json=unique)
            elapsed = time.monotonic() - started
            statuses.append(response.status_code)
            assert response.status_code == 503
            error = response.json()["error"]
            assert error["retryable"] is True
            if index >= 5:
                assert elapsed < 5.0
                assert error["code"] == "calc_engine_error"
        assert 503 in statuses
    finally:
        _compose(CALC_ROOT, "start", "calc-engine", check=False)
        _wait_http("http://localhost:8000/health")
        time.sleep(31)
    recovered = api.post(
        "/api/v1/astrology/western/birth-chart",
        json={
            "birth_date": "1988-03-22",
            "birth_time": "14:30:00",
            "place": {"latitude": 40.7, "longitude": -74.0},
        },
    )
    assert recovered.status_code == 200


def test_rate_limit_returns_429_after_330_requests(api: httpx.Client) -> None:
    statuses: list[int] = []
    for _ in range(330):
        response = api.post("/api/v1/astrology/western/birth-chart", json={})
        statuses.append(response.status_code)
    assert 429 in statuses
    assert statuses[-1] == 429
    error = response.json()["error"]
    assert error["code"] == "rate_limited"
    assert error["retryable"] is True
    assert response.headers.get("retry-after") == "60"
