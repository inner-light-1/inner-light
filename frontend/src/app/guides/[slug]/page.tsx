// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { FestivalGuideView } from "@/features/guides/components/FestivalGuideView";
import {
  FESTIVAL_GUIDES_2026,
  getFestivalGuide,
} from "@/features/guides/content/festivals2026";
import { getFestivalArticle } from "@/features/guides/content/festivalArticleContent";
import {
  isRedirectedGuide,
  redirectedGuideDestination,
} from "@/features/guides/content/redirectedGuides";
import { isRemovedGuide } from "@/features/guides/content/removedGuides";
import { getMoonSightingGuide } from "@/features/guides/content/moonSighting";
import { pageMetadata } from "@/lib/seo/pageMetadata";

type FestivalSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return FESTIVAL_GUIDES_2026.filter(
    (guide) => !isRemovedGuide(guide.slug) && !isRedirectedGuide(guide.slug),
  ).map((guide) => ({
    slug: guide.slug,
  }));
}

export async function generateMetadata({ params: paramsPromise }: FestivalSlugPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  if (isRemovedGuide(params.slug)) {
    return pageMetadata({
      title: "Festival guides",
      description: "Festival guides on Inner Light.",
      canonical: "/festivals",
      noindex: true,
    });
  }
  if (isRedirectedGuide(params.slug)) {
    const destination = redirectedGuideDestination(params.slug) ?? "/festivals";
    return pageMetadata({
      title: "Festival guides",
      description: "Festival guides on Inner Light.",
      canonical: destination,
      noindex: true,
    });
  }
  const guide = getFestivalGuide(params.slug);
  if (!guide) return {};
  const article = getFestivalArticle(guide.slug);
  // Document title stays on guide.metadataTitle (matches live SEO). Article
  // title is for on-page H1 only via FestivalGuideView.
  return pageMetadata({
    title: { absolute: guide.metadataTitle },
    description: article?.description ?? guide.metadataDescription,
    canonical: `/guides/${guide.slug}`,
    ogType: "article",
  });
}

export default async function FestivalGuideSlugPage({ params: paramsPromise }: FestivalSlugPageProps) {
  const params = await paramsPromise;
  if (isRemovedGuide(params.slug)) {
    permanentRedirect("/festivals");
  }
  if (isRedirectedGuide(params.slug)) {
    permanentRedirect(redirectedGuideDestination(params.slug) ?? "/festivals");
  }
  if (getMoonSightingGuide(params.slug)) notFound();
  const guide = getFestivalGuide(params.slug);
  if (!guide) notFound();
  return <FestivalGuideView guide={guide} />;
}
