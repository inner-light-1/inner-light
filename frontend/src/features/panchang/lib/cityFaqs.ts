// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";
import type { AlmanacCity } from "@/shared/config/cities";
import { resolveLabel, type LabelKind } from "@/shared/i18n/labels";
import type { FaqItem } from "@/lib/seo/jsonld";

import { formatCivilClock, formatIsoDate, formatTimeWindow } from "@/features/panchang/lib/civilTime";

function limbLabel(kind: LabelKind, value: string): string {
  return resolveLabel(kind, value)?.transliteration ?? value;
}

/** FAQ answers taken from this city's computed panchang, not generic explainer copy. */
export function panchangCityFaqs(city: AlmanacCity, data: PanchangResult): FaqItem[] {
  const date = formatIsoDate(data.date);
  const tithi = limbLabel("tithi", data.tithi.name);
  const nakshatra = limbLabel("nakshatra", data.nakshatra.name);
  const tithiEnds = data.tithi.ends_at
    ? ` It ends at ${formatCivilClock(data.tithi.ends_at)}.`
    : "";

  return [
    {
      question: `What time is Rahu Kaal in ${city.name} today?`,
      answer: `Rahu Kaal in ${city.name} on ${date} is ${formatTimeWindow(data.rahu_kaal.start, data.rahu_kaal.end)}.`,
    },
    {
      question: `What is today's Tithi in ${city.name}?`,
      answer: `The Tithi in ${city.name} on ${date} is ${tithi}.${tithiEnds}`,
    },
    {
      question: `What is today's Nakshatra in ${city.name}?`,
      answer: `The Nakshatra in ${city.name} on ${date} is ${nakshatra}.`,
    },
    {
      question: `What time is sunrise in ${city.name} today?`,
      answer: `Sunrise in ${city.name} on ${date} is ${formatCivilClock(data.sunrise)}. Sunset is ${formatCivilClock(data.sunset)}.`,
    },
  ];
}

/** FAQ answers taken from this city's computed choghadiya watches. */
export function choghadiyaCityFaqs(
  city: AlmanacCity,
  isoDate: string,
  periods: ChoghadiyaPeriod[],
): FaqItem[] {
  const date = formatIsoDate(isoDate);
  const day = periods.filter((period) => period.session === "day");
  const night = periods.filter((period) => period.session === "night");
  const amrit = periods.filter((period) => period.name.toLowerCase() === "amrit");
  const items: FaqItem[] = [];

  if (day.length > 0) {
    const watches = day
      .map(
        (period) =>
          `${limbLabel("choghadiya", period.name)} (${formatTimeWindow(period.start, period.end)})`,
      )
      .join("; ");
    items.push({
      question: `What are today's day Choghadiya times in ${city.name}?`,
      answer: `Day Choghadiya in ${city.name} on ${date} runs from ${formatCivilClock(day[0].start)} to ${formatCivilClock(day[day.length - 1].end)}. The watches are ${watches}.`,
    });
  }

  const amritText = amrit.length
    ? amrit
        .map((period) => `${period.session} ${formatTimeWindow(period.start, period.end)}`)
        .join("; ")
    : "not among the computed watches for this date";
  items.push({
    question: `When is Amrit Choghadiya in ${city.name} today?`,
    answer: `Amrit in ${city.name} on ${date} is ${amritText}.`,
  });

  if (night.length > 0) {
    items.push({
      question: `When does night Choghadiya start in ${city.name} today?`,
      answer: `Night Choghadiya in ${city.name} on ${date} begins at ${formatCivilClock(night[0].start)} (${limbLabel("choghadiya", night[0].name)}) and ends at ${formatCivilClock(night[night.length - 1].end)}.`,
    });
  }

  return items;
}
