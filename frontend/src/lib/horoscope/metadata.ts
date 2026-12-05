// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ComposedReading } from "@/lib/horoscope/types";
import { firstSentence, formatHoroscopeDayLabel } from "@/lib/horoscope/dateLabel";
import { titleCaseSign } from "@/lib/horoscope/houseMath";
import type { HoroscopeSignSlug } from "@/lib/horoscope/types";
import { fitTitle } from "@/lib/seo/fitTitle";

type DayWord = "Today" | "Yesterday" | "Tomorrow";

export function dayWordForPeriod(period: "yesterday" | "today" | "tomorrow"): DayWord {
  if (period === "yesterday") return "Yesterday";
  if (period === "tomorrow") return "Tomorrow";
  return "Today";
}

/** Title under usual length limits when headline is short. */
export function skyTiedHoroscopeTitle(
  signSlug: HoroscopeSignSlug,
  date: string,
  headline: string,
  period: "yesterday" | "today" | "tomorrow" = "today",
): string {
  const sign = titleCaseSign(signSlug);
  const day = dayWordForPeriod(period);
  const label = formatHoroscopeDayLabel(date);
  // Absolute-ready string: keep sign + Horoscope keyword; fit to 60 without brand suffix.
  return fitTitle(`${sign} Horoscope ${day}, ${label}: ${headline}`);
}

export function skyTiedHoroscopeDescription(paragraph: string): string {
  const lead = firstSentence(paragraph);
  const suffix = " Updated daily from the real position of the Moon.";
  const full = `${lead}${suffix}`;
  if (full.length <= 160) return full;
  const budget = 160 - suffix.length;
  return `${lead.slice(0, Math.max(0, budget - 1)).trimEnd()}…${suffix}`;
}

export function skyTiedMetaFromReading(
  reading: ComposedReading,
  period: "yesterday" | "today" | "tomorrow" = "today",
): { title: { absolute: string }; description: string } {
  return {
    title: {
      absolute: skyTiedHoroscopeTitle(reading.signSlug, reading.date, reading.headline, period),
    },
    description: skyTiedHoroscopeDescription(reading.paragraph),
  };
}
