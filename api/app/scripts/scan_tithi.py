# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Internal CLI: iterate existing panchang days for a tithi condition.

    poetry run python -m app.scripts.scan_tithi \\
        --start 2026-09-13 --end 2026-12-12 \\
        --tithi Amavasya --at sunset \\
        --city Delhi --country India
"""

from __future__ import annotations

import argparse
import asyncio
from datetime import date

from app.clients.calc_engine import CalcEngineClient
from app.db.repositories import CalculationCacheRepository, PanchangDailyRepository
from app.db.session import get_session_factory
from app.schemas.common import PlaceInput
from app.schemas.tithi_scan import TithiScanCondition
from app.services.location import LocationService
from app.services.panchang import PanchangService
from app.services.tithi_scan import scan_panchang_tithi


def _parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Scan panchang days for a tithi")
    parser.add_argument("--start", required=True, type=date.fromisoformat)
    parser.add_argument("--end", required=True, type=date.fromisoformat)
    parser.add_argument("--tithi", required=True)
    parser.add_argument("--paksha", choices=("shukla", "krishna"), default=None)
    parser.add_argument("--at", choices=("sunrise", "sunset", "moonrise"), default="sunrise")
    parser.add_argument("--vrat", action="store_true")
    parser.add_argument("--city")
    parser.add_argument("--country")
    parser.add_argument("--latitude", type=float)
    parser.add_argument("--longitude", type=float)
    return parser.parse_args()


def _place(args: argparse.Namespace) -> PlaceInput:
    if args.city and args.country:
        return PlaceInput(city=args.city, country=args.country)
    if args.latitude is not None and args.longitude is not None:
        return PlaceInput(latitude=args.latitude, longitude=args.longitude)
    raise SystemExit("provide --city and --country, or --latitude and --longitude")


async def _run(args: argparse.Namespace) -> None:
    client = CalcEngineClient.from_settings()
    try:
        factory = get_session_factory()
        async with factory() as session:
            service = PanchangService(
                session,
                PanchangDailyRepository(),
                CalculationCacheRepository(),
                client,
                LocationService(),
            )
            result = await scan_panchang_tithi(
                service,
                _place(args),
                args.start,
                args.end,
                TithiScanCondition(
                    tithi=args.tithi,
                    paksha=args.paksha,
                    at=args.at,
                    vrat=args.vrat,
                ),
            )
    finally:
        await client.aclose()

    print(f"{len(result.matches)} match(es) from {result.start} to {result.end}")
    for match in result.matches:
        print(
            f"{match.date.isoformat()}  sunrise_tithi={match.tithi.name}  "
            f"at_clock={match.tithi_at_clock}  paksha={match.paksha}  "
            f"sunrise={match.sunrise.isoformat(timespec='seconds')}  "
            f"sunset={match.sunset.isoformat(timespec='seconds')}  "
            f"moonrise={match.moonrise.isoformat(timespec='seconds')}"
        )


def main() -> None:
    asyncio.run(_run(_parse_args()))


if __name__ == "__main__":
    main()
