from fastapi.testclient import TestClient


def test_location_search(client: TestClient) -> None:
    response = client.get("/api/v1/location/search", params={"query": "Bengaluru"})
    assert response.status_code == 200
    body = response.json()
    assert isinstance(body, list)
    assert body
    assert body[0]["city"] == "Testville"
    assert body[0]["country"] == "Testland"
    assert body[0]["region"] == "Testshire"
    assert "latitude" in body[0]
    assert "longitude" in body[0]


def test_location_search_rejects_overlong_query(client: TestClient) -> None:
    response = client.get("/api/v1/location/search", params={"query": "A" * 101})
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False
