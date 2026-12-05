from datetime import time

import pytest
from pydantic import ValidationError

from app.schemas.civil_time import parse_civil_time
from app.schemas.common import BirthEventRequest


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("12:00:00", time(12, 0, 0)),
        ("08:30", time(8, 30)),
        ("14:05:09.5", time(14, 5, 9, 500000)),
        ("18:00:00Z", time(18, 0, 0)),
        ("08:30:00+05:30", time(8, 30, 0)),
        ("24:00:00", time(0, 0, 0)),
    ],
)
def test_parse_civil_time_accepts_iso8601_clocks(raw: str, expected: time) -> None:
    assert parse_civil_time(raw) == expected


def test_birth_event_accepts_hh_mm_ss_and_omits_rfc3339_time_format() -> None:
    body = BirthEventRequest.model_validate(
        {
            "birth_date": "2000-01-01",
            "birth_time": "12:00:00",
            "place": {"latitude": 0.0, "longitude": 0.0},
        }
    )
    assert body.birth_time == time(12, 0, 0)
    schema = BirthEventRequest.model_json_schema()
    time_schema = schema["properties"]["birth_time"]
    variants = time_schema.get("anyOf", [time_schema])
    string_schema = next(item for item in variants if item.get("type") == "string")
    assert "format" not in string_schema
    assert "pattern" in string_schema


def test_birth_event_rejects_non_clock_string() -> None:
    with pytest.raises(ValidationError):
        BirthEventRequest.model_validate(
            {
                "birth_date": "2000-01-01",
                "birth_time": "noon",
                "place": {"latitude": 0.0, "longitude": 0.0},
            }
        )
