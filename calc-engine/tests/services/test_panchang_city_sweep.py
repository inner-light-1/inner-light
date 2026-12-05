"""Request panchang for every catalogue city, every civil day in the sweep window.

Run before deploy (not part of the default suite; it is about seventy thousand
calc-engine requests):

    pytest tests/services/test_panchang_city_sweep.py -m sweep -o addopts=-q -s
"""

from __future__ import annotations

import re
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

pytestmark = pytest.mark.sweep

_SWEEP_START = date(2026, 10, 24)
_SWEEP_END = date(2027, 12, 31)
_LIMB_END_LIMIT_HOURS = 36.0
_CITIES_PATH = (
    Path(__file__).resolve().parents[3]
    / "frontend"
    / "src"
    / "shared"
    / "config"
    / "cities.ts"
)
_CITY_BLOCK = re.compile(
    r"slug:\s*\"(?P<slug>[^\"]+)\".*?"
    r"latitude:\s*(?P<latitude>-?\d+(?:\.\d+)?)\s*,\s*"
    r"longitude:\s*(?P<longitude>-?\d+(?:\.\d+)?)\s*,\s*"
    r"timezone:\s*\"(?P<timezone>[^\"]+)\"",
    re.DOTALL,
)
_CLOCK = re.compile(r"^(\d+):(\d+):(\d+)$")
_LIMBS = ("tithi", "nakshatra", "yoga", "karana")


def _cities() -> list[dict[str, str | float]]:
    text = _CITIES_PATH.read_text(encoding="utf-8")
    found: list[dict[str, str | float]] = []
    for match in _CITY_BLOCK.finditer(text):
        found.append(
            {
                "slug": match.group("slug"),
                "latitude": float(match.group("latitude")),
                "longitude": float(match.group("longitude")),
                "timezone": match.group("timezone"),
            }
        )
    return found


def _dates() -> list[date]:
    days: list[date] = []
    cursor = _SWEEP_START
    while cursor <= _SWEEP_END:
        days.append(cursor)
        cursor += timedelta(days=1)
    return days


def _parse_clock(value: object, path: str) -> tuple[int, int, int] | str:
    if not isinstance(value, str):
        return f"{path} is not a clock ({value!r})"
    if "-" in value:
        return f"{path} negative clock {value}"
    match = _CLOCK.fullmatch(value)
    if match is None:
        return f"{path} unparseable clock {value}"
    hour, minute, second = (int(part) for part in match.groups())
    if hour > 23 or minute > 59 or second > 59:
        return f"{path} out of range clock {value}"
    return hour, minute, second


def _hours(clock: tuple[int, int, int]) -> float:
    return clock[0] + clock[1] / 60.0 + clock[2] / 3600.0


def _hours_after_sunrise(
    sunrise: tuple[int, int, int],
    end: tuple[int, int, int],
) -> float:
    """Hours from local sunrise to this end clock.

    An end printed before sunrise is the next civil morning (hour + 24), which
    is how a limb that finishes overnight is shown on a 24-hour clock.
    """
    delta = _hours(end) - _hours(sunrise)
    if delta < 0:
        delta += 24.0
    return delta


def _check_clocks(body: dict[str, object]) -> list[str]:
    problems: list[str] = []

    def require(value: object, path: str) -> tuple[int, int, int] | None:
        parsed = _parse_clock(value, path)
        if isinstance(parsed, str):
            problems.append(parsed)
            return None
        return parsed

    sunrise = require(body.get("sunrise"), "sunrise")
    require(body.get("sunset"), "sunset")
    require(body.get("moonrise"), "moonrise")
    require(body.get("moonset"), "moonset")
    for name in ("rahu_kaal", "yamaganda", "gulika", "abhijit_muhurta"):
        window = body.get(name)
        if not isinstance(window, dict):
            problems.append(f"{name} missing")
            continue
        require(window.get("start"), f"{name}.start")
        require(window.get("end"), f"{name}.end")
    periods = body.get("choghadiya")
    if not isinstance(periods, list):
        problems.append("choghadiya missing")
    else:
        for index, period in enumerate(periods):
            if not isinstance(period, dict):
                problems.append(f"choghadiya[{index}] missing")
                continue
            require(period.get("start"), f"choghadiya[{index}].start")
            require(period.get("end"), f"choghadiya[{index}].end")
    for name in _LIMBS:
        limb = body.get(name)
        if not isinstance(limb, dict):
            problems.append(f"{name} missing")
            continue
        end = require(limb.get("ends_at"), f"{name}.ends_at")
        if sunrise is None or end is None:
            continue
        span = _hours_after_sunrise(sunrise, end)
        if span > _LIMB_END_LIMIT_HOURS:
            problems.append(
                f"{name}.ends_at {limb.get('ends_at')} is {span:.2f}h after sunrise "
                f"{body.get('sunrise')} (limit {_LIMB_END_LIMIT_HOURS:.0f}h)"
            )
    return problems


def _format_failures(failures: list[tuple[str, str, str]]) -> str:
    by_city: dict[str, list[tuple[str, str]]] = defaultdict(list)
    for slug, day, reason in failures:
        by_city[slug].append((day, reason))
    lines = [f"{len(failures)} failures in {len(by_city)} cities"]
    for slug in sorted(by_city):
        lines.append(slug)
        rows = by_city[slug]
        shown = rows[:12]
        for day, reason in shown:
            lines.append(f"  {day}: {reason}")
        if len(rows) > len(shown):
            lines.append(f"  ... {len(rows) - len(shown)} more dates")
    return "\n".join(lines)


def test_catalogue_panchang_sweep() -> None:
    if not _CITIES_PATH.is_file():
        pytest.fail(f"Almanac catalogue not found at {_CITIES_PATH}")
    cities = _cities()
    assert len(cities) >= 100, f"expected the almanac catalogue, parsed {len(cities)}"
    days = _dates()
    failures: list[tuple[str, str, str]] = []
    with TestClient(app, raise_server_exceptions=False) as client:
        for city in cities:
            slug = str(city["slug"])
            print(f"sweep {slug}", flush=True)
            for civil in days:
                response = client.get(
                    "/internal/v1/panchang",
                    params={
                        "date": civil.isoformat(),
                        "lat": city["latitude"],
                        "lon": city["longitude"],
                        "tz": city["timezone"],
                    },
                )
                day = civil.isoformat()
                if response.status_code != 200:
                    detail = response.text.replace("\n", " ")[:240]
                    failures.append((slug, day, f"HTTP {response.status_code} {detail}"))
                    continue
                body = response.json()
                if not isinstance(body, dict):
                    failures.append((slug, day, "response was not an object"))
                    continue
                for problem in _check_clocks(body):
                    failures.append((slug, day, problem))
    assert not failures, _format_failures(failures)
