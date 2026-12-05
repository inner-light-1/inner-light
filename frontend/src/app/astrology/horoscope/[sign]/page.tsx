// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  TROPICAL_SIGN_SLUGS,
  isTropicalSignSlug,
  signKeyFromTropicalSlug,
} from "@/features/daily/signSlugs";
import { HoroscopeReadingView } from "@/features/horoscope/HoroscopeReadingView";
import { loadComposedDaily, loadHoroscopeReading } from "@/features/horoscope/loadReading";
import { dayHoroscopeMeta } from "@/features/horoscope/metadata";
import { skyTiedMetaFromReading } from "@/lib/horoscope/metadata";
import { horoscopeFallbackMetadata } from "@/lib/seo/fallbackMetadata";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { renderIsrPage } from "@/shared/api/isrPage";
import { SIGNS } from "@/shared/i18n/labels";

type HoroscopeSignPageProps = {
  params: Promise<{ sign: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return TROPICAL_SIGN_SLUGS.map((sign) => ({ sign }));
}

export async function generateMetadata({ params: paramsPromise }: HoroscopeSignPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign)) return horoscopeFallbackMetadata();
  const key = signKeyFromTropicalSlug(params.sign);
  if (!key) return horoscopeFallbackMetadata();

  const composed = await loadComposedDaily(params.sign, "today");
  if (composed) {
    const meta = skyTiedMetaFromReading(composed, "today");
    return pageMetadata({
      title: meta.title,
      description: meta.description,
      canonical: `/astrology/horoscope/${params.sign}`,
      ogType: "article",
      includePortraitOg: true,
    });
  }

  const name = SIGNS[key].english;
  const fallback = dayHoroscopeMeta(name, "today");
  return pageMetadata({
    title: fallback.title,
    description: fallback.description,
    canonical: `/astrology/horoscope/${params.sign}`,
    includePortraitOg: true,
    ogType: "article",
  });
}

export default async function HoroscopeSignPage({ params: paramsPromise }: HoroscopeSignPageProps) {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign)) notFound();
  const sign = params.sign;
  return renderIsrPage(async () => {
    const loaded = await loadHoroscopeReading(sign, "today");
    return <HoroscopeReadingView slug={sign} period="today" loaded={loaded} />;
  });
}
