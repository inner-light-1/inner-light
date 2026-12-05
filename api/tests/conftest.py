from collections.abc import Iterator
from datetime import UTC, date, datetime, time
from pathlib import Path
from typing import Any
from uuid import uuid4

import pytest
from fakeredis import FakeAsyncRedis, FakeRedis, FakeServer
from fastapi.testclient import TestClient

from app.api.rate_limit import limiter
from app.api.v1.deps import (
    get_astrology_service,
    get_calculation_cache_repository,
    get_newsletter_service,
    get_panchang_daily_repository,
    get_session,
)
from app.clients.calc_engine import get_calc_engine_client
from app.db.models import CalculationCache, PanchangDaily
from app.main import app
from app.schemas.astrology import (
    AspectHit,
    EclipticLongitude,
    HouseCusp,
    HouseCusps,
    NatalChartResult,
    NatalPlanet,
    PlanetaryPositions,
    SynastryRequest,
    SynastryResult,
    WesternChartQuery,
)
from app.schemas.common import BirthChartRead, BirthEventRequest, BirthProfileRead
from app.schemas.location import LocationCandidate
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
    GrahaPosition,
    GunaMilanMoon,
    GunaMilanResult,
    KootaScore,
    KundliResult,
    Lagna,
)
from app.services.astrology import AstrologyService, ProfileNotFoundError
from app.services.location import Coordinates, ResolvedMoment, get_location_service
from app.services.newsletter import SubscriberNotFoundError

limiter.enabled = False


@pytest.fixture(autouse=True)
def _fake_redis(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Every get_redis()/get_redis_sync() call uses in-memory fakeredis."""
    import app.cache.redis as async_redis
    import app.jobs.queue as sync_redis

    server = FakeServer()
    fake_async = FakeAsyncRedis(server=server, decode_responses=True)
    fake_sync = FakeRedis(server=server)
    monkeypatch.setattr(async_redis, "_create_client", lambda: fake_async)
    monkeypatch.setattr(sync_redis, "_create_client", lambda: fake_sync)
    monkeypatch.setattr(async_redis, "_redis", fake_async)
    monkeypatch.setattr(sync_redis, "_connection", fake_sync)
    yield


BIRTH_BODY = {
    "birth_date": "2000-01-01",
    "birth_time": "12:00:00",
    "birth_time_unknown": False,
    "place": {"latitude": 0.0, "longitude": 0.0},
    "house_system": "P",
}


def _fake_lon() -> EclipticLongitude:
    return EclipticLongitude(tropical=120.0, sidereal=96.0)


class FakeCalcEngine:
    def __init__(self) -> None:
        self.natal_chart_calls = 0
        self.kundli_calls = 0
        self.dasha_calls = 0
        self.guna_milan_calls = 0
        self.panchang_calls = 0
        self.moon_visibility_calls = 0

    async def health(self) -> bool:
        return True

    async def get_planetary_positions(
        self,
        datetime_utc: datetime,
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

    async def get_natal_chart(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult:
        self.natal_chart_calls += 1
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

    async def get_synastry(
        self,
        chart_a: WesternChartQuery,
        chart_b: WesternChartQuery,
    ) -> SynastryResult:
        return SynastryResult(
            aspects=[
                AspectHit(
                    planet_a="Sun",
                    planet_b="Moon",
                    aspect="trine",
                    angle=120.0,
                    orb=1.0,
                ),
                AspectHit(
                    planet_a="First_House",
                    planet_b="Venus",
                    aspect="conjunction",
                    angle=0.0,
                    orb=1.0,
                ),
                AspectHit(
                    planet_a="Mars",
                    planet_b="Tenth_House",
                    aspect="square",
                    angle=90.0,
                    orb=1.0,
                ),
            ],
            backend="fake",
            ephemeris_source="fake",
        )

    async def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult:
        self.kundli_calls += 1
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
            backend="fake",
        )

    async def get_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline:
        self.dasha_calls += 1
        start = datetime(2000, 1, 1, tzinfo=UTC)
        end = datetime(2007, 1, 1, tzinfo=UTC)
        return DashaTimeline(
            periods=[DashaPeriod(lord="Ketu", start=start, end=end, duration_years=7.0)],
            backend="fake",
        )

    async def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult:
        self.guna_milan_calls += 1
        moon = GunaMilanMoon(
            nakshatra="Ashwini",
            sign="Aries",
            pada=1,
            nadi="Adi",
            gana="Deva",
            yoni="Horse",
            varna="Kshatriya",
            vashya="chatushpada",
            rashi_lord="Mars",
        )
        kootas = [
            KootaScore(name="varna", obtained=1, maximum=1, detail="same varna"),
            KootaScore(name="vashya", obtained=2, maximum=2, detail="same vashya"),
            KootaScore(name="tara", obtained=3, maximum=3, detail="janma both ways"),
            KootaScore(name="yoni", obtained=4, maximum=4, detail="same yoni"),
            KootaScore(name="graha_maitri", obtained=5, maximum=5, detail="same lord"),
            KootaScore(name="gana", obtained=6, maximum=6, detail="same gana"),
            KootaScore(name="bhakoot", obtained=7, maximum=7, detail="same sign"),
            KootaScore(name="nadi", obtained=0, maximum=8, detail="same nadi"),
        ]
        return GunaMilanResult(
            person_a=moon,
            person_b=moon,
            kootas=kootas,
            total=28,
            maximum=36,
            nadi_dosha=True,
            nadi_dosha_note="Same Nadi. Classical practice treats this as Nadi Dosha.",
            backend="fake",
        )

    async def get_panchang(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult:
        self.panchang_calls += 1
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
            date=civil_date,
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

    async def get_choghadiya(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> list[ChoghadiyaPeriod]:
        result = await self.get_panchang(civil_date, latitude, longitude, timezone)
        return result.choghadiya

    async def get_moon_visibility(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult:
        self.moon_visibility_calls += 1
        return MoonVisibilityResult(
            date=civil_date,
            latitude=latitude,
            longitude=longitude,
            timezone=timezone,
            sunset=time(18, 8),
            elongation_degrees=12.0,
            moon_altitude_degrees=5.0,
        )

    async def aclose(self) -> None:
        return None


class FakeLocationService:
    def __init__(self) -> None:
        self.geocode_calls = 0

    async def geocode(self, city_name: str, country: str) -> Coordinates:
        self.geocode_calls += 1
        return Coordinates(latitude=0.0, longitude=0.0)

    def get_timezone(self, latitude: float, longitude: float) -> str:
        return "UTC"

    async def search(self, query: str, *, limit: int = 8) -> list[LocationCandidate]:
        return [
            LocationCandidate(
                city="Testville",
                region="Testshire",
                country="Testland",
                latitude=0.0,
                longitude=0.0,
                display_name=query,
            )
        ]


class FakeAstrologyService:
    def __init__(
        self,
        calc: FakeCalcEngine,
        locations: FakeLocationService | None = None,
    ) -> None:
        self._calc = calc
        self._locations = locations or FakeLocationService()
        self.profile_id = uuid4()
        self._inner: AstrologyService | None = None

    def _service(self) -> AstrologyService:
        if self._inner is None:
            self._inner = AstrologyService(
                DummySession(),  # type: ignore[arg-type]
                None,  # type: ignore[arg-type]
                None,  # type: ignore[arg-type]
                None,  # type: ignore[arg-type]
                self._calc,
                InMemoryCalculationCacheRepository(),
                self._locations,
            )
        return self._inner

    async def planetary_positions(self, query: BirthEventRequest) -> PlanetaryPositions:
        return await self._service().planetary_positions(query)

    async def natal_chart(
        self,
        query: BirthEventRequest,
        *,
        resolved: ResolvedMoment | None = None,
    ) -> NatalChartResult:
        return await self._service().natal_chart(query, resolved=resolved)

    async def synastry(self, query: SynastryRequest) -> SynastryResult:
        return await self._service().synastry(query)

    async def create_profile_with_natal_chart(self, body: Any) -> BirthProfileRead:
        natal = await self._calc.get_natal_chart(
            datetime.combine(body.date, body.time, tzinfo=UTC),
            body.latitude,
            body.longitude,
            body.house_system,
        )
        return BirthProfileRead(
            id=self.profile_id,
            user_id=body.user_id,
            date=body.date,
            time=body.time,
            timezone=body.timezone,
            latitude=body.latitude,
            longitude=body.longitude,
            vedic_status="pending",
            created_at=datetime(2000, 1, 1, tzinfo=UTC),
            charts=[
                BirthChartRead(
                    id=uuid4(),
                    system="western",
                    calculation_version="0.1.0",
                    result_json=natal.model_dump(mode="json"),
                    created_at=datetime(2000, 1, 1, tzinfo=UTC),
                )
            ],
        )

    async def get_profile(self, profile_id: Any) -> BirthProfileRead:
        if str(profile_id) != str(self.profile_id):
            raise ProfileNotFoundError
        return BirthProfileRead(
            id=self.profile_id,
            user_id=uuid4(),
            date=date(2000, 1, 1),
            time=time(12, 0),
            timezone="UTC",
            latitude=0.0,
            longitude=0.0,
            vedic_status="pending",
            created_at=datetime(2000, 1, 1, tzinfo=UTC),
            charts=[],
        )


class DummyTransaction:
    async def __aenter__(self) -> "DummyTransaction":
        return self

    async def __aexit__(self, *args: object) -> bool:
        return False


class DummySession:
    def begin(self) -> DummyTransaction:
        return DummyTransaction()

    async def commit(self) -> None:
        return None

    async def rollback(self) -> None:
        return None

    def add(self, _entity: object) -> None:
        return None

    async def flush(self) -> None:
        return None


class InMemoryCalculationCacheRepository:
    def __init__(self) -> None:
        self.rows: dict[tuple[str, str], CalculationCache] = {}

    async def get_by_hash(
        self,
        _session: object,
        calculation_type: str,
        input_hash: str,
    ) -> CalculationCache | None:
        return self.rows.get((calculation_type, input_hash))

    async def add(self, _session: object, row: CalculationCache) -> CalculationCache:
        self.rows[(row.calculation_type, row.input_hash)] = row
        return row


class EmptyPanchangDailyRepository:
    async def get_by_location_date(
        self,
        _session: object,
        _civil_date: date,
        _latitude: float,
        _longitude: float,
        _timezone: str,
    ) -> PanchangDaily | None:
        return None

    async def add(self, _session: object, row: PanchangDaily) -> PanchangDaily:
        return row

    async def upsert(self, _session: object, row: PanchangDaily) -> PanchangDaily:
        return row


class FakeNewsletterService:
    async def subscribe(self, body: Any) -> Any:
        from app.schemas.newsletter import NewsletterSubscriberRead

        return NewsletterSubscriberRead(
            id=uuid4(),
            email=body.email,
            birth_profile_id=body.birth_profile_id,
            timezone=body.timezone,
            signup_date=date(2000, 1, 1),
            is_active=True,
        )

    async def unsubscribe(self, email: str) -> None:
        if email.lower() == "missing@example.com":
            raise SubscriberNotFoundError


@pytest.fixture
def location_service() -> FakeLocationService:
    return FakeLocationService()


@pytest.fixture
def calc_engine() -> FakeCalcEngine:
    return FakeCalcEngine()


@pytest.fixture
def client(
    calc_engine: FakeCalcEngine, location_service: FakeLocationService
) -> Iterator[TestClient]:
    cache = InMemoryCalculationCacheRepository()

    async def dummy_session() -> Any:
        yield DummySession()

    app.dependency_overrides[get_session] = dummy_session
    app.dependency_overrides[get_calculation_cache_repository] = lambda: cache
    app.dependency_overrides[get_panchang_daily_repository] = EmptyPanchangDailyRepository
    app.dependency_overrides[get_calc_engine_client] = lambda: calc_engine
    app.dependency_overrides[get_location_service] = lambda: location_service
    astrology = FakeAstrologyService(calc_engine, location_service)
    app.dependency_overrides[get_astrology_service] = lambda: astrology
    app.dependency_overrides[get_newsletter_service] = FakeNewsletterService

    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def repo_root() -> Path:
    return Path(__file__).resolve().parents[1]
