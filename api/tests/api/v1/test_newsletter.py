from fastapi.testclient import TestClient


def test_subscribe(client: TestClient) -> None:
    response = client.post("/api/v1/newsletter/subscribe", json={"email": "reader@example.com"})
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "reader@example.com"
    assert body["is_active"] is True


def test_subscribe_rejects_invalid_timezone(client: TestClient) -> None:
    response = client.post(
        "/api/v1/newsletter/subscribe",
        json={"email": "0@A.COM", "timezone": "CIl\u0000not-a-zone"},
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False


def test_unsubscribe_missing(client: TestClient) -> None:
    response = client.post(
        "/api/v1/newsletter/unsubscribe",
        json={"email": "missing@example.com"},
    )
    assert response.status_code == 404
