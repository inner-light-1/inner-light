from datetime import UTC, datetime
from typing import Any

from pytest import MonkeyPatch

from app.schemas.western import WesternChartQuery
from app.services.factory import (
    create_ephemeris_provider,
    create_vedic_provider,
    create_western_provider,
)
from app.services.western import MAJOR_ASPECTS, KerykeionWesternProvider


def test_factory_uses_swiss_ephemeris(monkeypatch: MonkeyPatch) -> None:
    created: dict[str, object] = {}

    class Stub:
        def __init__(self, ephe_path: str | None = None, node_mode: str = "mean") -> None:
            created["ephe_path"] = ephe_path
            created["node_mode"] = node_mode

    monkeypatch.setattr("app.services.ephemeris.SwissEphemerisProvider", Stub)
    provider = create_ephemeris_provider("/ephe", "true")
    assert isinstance(provider, Stub)
    assert created["ephe_path"] == "/ephe"
    assert created["node_mode"] == "true"


def test_factory_western_provider(monkeypatch: MonkeyPatch) -> None:
    class Western:
        def __init__(self, ephemeris: object) -> None:
            self.ephemeris = ephemeris

    monkeypatch.setattr("app.services.western.KerykeionWesternProvider", Western)
    ephemeris = object()
    provider = create_western_provider(ephemeris)  # type: ignore[arg-type]
    assert isinstance(provider, Western)


def test_factory_vedic_providers(monkeypatch: MonkeyPatch) -> None:
    class Epher:
        pass

    class Jyotish:
        def __init__(self, ephemeris: object) -> None:
            self.ephemeris = ephemeris

    class Pyhora:
        def __init__(self, default_ayanamsa: str = "lahiri") -> None:
            pass

    monkeypatch.setattr("app.services.vedic.JyotishApiVedicProvider", Jyotish)
    monkeypatch.setattr("app.services.pyhora.PyHoraVedicProvider", Pyhora)
    ephemeris = Epher()
    assert isinstance(create_vedic_provider("jyotish_api", ephemeris), Jyotish)  # type: ignore[arg-type]
    assert isinstance(create_vedic_provider("pyhora", ephemeris), Pyhora)  # type: ignore[arg-type]
    try:
        create_vedic_provider("nope", ephemeris)  # type: ignore[arg-type]
    except ValueError as exc:
        assert "VEDIC_PROVIDER" in str(exc)
    else:
        raise AssertionError("expected ValueError")


def test_western_natal_and_synastry_stub() -> None:
    when = datetime(1990, 7, 15, 10, 30, tzinfo=UTC)
    provider = KerykeionWesternProvider()
    natal = provider.get_natal_chart(when, 41.9028, 12.4964, "P")
    assert natal.backend == "kerykeion"
    assert natal.houses.system == "Placidus"
    assert natal.houses.system_code == "P"
    assert len(natal.houses.cusps) == 12
    assert any(planet.name == "Sun" for planet in natal.planets)
    assert natal.aspects
    synastry = provider.get_synastry(
        WesternChartQuery(datetime_utc=when, latitude=41.9028, longitude=12.4964),
        WesternChartQuery(datetime_utc=when, latitude=51.5, longitude=0.0),
    )
    assert synastry.backend == "kerykeion"
    assert synastry.aspects
    assert synastry.aspects[0].aspect in MAJOR_ASPECTS


def test_naive_datetime_is_rejected() -> None:
    from app.services.ephemeris import SwissEphemerisProvider

    provider = SwissEphemerisProvider()
    try:
        provider.get_planetary_positions(datetime(2000, 1, 1, 12, 0, 0), 0.0, 0.0)
    except ValueError as exc:
        assert "timezone-aware" in str(exc)
    else:
        raise AssertionError("expected ValueError for naive datetime")


def test_stub_or_real_provider_returns_all_bodies() -> None:
    from app.services.ephemeris import SwissEphemerisProvider

    result = SwissEphemerisProvider().get_planetary_positions(
        datetime(2000, 1, 1, 12, 0, tzinfo=UTC),
        0.0,
        0.0,
    )
    payload: dict[str, Any] = result.model_dump()
    for name in ("sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "rahu", "ketu"):
        assert name in payload
        assert "tropical" in payload[name]
        assert "sidereal" in payload[name]
