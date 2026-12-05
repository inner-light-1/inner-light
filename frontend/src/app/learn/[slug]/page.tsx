// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LearnArticleView } from "@/features/learn/components/LearnArticleView";
import { getLearnArticle, LEARN_ARTICLES } from "@/features/learn/catalog";
import { pageMetadata } from "@/lib/seo/pageMetadata";

type LearnSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return LEARN_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params: paramsPromise }: LearnSlugPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const article = getLearnArticle(params.slug);
  if (!article) return {};
  return pageMetadata({
    title: article.title,
    description: article.description,
    canonical: `/learn/${article.slug}`,
    ogType: "article",
  });
}

export default async function LearnSlugPage({ params: paramsPromise }: LearnSlugPageProps) {
  const params = await paramsPromise;
  const article = getLearnArticle(params.slug);
  if (!article) notFound();
  return <LearnArticleView article={article} />;
}
