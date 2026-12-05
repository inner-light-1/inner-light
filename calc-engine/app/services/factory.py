# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from app.services.protocols import (
    IEphemerisProvider,
    IPanchangProvider,
    IVedicProvider,
    IWesternProvider,
)


def create_ephemeris_provider(
    ephe_path: str | None,
    node_mode: str = "mean",
) -> IEphemerisProvider:
    from app.services.ephemeris import SwissEphemerisProvider

    return SwissEphemerisProvider(ephe_path=ephe_path, node_mode=node_mode)


def create_western_provider(ephemeris: IEphemerisProvider) -> IWesternProvider:
    from app.services.western import KerykeionWesternProvider

    return KerykeionWesternProvider(ephemeris)


def create_vedic_provider(
    provider_name: str,
    ephemeris: IEphemerisProvider,
) -> IVedicProvider:
    name = provider_name.strip().lower()
    if name == "jyotish_api":
        from app.services.vedic import JyotishApiVedicProvider

        return JyotishApiVedicProvider(ephemeris)
    if name == "pyhora":
        from app.services.pyhora import PyHoraVedicProvider

        return PyHoraVedicProvider()
    raise ValueError(
        f"Unknown VEDIC_PROVIDER={provider_name!r}; expected 'jyotish_api' or 'pyhora'"
    )


def create_panchang_provider(ephemeris: IEphemerisProvider) -> IPanchangProvider:
    from app.services.panchang import DrikPanchangProvider

    return DrikPanchangProvider(ephemeris)
