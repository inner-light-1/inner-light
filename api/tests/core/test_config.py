import pytest
from pydantic import ValidationError

from app.core.config import Settings, async_postgres_url, get_settings


def test_debug_env_cannot_enable_fastapi_debug(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.main import app

    monkeypatch.setenv("DEBUG", "true")
    settings = Settings(_env_file=None)
    assert settings.debug is True
    assert app.debug is False


def test_default_settings() -> None:
    settings = Settings(_env_file=None)
    assert settings.app_name == "inner-light-api"
    assert settings.database_url.startswith("postgresql://")
    assert settings.async_database_url.startswith("postgresql+asyncpg://")
    assert settings.redis_url.startswith("redis://")
    assert settings.calc_engine_base_url == "http://localhost:8000"
    assert settings.calc_engine_retry_attempts == 3
    assert settings.calculation_version == "0.1.0"
    assert settings.cache_ttl_seconds == 3600
    assert settings.geocode_cache_ttl_seconds == 30 * 24 * 60 * 60
    assert settings.location_search_cache_ttl_seconds == 7 * 24 * 60 * 60
    assert settings.nominatim_timeout_seconds == 1.5
    assert "inner-light-api" in settings.nominatim_user_agent
    assert settings.rq_queues == ("default", "charts", "newsletter")
    assert settings.rate_limit == "300/minute"
    assert settings.rate_limit_enabled is True
    assert settings.inner_light_server_api_key == ""
    assert settings.debug is False
    assert settings.panchang_precompute_cron == "0 2 * * *"
    assert settings.cors_origins == (
        "https://inner-light.live",
        "https://www.inner-light.live",
    )
    assert settings.cors_origin_regex is not None


def test_cors_origins_env_is_comma_separated(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CORS_ORIGINS", "https://a.example, https://b.example")
    settings = Settings(_env_file=None)
    assert settings.cors_origins == ("https://a.example", "https://b.example")


def test_sync_postgres_url_is_rewritten_for_asyncpg() -> None:
    assert (
        async_postgres_url("postgresql://user:pass@localhost:5432/db")
        == "postgresql+asyncpg://user:pass@localhost:5432/db"
    )
    assert (
        async_postgres_url("postgres://user:pass@localhost:5432/db")
        == "postgresql+asyncpg://user:pass@localhost:5432/db"
    )
    already = "postgresql+asyncpg://user:pass@localhost:5432/db"
    assert async_postgres_url(already) == already


def test_async_postgres_url_preserves_query_string() -> None:
    # Supabase SSL (and any other host) is config on the URL, not a code branch.
    supabase = (
        "postgresql://user:pass@db.example.supabase.co:5432/postgres?ssl=require"
    )
    assert (
        async_postgres_url(supabase)
        == "postgresql+asyncpg://user:pass@db.example.supabase.co:5432/postgres?ssl=require"
    )
    already = (
        "postgresql+asyncpg://user:pass@db.example.supabase.co:5432/postgres?ssl=require"
    )
    assert async_postgres_url(already) == already


def test_database_url_env_stays_postgresql(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:pass@db.example.com:5432/postgres")
    settings = Settings(_env_file=None)
    assert settings.database_url == "postgresql://user:pass@db.example.com:5432/postgres"
    assert (
        settings.async_database_url == "postgresql+asyncpg://user:pass@db.example.com:5432/postgres"
    )


def test_settings_read_uppercase_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_NAME", "from-env")
    monkeypatch.setenv("CACHE_TTL_SECONDS", "99")
    monkeypatch.setenv("RQ_QUEUES", "default,charts")
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "false")
    settings = Settings(_env_file=None)
    assert settings.app_name == "from-env"
    assert settings.cache_ttl_seconds == 99
    assert settings.rq_queues == ("default", "charts")
    assert settings.rate_limit_enabled is False


def test_cache_ttl_must_be_positive(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CACHE_TTL_SECONDS", "0")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)


def test_get_settings_is_cached() -> None:
    get_settings.cache_clear()
    first = get_settings()
    second = get_settings()
    assert first is second
    get_settings.cache_clear()
