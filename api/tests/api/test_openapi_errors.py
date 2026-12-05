from app.main import app


def _string_schema(node: dict[str, object], spec: dict[str, object]) -> dict[str, object]:
    if "$ref" in node:
        name = str(node["$ref"]).rsplit("/", 1)[-1]
        node = spec["components"]["schemas"][name]  # type: ignore[index]
    if "anyOf" in node:
        variants = node["anyOf"]  # type: ignore[index]
        return next(item for item in variants if item.get("type") == "string")
    return node


def test_openapi_documents_error_statuses() -> None:
    spec = app.openapi()
    paths = spec["paths"]
    subscribe = paths["/api/v1/newsletter/subscribe"]["post"]["responses"]
    unsubscribe = paths["/api/v1/newsletter/unsubscribe"]["post"]["responses"]
    profile = paths["/api/v1/astrology/western/profiles/{profile_id}"]["get"]["responses"]
    panchang = paths["/api/v1/panchang"]["get"]["responses"]
    birth_chart = paths["/api/v1/astrology/western/birth-chart"]["post"]["responses"]
    assert "409" in subscribe
    assert "429" in subscribe
    assert "404" in unsubscribe
    assert "429" in unsubscribe
    assert "404" in profile
    assert "429" in profile
    assert "429" in panchang
    assert "422" in panchang
    assert "429" in birth_chart
    time_schema = _string_schema(
        spec["components"]["schemas"]["BirthEventRequest"]["properties"]["birth_time"],
        spec,
    )
    assert time_schema.get("format") != "time"
    assert "pattern" in time_schema
    sunrise = _string_schema(
        spec["components"]["schemas"]["PanchangResult"]["properties"]["sunrise"],
        spec,
    )
    assert sunrise.get("format") != "time"
    assert "pattern" in sunrise


def test_openapi_groups_astrology_paths() -> None:
    spec = app.openapi()
    paths = spec["paths"]
    grouped = [
        "/api/v1/astrology/western/positions",
        "/api/v1/astrology/western/birth-chart",
        "/api/v1/astrology/western/synastry",
        "/api/v1/astrology/western/profiles",
        "/api/v1/astrology/western/profiles/{profile_id}",
        "/api/v1/astrology/vedic/kundli",
        "/api/v1/astrology/vedic/dasha",
        "/api/v1/astrology/vedic/synastry/guna-milan",
        "/api/v1/astrology/charts",
    ]
    retired = [
        "/api/v1/astrology/positions",
        "/api/v1/astrology/birth-chart",
        "/api/v1/astrology/synastry",
        "/api/v1/astrology/profiles",
        "/api/v1/astrology/profiles/{profile_id}",
        "/api/v1/vedic/kundli",
        "/api/v1/vedic/dasha",
        "/api/v1/vedic/synastry/guna-milan",
        "/api/v1/charts",
    ]
    for path in grouped:
        assert path in paths, path
        methods = paths[path]
        operation = methods.get("post") or methods.get("get")
        assert operation is not None
        assert operation["tags"] == ["astrology"]
    for path in retired:
        assert path not in paths, path
    assert "/api/v1/panchang" in paths
    assert "/api/v1/panchang/choghadiya" in paths
    assert "/api/v1/panchang/moon-visibility" in paths
    assert "/api/v1/numerology/profile" in paths
    assert "/api/v1/location/search" in paths
    assert "/api/v1/newsletter/subscribe" in paths
