# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light
# Uses Swiss Ephemeris under the AGPL option (Astrodienst AG).

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

from jhora import const
from jhora.horoscope.dhasa.graha import vimsottari
from jhora.panchanga import drik

from app.schemas.vedic import DashaPeriod, DashaTimeline, GunaMilanResult, KundliResult
from app.services.guna_milan import evaluate_guna_milan, moon_key_from_longitude
from app.services.vedic import GRAHA_FIELDS, NODES, assemble_kundli, equal_house_cusps


def _adapt_pysweph_calc_ut_for_pyhora() -> None:
    """PyJHora unpacks swe.calc_ut as (xx, flags); pysweph returns (xx, flags, serr)."""
    swe = getattr(drik, "swe", None)
    original = getattr(swe, "calc_ut", None) if swe is not None else None
    if not callable(original) or getattr(original, "__il_pyhora_adapted__", False):
        return

    def calc_ut(*args: Any, **kwargs: Any) -> Any:
        result = original(*args, **kwargs)
        if isinstance(result, tuple) and len(result) > 2:
            return result[0], int(result[1])
        return result

    calc_ut.__il_pyhora_adapted__ = True  # type: ignore[attr-defined]
    if swe is None:
        raise RuntimeError(
            "PyJHora drik.swe is unavailable; Swiss Ephemeris is required to adapt calc_ut"
        )
    swe.calc_ut = calc_ut


_adapt_pysweph_calc_ut_for_pyhora()

_PYHORA_INDEX_TO_NAME: dict[int, str] = {
    0: "Sun",
    1: "Moon",
    2: "Mars",
    3: "Mercury",
    4: "Jupiter",
    5: "Venus",
    6: "Saturn",
    7: "Rahu",
    8: "Ketu",
}
_NAME_TO_INDEX = {name: index for index, name in _PYHORA_INDEX_TO_NAME.items()}


def _apply_ayanamsa(name: str = "lahiri") -> None:
    setter = getattr(drik, "set_ayanamsa_mode", None)
    if callable(setter):
        setter(name)
        return
    const = getattr(drik, "const", None)
    if const is not None and hasattr(const, "set_ayanamsa_mode"):
        const.set_ayanamsa_mode(name)


def _require_aware_utc(datetime_utc: datetime) -> datetime:
    if datetime_utc.tzinfo is None:
        raise ValueError("datetime_utc must be timezone-aware UTC")
    return datetime_utc.astimezone(UTC)


def _gregorian_to_jd(date: Any) -> float:
    """Installed PyJHora moved this off drik onto jhora.utils; stubs still keep it on drik."""
    converter = getattr(drik, "gregorian_to_jd", None)
    if not callable(converter):
        from jhora import utils as jhora_utils

        converter = getattr(jhora_utils, "gregorian_to_jd", None)
    if not callable(converter):
        raise RuntimeError("PyJHora gregorian_to_jd is unavailable on drik or utils")
    return float(converter(date))


def _julian_and_place(
    datetime_utc: datetime, latitude: float, longitude: float
) -> tuple[float, Any]:
    when = _require_aware_utc(datetime_utc)
    place = drik.Place("utc", latitude, longitude, 0.0)
    date = drik.Date(when.year, when.month, when.day)
    fraction = (
        when.hour + when.minute / 60.0 + when.second / 3600.0 + when.microsecond / 3_600_000_000.0
    ) / 24.0
    return _gregorian_to_jd(date) + fraction, place


def _lagna_longitude(jd: float, place: Any) -> float:
    raw = drik.ascendant(jd, place)
    if isinstance(raw, list | tuple) and len(raw) >= 2:
        constellation = float(raw[0])
        in_sign = float(raw[1])
        if 0 <= constellation < 12 and 0 <= in_sign < 30:
            return (constellation * 30.0 + in_sign) % 360.0
        return float(raw[1] if len(raw) > 1 else raw[0]) % 360.0
    if isinstance(raw, int | float):
        return float(raw) % 360.0
    raise RuntimeError(f"drik.ascendant returned unexpected value: {raw!r}")


def _unpack_calc_ut(result: Any) -> list[float]:
    """pysweph returns (xx, retflags, serr); older pyswisseph returned (xx, retflags)."""
    if not isinstance(result, tuple) or not result:
        raise RuntimeError(f"swe.calc_ut returned unexpected value: {result!r}")
    return [float(x) for x in result[0]]


def _sidereal_longitude(jd_utc: float, planet: Any) -> float:
    """drik.sidereal_longitude unpacks calc_ut as 2-tuple; installed pysweph returns 3."""
    sidereal = getattr(drik, "sidereal_longitude", None)
    if callable(sidereal):
        try:
            return float(sidereal(jd_utc, planet)) % 360.0
        except ValueError:
            pass
    swe = getattr(drik, "swe", None)
    if swe is None:
        raise RuntimeError("PyJHora sidereal_longitude is unavailable")
    tropical = bool(getattr(const, "_TROPICAL_MODE", False))
    flags = getattr(drik, "PLANET_FLAGS", None)
    if tropical or flags is None:
        flags = swe.FLG_SWIEPH + getattr(swe, "FLG_SPEED", 0)
    rahu = getattr(const, "_RAHU", 11)
    ketu = getattr(const, "_KETU", -10)
    body = rahu if planet == ketu else planet
    coords = _unpack_calc_ut(swe.calc_ut(jd_utc, body, flags=flags))
    longitude = coords[0] % 360.0
    if planet == ketu:
        longitude = (longitude + 180.0) % 360.0
    return longitude


def _sidereal_from_planetary_positions(jd: float, place: Any) -> dict[str, float]:
    raw = drik.planetary_positions(jd, place)
    result: dict[str, float] = {}
    if not raw:
        return result
    rows: list[tuple[Any, Any]]
    if isinstance(raw, dict):
        rows = list(raw.items())
    else:
        rows = list(enumerate(raw))
    for index, payload in rows:
        name: str | None = _PYHORA_INDEX_TO_NAME.get(index) if isinstance(index, int) else None
        if isinstance(payload, list | tuple) and len(payload) >= 3:
            p_id, in_sign, constellation = payload[0], payload[1], payload[2]
            if isinstance(p_id, int):
                name = _PYHORA_INDEX_TO_NAME.get(p_id, name)
            if name is None:
                continue
            result[name] = (float(constellation) * 30.0 + float(in_sign)) % 360.0
        elif isinstance(payload, int | float) and name is not None:
            result[name] = float(payload) % 360.0
    return result


def _graha_longitudes(jd: float, place: Any) -> dict[str, float]:
    longitudes: dict[str, float] = {}
    tz = getattr(place, "timezone", getattr(place, "tz", 0.0))
    jd_utc = jd - float(tz) / 24.0
    for name, _field in GRAHA_FIELDS:
        planet = getattr(const, f"_{name.upper()}", _NAME_TO_INDEX[name])
        try:
            longitudes[name] = _sidereal_longitude(jd_utc, planet)
        except Exception:
            continue
    if len(longitudes) < 9:
        try:
            longitudes.update(_sidereal_from_planetary_positions(jd, place))
        except (AttributeError, TypeError, ValueError):
            pass
    missing = [name for name, _field in GRAHA_FIELDS if name not in longitudes]
    if missing:
        raise RuntimeError(f"PyHora planetary positions missing grahas: {missing}")
    return {name: longitudes[name] for name, _field in GRAHA_FIELDS}


def _retrograde_map(jd: float, place: Any) -> dict[str, bool]:
    flags = {name: name in NODES for name, _field in GRAHA_FIELDS}
    getter = getattr(drik, "planets_in_retrograde", None)
    if not callable(getter):
        return flags
    try:
        raw = getter(jd, place)
    except (AttributeError, TypeError, ValueError):
        return flags
    if not isinstance(raw, list | tuple | set):
        return flags
    for item in raw:
        if isinstance(item, int) and item in _PYHORA_INDEX_TO_NAME:
            flags[_PYHORA_INDEX_TO_NAME[item]] = True
        elif isinstance(item, str) and item in flags:
            flags[item] = True
    return flags


def _datetime_from_pyhora(value: Any) -> datetime:
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=UTC)
        return value.astimezone(UTC)
    if isinstance(value, str):
        text = value.strip()
        for fmt in ("%Y-%m-%d", "%Y-%m-%d %H:%M:%S"):
            try:
                parsed = datetime.strptime(text[:19], fmt)
                return parsed.replace(tzinfo=UTC)
            except ValueError:
                continue
        parsed = datetime.fromisoformat(text)
        if parsed.tzinfo is None:
            return parsed.replace(tzinfo=UTC)
        return parsed.astimezone(UTC)
    if isinstance(value, list | tuple) and len(value) >= 3:
        year, month, day = int(value[0]), int(value[1]), int(value[2])
        hour_frac = float(value[3]) if len(value) > 3 else 0.0
        base = datetime(year, month, day, tzinfo=UTC)
        return base + timedelta(hours=hour_frac)
    raise RuntimeError(f"Cannot parse PyHora datetime: {value!r}")


def _lord_name(value: Any) -> str:
    if isinstance(value, str):
        return value
    if isinstance(value, int):
        if value in _PYHORA_INDEX_TO_NAME:
            return _PYHORA_INDEX_TO_NAME[value]
        if 0 <= value < len(_PYHORA_INDEX_TO_NAME):
            return _PYHORA_INDEX_TO_NAME[value]
    raise RuntimeError(f"Cannot map PyHora dasha lord: {value!r}")


def _dasha_rows(raw: Any) -> list[Any]:
    if isinstance(raw, tuple) and len(raw) == 2 and isinstance(raw[1], list):
        return raw[1]
    if isinstance(raw, list):
        return raw
    raise RuntimeError(f"Unexpected PyHora dasha payload: {raw!r}")


def _timeline_from_pyhora(raw: Any) -> DashaTimeline:
    rows = _dasha_rows(raw)
    grouped: list[DashaPeriod] = []
    for row in rows:
        lords: Any
        start_raw: Any
        duration: float | None = None
        if isinstance(row, dict):
            lords = row.get("lords") or row.get("lord")
            start_raw = row.get("start")
            duration = float(row["duration_years"]) if "duration_years" in row else None
        elif isinstance(row, list | tuple) and len(row) >= 2:
            lords, start_raw = row[0], row[1]
            if len(row) > 2 and isinstance(row[2], int | float):
                duration = float(row[2])
        else:
            continue
        if isinstance(lords, int | str):
            maha, antar_lord = _lord_name(lords), None
        elif isinstance(lords, list | tuple) and lords:
            maha = _lord_name(lords[0])
            antar_lord = _lord_name(lords[1]) if len(lords) > 1 else None
        else:
            continue
        start = _datetime_from_pyhora(start_raw)
        if grouped and grouped[-1].lord == maha:
            current = grouped[-1]
            if antar_lord:
                current.antardasha.append(
                    DashaPeriod(
                        lord=antar_lord,
                        start=start,
                        end=start,
                        duration_years=duration or 0.0,
                    )
                )
            current.end = start
        else:
            antars: list[DashaPeriod] = []
            if antar_lord:
                antars.append(
                    DashaPeriod(
                        lord=antar_lord,
                        start=start,
                        end=start,
                        duration_years=duration or 0.0,
                    )
                )
            grouped.append(
                DashaPeriod(
                    lord=maha,
                    start=start,
                    end=start,
                    duration_years=duration or 0.0,
                    antardasha=antars,
                )
            )
    for index, period in enumerate(grouped):
        if index + 1 < len(grouped):
            period.end = grouped[index + 1].start
        elif period.duration_years:
            period.end = period.start + timedelta(days=period.duration_years * 365.25)
        elif period.antardasha:
            period.end = period.antardasha[-1].end
        if period.duration_years == 0.0:
            period.duration_years = max(
                0.0,
                (period.end - period.start).total_seconds() / (365.25 * 86400.0),
            )
        children = period.antardasha
        for child_i, child in enumerate(children):
            if child_i + 1 < len(children):
                child.end = children[child_i + 1].start
            else:
                child.end = period.end
            if child.duration_years == 0.0:
                child.duration_years = max(
                    0.0,
                    (child.end - child.start).total_seconds() / (365.25 * 86400.0),
                )
    return DashaTimeline(system="vimshottari", periods=grouped, backend="pyhora")


class PyHoraVedicProvider:
    """IVedicProvider backed by PyJHora (imported as jhora)."""

    def __init__(self, default_ayanamsa: str = "lahiri") -> None:
        self._default_ayanamsa = default_ayanamsa

    def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult:
        _apply_ayanamsa(self._default_ayanamsa)
        jd, place = _julian_and_place(datetime_utc, latitude, longitude)
        lagna = _lagna_longitude(jd, place)
        return assemble_kundli(
            _graha_longitudes(jd, place),
            lagna,
            equal_house_cusps(lagna),
            _retrograde_map(jd, place),
            backend="pyhora",
        )

    def get_vimshottari_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline:
        _apply_ayanamsa(self._default_ayanamsa)
        jd, place = _julian_and_place(datetime_utc, latitude, longitude)
        kwargs: dict[str, Any] = {}
        depth = getattr(getattr(const, "MAHA_DHASA_DEPTH", None), "ANTARA", 2)
        kwargs["dhasa_level_index"] = depth
        getter = getattr(vimsottari, "get_dhasa_bhukthi", None) or getattr(
            vimsottari, "get_vimsottari_dhasa_bhukthi", None
        )
        if not callable(getter):
            raise RuntimeError("PyHora vimsottari dasha function is unavailable")
        try:
            raw = getter(jd, place, **kwargs)
        except TypeError:
            raw = getter(jd, place)
        timeline = _timeline_from_pyhora(raw)
        if not timeline.periods:
            raise RuntimeError("PyHora returned an empty Vimshottari timeline")
        return timeline

    def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult:
        """Same MIT tables as jyotish_api — not jhora.horoscope.match.compatibility."""
        _apply_ayanamsa(self._default_ayanamsa)
        jd_a, place_a = _julian_and_place(
            _require_aware_utc(datetime_utc_a), latitude_a, longitude_a
        )
        jd_b, place_b = _julian_and_place(
            _require_aware_utc(datetime_utc_b), latitude_b, longitude_b
        )
        return evaluate_guna_milan(
            moon_key_from_longitude(_graha_longitudes(jd_a, place_a)["Moon"]),
            moon_key_from_longitude(_graha_longitudes(jd_b, place_b)["Moon"]),
            backend="pyhora",
        )


def _pyhora_utils() -> Any:
    from jhora import utils

    return utils


def is_planet_exalted_in_sign(planet_name: str, rashi: int) -> bool:
    """PyJHora sign-level exaltation (deep-degree check disabled).

    ``jhora.utils.is_planet_in_exalation`` defaults to deep exaltation
    longitude when ``planet_positions`` is supplied. Pass no positions and
    ``enforce_deep_exaltation=False`` so the comparison is the occupied sign
    versus the exaltation sign (0-based house index = rashi − 1).
    """
    utils = _pyhora_utils()
    planet = _NAME_TO_INDEX[planet_name]
    house = rashi - 1
    return bool(
        utils.is_planet_in_exalation(
            planet,
            house,
            planet_positions=None,
            enforce_deep_exaltation=False,
        )
    )


def is_planet_debilitated_in_sign(planet_name: str, rashi: int) -> bool:
    """PyJHora sign-level debilitation (deep-degree check disabled)."""
    utils = _pyhora_utils()
    planet = _NAME_TO_INDEX[planet_name]
    house = rashi - 1
    return bool(
        utils.is_planet_in_debilitation(
            planet,
            house,
            planet_positions=None,
            enforce_deep_debilitation=False,
        )
    )
