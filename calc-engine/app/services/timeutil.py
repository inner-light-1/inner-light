# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import datetime
from zoneinfo import ZoneInfo

from app.schemas.common import MomentLocation


def timezone_offset_hours(tz_name: str, when: datetime) -> float:
    offset = when.astimezone(ZoneInfo(tz_name)).utcoffset()
    if offset is None:
        return 0.0
    return offset.total_seconds() / 3600.0


def local_datetime(query: MomentLocation) -> datetime:
    return datetime(
        query.year,
        query.month,
        query.day,
        query.hour,
        query.minute,
        query.second,
        tzinfo=ZoneInfo(query.timezone),
    )


def decimal_hours(query: MomentLocation) -> float:
    return query.hour + query.minute / 60.0 + query.second / 3600.0
