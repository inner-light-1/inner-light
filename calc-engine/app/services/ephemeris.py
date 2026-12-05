# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light
# Uses Swiss Ephemeris under the AGPL option (Astrodienst AG).

from __future__ import annotations

from datetime import UTC, datetime
from math import atan2, cos, degrees, hypot, radians, sin
from typing import Any, Literal

import swisseph as swe

from app.schemas.ephemeris import EclipticLongitude, PlanetaryPositions

NodeMode = Literal["mean", "true"]

_NODE_BODIES: dict[str, int] = {
    "mean": swe.MEAN_NODE,
    "true": swe.TRUE_NODE,
}

_PLANET_BODIES: tuple[tuple[str, int], ...] = (
    ("sun", swe.SUN),
    ("moon", swe.MOON),
    ("mercury", swe.MERCURY),
    ("venus", swe.VENUS),
    ("mars", swe.MARS),
    ("jupiter", swe.JUPITER),
    ("saturn", swe.SATURN),
)


def _julian_day_ut(when: datetime) -> float:
    result = swe.utc_to_jd(
        when.year,
        when.month,
        when.day,
        when.hour,
        when.minute,
        when.second + when.microsecond / 1_000_000.0,
        swe.GREG_CAL,
    )
    if not isinstance(result, tuple) or len(result) < 2:
        raise RuntimeError(f"swe.utc_to_jd returned unexpected value: {result!r}")
    # C API: dret[0] = TT (ET), dret[1] = UT
    return float(result[1])


def _unpack_calc(result: Any) -> tuple[list[float], int, str]:
    if not isinstance(result, tuple) or len(result) < 2:
        raise RuntimeError(f"swe.calc_ut returned unexpected value: {result!r}")
    coords = [float(x) for x in result[0]]
    flags = int(result[1])
    serr = str(result[2]) if len(result) > 2 and result[2] else ""
    return coords, flags, serr


def _longitude(jd_ut: float, body: int, flags: int) -> float:
    coords, retflags, serr = _unpack_calc(swe.calc_ut(jd_ut, body, flags))
    if retflags < 0:
        raise RuntimeError(serr or f"swe.calc_ut failed for body={body}")
    return coords[0]


def _pair(tropical: float, sidereal: float) -> EclipticLongitude:
    return EclipticLongitude(tropical=tropical, sidereal=sidereal)


def _normalize_lon(longitude: float) -> float:
    return longitude % 360.0


def angular_separation_deg(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    """Great-circle separation on the sphere, 0–180°."""
    b1 = radians(lat1)
    b2 = radians(lat2)
    delta = radians(lon1 - lon2)
    y = hypot(
        cos(b2) * sin(delta),
        cos(b1) * sin(b2) - sin(b1) * cos(b2) * cos(delta),
    )
    x = sin(b1) * sin(b2) + cos(b1) * cos(b2) * cos(delta)
    return degrees(atan2(y, x))


class SwissEphemerisProvider:
    """IEphemerisProvider backed by pysweph (imported as swisseph).

    Rahu/Ketu follow ``node_mode``:

    - ``mean`` (default): Swiss ``MEAN_NODE`` — the historically dominant
      Jyotish convention (mean lunar node). Ketu is mean Rahu + 180°.
    - ``true``: Swiss ``TRUE_NODE`` — the oscillating true node. Ketu is
      true Rahu + 180°.

    Set ``NODE_MODE=mean`` or ``NODE_MODE=true`` (same env pattern as
    ``VEDIC_PROVIDER``). Planetary longitudes other than the nodes are
    unchanged by this setting.
    """

    def __init__(self, ephe_path: str | None = None, node_mode: str = "mean") -> None:
        if ephe_path:
            swe.set_ephe_path(ephe_path)
        swe.set_sid_mode(swe.SIDM_LAHIRI)
        mode = node_mode.strip().lower()
        if mode not in _NODE_BODIES:
            raise ValueError(f"Unknown NODE_MODE={node_mode!r}; expected 'mean' or 'true'")
        self._node_mode = mode
        self._node_body = _NODE_BODIES[mode]

    def get_planetary_positions(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> PlanetaryPositions:
        if datetime_utc.tzinfo is None:
            raise ValueError("datetime_utc must be timezone-aware UTC")
        if not -90.0 <= latitude <= 90.0:
            raise ValueError(f"latitude out of range: {latitude}")
        if not -180.0 <= longitude <= 180.0:
            raise ValueError(f"longitude out of range: {longitude}")

        when = datetime_utc.astimezone(UTC)
        jd_ut = _julian_day_ut(when)
        trop_flags = swe.FLG_SWIEPH
        sid_flags = swe.FLG_SWIEPH | swe.FLG_SIDEREAL

        values: dict[str, EclipticLongitude] = {}
        for name, body in _PLANET_BODIES:
            tropical = _longitude(jd_ut, body, trop_flags)
            sidereal = _longitude(jd_ut, body, sid_flags)
            values[name] = _pair(tropical, sidereal)

        values["rahu"] = _pair(
            _longitude(jd_ut, self._node_body, trop_flags),
            _longitude(jd_ut, self._node_body, sid_flags),
        )

        rahu = values["rahu"]
        values["ketu"] = _pair(
            _normalize_lon(rahu.tropical + 180.0),
            _normalize_lon(rahu.sidereal + 180.0),
        )
        ayanamsha = float(swe.get_ayanamsa_ut(jd_ut))
        return PlanetaryPositions(
            sun=values["sun"],
            moon=values["moon"],
            mercury=values["mercury"],
            venus=values["venus"],
            mars=values["mars"],
            jupiter=values["jupiter"],
            saturn=values["saturn"],
            rahu=rahu,
            ketu=values["ketu"],
            lahiri_ayanamsha=ayanamsha,
        )

    def moon_sun_at_horizon(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> tuple[float, float]:
        """Topocentric Moon–Sun elongation and apparent Moon altitude at an instant.

        Elongation is the 0–180° angular separation (arc of light). Altitude is
        Swiss apparent altitude (refraction). No visibility criterion is applied.
        """
        if datetime_utc.tzinfo is None:
            raise ValueError("datetime_utc must be timezone-aware UTC")
        if not -90.0 <= latitude <= 90.0:
            raise ValueError(f"latitude out of range: {latitude}")
        if not -180.0 <= longitude <= 180.0:
            raise ValueError(f"longitude out of range: {longitude}")

        when = datetime_utc.astimezone(UTC)
        jd_ut = _julian_day_ut(when)
        swe.set_topo(longitude, latitude, 0.0)
        flags = swe.FLG_SWIEPH | swe.FLG_TOPOCTR
        sun_coords, sun_ret, sun_err = _unpack_calc(swe.calc_ut(jd_ut, swe.SUN, flags))
        moon_coords, moon_ret, moon_err = _unpack_calc(swe.calc_ut(jd_ut, swe.MOON, flags))
        if sun_ret < 0:
            raise RuntimeError(sun_err or "swe.calc_ut failed for the Sun")
        if moon_ret < 0:
            raise RuntimeError(moon_err or "swe.calc_ut failed for the Moon")

        elongation = angular_separation_deg(
            sun_coords[0],
            sun_coords[1],
            moon_coords[0],
            moon_coords[1],
        )
        horizontal = swe.azalt(
            jd_ut,
            swe.ECL2HOR,
            [longitude, latitude, 0.0],
            0,
            0,
            [moon_coords[0], moon_coords[1], moon_coords[2]],
        )
        return float(elongation), float(horizontal[2])

    def get_sidereal_house_cusps(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> tuple[list[float], float]:
        """Equal-house sidereal cusps and ascendant (Lahiri). Not part of IEphemerisProvider."""
        if datetime_utc.tzinfo is None:
            raise ValueError("datetime_utc must be timezone-aware UTC")
        when = datetime_utc.astimezone(UTC)
        jd_ut = _julian_day_ut(when)
        swe.set_sid_mode(swe.SIDM_LAHIRI)
        result = swe.houses_ex(
            jd_ut,
            latitude,
            longitude,
            b"E",
            swe.FLG_SWIEPH | swe.FLG_SIDEREAL,
        )
        if not isinstance(result, tuple) or len(result) < 2:
            raise RuntimeError(f"swe.houses_ex returned unexpected value: {result!r}")
        cusps, ascmc = result[0], result[1]
        cusp_list = list(cusps)
        start = 1 if len(cusp_list) >= 13 else 0
        houses = [float(cusp_list[start + i]) for i in range(12)]
        return houses, float(ascmc[0])
