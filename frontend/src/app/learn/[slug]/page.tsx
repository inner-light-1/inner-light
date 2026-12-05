import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { getCoreEnrichment } from "@/features/content/recoveryEnrichment/registry";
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
  const enrichment = getCoreEnrichment(`/learn/${article.slug}`);
  return (
    <LearnArticleView article={article} extraFaqs={enrichment?.faqs}>
      {enrichment ? <CoreEnrichment content={enrichment} faqJsonLd={false} /> : null}
    </LearnArticleView>
  );
}
