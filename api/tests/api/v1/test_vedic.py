from fastapi.testclient import TestClient

from tests.conftest import BIRTH_BODY, FakeCalcEngine


def test_vedic_kundli(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/vedic/kundli", json=BIRTH_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["houses_available"] is True
    assert len(body["grahas"]) == 9
    assert len(body["bhavas"]) == 12
    assert body["lagna"]["sign"] == "Aries"


def test_vedic_kundli_unknown_time(client: TestClient, calc_engine: FakeCalcEngine) -> None:
    response = client.post(
        "/api/v1/astrology/vedic/kundli",
        json={
            "birth_date": "2000-01-01",
            "birth_time_unknown": True,
            "place": {"city": "Chennai", "country": "India"},
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["houses_available"] is False
    assert "lagna" not in body
    assert "bhavas" not in body
    assert "mangal_dosha" not in body
    assert "note" in body
    assert all("house" not in graha for graha in body["grahas"])
    assert calc_engine.kundli_calls == 0


def test_vedic_dasha(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/vedic/dasha", json=BIRTH_BODY)
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["system"] == "vimshottari"
    assert body["periods"][0]["lord"] == "Ketu"


def test_vedic_dasha_unknown_time_returns_422(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    response = client.post(
        "/api/v1/astrology/vedic/dasha",
        json={
            "birth_date": "2000-01-01",
            "birth_time_unknown": True,
            "place": {"latitude": 0.0, "longitude": 0.0},
        },
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert "dasha" in error["message"].lower()
    assert "birth time" in error["message"].lower()
    assert calc_engine.dasha_calls == 0


def test_vedic_guna_milan(client: TestClient) -> None:
    response = client.post(
        "/api/v1/astrology/vedic/synastry/guna-milan",
        json={"person_a": BIRTH_BODY, "person_b": BIRTH_BODY},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fake"
    assert body["total"] == 28
    assert body["maximum"] == 36
    assert body["nadi_dosha"] is True
    assert len(body["kootas"]) == 8
    assert [item["name"] for item in body["kootas"]] == [
        "varna",
        "vashya",
        "tara",
        "yoni",
        "graha_maitri",
        "gana",
        "bhakoot",
        "nadi",
    ]


def test_vedic_guna_milan_unknown_time_returns_422(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    unknown = {
        "birth_date": "2000-01-01",
        "birth_time_unknown": True,
        "place": {"latitude": 0.0, "longitude": 0.0},
    }
    for payload in (
        {"person_a": unknown, "person_b": BIRTH_BODY},
        {"person_a": BIRTH_BODY, "person_b": unknown},
    ):
        response = client.post("/api/v1/astrology/vedic/synastry/guna-milan", json=payload)
        assert response.status_code == 422
        error = response.json()["error"]
        assert error["code"] == "validation_error"
        assert "guna milan" in error["message"].lower()
        assert "birth time" in error["message"].lower()
    assert calc_engine.guna_milan_calls == 0
