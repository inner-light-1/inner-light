# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""RQ worker process — same codebase as the web app, different entrypoint.

The default queue runs ``precompute_panchang``. ``charts`` and ``newsletter``
stay on their named queues; this process listens to every queue in settings.

SIGTERM/SIGINT: RQ's Worker.work() installs a warm-shutdown handler — the
current job finishes, then work() returns. A second SIGTERM is a cold kill
of the work-horse. Docker stop_grace_period must outlast a typical job.
"""

from __future__ import annotations

import asyncio
import logging

from rq import Worker

from app.core.config import get_settings
from app.jobs import generate_chart, send_welcome_email
from app.jobs.panchang_precompute import precompute_panchang
from app.jobs.queue import get_queue, get_redis_sync
from app.lifecycle import close_all_resources

logger = logging.getLogger(__name__)


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    settings = get_settings()
    connection = get_redis_sync()
    queue_names = ("default",) + tuple(name for name in settings.rq_queues if name != "default")
    queues = [get_queue(name) for name in queue_names]
    logger.info(
        "starting RQ worker queues=%s jobs=%s",
        queue_names,
        (
            precompute_panchang.__name__,
            generate_chart.__name__,
            send_welcome_email.__name__,
        ),
    )
    worker = Worker(queues, connection=connection)
    try:
        worker.work()
    finally:
        logger.info("RQ worker exiting, closing connections")
        asyncio.run(close_all_resources())


if __name__ == "__main__":
    main()
