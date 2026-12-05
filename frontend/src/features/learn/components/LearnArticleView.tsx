import Link from "next/link";
import type { ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

import { ChartWheelDiagram } from "@/features/content/components/diagrams/ChartWheelDiagram";
import { KundliD1Diagram } from "@/features/content/components/diagrams/KundliD1Diagram";
import { PanchangLimbsDiagram } from "@/features/content/components/diagrams/PanchangLimbsDiagram";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { PageAd } from "@/shared/components/PageAd";
import type { LearnArticle } from "@/features/learn/types";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  type FaqItem,
} from "@/lib/seo/jsonld";

const PUBLISHED = "2026-09-13";

const ARTICLE_DIAGRAM: Record<string, ReactNode> = {
  kundli: <KundliD1Diagram />,
  "natal-chart": <ChartWheelDiagram />,
  panchang: <PanchangLimbsDiagram />,
};

type LearnArticleViewProps = {
  article: LearnArticle;
  /** FAQs rendered by `children` that belong in this page’s single FAQPage node. */
  extraFaqs?: FaqItem[];
  /** Appended after the article’s related links (e.g. recovery-core enrichment). */
  children?: ReactNode;
};

export async function LearnArticleView({ article, extraFaqs = [], children }: LearnArticleViewProps) {
  const url = pageUrl(`/learn/${article.slug}`);
  const diagram = ARTICLE_DIAGRAM[article.slug];
  const faqForJsonLd = [...article.faqs, ...extraFaqs];
  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: article.title,
      description: article.description,
      url,
      datePublished: PUBLISHED,
    }),
    breadcrumbListJsonLd([
      { name: "Inner Light", path: "/" },
      { name: "Guides", path: "/learn" },
      { name: article.title, path: `/learn/${article.slug}` },
    ]),
    ...(faqForJsonLd.length ? [faqPageJsonLd(faqForJsonLd)] : []),
  ]);

  const markdownBody = article.markdownBody
    ? await MDXRemote({
        source: article.markdownBody,
        components: blogMdxComponents,
        options: {
          mdxOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      })
    : null;

  return (
    <main className="shell-container flex min-h-screen flex-col gap-10 overflow-x-clip py-8">
      <JsonLd data={jsonLd} />
      <header>
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          <Link href="/learn" className="hover:text-on-surface">
            Guides
          </Link>
          <span className="text-outline"> / </span>
          {article.kicker}
        </p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{article.title}</h1>
        <AuthorByline className="mt-3" />
        <p className="mt-4 text-body-md leading-relaxed text-on-surface-variant">
          {article.description}
        </p>
      </header>
      <PageAd slot="upper" />
      {diagram}
      {markdownBody ? (
        <article className="prose learn-md">{markdownBody}</article>
      ) : (
        <EditorialSections sections={article.sections} />
      )}
      <PageAd slot="middle" />
      {article.faqs.length ? (
        <FaqList heading="Frequently asked questions" items={article.faqs} />
      ) : null}
      <PageAd slot="lower" />
      <RelatedLinks links={article.related} />
      {children}
    </main>
  );
}
