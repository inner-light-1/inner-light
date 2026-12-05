# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from functools import lru_cache

from app.core.config import Settings, get_settings
from app.services.factory import (
    create_ephemeris_provider,
    create_panchang_provider,
    create_vedic_provider,
    create_western_provider,
)
from app.services.protocols import (
    IEphemerisProvider,
    IPanchangProvider,
    IVedicProvider,
    IWesternProvider,
)


@lru_cache
def get_ephemeris_provider() -> IEphemerisProvider:
    settings: Settings = get_settings()
    return create_ephemeris_provider(settings.ephe_path, settings.node_mode)


@lru_cache
def get_western_provider() -> IWesternProvider:
    return create_western_provider(get_ephemeris_provider())


@lru_cache
def get_vedic_provider() -> IVedicProvider:
    settings = get_settings()
    return create_vedic_provider(settings.vedic_provider, get_ephemeris_provider())


@lru_cache
def get_panchang_provider() -> IPanchangProvider:
    return create_panchang_provider(get_ephemeris_provider())
