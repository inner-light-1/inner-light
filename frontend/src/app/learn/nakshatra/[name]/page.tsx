// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NakshatraGuideView } from "@/features/learn/nakshatra/NakshatraGuideView";
import {
  getNakshatraBySlug,
  nakshatraLabel,
  NAKSHATRA_PAGES,
} from "@/features/learn/nakshatra/structure";
import { PLANETS, SIGNS } from "@/shared/i18n/labels";
import { formatNakshatraSpan } from "@/features/learn/nakshatra/formatSpan";
import { pageMetadata } from "@/lib/seo/pageMetadata";

type NakshatraNamePageProps = {
  params: Promise<{ name: string }>;
};

export function generateStaticParams() {
  return NAKSHATRA_PAGES.map((item) => ({ name: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params: paramsPromise }: NakshatraNamePageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const item = getNakshatraBySlug(params.name);
  if (!item) return {};
  const label = nakshatraLabel(item.key);
  const lord = PLANETS[item.lord];
  const signNames = item.signs.map((sign) => SIGNS[sign].english).join(" and ");
  return pageMetadata({
    title: `${label.transliteration} Nakshatra`,
    description: `${label.transliteration} Nakshatra — lord ${lord.english}, spanning ${signNames} (${formatNakshatraSpan(item.startLongitude, item.endLongitude)}).`,
    canonical: `/learn/nakshatra/${item.slug}`,
    ogType: "article",
  });
}

export default async function NakshatraNamePage({ params: paramsPromise }: NakshatraNamePageProps) {
  const params = await paramsPromise;
  const item = getNakshatraBySlug(params.name);
  if (!item) notFound();
  return <NakshatraGuideView item={item} />;
}
