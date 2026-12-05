# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Register (and run) rq-scheduler jobs. Cron strings are UTC.

Usage:
    python -m app.jobs.schedule
"""

from __future__ import annotations

import logging

from rq_scheduler import Scheduler

from app.core.config import get_settings
from app.jobs.panchang_precompute import precompute_panchang
from app.jobs.queue import get_redis_sync

logger = logging.getLogger(__name__)

PANCHANG_PRECOMPUTE_JOB_ID = "panchang_precompute_nightly"

PRECOMPUTE_CITIES: list[tuple[str, str]] = [
    ("Mumbai", "India"),
    ("Delhi", "India"),
    ("New York", "United States"),
    ("London", "United Kingdom"),
    ("Toronto", "Canada"),
]


def register_panchang_precompute(scheduler: Scheduler | None = None) -> Scheduler:
    """Idempotently cron ``precompute_panchang`` onto the default queue."""
    sched = scheduler or Scheduler(queue_name="default", connection=get_redis_sync())
    for job in list(sched.get_jobs()):
        if job.id == PANCHANG_PRECOMPUTE_JOB_ID:
            sched.cancel(job)
    cron = get_settings().panchang_precompute_cron
    sched.cron(
        cron,
        func=precompute_panchang,
        args=[PRECOMPUTE_CITIES],
        id=PANCHANG_PRECOMPUTE_JOB_ID,
        queue_name="default",
        use_local_timezone=False,
        description="Nightly panchang for hardcoded cities (today + tomorrow)",
    )
    logger.info(
        "registered %s cron=%s cities=%s",
        PANCHANG_PRECOMPUTE_JOB_ID,
        cron,
        [city for city, _country in PRECOMPUTE_CITIES],
    )
    return sched


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    scheduler = register_panchang_precompute()
    logger.info("starting rq-scheduler")
    scheduler.run()


if __name__ == "__main__":
    main()
