# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "inner-light-calc-engine"
    debug: bool = False  # Loaded from DEBUG but unused; FastAPI is always debug=False.
    ephe_path: str | None = None
    default_ayanamsa: str = "lahiri"
    vedic_provider: Literal["jyotish_api", "pyhora"] = "jyotish_api"
    node_mode: Literal["mean", "true"] = "mean"


def get_settings() -> Settings:
    return Settings()
