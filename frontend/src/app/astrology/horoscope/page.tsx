// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { PageFaq } from "@/features/content/components/PageFaq";
import { HOROSCOPE_FAQS } from "@/features/content/lib/toolFaqs";
import { HoroscopeIndexView } from "@/features/horoscope/HoroscopeIndexView";
import { todayUtcDate } from "@/features/sky/lib/today";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Today's Daily Horoscope for All 12 Signs",
    description:
      "Read today’s daily horoscope for every tropical sign, plus yesterday, tomorrow, weekly, and monthly readings in plain language.",
    canonical: "/astrology/horoscope",
  });
}

export default async function HoroscopeIndexPage() {
  return (
    <>
      <HoroscopeIndexView date={todayUtcDate()} />
      <div className="mx-auto max-w-6xl px-4 pb-10">
        <PageFaq items={HOROSCOPE_FAQS} />
      </div>
    </>
  );
}
