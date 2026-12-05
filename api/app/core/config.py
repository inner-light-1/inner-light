# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

import json
from functools import lru_cache
from typing import Annotated, Any

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_ASYNC_PREFIX = "postgresql+asyncpg://"
_SYNC_PREFIXES = (
    "postgresql+psycopg2://",
    "postgresql+psycopg://",
    "postgresql://",
    "postgres://",
)


def async_postgres_url(url: str) -> str:
    """Keep DATABASE_URL as ``postgresql://``; engines still use asyncpg."""
    if url.startswith(_ASYNC_PREFIX):
        return url
    for prefix in _SYNC_PREFIXES:
        if url.startswith(prefix):
            return _ASYNC_PREFIX + url[len(prefix) :]
    return url


class Settings(BaseSettings):
    """Every field is loaded from the matching env var (and from ``.env``)."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
        env_ignore_empty=True,
        populate_by_name=True,
    )

    app_name: str = Field(default="inner-light-api")
    debug: bool = Field(
        default=False,
        description="Loaded from DEBUG but unused; FastAPI is always constructed with debug=False.",
    )
    database_url: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/inner_light",
    )
    redis_url: str = Field(default="redis://localhost:6379/0")
    calc_engine_base_url: str = Field(default="http://localhost:8000")
    calc_engine_timeout_seconds: float = Field(default=30.0)
    calc_engine_retry_attempts: int = Field(default=3)
    calc_engine_retry_backoff_seconds: float = Field(default=0.1)
    calc_engine_circuit_failure_threshold: int = Field(default=5)
    calc_engine_circuit_reset_seconds: float = Field(default=30.0)
    cache_ttl_seconds: int = Field(default=3600, gt=0)
    geocode_cache_ttl_seconds: int = Field(default=30 * 24 * 60 * 60, gt=0)
    location_search_cache_ttl_seconds: int = Field(default=7 * 24 * 60 * 60, gt=0)
    nominatim_timeout_seconds: float = Field(default=1.5, gt=0)
    nominatim_user_agent: str = Field(
        default="inner-light-api/0.1.0 (dev@innerlight.local)",
    )
    calculation_version: str = Field(default="0.1.0")
    rq_queues: Annotated[tuple[str, ...], NoDecode] = Field(
        default=("default", "charts", "newsletter")
    )
    panchang_precompute_cron: str = Field(default="0 2 * * *")
    rate_limit: str = Field(default="300/minute")
    rate_limit_enabled: bool = Field(default=True)
    # Shared with the Next.js server (Vercel). When the request sends matching
    # header x-inner-light-server-key, SlowAPI does not count it against the IP limit.
    inner_light_server_api_key: str = Field(default="")
    # Browser origins allowed by CORS (exact match, comma-separated or JSON list).
    cors_origins: Annotated[tuple[str, ...], NoDecode] = Field(
        default=("https://inner-light.live", "https://www.inner-light.live"),
    )
    # Optional regex for preview origins. Default covers Cloudflare Pages
    # (production + per-deploy previews of the inner-light-frontend project).
    # workers.dev previews embed an account-specific subdomain, so add them via
    # CORS_ORIGINS or CORS_ORIGIN_REGEX rather than a broad default.
    cors_origin_regex: str | None = Field(
        default=r"^https://([a-z0-9-]+\.)?inner-light-frontend\.pages\.dev$",
    )

    @field_validator("rq_queues", "cors_origins", mode="before")
    @classmethod
    def _parse_csv_or_json_list(cls, value: Any) -> Any:
        if not isinstance(value, str):
            return value
        stripped = value.strip()
        if stripped.startswith("["):
            return tuple(str(item) for item in json.loads(stripped))
        return tuple(part.strip() for part in stripped.split(",") if part.strip())

    @property
    def async_database_url(self) -> str:
        return async_postgres_url(self.database_url)


@lru_cache
def get_settings() -> Settings:
    return Settings()
