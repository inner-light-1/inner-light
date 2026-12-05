from fastapi.testclient import TestClient


def test_panchang_scan_is_hidden_from_openapi(client: TestClient) -> None:
    schema = client.get("/openapi.json").json()
    paths = schema.get("paths", {})
    assert "/api/v1/panchang/scan" not in paths


def test_panchang_scan_returns_matching_days(client: TestClient) -> None:
    response = client.post(
        "/api/v1/panchang/scan",
        json={
            "start": "2026-01-15",
            "end": "2026-01-16",
            "tithi": "Prathama",
            "place": {"latitude": 12.972, "longitude": 77.594},
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert [item["date"] for item in body["matches"]] == ["2026-01-15", "2026-01-16"]
    assert body["matches"][0]["tithi_at_clock"] == "Prathama"


def test_panchang_scan_rejects_inverted_range(client: TestClient) -> None:
    response = client.post(
        "/api/v1/panchang/scan",
        json={
            "start": "2026-01-16",
            "end": "2026-01-15",
            "tithi": "Ekadashi",
            "place": {"latitude": 0, "longitude": 0},
        },
    )
    assert response.status_code == 422
