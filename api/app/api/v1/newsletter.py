# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from fastapi import APIRouter, status

from app.api.v1.deps import NewsletterDep
from app.api.v1.openapi_responses import (
    CONFLICT_RESPONSES,
    NOT_FOUND_RESPONSES,
    RATE_LIMITED_RESPONSES,
    VALIDATION_RESPONSES,
)
from app.schemas.newsletter import NewsletterSubscribe, NewsletterSubscriberRead

router = APIRouter(
    prefix="/newsletter",
    tags=["newsletter"],
    responses={**RATE_LIMITED_RESPONSES, **VALIDATION_RESPONSES},
)


@router.post(
    "/subscribe",
    response_model=NewsletterSubscriberRead,
    status_code=status.HTTP_201_CREATED,
    responses=CONFLICT_RESPONSES,
)
async def subscribe(body: NewsletterSubscribe, service: NewsletterDep) -> NewsletterSubscriberRead:
    return await service.subscribe(body)


@router.post(
    "/unsubscribe",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=NOT_FOUND_RESPONSES,
)
async def unsubscribe(body: NewsletterSubscribe, service: NewsletterDep) -> None:
    await service.unsubscribe(str(body.email))
