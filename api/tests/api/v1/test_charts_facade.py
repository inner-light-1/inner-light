from fastapi.testclient import TestClient

from tests.conftest import BIRTH_BODY, FakeCalcEngine, FakeLocationService

_CITY_BIRTH = {
    "birth_date": "2000-01-01",
    "birth_time": "12:00:00",
    "birth_time_unknown": False,
    "place": {"city": "Bengaluru", "country": "India"},
    "house_system": "P",
}


def test_charts_western_matches_birth_chart_shape(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/charts", json={**BIRTH_BODY, "system": "western"})
    assert response.status_code == 200
    body = response.json()
    assert "vedic" not in body
    western = body["western"]
    assert western["backend"] == "fake"
    assert western["houses_available"] is True
    assert western["planets"][0]["name"] == "Sun"
    assert western["houses"]["system"] == "Placidus"
    assert western["aspects"][0]["aspect"] == "square"


def test_charts_vedic_matches_kundli_shape(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/charts", json={**BIRTH_BODY, "system": "vedic"})
    assert response.status_code == 200
    body = response.json()
    assert "western" not in body
    vedic = body["vedic"]
    assert vedic["backend"] == "fake"
    assert vedic["houses_available"] is True
    assert len(vedic["grahas"]) == 9
    assert len(vedic["bhavas"]) == 12
    assert vedic["lagna"]["sign"] == "Aries"


def test_charts_both_geocodes_once(
    client: TestClient, location_service: FakeLocationService, calc_engine: FakeCalcEngine
) -> None:
    response = client.post("/api/v1/astrology/charts", json={**_CITY_BIRTH, "system": "both"})
    assert response.status_code == 200
    body = response.json()
    western = body["western"]
    vedic = body["vedic"]
    assert western["planets"][0]["name"] == "Sun"
    assert western["houses"]["system"] == "Placidus"
    assert vedic["lagna"]["sign"] == "Aries"
    assert len(vedic["grahas"]) == 9
    assert location_service.geocode_calls == 1
    assert calc_engine.natal_chart_calls == 1
    assert calc_engine.kundli_calls == 1


def test_charts_requires_system(client: TestClient) -> None:
    response = client.post("/api/v1/astrology/charts", json=BIRTH_BODY)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_birth_chart_and_kundli_still_exist(client: TestClient) -> None:
    natal = client.post("/api/v1/astrology/western/birth-chart", json=BIRTH_BODY)
    kundli = client.post("/api/v1/astrology/vedic/kundli", json=BIRTH_BODY)
    assert natal.status_code == 200
    assert kundli.status_code == 200


def test_charts_both_unknown_time_matches_direct_unknown_paths(
    client: TestClient, calc_engine: FakeCalcEngine
) -> None:
    unknown = {
        "birth_date": "2000-01-01",
        "birth_time_unknown": True,
        "place": {"city": "Chennai", "country": "India"},
    }
    charts = client.post("/api/v1/astrology/charts", json={**unknown, "system": "both"})
    kundli = client.post("/api/v1/astrology/vedic/kundli", json=unknown)
    natal = client.post("/api/v1/astrology/western/birth-chart", json=unknown)
    assert charts.status_code == 200
    assert kundli.status_code == 200
    assert natal.status_code == 200
    body = charts.json()
    western = body["western"]
    vedic = body["vedic"]
    assert western["houses_available"] is False
    assert "houses" not in western
    assert "precision_note" not in western
    assert "note" in western
    assert "unknown" in western["note"].lower()
    assert all("house" not in planet for planet in western["planets"])
    assert vedic == kundli.json()
    assert vedic["houses_available"] is False
    assert "lagna" not in vedic
    assert "bhavas" not in vedic
    assert "note" in vedic
    assert western["houses_available"] == natal.json()["houses_available"]
    assert western["note"] == natal.json()["note"]
    assert calc_engine.natal_chart_calls == 0
    assert calc_engine.kundli_calls == 0
