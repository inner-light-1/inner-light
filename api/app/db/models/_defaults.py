# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import UTC, datetime
from uuid import uuid4


def utcnow() -> datetime:
    return datetime.now(UTC)


def apply_id_and_created_at(kwargs: dict[str, object]) -> dict[str, object]:
    kwargs.setdefault("id", uuid4())
    kwargs.setdefault("created_at", utcnow())
    return kwargs
