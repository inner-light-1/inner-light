# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light
# Uses Swiss Ephemeris under the AGPL option (Astrodienst AG).

"""Western natal/synastry provider backed by kerykeion.

Kerykeion (4.x/5.x) does **not** expose an injectable ephemeris. It always
calls Swiss Ephemeris internally (`swisseph` / pyswisseph). IEphemerisProvider
from Step 1.2 is accepted by the factory for a future adapter, but planetary
positions, house cusps, and aspects here are **not** computed by
SwissEphemerisProvider.

Known inconsistency risk: kerykeion may bind a different Swiss Ephemeris
package or data files than `pysweph` in app/services/ephemeris.py. Natal
longitudes in tests are compared against our ephemeris within a documented
tolerance; revisit if those deltas grow.
"""

from __future__ import annotations

import inspect
from datetime import UTC, datetime
from typing import Any

from kerykeion import AstrologicalSubject, NatalAspects, SynastryAspects
from kerykeion.utilities import get_kerykeion_point_from_degree

from app.schemas.western import (
    AspectHit,
    HouseCusp,
    HouseCusps,
    NatalChartResult,
    NatalPlanet,
    SynastryResult,
    WesternChartQuery,
)
from app.services.constants import sign_from_longitude
from app.services.lords import nakshatra_lord_from_longitude, rashi_lord_from_longitude
from app.services.protocols import IEphemerisProvider

EPHEMERIS_SOURCE = "kerykeion-swisseph"

HOUSE_SYSTEM_NAMES: dict[str, str] = {
    "P": "Placidus",
    "K": "Koch",
    "O": "Porphyry",
    "R": "Regiomontanus",
    "C": "Campanus",
    "A": "Equal",
    "E": "Equal",
    "W": "Whole Sign",
    "B": "Alcabitius",
    "M": "Morinus",
    "T": "Topocentric",
    "V": "Vehlow",
}

MAJOR_ASPECTS: dict[str, float] = {
    "conjunction": 0.0,
    "opposition": 180.0,
    "trine": 120.0,
    "square": 90.0,
    "sextile": 60.0,
}

MAJOR_ORBS: list[dict[str, float | str]] = [
    {"name": "conjunction", "orb": 8.0},
    {"name": "opposition", "orb": 8.0},
    {"name": "trine", "orb": 8.0},
    {"name": "square", "orb": 8.0},
    {"name": "sextile", "orb": 6.0},
]

_PLANET_ATTRS: tuple[str, ...] = (
    "sun",
    "moon",
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto",
    "true_node",
)

_ASPECT_POINTS: tuple[str, ...] = (
    "Sun",
    "Moon",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
    "True_Node",
)

_HOUSE_ATTRS: tuple[str, ...] = (
    "first_house",
    "second_house",
    "third_house",
    "fourth_house",
    "fifth_house",
    "sixth_house",
    "seventh_house",
    "eighth_house",
    "ninth_house",
    "tenth_house",
    "eleventh_house",
    "twelfth_house",
)

_HOUSE_NAME_TO_NUMBER: dict[str, int] = {
    "First_House": 1,
    "Second_House": 2,
    "Third_House": 3,
    "Fourth_House": 4,
    "Fifth_House": 5,
    "Sixth_House": 6,
    "Seventh_House": 7,
    "Eighth_House": 8,
    "Ninth_House": 9,
    "Tenth_House": 10,
    "Eleventh_House": 11,
    "Twelfth_House": 12,
}

_HOUSE_POINT_NAMES: tuple[str, ...] = tuple(_HOUSE_NAME_TO_NUMBER.keys())

_original_initialize_houses = getattr(AstrologicalSubject, "_initialize_houses", None)


def _initialize_houses_pysweph(self: Any) -> None:
    if _original_initialize_houses is None:
        return
    _original_initialize_houses(self)
    # pysweph houses() is 1-based (index 0 unused). kerykeion 4.x treats [0] as house 1.
    raw = [float(x) for x in self._houses_degree_ut]
    if len(raw) < 13:
        return
    corrected = raw[1:13]
    self._houses_degree_ut = corrected
    rebuilt = []
    for attr, name, degree in zip(_HOUSE_ATTRS, _HOUSE_POINT_NAMES, corrected, strict=True):
        point = get_kerykeion_point_from_degree(degree, name, point_type="House")
        setattr(self, attr, point)
        rebuilt.append(point)
    self._houses_list = rebuilt


if callable(_original_initialize_houses):
    AstrologicalSubject._initialize_houses = _initialize_houses_pysweph


def _require_aware_utc(datetime_utc: datetime) -> datetime:
    if datetime_utc.tzinfo is None:
        raise ValueError("datetime_utc must be timezone-aware UTC")
    return datetime_utc.astimezone(UTC)


def resolve_house_system(value: str) -> tuple[str, str]:
    raw = value.strip()
    if not raw:
        return "P", "Placidus"
    if len(raw) == 1:
        code = raw.upper()
        name = HOUSE_SYSTEM_NAMES.get(code)
        if name is None:
            raise ValueError(f"Unknown house system code: {value!r}")
        return code, name
    lowered = raw.lower()
    for code, name in HOUSE_SYSTEM_NAMES.items():
        if name.lower() == lowered:
            return code, name
    raise ValueError(f"Unknown house system: {value!r}")


def _point_longitude(point: Any) -> float:
    abs_pos = getattr(point, "abs_pos", None)
    if abs_pos is not None:
        return float(abs_pos) % 360.0
    return float(point.position) % 360.0


def _house_number(point: Any) -> int | None:
    house = getattr(point, "house", None)
    if house is None:
        return None
    if isinstance(house, int) and 1 <= house <= 12:
        return house
    return _HOUSE_NAME_TO_NUMBER.get(str(house))


def _house_for_longitude(longitude: float, cusps: list[float]) -> int:
    lon = longitude % 360.0
    for index in range(12):
        start = cusps[index] % 360.0
        end = cusps[(index + 1) % 12] % 360.0
        if start < end:
            if start <= lon < end:
                return index + 1
        elif lon >= start or lon < end:
            return index + 1
    return int((lon - cusps[0]) % 360.0 // 30.0) + 1


def _construct_subject(kwargs: dict[str, Any]) -> Any:
    try:
        parameters = inspect.signature(AstrologicalSubject.__init__).parameters
    except (TypeError, ValueError):
        return AstrologicalSubject(**kwargs)
    if any(param.kind == inspect.Parameter.VAR_KEYWORD for param in parameters.values()):
        return AstrologicalSubject(**kwargs)
    filtered = {key: value for key, value in kwargs.items() if key in parameters}
    return AstrologicalSubject(**filtered)


def _subject(
    when: datetime,
    latitude: float,
    longitude: float,
    house_code: str,
    name: str,
) -> Any:
    # kerykeion 4.x treats lat=0 as missing (`if not self.lat`) and substitutes London.
    chart_lat = latitude if abs(latitude) > 1e-12 else 1e-6
    kwargs: dict[str, Any] = {
        "name": name,
        "year": when.year,
        "month": when.month,
        "day": when.day,
        "hour": when.hour,
        "minute": when.minute,
        "lng": longitude,
        "lat": chart_lat,
        "tz_str": "UTC",
        "online": False,
        "houses_system_identifier": house_code,
        "disable_chiron_and_lilith": True,
    }
    return _construct_subject(kwargs)


def _cusp_longitudes(subject: Any) -> list[float]:
    cusps: list[float] = []
    for attr in _HOUSE_ATTRS:
        point = getattr(subject, attr, None)
        if point is None:
            continue
        cusps.append(_point_longitude(point))
    if len(cusps) != 12:
        raise RuntimeError(f"kerykeion returned {len(cusps)} house cusps, expected 12")
    return cusps


def _planets(subject: Any, cusps: list[float]) -> list[NatalPlanet]:
    seen: set[str] = set()
    planets: list[NatalPlanet] = []
    for attr in _PLANET_ATTRS:
        point = getattr(subject, attr, None)
        if point is None:
            continue
        name = str(getattr(point, "name", attr)).replace("_", " ").title()
        if attr == "true_node":
            name = "True Node"
        if name in seen:
            continue
        seen.add(name)
        longitude = _point_longitude(point)
        house = _house_number(point) or _house_for_longitude(longitude, cusps)
        planets.append(
            NatalPlanet(
                name=name,
                sign=sign_from_longitude(longitude),
                degree=longitude % 30.0,
                longitude=longitude,
                house=house,
                retrograde=bool(getattr(point, "retrograde", False)),
                rashi_lord=rashi_lord_from_longitude(longitude),
                nakshatra_lord=nakshatra_lord_from_longitude(longitude),
            )
        )
    if not planets:
        raise RuntimeError("kerykeion returned no natal planets")
    return planets


def _normalize_aspect_name(raw: str) -> str | None:
    key = raw.strip().lower().replace(" ", "_")
    aliases = {"conjunct": "conjunction", "opp": "opposition"}
    key = aliases.get(key, key)
    return key if key in MAJOR_ASPECTS else None


def _aspect_rows(payload: Any) -> list[Any]:
    if payload is None:
        return []
    if isinstance(payload, list | tuple):
        return list(payload)
    for attr in ("aspects", "relevant_aspects", "all_aspects"):
        rows = getattr(payload, attr, None)
        if isinstance(rows, list | tuple):
            return list(rows)
    return []


def _parse_aspects(payload: Any) -> list[AspectHit]:
    hits: list[AspectHit] = []
    seen: set[tuple[str, str, str]] = set()
    for row in _aspect_rows(payload):
        if isinstance(row, dict):
            name_a = row.get("p1_name") or row.get("p1") or row.get("planet_a")
            name_b = row.get("p2_name") or row.get("p2") or row.get("planet_b")
            aspect_raw = row.get("aspect") or row.get("aspect_name")
            orb = row.get("orbit") if row.get("orbit") is not None else row.get("orb")
            angle = row.get("aspect_degrees")
        else:
            name_a = getattr(row, "p1_name", None) or getattr(row, "p1", None)
            name_b = getattr(row, "p2_name", None) or getattr(row, "p2", None)
            aspect_raw = getattr(row, "aspect", None)
            orb = getattr(row, "orbit", None)
            if orb is None:
                orb = getattr(row, "orb", None)
            angle = getattr(row, "aspect_degrees", None)
        if name_a is None or name_b is None or aspect_raw is None or orb is None:
            continue
        aspect = _normalize_aspect_name(str(aspect_raw))
        if aspect is None:
            continue
        key = (str(name_a), str(name_b), aspect)
        reverse = (str(name_b), str(name_a), aspect)
        if key in seen or reverse in seen:
            continue
        seen.add(key)
        hits.append(
            AspectHit(
                planet_a=str(name_a),
                planet_b=str(name_b),
                aspect=aspect,
                angle=float(angle) if angle is not None else MAJOR_ASPECTS[aspect],
                orb=abs(float(orb)),
            )
        )
    return hits


def _natal_aspects(subject: Any) -> list[AspectHit]:
    computed = NatalAspects(
        subject,
        active_points=list(_ASPECT_POINTS),
        active_aspects=MAJOR_ORBS,
    )
    return _parse_aspects(getattr(computed, "relevant_aspects", None))


def _synastry_aspects(subject_a: Any, subject_b: Any) -> list[AspectHit]:
    computed = SynastryAspects(
        subject_a,
        subject_b,
        active_points=list(_ASPECT_POINTS),
        active_aspects=MAJOR_ORBS,
    )
    return _parse_aspects(getattr(computed, "relevant_aspects", None))


class KerykeionWesternProvider:
    """IWesternProvider. Kerykeion owns Swiss Ephemeris; see module docstring."""

    def __init__(self, ephemeris: IEphemerisProvider | None = None) -> None:
        # Kept for a future adapter if kerykeion adds an injectable ephemeris.
        self._ephemeris = ephemeris

    def get_natal_chart(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult:
        when = _require_aware_utc(datetime_utc)
        code, name = resolve_house_system(house_system)
        subject = _subject(when, latitude, longitude, code, "natal")
        cusps = _cusp_longitudes(subject)
        houses = HouseCusps(
            system=name,
            system_code=code,
            cusps=[
                HouseCusp(
                    number=index + 1,
                    longitude=cusps[index],
                    sign=sign_from_longitude(cusps[index]),
                )
                for index in range(12)
            ],
        )
        return NatalChartResult(
            planets=_planets(subject, cusps),
            houses=houses,
            aspects=_natal_aspects(subject),
            backend="kerykeion",
            ephemeris_source=EPHEMERIS_SOURCE,
        )

    def get_synastry(
        self,
        chart_a: WesternChartQuery,
        chart_b: WesternChartQuery,
    ) -> SynastryResult:
        when_a = _require_aware_utc(chart_a.datetime_utc)
        when_b = _require_aware_utc(chart_b.datetime_utc)
        code_a, _name_a = resolve_house_system(chart_a.house_system)
        code_b, _name_b = resolve_house_system(chart_b.house_system)
        subject_a = _subject(when_a, chart_a.latitude, chart_a.longitude, code_a, "a")
        subject_b = _subject(when_b, chart_b.latitude, chart_b.longitude, code_b, "b")
        return SynastryResult(
            aspects=_synastry_aspects(subject_a, subject_b),
            backend="kerykeion",
            ephemeris_source=EPHEMERIS_SOURCE,
        )
