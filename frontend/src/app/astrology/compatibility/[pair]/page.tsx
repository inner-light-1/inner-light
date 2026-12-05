// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { CompatibilityView } from "@/features/daily/CompatibilityView";
import { compatibilityPairs, parseCompatibilityParam } from "@/features/daily/pairs";
import { getPairReading, pairPageTitle } from "@/features/daily/pairsData";
import {
  isTropicalSignSlug,
  signKeyFromTropicalSlug,
  tropicalSignIndex,
} from "@/features/daily/signSlugs";
import { SIGNS } from "@/shared/i18n/labels";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { pageMetadata } from "@/lib/seo/pageMetadata";

type CompatibilityPairPageProps = {
  params: Promise<{ pair: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return compatibilityPairs().map((item) => ({ pair: item.param }));
}

function resolveCanonicalPair(raw: string) {
  const match = /^([a-z]+)-([a-z]+)$/.exec(raw);
  if (!match) return null;
  const left = match[1];
  const right = match[2];
  if (!isTropicalSignSlug(left) || !isTropicalSignSlug(right)) return null;
  if (tropicalSignIndex(left) > tropicalSignIndex(right)) {
    return { redirectTo: `${right}-${left}` as const };
  }
  const pair = parseCompatibilityParam(`${left}-${right}`);
  if (!pair) return null;
  return { pair };
}

export async function generateMetadata({ params: paramsPromise }: CompatibilityPairPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const resolved = resolveCanonicalPair(params.pair);
  if (!resolved || "redirectTo" in resolved) return {};
  const { pair } = resolved;
  const a = signKeyFromTropicalSlug(pair.a);
  const b = signKeyFromTropicalSlug(pair.b);
  if (!a || !b) return {};
  const aName = SIGNS[a].english;
  const bName = SIGNS[b].english;
  const reading = getPairReading(pair.param);
  const title = reading
    ? pairPageTitle(aName, bName, reading.headline)
    : `${aName} and ${bName} compatibility`;
  const canonical = `/astrology/compatibility/${pair.param}`;
  return pageMetadata({
    title: { absolute: title },
    description: reading?.summary ?? `How ${aName} and ${bName} match in love.`,
    canonical,
    ogType: "article",
    noindex: !shouldIndex(canonical),
  });
}

export default async function CompatibilityPairPage({ params: paramsPromise }: CompatibilityPairPageProps) {
  const params = await paramsPromise;
  const resolved = resolveCanonicalPair(params.pair);
  if (!resolved) notFound();
  if ("redirectTo" in resolved) {
    permanentRedirect(`/astrology/compatibility/${resolved.redirectTo}`);
  }
  const { pair } = resolved;
  const signA = signKeyFromTropicalSlug(pair.a);
  const signB = signKeyFromTropicalSlug(pair.b);
  if (!signA || !signB) notFound();
  return <CompatibilityView pair={pair} signA={signA} signB={signB} />;
}
