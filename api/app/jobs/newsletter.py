# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Newsletter jobs. Imported by ``app.worker`` and by subscribe routes."""

from __future__ import annotations

import logging

from app.jobs.queue import get_queue

logger = logging.getLogger(__name__)


def enqueue_welcome_email(email: str) -> None:
    get_queue("newsletter").enqueue(send_welcome_email, email)


def send_welcome_email(email: str) -> None:
    logger.info("welcome email job for %s", email)
