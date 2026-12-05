from fastapi.testclient import TestClient

WESTERN_BODY = {
    "datetime_utc": "2000-01-01T12:00:00Z",
    "latitude": 0.0,
    "longitude": 0.0,
    "house_system": "P",
}


def test_western_natal_chart(client: TestClient) -> None:
    response = client.post("/internal/v1/western/natal-chart", json=WESTERN_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["houses"]["system"] == "Placidus"
    assert body["planets"][0]["name"] == "Sun"
    assert len(body["houses"]["cusps"]) == 12
    assert body["aspects"][0]["aspect"] == "square"


def test_western_synastry(client: TestClient) -> None:
    response = client.post(
        "/internal/v1/western/synastry",
        json={"chart_a": WESTERN_BODY, "chart_b": WESTERN_BODY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["aspects"][0]["aspect"] == "trine"


def test_western_positions(client: TestClient) -> None:
    response = client.post(
        "/internal/v1/western/positions",
        json={
            "datetime_utc": "2000-01-01T12:00:00Z",
            "latitude": 0.0,
            "longitude": 0.0,
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["sun"]["tropical"] == 120.0
    assert body["sun"]["sidereal"] == 96.0
    assert body["lahiri_ayanamsha"] == 24.0
