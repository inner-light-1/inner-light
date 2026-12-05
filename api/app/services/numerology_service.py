# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.repositories.protocols import ICalculationCacheRepository
from app.schemas.numerology import (
    LifePathRequest,
    LifePathResult,
    LoShuCell,
    LoShuGrid,
    NumberQualities,
    NumerologyProfileRequest,
    NumerologyProfileResult,
    PersonalDayRequest,
    PersonalDayResult,
    PinnaclePeriod,
)
from app.services.cached_calc import get_or_compute_persisted
from app.services.lo_shu import lo_shu_grid
from app.services.numerology import (
    birth_day_number,
    chaldean_destiny_number,
    chaldean_personality_number,
    chaldean_soul_urge_number,
    destiny_number,
    four_challenges,
    four_pinnacles,
    hidden_passion_number,
    karmic_lessons,
    life_path_number,
    maturity_number,
    personal_day_number,
    personal_month_number,
    personal_year_number,
    personality_number,
    soul_urge_number,
)
from app.services.numerology_correspondences import correspondences_for


class NumerologyService:
    def __init__(self, session: AsyncSession, calculations: ICalculationCacheRepository) -> None:
        self._session = session
        self._calculations = calculations

    async def life_path(self, body: LifePathRequest) -> LifePathResult:
        async def compute() -> LifePathResult:
            return LifePathResult(
                birth_date=body.birth_date,
                life_path=life_path_number(body.birth_date),
            )

        return await get_or_compute_persisted(
            "numerology.life_path",
            {"birth_date": body.birth_date.isoformat()},
            compute,
            session=self._session,
            cache=self._calculations,
        )

    async def profile(self, body: NumerologyProfileRequest) -> NumerologyProfileResult:
        async def compute() -> NumerologyProfileResult:
            target = body.target_date
            if body.system == "chaldean":
                destiny = chaldean_destiny_number(body.full_name)
                soul_urge = chaldean_soul_urge_number(body.full_name)
                personality = chaldean_personality_number(body.full_name)
            else:
                destiny = destiny_number(body.full_name)
                soul_urge = soul_urge_number(body.full_name)
                personality = personality_number(body.full_name)
            life_path = life_path_number(body.birth_date)
            return NumerologyProfileResult(
                full_name=body.full_name,
                birth_date=body.birth_date,
                target_date=target,
                life_path=_qualities(life_path),
                destiny=_qualities(destiny),
                soul_urge=_qualities(soul_urge),
                personality=_qualities(personality),
                personal_year=personal_year_number(body.birth_date, target),
                personal_month=personal_month_number(body.birth_date, target),
                personal_day=personal_day_number(body.birth_date, target),
                maturity=_qualities(maturity_number(life_path, destiny)),
                karmic_lessons=karmic_lessons(body.full_name),
                hidden_passion=hidden_passion_number(body.full_name),
                pinnacles=[
                    PinnaclePeriod(number=p.number, start_age=p.start_age, end_age=p.end_age)
                    for p in four_pinnacles(body.birth_date)
                ],
                challenges=list(four_challenges(body.birth_date)),
                birth_day=_qualities(birth_day_number(body.birth_date)),
                lo_shu_grid=_lo_shu_result(body.birth_date),
                system=body.system,
            )

        return await get_or_compute_persisted(
            "numerology.profile.v3",
            body.model_dump(mode="json"),
            compute,
            session=self._session,
            cache=self._calculations,
        )

    async def personal_day(self, body: PersonalDayRequest) -> PersonalDayResult:
        async def compute() -> PersonalDayResult:
            return PersonalDayResult(
                birth_date=body.birth_date,
                target_date=body.target_date,
                personal_year=personal_year_number(body.birth_date, body.target_date),
                personal_month=personal_month_number(body.birth_date, body.target_date),
                personal_day=personal_day_number(body.birth_date, body.target_date),
            )

        return await get_or_compute_persisted(
            "numerology.personal_day",
            body.model_dump(mode="json"),
            compute,
            session=self._session,
            cache=self._calculations,
        )


def _qualities(value: int) -> NumberQualities:
    row = correspondences_for(value)
    return NumberQualities(
        value=value,
        ruling_planet=row.ruling_planet,
        element=row.element,
        friendly_numbers=list(row.friendly_numbers),
        discordant_numbers=list(row.discordant_numbers),
        auspicious_day=row.auspicious_day,
    )


def _lo_shu_result(birth_date: date) -> LoShuGrid:
    return LoShuGrid(
        rows=[
            [LoShuCell(digit=cell.digit, count=cell.count, void=cell.void) for cell in row]
            for row in lo_shu_grid(birth_date)
        ]
    )
