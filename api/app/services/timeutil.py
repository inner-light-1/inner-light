# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import UTC, date, datetime, time
from zoneinfo import ZoneInfo


def to_utc(civil_date: date, civil_time: time, timezone: str) -> datetime:
    """Combine a civil date/time in ``timezone`` into an aware UTC instant."""
    if timezone.upper() in {"UTC", "GMT"}:
        return datetime.combine(civil_date, civil_time, tzinfo=UTC)
    local = datetime.combine(civil_date, civil_time, tzinfo=ZoneInfo(timezone))
    return local.astimezone(UTC)
