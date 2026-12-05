// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TROPICAL_SIGN_SLUGS, isTropicalSignSlug } from "@/features/daily/signSlugs";
import { SignProfileView } from "@/features/horoscope/SignProfileView";
import { getSignGuide } from "@/features/horoscope/signGuideContent";
import { signProfilePath } from "@/features/horoscope/paths";
import { horoscopeFallbackMetadata } from "@/lib/seo/fallbackMetadata";
import { pageMetadata } from "@/lib/seo/pageMetadata";
type SignProfilePageProps = {
  params: Promise<{ sign: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return TROPICAL_SIGN_SLUGS.map((sign) => ({ sign }));
}

export async function generateMetadata({ params: paramsPromise }: SignProfilePageProps): Promise<Metadata> {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign)) return horoscopeFallbackMetadata();
  const guide = getSignGuide(params.sign);
  return pageMetadata({
    title: guide.title,
    description: guide.description,
    canonical: signProfilePath(params.sign),
    ogType: "article",
  });
}

export default async function SignProfilePage({ params: paramsPromise }: SignProfilePageProps) {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign)) notFound();
  return <SignProfileView slug={params.sign} />;
}
