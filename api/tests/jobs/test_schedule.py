from unittest.mock import MagicMock

from app.core.config import Settings
from app.jobs.panchang_precompute import precompute_panchang
from app.jobs.schedule import PRECOMPUTE_CITIES, register_panchang_precompute


def test_hardcoded_city_list_has_five_seed_cities() -> None:
    names = [city for city, _country in PRECOMPUTE_CITIES]
    assert names == ["Mumbai", "Delhi", "New York", "London", "Toronto"]


def test_register_cron_is_utc_on_default_queue() -> None:
    recorded: dict[str, object] = {}

    class _Scheduler:
        def __init__(self) -> None:
            self.cancelled: list[object] = []

        def get_jobs(self) -> list[MagicMock]:
            stale = MagicMock()
            stale.id = "panchang_precompute_nightly"
            return [stale]

        def cancel(self, job: object) -> None:
            self.cancelled.append(job)

        def cron(self, cron: str, func: object, **kwargs: object) -> MagicMock:
            recorded["cron"] = cron
            recorded["func"] = func
            recorded["kwargs"] = kwargs
            return MagicMock()

    scheduler = _Scheduler()
    returned = register_panchang_precompute(scheduler)  # type: ignore[arg-type]

    assert returned is scheduler
    assert recorded["cron"] == Settings(_env_file=None).panchang_precompute_cron
    assert recorded["func"] is precompute_panchang
    kwargs = recorded["kwargs"]
    assert isinstance(kwargs, dict)
    assert kwargs["args"] == [PRECOMPUTE_CITIES]
    assert kwargs["queue_name"] == "default"
    assert kwargs["use_local_timezone"] is False
    assert len(scheduler.cancelled) == 1
