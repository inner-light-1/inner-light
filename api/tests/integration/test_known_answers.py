"""Live known-answer checks against the public API.

Hits http://localhost:8001 — not calc-engine — so geocoding, timezone
resolution, UTC conversion, the calc-engine call, and response mapping all
have to be right. Reference longitudes are the calc-engine charts.json copy
under tests/integration/data/ (byte-identical with inner-light-calc-engine).
Panchang expected values are a byte copy of calc-engine's published-almanac
test. Numerology expected integers come from the hand-verified suite in
tests/services/test_numerology.py. Tolerance is 0.01° for longitudes and the
documented sunrise slack in the panchang reference file.

    poetry run pytest tests/integration/test_known_answers.py -m integration
"""

from __future__ import annotations

import ast
import json
import re
import time
from collections.abc import Iterator
from datetime import UTC, date, datetime
from datetime import time as dt_time
from inspect import getsource
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import httpx
import pytest
from timezonefinder import TimezoneFinder

from tests.services import test_numerology as numerology_ref

pytestmark = pytest.mark.integration

API_BASE = "http://localhost:8001"
DATA_DIR = Path(__file__).resolve().parent / "data"
CHARTS_PATH = DATA_DIR / "charts.json"
CHENNAI_PATH = DATA_DIR / "chennai_1996.json"
ANAND_PATH = DATA_DIR / "anand_2026.json"
PANCHANG_REF_PATH = DATA_DIR / "panchang_almanac.py"
CALC_ENGINE_ROOT = Path(__file__).resolve().parents[2].parent / "calc-engine"
CALC_ENGINE_CHARTS = CALC_ENGINE_ROOT / "charts.json"
CALC_ENGINE_PANCHANG = CALC_ENGINE_ROOT / "tests" / "services" / "test_panchang_provider.py"

# Same bound as calc-engine/tests/services/test_ephemeris.py.
TOLERANCE_DEG = 0.01

# Named places where the reference chart has a city. Coordinates-only charts
# (J2000 at 0,0 and Apollo's ocean-landing site) stay lat/long.
_CITY_PLACE = {
    "einstein-ulm": {"city": "Ulm", "country": "Germany"},
}

_TZF = TimezoneFinder()
_HOUSE_LAGNA_KEYS = frozenset({"house", "houses", "lagna", "bhavas", "cusps", "ascendant"})


def _load_charts() -> list[dict[str, Any]]:
    payload = json.loads(CHARTS_PATH.read_text(encoding="utf-8"))
    return [chart for chart in payload["charts"] if "western" in chart.get("expected", {})]


def _chart(chart_id: str) -> dict[str, Any]:
    for chart in _load_charts():
        if chart["id"] == chart_id:
            return chart
    pytest.fail(f"charts.json has no chart {chart_id!r}")


def circ_delta(left: float, right: float) -> float:
    delta = abs((left - right) % 360.0)
    return min(delta, 360.0 - delta)


def _assert_longitude(got: float, want: float, label: str) -> None:
    delta = circ_delta(got, want)
    assert delta <= TOLERANCE_DEG, (
        f"{label}: got {got:.6f}° want {want:.6f}° delta={delta:.6f}° " f"(max {TOLERANCE_DEG}°)"
    )


def _iana_timezone(latitude: float, longitude: float) -> str:
    name = _TZF.timezone_at(lng=longitude, lat=latitude)
    if name is None:
        closest = getattr(_TZF, "closest_timezone_at", None)
        if callable(closest):
            name = closest(lng=longitude, lat=latitude)
    if not name:
        pytest.fail(f"no timezone at {latitude}, {longitude}")
    return str(name)


def _civil_clock(datetime_utc: str, latitude: float, longitude: float) -> tuple[str, str]:
    """Civil date/time in the IANA zone at the chart coordinates.

    Planetary longitudes in charts.json are keyed to datetime_utc. The public
    API always runs timezonefinder + to_utc, so the time we send must be the
    local clock that converts back to that instant (e.g. Einstein 11:30 Ulm
    LMT is 10:50 UT at 10e00, but IANA Europe/Berlin in 1879 is Berlin LMT
    +0:53:28, so the request uses 11:43:28).
    """
    when = datetime.fromisoformat(datetime_utc.replace("Z", "+00:00")).astimezone(UTC)
    local = when.astimezone(ZoneInfo(_iana_timezone(latitude, longitude)))
    return local.date().isoformat(), local.time().replace(microsecond=0).isoformat()


def _public_body(chart: dict[str, Any]) -> dict[str, Any]:
    birth_date, birth_time = _civil_clock(
        chart["datetime_utc"],
        float(chart["latitude"]),
        float(chart["longitude"]),
    )
    place = _CITY_PLACE.get(
        chart["id"],
        {"latitude": chart["latitude"], "longitude": chart["longitude"]},
    )
    return {
        "birth_date": birth_date,
        "birth_time": birth_time,
        "place": place,
        "house_system": chart.get("house_system", "P"),
    }


def _planet(planets: list[dict[str, Any]], name: str) -> dict[str, Any]:
    wanted = name.casefold()
    for planet in planets:
        if str(planet.get("name", "")).casefold() == wanted:
            return planet
    pytest.fail(f"response missing planet {name!r}; got {[p.get('name') for p in planets]}")


def _graha(grahas: list[dict[str, Any]], name: str) -> dict[str, Any]:
    wanted = name.casefold()
    for graha in grahas:
        if str(graha.get("name", "")).casefold() == wanted:
            return graha
    pytest.fail(f"response missing graha {name!r}; got {[g.get('name') for g in grahas]}")


def _request(
    api: httpx.Client,
    method: str,
    path: str,
    **kwargs: Any,
) -> httpx.Response:
    """HTTP call, waiting out the live 300/minute limiter if a prior test tripped 429."""
    deadline = time.monotonic() + 90.0
    response: httpx.Response | None = None
    while time.monotonic() < deadline:
        response = api.request(method, path, **kwargs)
        if response.status_code != 429:
            return response
        retry_after = response.headers.get("Retry-After", "5")
        try:
            wait = min(max(float(retry_after), 1.0), 30.0)
        except ValueError:
            wait = 5.0
        time.sleep(wait)
    assert response is not None
    return response


def _post(api: httpx.Client, path: str, payload: dict[str, Any]) -> httpx.Response:
    return _request(api, "POST", path, json=payload)


def _get(api: httpx.Client, path: str, params: dict[str, Any]) -> httpx.Response:
    return _request(api, "GET", path, params=params)


@pytest.fixture(scope="module")
def api() -> Iterator[httpx.Client]:
    with httpx.Client(base_url=API_BASE, timeout=60.0) as client:
        try:
            client.get("/health")
        except httpx.RequestError as exc:
            pytest.fail(
                f"API is not reachable at {API_BASE}. "
                f"Start the stack with `docker compose up` first. ({exc})"
            )
        yield client


def test_charts_json_is_calc_engine_copy() -> None:
    """Catch drift: the fixture must stay a byte copy of calc-engine's file."""
    if not CALC_ENGINE_CHARTS.is_file():
        pytest.skip(f"sibling charts.json not found at {CALC_ENGINE_CHARTS}")
    assert CHARTS_PATH.read_bytes() == CALC_ENGINE_CHARTS.read_bytes(), (
        "tests/integration/data/charts.json is not identical to "
        "calc-engine/charts.json — recopy the file, do not edit by hand"
    )


def test_panchang_reference_is_calc_engine_copy() -> None:
    if not CALC_ENGINE_PANCHANG.is_file():
        pytest.skip(f"sibling panchang reference not found at {CALC_ENGINE_PANCHANG}")
    assert PANCHANG_REF_PATH.read_bytes() == CALC_ENGINE_PANCHANG.read_bytes(), (
        "tests/integration/data/panchang_almanac.py is not identical to "
        "calc-engine/tests/services/test_panchang_provider.py — recopy, "
        "do not edit by hand"
    )


def _ast_literal(node: ast.AST) -> Any:
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        args = [_ast_literal(arg) for arg in node.args]
        if node.func.id == "date":
            return date(*args)
        if node.func.id == "time":
            return dt_time(*args)
    raise ValueError(f"unsupported panchang literal: {ast.dump(node)}")


def _load_published_panchang() -> list[dict[str, Any]]:
    tree = ast.parse(PANCHANG_REF_PATH.read_text(encoding="utf-8"))
    published: list[dict[str, Any]] = []
    for node in tree.body:
        if not isinstance(node, ast.Assign) or not isinstance(node.value, ast.Call):
            continue
        func = node.value.func
        if not (isinstance(func, ast.Name) and func.id == "PublishedPanchang"):
            continue
        item = {str(kw.arg): _ast_literal(kw.value) for kw in node.value.keywords if kw.arg}
        published.append(item)
    assert published, f"no PublishedPanchang entries in {PANCHANG_REF_PATH}"
    return published


def _panchang_slack_minutes(limb: str) -> int:
    source = PANCHANG_REF_PATH.read_text(encoding="utf-8")
    match = re.search(
        rf'_assert_near\(\s*"{re.escape(limb)}".*?slack_minutes\s*=\s*(\d+)',
        source,
        re.DOTALL,
    )
    assert match, f"no slack_minutes for {limb} in {PANCHANG_REF_PATH}"
    return int(match.group(1))


def _city_from_published_name(name: str) -> str:
    return re.sub(r"\s+\d{4}-\d{2}-\d{2}$", "", name).strip()


def _parse_clock(value: str) -> dt_time:
    return dt_time.fromisoformat(value)


def _minutes(value: dt_time) -> int:
    return value.hour * 60 + value.minute + value.second // 60


def _assert_near_clock(label: str, actual: dt_time, expected: dt_time, slack_minutes: int) -> None:
    delta = abs(_minutes(actual) - _minutes(expected))
    delta = min(delta, 24 * 60 - delta)
    assert delta <= slack_minutes, (
        f"{label}: expected ~{expected.isoformat()} got {actual.isoformat()} "
        f"(delta {delta} min, max {slack_minutes})"
    )


@pytest.mark.parametrize("chart", _load_charts(), ids=lambda chart: str(chart["id"]))
def test_reference_chart_through_public_api(api: httpx.Client, chart: dict[str, Any]) -> None:
    body = _public_body(chart)
    natal = _post(api, "/api/v1/astrology/western/birth-chart", body)
    assert natal.status_code == 200, natal.text
    natal_json = natal.json()
    planets = natal_json["planets"]
    for name, expected in chart["expected"]["western"]["planets"].items():
        planet = _planet(planets, name)
        assert (
            planet["sign"] == expected["sign"]
        ), f"{chart['id']} {name} sign: got {planet['sign']!r} want {expected['sign']!r}"
        _assert_longitude(
            float(planet["longitude"]), float(expected["longitude"]), f"{chart['id']} {name}"
        )

    positions = _post(api, "/api/v1/astrology/western/positions", body)
    assert positions.status_code == 200, positions.text
    pos_json = positions.json()
    for body_name, expected_lon in chart["expected"]["ephemeris"].items():
        if body_name == "lahiri_ayanamsha":
            _assert_longitude(
                float(pos_json["lahiri_ayanamsha"]),
                float(expected_lon),
                f"{chart['id']} lahiri_ayanamsha",
            )
            continue
        got = pos_json[body_name]
        _assert_longitude(
            float(got["tropical"]),
            float(expected_lon["tropical"]),
            f"{chart['id']} {body_name} tropical",
        )
        _assert_longitude(
            float(got["sidereal"]),
            float(expected_lon["sidereal"]),
            f"{chart['id']} {body_name} sidereal",
        )

    vedic_expected = chart["expected"].get("vedic")
    if not isinstance(vedic_expected, dict) or "grahas" not in vedic_expected:
        return
    kundli = _post(api, "/api/v1/astrology/vedic/kundli", body)
    assert kundli.status_code == 200, kundli.text
    kundli_json = kundli.json()
    grahas = kundli_json["grahas"]
    for name, expected in vedic_expected["grahas"].items():
        graha = _graha(grahas, name)
        if "sign" in expected:
            assert (
                graha["sign"] == expected["sign"]
            ), f"{chart['id']} {name} D1 sign: got {graha['sign']!r} want {expected['sign']!r}"
        if "longitude" in expected:
            _assert_longitude(
                float(graha["longitude"]),
                float(expected["longitude"]),
                f"{chart['id']} {name} D1",
            )
        if "dignity" in expected:
            assert graha.get("dignity") == expected["dignity"], (
                f"{chart['id']} {name} dignity: got {graha.get('dignity')!r} "
                f"want {expected['dignity']!r}"
            )
    d9_expected = vedic_expected.get("d9")
    if not isinstance(d9_expected, dict):
        return
    d9 = kundli_json.get("d9")
    assert d9, f"{chart['id']} kundli missing d9"
    d9_grahas = d9.get("grahas") or []
    for name, expected in (d9_expected.get("grahas") or {}).items():
        placement = _graha(d9_grahas, name)
        assert (
            placement["sign"] == expected["sign"]
        ), f"{chart['id']} {name} D9 sign: got {placement['sign']!r} want {expected['sign']!r}"
    if chart["id"] == "einstein-ulm":
        # Kalmanas: https://www.kalmanas.com/chart/albert-einstein
        md = kundli_json["mangal_dosha"]
        assert kundli_json["lagna"]["sign"] == "Gemini"
        assert md["from_lagna"]["house_from_reference"] == 8
        assert md["from_lagna"]["dosha_present"] is True
        assert md["from_lagna"]["cancellation_applied"] is True
        assert "mars_exalted" in md["from_lagna"]["cancellation_rules"]
        assert md["from_moon"]["dosha_present"] is False
        assert md["from_venus"]["dosha_present"] is False


def test_chennai_kundli_and_dasha_through_public_api(api: httpx.Client) -> None:
    fixture = json.loads(CHENNAI_PATH.read_text(encoding="utf-8"))
    body = {
        "birth_date": fixture["birth_date"],
        "birth_time": fixture["birth_time"],
        "place": fixture["place"],
    }
    expected = fixture["expected"]

    kundli = _post(api, "/api/v1/astrology/vedic/kundli", body)
    assert kundli.status_code == 200, kundli.text
    kundli_json = kundli.json()
    lagna = kundli_json["lagna"]
    assert lagna["sign"] == expected["lagna"]["sign"]
    assert lagna["nakshatra"] == expected["lagna"]["nakshatra"]
    _assert_longitude(
        float(lagna["longitude"]),
        float(expected["lagna"]["longitude"]),
        "chennai lagna",
    )
    moon = _graha(kundli_json["grahas"], "Moon")
    assert moon["nakshatra"] == expected["moon_nakshatra"]

    dasha = _post(api, "/api/v1/astrology/vedic/dasha", body)
    assert dasha.status_code == 200, dasha.text
    periods = dasha.json()["periods"]
    assert periods, "dasha response has no periods"
    assert periods[0]["lord"] == expected["dasha_lord"]
    antars = periods[0].get("antardasha") or []
    assert antars, "dasha response has no antardasha"
    assert antars[0].get("pratyantardasha"), "dasha antardasha missing pratyantardasha"


def test_einstein_guna_milan_with_himself_is_28(api: httpx.Client) -> None:
    """Same Moon twice is the published same-nakshatra 28 + Nadi Dosha case."""
    body = _public_body(_chart("einstein-ulm"))
    response = _post(
        api,
        "/api/v1/astrology/vedic/synastry/guna-milan",
        {"person_a": body, "person_b": body},
    )
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["person_a"]["nakshatra"] == payload["person_b"]["nakshatra"]
    assert payload["person_a"]["sign"] == payload["person_b"]["sign"]
    assert payload["total"] == 28
    assert payload["maximum"] == 36
    assert payload["nadi_dosha"] is True
    assert payload["kootas"][-1]["name"] == "nadi"
    assert payload["kootas"][-1]["obtained"] == 0


def test_anand_both_charts_through_public_api(api: httpx.Client) -> None:
    fixture = json.loads(ANAND_PATH.read_text(encoding="utf-8"))
    body = {
        "birth_date": fixture["birth_date"],
        "birth_time": fixture["birth_time"],
        "place": fixture["place"],
        "system": "both",
    }
    response = _post(api, "/api/v1/astrology/charts", body)
    assert response.status_code == 200, response.text
    payload = response.json()
    western = payload["western"]
    vedic = payload["vedic"]
    assert western["houses_available"] is True
    assert vedic["houses_available"] is True

    for name, expected in fixture["expected"]["western"]["planets"].items():
        planet = _planet(western["planets"], name)
        assert (
            planet["sign"] == expected["sign"]
        ), f"anand western {name} sign: got {planet['sign']!r} want {expected['sign']!r}"
        _assert_longitude(
            float(planet["longitude"]),
            float(expected["longitude"]),
            f"anand western {name}",
        )

    lagna = vedic["lagna"]
    want_lagna = fixture["expected"]["vedic"]["lagna"]
    assert lagna["sign"] == want_lagna["sign"]
    assert lagna["nakshatra"] == want_lagna["nakshatra"]
    assert lagna["pada"] == want_lagna["pada"]
    _assert_longitude(float(lagna["longitude"]), float(want_lagna["longitude"]), "anand lagna")
    for name, expected in fixture["expected"]["vedic"]["grahas"].items():
        graha = _graha(vedic["grahas"], name)
        assert (
            graha["sign"] == expected["sign"]
        ), f"anand vedic {name} sign: got {graha['sign']!r} want {expected['sign']!r}"
        _assert_longitude(
            float(graha["longitude"]),
            float(expected["longitude"]),
            f"anand vedic {name}",
        )


@pytest.mark.parametrize(
    "published",
    _load_published_panchang(),
    ids=lambda item: str(item["name"]),
)
def test_panchang_through_public_api(api: httpx.Client, published: dict[str, Any]) -> None:
    params = {
        "date": published["date"].isoformat(),
        "city": _city_from_published_name(str(published["name"])),
        "country": "India",
    }
    response = _get(api, "/api/v1/panchang", params)
    assert response.status_code == 200, response.text
    body = response.json()
    label = published["name"]
    assert (
        body["tithi"]["name"] == published["tithi"]
    ), f"{label} tithi: expected {published['tithi']} got {body['tithi']['name']}"
    assert (
        body["nakshatra"]["name"] == published["nakshatra"]
    ), f"{label} nakshatra: expected {published['nakshatra']} got {body['nakshatra']['name']}"
    assert (
        body["yoga"]["name"] == published["yoga"]
    ), f"{label} yoga: expected {published['yoga']} got {body['yoga']['name']}"
    assert (
        body["vaara"]["name"] == published["vaara"]
    ), f"{label} vaara: expected {published['vaara']} got {body['vaara']['name']}"
    _assert_near_clock(
        f"{label} sunrise",
        _parse_clock(body["sunrise"]),
        published["sunrise"],
        _panchang_slack_minutes("sunrise"),
    )


def _parametrize_rows(fn: Any) -> list[tuple[Any, ...]]:
    marks = getattr(fn, "pytestmark", [])
    if not isinstance(marks, list):
        marks = [marks]
    for mark in marks:
        if getattr(mark, "name", None) == "parametrize":
            return [tuple(row) if not isinstance(row, tuple) else row for row in mark.args[1]]
    pytest.fail(f"no parametrize mark on {fn.__name__}")


def _asserted_int_equals(fn: Any) -> dict[str, int]:
    tree = ast.parse(getsource(fn))
    found: dict[str, int] = {}
    for node in ast.walk(tree):
        if not isinstance(node, ast.Assert) or not isinstance(node.test, ast.Compare):
            continue
        left = node.test.left
        if not (isinstance(left, ast.Call) and isinstance(left.func, ast.Name)):
            continue
        comparator = node.test.comparators[0]
        if isinstance(comparator, ast.Constant) and isinstance(comparator.value, int):
            found[left.func.id] = comparator.value
    return found


def _numerology_profile_cases() -> list[dict[str, Any]]:
    life_paths = dict(_parametrize_rows(numerology_ref.test_life_path_number))
    destinies = dict(_parametrize_rows(numerology_ref.test_destiny_number))
    souls = dict(_parametrize_rows(numerology_ref.test_soul_urge_number))
    personalities = dict(_parametrize_rows(numerology_ref.test_personality_number))
    cycles = _asserted_int_equals(numerology_ref.test_personal_cycles_john_doe_new_year_2024)
    john = numerology_ref.JOHN
    john_birth = numerology_ref.JOHN_BIRTH
    target = numerology_ref.TARGET
    cases: list[dict[str, Any]] = [
        {
            "id": "john-doe-1990-07-15",
            "body": {
                "full_name": john,
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
            },
            "expect": {
                "life_path": life_paths[john_birth],
                "destiny": destinies[john],
                "soul_urge": souls[john],
                "personality": personalities[john],
                "personal_year": cycles["personal_year_number"],
                "personal_month": cycles["personal_month_number"],
                "personal_day": cycles["personal_day_number"],
                "system": "pythagorean",
                "maturity": 4,
            },
        },
        {
            "id": "jade-destiny",
            "body": {
                "full_name": "Jade",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
            },
            "expect": {"destiny": destinies["Jade"]},
        },
        {
            "id": "aia-soul-urge",
            "body": {
                "full_name": "Aia",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
            },
            "expect": {"soul_urge": souls["Aia"]},
        },
        {
            "id": "chaldean-john-smith",
            "body": {
                "full_name": "John Smith",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
                "system": "chaldean",
            },
            "expect": {
                "destiny": 8,
                "soul_urge": 8,
                "personality": 9,
                "system": "chaldean",
            },
        },
        {
            "id": "chaldean-cheiro",
            "body": {
                "full_name": "CHEIRO",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
                "system": "chaldean",
            },
            "expect": {"destiny": 5, "system": "chaldean"},
        },
        {
            "id": "chaldean-edward-michael-jones",
            "body": {
                "full_name": "Edward Michael Jones",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
                "system": "chaldean",
            },
            "expect": {"destiny": 2, "system": "chaldean"},
        },
        {
            "id": "karmic-mary-ann-jones",
            "body": {
                "full_name": "MARY ANN JONES",
                "birth_date": john_birth.isoformat(),
                "target_date": target.isoformat(),
            },
            "expect": {
                "karmic_lessons": [2, 3, 8],
                "hidden_passion": [1, 5],
            },
        },
        {
            "id": "pinnacles-decoz-1949-05-15",
            "body": {
                "full_name": john,
                "birth_date": "1949-05-15",
                "target_date": target.isoformat(),
            },
            "expect": {
                "pinnacles": [
                    {"number": 11, "start_age": 0, "end_age": 29},
                    {"number": 11, "start_age": 30, "end_age": 38},
                    {"number": 22, "start_age": 39, "end_age": 47},
                    {"number": 1, "start_age": 48, "end_age": None},
                ],
            },
        },
        {
            "id": "pinnacles-numerologist-1985-07-16",
            "body": {
                "full_name": john,
                "birth_date": "1985-07-16",
                "target_date": target.isoformat(),
            },
            "expect": {
                "pinnacles": [
                    {"number": 5, "start_age": 0, "end_age": 35},
                    {"number": 3, "start_age": 36, "end_age": 44},
                    {"number": 8, "start_age": 45, "end_age": 53},
                    {"number": 3, "start_age": 54, "end_age": None},
                ],
            },
        },
    ]
    docstring_dates = [
        date.fromisoformat(match)
        for match in re.findall(r"\d{4}-\d{2}-\d{2}", numerology_ref.__doc__ or "")
    ]
    for birth in docstring_dates:
        if birth == john_birth or birth not in life_paths:
            continue
        cases.append(
            {
                "id": f"life-path-{birth.isoformat()}",
                "body": {
                    "full_name": john,
                    "birth_date": birth.isoformat(),
                    "target_date": target.isoformat(),
                },
                "expect": {"life_path": life_paths[birth]},
            }
        )
    return cases


_NESTED_NUMBER_FIELDS = frozenset(
    {"life_path", "destiny", "soul_urge", "personality", "maturity"}
)


@pytest.mark.parametrize("case", _numerology_profile_cases(), ids=lambda case: str(case["id"]))
def test_numerology_profile_through_public_api(api: httpx.Client, case: dict[str, Any]) -> None:
    response = _post(api, "/api/v1/numerology/profile", case["body"])
    assert response.status_code == 200, response.text
    body = response.json()
    for field, expected in case["expect"].items():
        got = body[field]
        if field in _NESTED_NUMBER_FIELDS and isinstance(got, dict):
            got = got["value"]
        assert got == expected, f"{case['id']} {field}: got {got!r} want {expected!r}"


def _assert_no_house_or_lagna_fields(payload: object) -> None:
    if isinstance(payload, dict):
        for key, value in payload.items():
            if key == "houses_available":
                _assert_no_house_or_lagna_fields(value)
                continue
            assert (
                key not in _HOUSE_LAGNA_KEYS
            ), f"unexpected field {key!r} in unknown-time response"
            _assert_no_house_or_lagna_fields(value)
        return
    if isinstance(payload, list):
        for item in payload:
            _assert_no_house_or_lagna_fields(item)


def test_einstein_unknown_time_omits_houses_and_keeps_sun_sign(api: httpx.Client) -> None:
    chart = _chart("einstein-ulm")
    sun_sign = chart["expected"]["western"]["planets"]["Sun"]["sign"]
    body = {
        "birth_date": chart["datetime_utc"][:10],
        "birth_time_unknown": True,
        "place": _CITY_PLACE["einstein-ulm"],
    }
    response = _post(api, "/api/v1/astrology/western/birth-chart", body)
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["houses_available"] is False
    precision_note = payload.get("precision_note") or payload.get("note")
    assert precision_note, "unknown-time response must include a precision note"
    assert _planet(payload["planets"], "Sun")["sign"] == sun_sign
    _assert_no_house_or_lagna_fields(payload)
