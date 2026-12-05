from fastapi.testclient import TestClient


def _value(body: dict, key: str) -> int:
    field = body[key]
    assert isinstance(field, dict), key
    return field["value"]


def test_profile_request_has_no_preferred_name(client: TestClient) -> None:
    """Everyday/preferred name is not a request field; that would be a second Destiny."""
    spec = client.get("/openapi.json").json()
    props = spec["components"]["schemas"]["NumerologyProfileRequest"]["properties"]
    assert "preferred_name" not in props
    assert set(props) == {"full_name", "birth_date", "target_date", "system"}


def test_life_path(client: TestClient) -> None:
    response = client.post("/api/v1/numerology/life-path", json={"birth_date": "1990-07-15"})
    assert response.status_code == 200
    body = response.json()
    assert body["system"] == "pythagorean"
    assert body["life_path"] == 5


def test_life_path_master_33(client: TestClient) -> None:
    response = client.post("/api/v1/numerology/life-path", json={"birth_date": "2009-11-11"})
    assert response.status_code == 200
    assert response.json()["life_path"] == 33


def test_profile(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "John Doe",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["life_path"]["value"] == 5
    assert body["destiny"]["value"] == 8
    assert body["soul_urge"]["value"] == 8
    assert body["personality"]["value"] == 9
    assert body["personal_year"] == 3
    assert body["personal_month"] == 4
    assert body["personal_day"] == 5
    assert body["target_date"] == "2024-01-01"
    assert body["system"] == "pythagorean"
    # Life Path 5 + Destiny 8 = 13 → 4 (Decoz / numerologist.com formula)
    assert body["maturity"]["value"] == 4
    assert body["birth_day"]["value"] == 6
    assert body["challenges"] == [1, 5, 4, 6]
    assert len(body["pinnacles"]) == 4
    # Cheiro Ch. I: 5 = Mercury, Wednesday. Lo Shu palace 5 = Earth.
    assert body["life_path"]["ruling_planet"] == "Mercury"
    assert body["life_path"]["element"] == "Earth"
    assert body["life_path"]["friendly_numbers"] == [5]
    assert body["life_path"]["discordant_numbers"] == []
    assert body["life_path"]["auspicious_day"] == "Wednesday"
    # 15-07-1990 Lo Shu counts (zeros dropped): two 1s, one 5, one 7, two 9s.
    assert body["lo_shu_grid"] == {
        "rows": [
            [
                {"digit": 4, "count": 0, "void": True},
                {"digit": 9, "count": 2, "void": False},
                {"digit": 2, "count": 0, "void": True},
            ],
            [
                {"digit": 3, "count": 0, "void": True},
                {"digit": 5, "count": 1, "void": False},
                {"digit": 7, "count": 1, "void": False},
            ],
            [
                {"digit": 8, "count": 0, "void": True},
                {"digit": 1, "count": 2, "void": False},
                {"digit": 6, "count": 0, "void": True},
            ],
        ]
    }


def test_profile_published_karmic_mary_ann_jones(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "MARY ANN JONES",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["karmic_lessons"] == [2, 3, 8]
    assert body["hidden_passion"] == [1, 5]


def test_profile_chaldean_karmic_lessons_use_pythagorean_letters(client: TestClient) -> None:
    """Karmic lessons / hidden passion are Pythagorean 1–9 counts even on a Chaldean profile."""
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "MARY ANN JONES",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
            "system": "chaldean",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["system"] == "chaldean"
    assert body["karmic_lessons"] == [2, 3, 8]
    assert body["hidden_passion"] == [1, 5]


def test_profile_published_pinnacles_decoz_1949(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "A",
            "birth_date": "1949-05-15",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    assert response.json()["pinnacles"] == [
        {"number": 11, "start_age": 0, "end_age": 29},
        {"number": 11, "start_age": 30, "end_age": 38},
        {"number": 22, "start_age": 39, "end_age": 47},
        {"number": 1, "start_age": 48, "end_age": None},
    ]


def test_profile_published_pinnacles_july_16_1985(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "A",
            "birth_date": "1985-07-16",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    assert response.json()["pinnacles"] == [
        {"number": 5, "start_age": 0, "end_age": 35},
        {"number": 3, "start_age": 36, "end_age": 44},
        {"number": 8, "start_age": 45, "end_age": 53},
        {"number": 3, "start_age": 54, "end_age": None},
    ]


def test_profile_chaldean_john_smith(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "John Smith",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
            "system": "chaldean",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["system"] == "chaldean"
    assert _value(body, "destiny") == 8
    assert _value(body, "soul_urge") == 8
    assert _value(body, "personality") == 9
    assert _value(body, "life_path") == 5


def test_profile_chaldean_cheiro(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "CHEIRO",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
            "system": "chaldean",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert _value(body, "destiny") == 5
    assert body["system"] == "chaldean"


def test_profile_chaldean_rejects_unknown_system(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "John Smith",
            "birth_date": "1990-07-15",
            "target_date": "2024-01-01",
            "system": "kabbalah",
        },
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False


def test_profile_no_vowels(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "Rhythm",
            "birth_date": "1998-01-01",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert _value(body, "life_path") == 11
    assert _value(body, "destiny") == 11
    assert _value(body, "soul_urge") == 0
    assert _value(body, "personality") == 11
    # Cheiro has no number 0; do not invent a planet for a vowelless name.
    assert body["soul_urge"]["ruling_planet"] is None
    assert body["soul_urge"]["element"] is None
    assert body["soul_urge"]["auspicious_day"] is None
    assert body["soul_urge"]["friendly_numbers"] == []
    assert body["soul_urge"]["discordant_numbers"] == []
    # Cheiro reduces 11 → 2 (Moon, Monday).
    assert body["life_path"]["ruling_planet"] == "Moon"
    assert body["life_path"]["auspicious_day"] == "Monday"


def test_profile_rejects_nul_in_name(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "\u0000",
            "birth_date": "2000-01-01",
            "target_date": "2000-01-01",
        },
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["retryable"] is False


def test_personal_day(client: TestClient) -> None:
    response = client.post(
        "/api/v1/numerology/personal-day",
        json={"birth_date": "1990-07-15", "target_date": "2024-01-01"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["personal_year"] == 3
    assert body["personal_month"] == 4
    assert body["personal_day"] == 5


def test_profile_lo_shu_august_15_1982(client: TestClient) -> None:
    """AstroMedha worked example: 15-08-1982, two 1s, one 2, one 5, two 8s, one 9."""
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "A",
            "birth_date": "1982-08-15",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    assert response.json()["lo_shu_grid"] == {
        "rows": [
            [
                {"digit": 4, "count": 0, "void": True},
                {"digit": 9, "count": 1, "void": False},
                {"digit": 2, "count": 1, "void": False},
            ],
            [
                {"digit": 3, "count": 0, "void": True},
                {"digit": 5, "count": 1, "void": False},
                {"digit": 7, "count": 0, "void": True},
            ],
            [
                {"digit": 8, "count": 2, "void": False},
                {"digit": 1, "count": 2, "void": False},
                {"digit": 6, "count": 0, "void": True},
            ],
        ]
    }


def test_profile_lo_shu_october_14_1994(client: TestClient) -> None:
    """14-10-1994 → 1,4,1,0,1,9,9,4. Three 1s, two 4s, two 9s. Zeros dropped."""
    response = client.post(
        "/api/v1/numerology/profile",
        json={
            "full_name": "Ananya Sharma",
            "birth_date": "1994-10-14",
            "target_date": "2024-01-01",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["birth_day"]["value"] == 5
    assert body["life_path"]["value"] == 11
    assert body["lo_shu_grid"] == {
        "rows": [
            [
                {"digit": 4, "count": 2, "void": False},
                {"digit": 9, "count": 2, "void": False},
                {"digit": 2, "count": 0, "void": True},
            ],
            [
                {"digit": 3, "count": 0, "void": True},
                {"digit": 5, "count": 0, "void": True},
                {"digit": 7, "count": 0, "void": True},
            ],
            [
                {"digit": 8, "count": 0, "void": True},
                {"digit": 1, "count": 3, "void": False},
                {"digit": 6, "count": 0, "void": True},
            ],
        ]
    }
