from fastapi.testclient import TestClient

from app.api.v1.deps import get_panchang_provider
from app.main import app


def test_panchang_get(client: TestClient) -> None:
    response = client.get(
        "/internal/v1/panchang",
        params={"date": "2026-01-15", "lat": 12.972, "lon": 77.594, "tz": "Asia/Kolkata"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["tithi"]["name"] == "Prathama"
    assert body["nakshatra"]["name"] == "Ashwini"
    assert body["vaara"]["name"] == "Thursday"
    assert len(body["choghadiya"]) == 16


def test_panchang_choghadiya(client: TestClient) -> None:
    response = client.get(
        "/internal/v1/panchang/choghadiya",
        params={"date": "2026-01-15", "lat": 12.972, "lon": 77.594, "tz": "Asia/Kolkata"},
    )
    assert response.status_code == 200
    body = response.json()
    assert len(body) == 16
    assert body[0]["session"] == "day"
    assert body[8]["session"] == "night"


def test_panchang_overflow_returns_422(client: TestClient) -> None:
    class Boom:
        def get_panchang(self, *args: object, **kwargs: object) -> None:
            raise OverflowError("date value out of range")

        def get_moon_visibility(self, *args: object, **kwargs: object) -> None:
            raise OverflowError("date value out of range")

    app.dependency_overrides[get_panchang_provider] = lambda: Boom()
    response = client.get(
        "/internal/v1/panchang",
        params={"date": "2026-06-21", "lat": 90.0, "lon": 0.0, "tz": "UTC"},
    )
    assert response.status_code == 422
    assert "civil sunrise" in response.json()["detail"]


def test_moon_visibility_get(client: TestClient) -> None:
    response = client.get(
        "/internal/v1/panchang/moon-visibility",
        params={"date": "2026-03-19", "lat": 24.7136, "lon": 46.6753, "tz": "Asia/Riyadh"},
    )
    assert response.status_code == 200
    body = response.json()
    assert "visible" not in body
    assert body["date"] == "2026-03-19"
    assert body["sunset"] == "18:08:00"
    assert body["elongation_degrees"] == 12.0
    assert body["moon_altitude_degrees"] == 5.0


def test_moon_visibility_overflow_returns_422(client: TestClient) -> None:
    class Boom:
        def get_panchang(self, *args: object, **kwargs: object) -> None:
            raise OverflowError("date value out of range")

        def get_moon_visibility(self, *args: object, **kwargs: object) -> None:
            raise OverflowError("date value out of range")

    app.dependency_overrides[get_panchang_provider] = lambda: Boom()
    response = client.get(
        "/internal/v1/panchang/moon-visibility",
        params={"date": "2026-06-21", "lat": 90.0, "lon": 0.0, "tz": "UTC"},
    )
    assert response.status_code == 422
    assert "civil sunrise" in response.json()["detail"]
