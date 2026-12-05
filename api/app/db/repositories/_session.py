# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import TypeVar

from sqlalchemy.ext.asyncio import AsyncSession

T = TypeVar("T")


async def add_and_flush(session: AsyncSession, entity: T) -> T:
    """Attach ``entity`` to the caller-owned session. Does not begin or commit."""
    session.add(entity)
    await session.flush()
    return entity
