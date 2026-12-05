from collections.abc import Iterator
from datetime import UTC, date, datetime, time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from tests._agpl_stubs import install_agpl_stubs

install_agpl_stubs()

from app.api.v1.deps import (
    get_ephemeris_provider,
    get_panchang_provider,
    get_vedic_provider,
    get_western_provider,
)
from app.main import app
from app.schemas.ephemeris import EclipticLongitude, PlanetaryPositions
from app.schemas.panchang import (
    ChoghadiyaPeriod,
    MoonVisibilityResult,
    PanchangLimb,
    PanchangResult,
    TimeWindow,
)
from app.schemas.vedic import (
    Bhava,
    DashaPeriod,
    DashaTimeline,
    DivisionalChart,
    DivisionalLagna,
    DivisionalPlacement,
    GrahaPosition,
    GunaMilanResult,
    KundliResult,
    Lagna,
)
from app.schemas.western import (
    AspectHit,
    HouseCusp,
    HouseCusps,
    NatalChartResult,
    NatalPlanet,
    SynastryResult,
)
from app.services.guna_milan import MoonKey, evaluate_guna_milan
from app.services.mangal_dosha import evaluate_mangal_dosha

SAMPLE_MOMENT = {
    "year": 1990,
    "month": 7,
    "day": 15,
    "hour": 10,
    "minute": 30,
    "latitude": 41.9028,
    "longitude": 12.4964,
    "timezone": "Europe/Rome",
    "name": "Example",
}


def _fake_lon() -> EclipticLongitude:
    return EclipticLongitude(tropical=120.0, sidereal=96.0)


class FakeEphemeris:
    def get_planetary_positions(
        self,
        datetime_utc: object,
        latitude: float,
        longitude: float,
    ) -> PlanetaryPositions:
        return PlanetaryPositions(
            sun=_fake_lon(),
            moon=_fake_lon(),
            mercury=_fake_lon(),
            venus=_fake_lon(),
            mars=_fake_lon(),
            jupiter=_fake_lon(),
            saturn=_fake_lon(),
            rahu=_fake_lon(),
            ketu=_fake_lon(),
            lahiri_ayanamsha=24.0,
        )

    def moon_sun_at_horizon(
        self,
        datetime_utc: object,
        latitude: float,
        longitude: float,
    ) -> tuple[float, float]:
        return (12.0, 5.0)


class FakeWestern:
    def get_natal_chart(
        self,
        datetime_utc: object,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult:
        return NatalChartResult(
            planets=[
                NatalPlanet(
                    name="Sun",
                    sign="Cancer",
                    degree=22.5,
                    longitude=112.5,
                    house=10,
                    retrograde=False,
                    rashi_lord="Moon",
                    nakshatra_lord="Mercury",
                )
            ],
            houses=HouseCusps(
                system="Placidus",
                system_code="P",
                cusps=[
                    HouseCusp(number=i, longitude=float((i - 1) * 30), sign="Aries")
                    for i in range(1, 13)
                ],
            ),
            aspects=[
                AspectHit(
                    planet_a="Sun",
                    planet_b="Moon",
                    aspect="square",
                    angle=90.0,
                    orb=2.0,
                )
            ],
            backend="fake",
            ephemeris_source="fake",
        )

    def get_synastry(self, chart_a: object, chart_b: object) -> SynastryResult:
        return SynastryResult(
            aspects=[
                AspectHit(
                    planet_a="Sun",
                    planet_b="Moon",
                    aspect="trine",
                    angle=120.0,
                    orb=1.0,
                )
            ],
            backend="fake",
            ephemeris_source="fake",
        )


class FakeVedic:
    def get_kundli(
        self,
        datetime_utc: object,
        latitude: float,
        longitude: float,
    ) -> KundliResult:
        return KundliResult(
            lagna=Lagna(
                sign="Aries",
                degree=10.0,
                longitude=10.0,
                nakshatra="Ashwini",
                pada=2,
            ),
            grahas=[
                GrahaPosition(
                    name=name,
                    sign="Aries",
                    degree=1.0,
                    longitude=1.0,
                    house=1,
                    retrograde=name in {"Rahu", "Ketu"},
                    nakshatra="Ashwini",
                    pada=1,
                    rashi_lord="Mars",
                    nakshatra_lord="Ketu",
                )
                for name in (
                    "Sun",
                    "Moon",
                    "Mars",
                    "Mercury",
                    "Jupiter",
                    "Venus",
                    "Saturn",
                    "Rahu",
                    "Ketu",
                )
            ],
            bhavas=[
                Bhava(house=i, cusp_longitude=float((i - 1) * 30), sign="Aries", lord="Mars")
                for i in range(1, 13)
            ],
            d9=DivisionalChart(
                lagna=DivisionalLagna(sign="Aries"),
                grahas=[
                    DivisionalPlacement(name=name, sign="Aries")
                    for name in (
                        "Sun",
                        "Moon",
                        "Mars",
                        "Mercury",
                        "Jupiter",
                        "Venus",
                        "Saturn",
                        "Rahu",
                        "Ketu",
                    )
                ],
            ),
            mangal_dosha=evaluate_mangal_dosha(
                lagna_sign="Aries",
                graha_signs={
                    name: "Aries"
                    for name in (
                        "Sun",
                        "Moon",
                        "Mars",
                        "Mercury",
                        "Jupiter",
                        "Venus",
                        "Saturn",
                        "Rahu",
                        "Ketu",
                    )
                },
            ),
            backend="fake",
        )

    def get_vimshottari_dasha(
        self,
        datetime_utc: object,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline:
        start = datetime(2000, 1, 1, tzinfo=UTC)
        end = datetime(2007, 1, 1, tzinfo=UTC)
        return DashaTimeline(
            periods=[
                DashaPeriod(lord="Ketu", start=start, end=end, duration_years=7.0),
            ],
            backend="fake",
        )

    def get_guna_milan(
        self,
        datetime_utc_a: object,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: object,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult:
        ashwini = MoonKey(nakshatra="Ashwini", sign="Aries", pada=1, degree_in_sign=5.0)
        return evaluate_guna_milan(ashwini, ashwini, backend="fake")


class FakePanchang:
    def get_panchang(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult:
        limb = PanchangLimb(index=1, name="Prathama")
        window = TimeWindow(start=time(12, 0), end=time(12, 48))
        choghadiya = [
            ChoghadiyaPeriod(
                name="Udveg",
                start=time(6, 0),
                end=time(7, 30),
                session="day" if i < 8 else "night",
            )
            for i in range(16)
        ]
        return PanchangResult(
            date=date,
            latitude=latitude,
            longitude=longitude,
            timezone=timezone,
            tithi=limb,
            nakshatra=PanchangLimb(index=1, name="Ashwini"),
            yoga=limb,
            karana=limb,
            vaara=PanchangLimb(index=4, name="Thursday"),
            sunrise=time(6, 49),
            sunset=time(18, 8),
            moonrise=time(18, 30),
            moonset=time(6, 45),
            choghadiya=choghadiya,
            rahu_kaal=window,
            yamaganda=window,
            gulika=window,
            abhijit_muhurta=window,
        )

    def get_moon_visibility(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult:
        return MoonVisibilityResult(
            date=date,
            latitude=latitude,
            longitude=longitude,
            timezone=timezone,
            sunset=time(18, 8),
            elongation_degrees=12.0,
            moon_altitude_degrees=5.0,
        )


@pytest.fixture
def client() -> Iterator[TestClient]:
    app.dependency_overrides[get_ephemeris_provider] = FakeEphemeris
    app.dependency_overrides[get_western_provider] = FakeWestern
    app.dependency_overrides[get_vedic_provider] = FakeVedic
    app.dependency_overrides[get_panchang_provider] = FakePanchang
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def repo_root() -> Path:
    return Path(__file__).resolve().parents[1]
