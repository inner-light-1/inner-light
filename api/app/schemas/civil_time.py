# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Civil clock time — ISO 8601 time-of-day, not RFC 3339 ``format: time``.

OpenAPI 3.1 / JSON Schema 2020-12 ``format: time`` requires a timezone offset
(``HH:MM:SSZ``). Birth times and panchang limbs are local civil clocks, so a
plain ``HH:MM:SS`` is valid input and valid output. This type accepts any ISO
8601 time-of-day (``HH:MM[:SS[.frac]]`` with optional ``Z`` / ``±HH:MM``) and
serializes a naive clock so the OpenAPI schema matches what we actually send.
"""

from __future__ import annotations

import re
from datetime import time
from typing import Annotated, Any

from pydantic import BeforeValidator, PlainSerializer, WithJsonSchema

# HH:MM[:SS[.frac]][Z|±HH:MM]  — ISO 8601 time-of-day, offset optional.
ISO_TIME_OF_DAY_PATTERN = (
    r"^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$"
    r"|^24:00(?::00(?:\.0{1,6})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$"
)

_OFFSET = re.compile(r"(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$", re.IGNORECASE)

CIVIL_TIME_JSON_SCHEMA: dict[str, Any] = {
    "type": "string",
    "pattern": ISO_TIME_OF_DAY_PATTERN,
    "examples": ["12:00:00", "08:30", "14:05:09.5", "18:00:00Z"],
    "description": (
        "ISO 8601 time-of-day (HH:MM[:SS[.frac]][Z|±HH:MM]). "
        "A timezone offset is accepted and ignored; the civil clock is used."
    ),
}


def parse_civil_time(value: Any) -> time:
    """Parse a civil clock. Offsets are stripped; ``24:00`` becomes midnight."""
    if isinstance(value, time):
        return value.replace(tzinfo=None)
    if not isinstance(value, str):
        raise TypeError("time-of-day must be a string or datetime.time")
    text = value.strip()
    if not text:
        raise ValueError("time-of-day must be a non-empty ISO 8601 clock")
    text = _OFFSET.sub("", text)
    if text.startswith("24:00"):
        rest = text[5:]
        if rest in {"", ":00", ":00.0", ":00.00", ":00.000", ":00.000000"} or re.fullmatch(
            r":00\.0+", rest
        ):
            return time(0, 0, 0)
        raise ValueError(f"invalid ISO 8601 time-of-day: {value!r}")
    try:
        parsed = time.fromisoformat(text)
    except ValueError as exc:
        raise ValueError(f"invalid ISO 8601 time-of-day: {value!r}") from exc
    return parsed.replace(tzinfo=None)


def _serialize_civil_time(value: time) -> str:
    naive = value.replace(tzinfo=None)
    if naive.microsecond:
        return naive.isoformat()
    return naive.isoformat(timespec="seconds")


CivilTime = Annotated[
    time,
    BeforeValidator(parse_civil_time),
    PlainSerializer(_serialize_civil_time, return_type=str, when_used="json"),
    WithJsonSchema(CIVIL_TIME_JSON_SCHEMA, mode="validation"),
    WithJsonSchema(CIVIL_TIME_JSON_SCHEMA, mode="serialization"),
]
