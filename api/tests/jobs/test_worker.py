from unittest.mock import MagicMock

import pytest

from app.worker import main


def test_worker_closes_resources_after_work_returns(monkeypatch: pytest.MonkeyPatch) -> None:
    work = MagicMock(return_value=True)
    monkeypatch.setattr("app.worker.Worker", lambda *args, **kwargs: MagicMock(work=work))
    monkeypatch.setattr("app.worker.get_redis_sync", MagicMock())
    monkeypatch.setattr("app.worker.get_queue", MagicMock())
    closed: list[str] = []

    async def _close() -> None:
        closed.append("async")

    monkeypatch.setattr("app.worker.close_all_resources", _close)

    main()

    work.assert_called_once()
    assert closed == ["async"]


def test_worker_closes_resources_when_work_raises(monkeypatch: pytest.MonkeyPatch) -> None:
    work = MagicMock(side_effect=RuntimeError("boom"))
    monkeypatch.setattr("app.worker.Worker", lambda *args, **kwargs: MagicMock(work=work))
    monkeypatch.setattr("app.worker.get_redis_sync", MagicMock())
    monkeypatch.setattr("app.worker.get_queue", MagicMock())
    closed: list[str] = []

    async def _close() -> None:
        closed.append("async")

    monkeypatch.setattr("app.worker.close_all_resources", _close)

    with pytest.raises(RuntimeError, match="boom"):
        main()

    assert closed == ["async"]
