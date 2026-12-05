from datetime import UTC, datetime

from fastapi.testclient import TestClient

from tests.conftest import FakeCalcEngine


def test_panchang_get_coordinates(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang",
        params={"date": "2026-01-15", "latitude": 12.972, "longitude": 77.594},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["tithi"]["name"] == "Prathama"
    assert body["nakshatra"]["name"] == "Ashwini"
    assert body["vaara"]["name"] == "Thursday"
    assert len(body["choghadiya"]) == 16
    assert body["date"] == "2026-01-15"


def test_panchang_get_city(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang",
        params={"date": "2026-01-15", "city": "Bengaluru", "country": "India"},
    )
    assert response.status_code == 200
    assert response.json()["tithi"]["name"] == "Prathama"


def test_panchang_defaults_date_to_today_in_place_timezone(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang",
        params={"latitude": 0.0, "longitude": 0.0},
    )
    assert response.status_code == 200
    assert response.json()["date"] == datetime.now(UTC).date().isoformat()


def test_panchang_rejects_legacy_lat_lon_tz(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang/choghadiya",
        params={"date": "2026-01-15", "lat": 12.972, "lon": 77.594, "tz": "Asia/Kolkata"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_panchang_rejects_date_outside_swiss_ephemeris_range(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    response = client.get(
        "/api/v1/panchang",
        params={"date": "3541-06-24", "latitude": 0.0, "longitude": 0.0},
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
    assert "3541-06-24" in error["message"]
    assert "0001-01-01" in error["message"]
    assert "3000-12-31" in error["message"]
    assert calc_engine.panchang_calls == 0


def test_panchang_rejects_polar_day_before_calc_engine(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    response = client.get(
        "/api/v1/panchang",
        params={"date": "2026-06-21", "latitude": 67.0, "longitude": 0.0},
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
    assert "polar day or polar night" in error["message"]
    assert calc_engine.panchang_calls == 0


def test_panchang_rejects_pole_in_january_before_calc_engine(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    response = client.get(
        "/api/v1/panchang/choghadiya",
        params={"date": "2026-01-15", "latitude": 90.0, "longitude": 0.0},
    )
    assert response.status_code == 422
    assert response.json()["error"]["retryable"] is False
    assert calc_engine.panchang_calls == 0


def test_panchang_choghadiya_coordinates(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang/choghadiya",
        params={"date": "2026-01-15", "latitude": 12.972, "longitude": 77.594},
    )
    assert response.status_code == 200
    body = response.json()
    assert len(body) == 16
    assert body[0]["session"] == "day"
    assert body[8]["session"] == "night"


def test_moon_visibility_coordinates(client: TestClient) -> None:
    response = client.get(
        "/api/v1/panchang/moon-visibility",
        params={"date": "2026-03-19", "latitude": 24.7136, "longitude": 46.6753},
    )
    assert response.status_code == 200
    body = response.json()
    assert "visible" not in body
    assert body["date"] == "2026-03-19"
    assert body["sunset"] == "18:08:00"
    assert body["elongation_degrees"] == 12.0
    assert body["moon_altitude_degrees"] == 5.0


def test_moon_visibility_rejects_polar_day(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    response = client.get(
        "/api/v1/panchang/moon-visibility",
        params={"date": "2026-06-21", "latitude": 67.0, "longitude": 0.0},
    )
    assert response.status_code == 422
    assert response.json()["error"]["retryable"] is False
    assert calc_engine.moon_visibility_calls == 0
