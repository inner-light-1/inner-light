from fastapi.testclient import TestClient

VEDIC_BODY = {
    "datetime_utc": "2000-01-01T12:00:00Z",
    "latitude": 0.0,
    "longitude": 0.0,
}


def test_vedic_kundli(client: TestClient) -> None:
    response = client.post("/internal/v1/vedic/kundli", json=VEDIC_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert len(body["grahas"]) == 9
    assert len(body["bhavas"]) == 12
    assert body["lagna"]["sign"] == "Aries"
    assert body["d9"]["lagna"]["sign"] == "Aries"
    assert len(body["d9"]["grahas"]) == 9
    md = body["mangal_dosha"]
    assert md["from_lagna"]["reference"] == "lagna"
    assert md["from_moon"]["reference"] == "moon"
    assert md["from_venus"]["reference"] == "venus"
    assert "dosha_present" in md["from_lagna"]
    assert "cancellation_applied" in md["from_lagna"]
    assert "cancellation_rules" in md["from_lagna"]


def test_vedic_dasha(client: TestClient) -> None:
    response = client.post("/internal/v1/vedic/dasha", json=VEDIC_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["system"] == "vimshottari"
    assert body["periods"][0]["lord"] == "Ketu"


def test_vedic_guna_milan(client: TestClient) -> None:
    response = client.post(
        "/internal/v1/vedic/guna-milan",
        json={"person_a": VEDIC_BODY, "person_b": VEDIC_BODY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["total"] == 28
    assert body["maximum"] == 36
    assert body["nadi_dosha"] is True
    assert len(body["kootas"]) == 8
    names = [item["name"] for item in body["kootas"]]
    assert names == [
        "varna",
        "vashya",
        "tara",
        "yoni",
        "graha_maitri",
        "gana",
        "bhakoot",
        "nadi",
    ]
