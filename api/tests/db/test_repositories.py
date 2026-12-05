from datetime import date, time
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest

from app.db.models import BirthProfile, User
from app.db.repositories import BirthProfileRepository, UserRepository


@pytest.mark.asyncio
async def test_user_repository_add_uses_caller_session() -> None:
    session = MagicMock()
    session.add = MagicMock()
    session.flush = AsyncMock()
    session.begin = MagicMock()
    repo = UserRepository()
    user = User(email="A@Example.COM")

    stored = await repo.add(session, user)

    session.add.assert_called_once_with(user)
    session.flush.assert_awaited_once()
    session.begin.assert_not_called()
    session.commit.assert_not_called()
    assert stored.email == "a@example.com"


@pytest.mark.asyncio
async def test_birth_profile_repository_add_uses_caller_session() -> None:
    session = MagicMock()
    session.add = MagicMock()
    session.flush = AsyncMock()
    session.begin = MagicMock()
    repo = BirthProfileRepository()
    profile = BirthProfile(
        user_id=uuid4(),
        date=date(2000, 1, 1),
        time=time(12, 0),
        timezone="UTC",
        latitude=0.0,
        longitude=0.0,
    )

    await repo.add(session, profile)

    session.add.assert_called_once_with(profile)
    session.flush.assert_awaited_once()
    session.begin.assert_not_called()
    session.commit.assert_not_called()
