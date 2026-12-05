from fastapi.testclient import TestClient

from tests.conftest import BIRTH_BODY, FakeCalcEngine


def test_western_birth_chart(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["houses_available"] is True
    assert body["houses"]["system"] == "Placidus"
    assert body["planets"][0]["name"] == "Sun"
    assert len(body["houses"]["cusps"]) == 12
    assert body["aspects"][0]["aspect"] == "square"


def test_western_natal_chart(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/western/natal-chart", json=BIRTH_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["houses"]["system"] == "Placidus"
    assert body["planets"][0]["name"] == "Sun"
    assert len(body["houses"]["cusps"]) == 12
    assert body["aspects"][0]["aspect"] == "square"


def test_western_birth_chart_accepts_iso_time_with_offset(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/western/birth-chart",
        json={
            "birth_date": "2000-01-01",
            "birth_time": "12:00:00Z",
            "place": {"latitude": 0.0, "longitude": 0.0},
        },
    )
    assert response.status_code == 200


def test_western_birth_chart_geocodes_city(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/western/birth-chart",
        json={
            "birth_date": "2000-01-01",
            "birth_time": "12:00:00",
            "place": {"city": "Bengaluru", "country": "India"},
        },
    )
    assert response.status_code == 200
    assert response.json()["houses_available"] is True


def test_western_birth_chart_unknown_time(client: TestClient, calc_engine: FakeCalcEngine) -> None:
    response = client.post(
        "/api/v1/astrology/western/birth-chart",
        json={
            "birth_date": "2000-01-01",
            "birth_time_unknown": True,
            "place": {"latitude": 0.0, "longitude": 0.0},
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["houses_available"] is False
    assert "houses" not in body
    assert "note" in body
    assert "unknown" in body["note"].lower()
    assert all("house" not in planet for planet in body["planets"])
    assert any(planet["name"] == "Sun" and "sign" in planet for planet in body["planets"])
    assert calc_engine.natal_chart_calls == 0


def test_western_synastry(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/western/synastry",
        json={"person_a": BIRTH_BODY, "person_b": BIRTH_BODY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["person_a_houses_available"] is True
    assert body["person_b_houses_available"] is True
    assert {hit["planet_a"] for hit in body["aspects"]} == {"Sun", "First_House", "Mars"}


def test_western_synastry_unknown_time_omits_house_overlays(client: TestClient) -> None:
    unknown = {
        "birth_date": "2000-01-01",
        "birth_time_unknown": True,
        "place": {"latitude": 0.0, "longitude": 0.0},
    }
    response = client.post(
        "/api/v1/astrology/western/synastry",
        json={"person_a": unknown, "person_b": BIRTH_BODY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["person_a_houses_available"] is False
    assert body["person_b_houses_available"] is True
    names = {(hit["planet_a"], hit["planet_b"]) for hit in body["aspects"]}
    assert ("Sun", "Moon") in names
    assert ("First_House", "Venus") not in names
    assert ("Mars", "Tenth_House") in names


def test_western_positions(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/western/positions", json=BIRTH_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["sun"]["tropical"] == 120.0
    assert body["sun"]["sidereal"] == 96.0
    assert body["lahiri_ayanamsha"] == 24.0
    assert "precision_note" not in body
    assert "houses_available" not in body


def test_western_positions_unknown_time(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/western/positions",
        json={
            "birth_date": "2000-01-01",
            "birth_time_unknown": True,
            "place": {"city": "Bengaluru", "country": "India"},
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert "precision_note" in body
    assert "moon" in body["precision_note"].lower()
    assert "houses_available" not in body
    assert "datetime_utc" not in body
    assert body["sun"]["tropical"] == 120.0


def test_create_profile(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/western/profiles",
        json={
            "user_id": "11111111-1111-1111-1111-111111111111",
            "date": "2000-01-01",
            "time": "12:00:00",
            "latitude": 0.0,
            "longitude": 0.0,
            "timezone": "UTC",
            "house_system": "P",
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["user_id"] == "11111111-1111-1111-1111-111111111111"
    assert len(body["charts"]) == 1
    assert body["charts"][0]["system"] == "western"
    assert body["charts"][0]["result_json"]["backend"] == "fake"
    assert body["vedic_status"] == "pending"


def test_get_profile_includes_vedic_status(client: TestClient) -> None:
    created = client.post(
        "/api/v1/astrology/western/profiles",
        json={
            "user_id": "11111111-1111-1111-1111-111111111111",
            "date": "2000-01-01",
            "time": "12:00:00",
            "latitude": 0.0,
            "longitude": 0.0,
            "timezone": "UTC",
            "house_system": "P",
        },
    )
    assert created.status_code == 201
    profile_id = created.json()["id"]
    response = client.get(f"/api/v1/astrology/western/profiles/{profile_id}")
    assert response.status_code == 200
    body = response.json()
    assert body["vedic_status"] == "pending"
    assert all(chart["system"] != "vedic" for chart in body["charts"])
