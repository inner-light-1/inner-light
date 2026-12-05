import asyncio
from collections.abc import Iterator
from typing import Annotated

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import Integer, String, create_engine, func, select, text
from sqlalchemy.exc import InvalidRequestError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool

from app.db.session import get_session


def test_select_autobegins_so_a_later_begin_raises() -> None:
    """Production failure mode: SQLAlchemy 2 autobegin + explicit begin() on one session."""
    engine = create_engine("sqlite:///:memory:")
    with Session(engine) as session:
        assert session.in_transaction() is False
        session.execute(text("SELECT 1"))
        assert session.in_transaction() is True
        with pytest.raises(InvalidRequestError, match="already begun"):
            session.begin()


def test_sequential_begin_blocks_on_one_session_succeed() -> None:
    engine = create_engine("sqlite:///:memory:")
    with Session(engine) as session:
        with session.begin():
            session.execute(text("SELECT 1"))
        assert session.in_transaction() is False
        with session.begin():
            session.execute(text("SELECT 1"))


class _NoteBase(DeclarativeBase):
    pass


class _Note(_NoteBase):
    __tablename__ = "notes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    body: Mapped[str] = mapped_column(String(64), nullable=False)


@pytest.fixture
def write_client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    engine = create_async_engine(
        "sqlite+aiosqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    factory = async_sessionmaker(
        engine,
        expire_on_commit=False,
        autoflush=False,
        autobegin=False,
    )

    async def _prepare() -> None:
        async with engine.begin() as connection:
            await connection.run_sync(_NoteBase.metadata.create_all)

    asyncio.run(_prepare())
    monkeypatch.setattr("app.db.session.get_session_factory", lambda: factory)

    test_app = FastAPI()

    @test_app.post("/notes")
    async def create_note(session: Annotated[AsyncSession, Depends(get_session)]) -> dict[str, int]:
        async with session.begin():
            note = _Note(body="ok")
            session.add(note)
            await session.flush()
            note_id = note.id
        return {"id": note_id}

    @test_app.post("/notes/fail")
    async def fail_note(session: Annotated[AsyncSession, Depends(get_session)]) -> dict[str, str]:
        async with session.begin():
            session.add(_Note(body="doomed"))
            raise RuntimeError("write failed")

    @test_app.get("/notes/count")
    async def count_notes(session: Annotated[AsyncSession, Depends(get_session)]) -> dict[str, int]:
        async with session.begin():
            total = await session.scalar(select(func.count()).select_from(_Note))
        return {"count": int(total or 0)}

    with TestClient(test_app, raise_server_exceptions=False) as client:
        yield client
    asyncio.run(engine.dispose())


def test_two_sequential_requests_each_write_independently(write_client: TestClient) -> None:
    first = write_client.post("/notes")
    second = write_client.post("/notes")
    assert first.status_code == 200
    assert second.status_code == 200
    assert first.json()["id"] != second.json()["id"]
    counted = write_client.get("/notes/count")
    assert counted.status_code == 200
    assert counted.json()["count"] == 2


def test_failed_request_rolls_back_and_next_request_still_writes(write_client: TestClient) -> None:
    failed = write_client.post("/notes/fail")
    assert failed.status_code == 500
    ok = write_client.post("/notes")
    assert ok.status_code == 200
    counted = write_client.get("/notes/count")
    assert counted.json()["count"] == 1
