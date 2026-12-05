// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { useId, useMemo, type ReactNode } from "react";

import type { RelatedLink } from "@/features/content/components/RelatedLinks";
import { FaqList } from "@/features/content/components/FaqList";
import { TocHighlight } from "@/features/content/components/TocHighlight";
import { formatBlogDate } from "@/features/blog/formatDate";
import { CREATE_CHART_HREF } from "@/features/marketing/lib/nav";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { PageAd } from "@/shared/components/PageAd";
import { PendingNavLink } from "@/shared/components/PendingNavLink";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  type FaqItem,
} from "@/lib/seo/jsonld";

export type ArticleLayoutProps = {
  title: string;
  description: string;
  /** 40-60 word direct answer shown in the answer box. */
  answer: string;
  /** ISO date YYYY-MM-DD - visible Updated line. */
  updated: string;
  published: string;
  slug: string;
  pathPrefix?: "/blog" | "/learn";
  inShort?: string[];
  faqs?: FaqItem[];
  related?: RelatedLink[];
  children: ReactNode;
  /** Optional heading ids for TOC - when omitted, TOC is hidden. */
  toc?: { id: string; label: string }[];
  category?: string;
  readingMinutes?: number;
};

function formatVisibleDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return formatBlogDate(iso);
}

function TocNav({
  toc,
  titleId,
}: {
  toc: { id: string; label: string }[];
  titleId?: string;
}) {
  return (
    <nav className="toc" aria-labelledby={titleId}>
      <div className="mb-4 flex items-center justify-between pb-3">
        <p className="toc__title" id={titleId} style={{ marginBottom: 0 }}>
          Contents
        </p>
        <span className="toc__count">{toc.length} sections</span>
      </div>
      <ol>
        {toc.map((item, index) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>
              {index + 1}. {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function AmbientGlyph() {
  return (
    <div className="article-ambient" aria-hidden>
      <svg className="h-80 w-80 fill-current" viewBox="0 0 100 100">
        <circle cx="50" cy="50" fill="none" r="44" stroke="currentColor" strokeWidth="1.5" />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="32"
          stroke="currentColor"
          strokeDasharray="2 3"
          strokeWidth="1"
        />
        <path d="M50 12 L50 88 M12 50 L88 50" stroke="currentColor" strokeWidth="0.8" />
      </svg>
    </div>
  );
}

/** Shared long-form article chrome for blog, guides, learn and festival pages. */
export function ArticleLayout({
  title,
  description,
  answer,
  updated,
  published,
  slug,
  pathPrefix = "/blog",
  inShort = [],
  faqs = [],
  related = [],
  children,
  toc = [],
  category = "Journal",
  readingMinutes,
}: ArticleLayoutProps) {
  const tocId = useId();
  const url = pageUrl(`${pathPrefix}/${slug}`);
  const crumbs = useMemo(
    () => [
      { name: "Inner Light", path: "/" },
      { name: pathPrefix === "/blog" ? "Blog" : "Guides", path: pathPrefix },
      { name: title, path: `${pathPrefix}/${slug}` },
    ],
    [pathPrefix, slug, title],
  );

  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: title,
      description,
      url,
      datePublished: published,
      dateModified: updated,
      type: pathPrefix === "/blog" ? "BlogPosting" : "Article",
    }),
    breadcrumbListJsonLd(crumbs),
    ...(faqs.length ? [faqPageJsonLd(faqs)] : []),
  ]);

  return (
    <main className="min-h-screen w-full bg-surface">
      <JsonLd data={jsonLd} />
      <TocHighlight />
      <div className="article-shell">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 font-label-data text-label-data text-ink-muted"
        >
          {crumbs.map((crumb, index) => (
            <span key={crumb.path} className="inline-flex items-center gap-2">
              {index > 0 ? <span aria-hidden>/</span> : null}
              {index < crumbs.length - 1 ? (
                <Link href={crumb.path} className="transition-colors hover:text-primary">
                  {crumb.name}
                </Link>
              ) : (
                <span className="text-ink-secondary">{crumb.name}</span>
              )}
            </span>
          ))}
        </nav>

        <header className="article-header">
          <div className="relative z-[1] space-y-5">
            <span className="article-chip">{category}</span>
            <h1>{title}</h1>
            <p>{description}</p>
            <p className="article-meta flex flex-wrap items-center gap-x-2 gap-y-1">
              <AuthorByline className="normal-case tracking-normal" />
              <span aria-hidden>·</span>
              <span>
                Published <time dateTime={published}>{formatVisibleDate(published)}</time>
                {updated !== published ? (
                  <>
                    {" · Updated "}
                    <time dateTime={updated}>{formatVisibleDate(updated)}</time>
                  </>
                ) : null}
                {readingMinutes ? ` · ${readingMinutes} min read` : ""}
              </span>
            </p>
          </div>
          <AmbientGlyph />
        </header>

        <aside className="quick-answer">
          <div className="quick-answer__label">Quick answer</div>
          <p>{answer}</p>
        </aside>

        <div className="article-layout">
          <div className="article-main">
            {toc.length > 0 ? (
              <div className="article-toc-mobile">
                <TocNav toc={toc} titleId={tocId} />
              </div>
            ) : null}

            <PageAd slot="upper" />

            {inShort.length > 0 ? (
              <section className="mb-8">
                <h2 className="font-headline-lg text-headline-lg text-ink-primary">In short</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 font-body-md text-body-md text-ink-secondary marker:text-primary">
                  {inShort.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            <article className="prose">{children}</article>

            <PageAd slot="middle" />

            <div className="il-card relative mt-10 overflow-hidden rounded-xl p-8 shadow-card sm:p-10">
              <div className="max-w-xl space-y-4">
                <span className="font-label-caps text-label-caps font-semibold uppercase tracking-widest text-primary">
                  Get your chart
                </span>
                <h3 className="font-headline-lg text-headline-lg text-ink-primary">
                  Calculate your Vedic Birth Chart (Kundli)
                </h3>
                <p className="font-body-md text-body-md text-ink-secondary">
                  Enter a birth date, time, and place for a chart calculated with the Swiss Ephemeris.
                </p>
                <PendingNavLink
                  href={CREATE_CHART_HREF}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-6 py-3 font-body-md text-body-md font-medium text-on-primary"
                >
                  Open Vedic Birth Chart (Kundli)
                </PendingNavLink>
              </div>
            </div>

            {faqs.length > 0 ? <FaqList items={faqs} /> : null}

            {related.length > 0 ? (
              <section aria-label="Related articles" className="mt-10 space-y-6 pt-4">
                <h2 className="font-label-caps text-label-caps uppercase tracking-wider text-ink-muted">
                  Related
                </h2>
                <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {related.slice(0, 3).map((item) => (
                    <li key={item.href}>
                      <PendingNavLink
                        href={item.href}
                        showInlineLoader={false}
                        className="il-card flex h-full flex-col justify-between rounded-xl p-6 text-ink-primary no-underline shadow-card transition-shadow hover:shadow-card-hover"
                      >
                        <span className="font-headline-md text-[1.25rem] leading-snug">
                          {item.label}
                        </span>
                      </PendingNavLink>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <PageAd slot="lower" />
            <NewsletterBox />
          </div>

          <aside className="article-aside">
            {toc.length > 0 ? <TocNav toc={toc} /> : null}
            <div className="cta-card">
              <strong>Get your chart</strong>
              <p>Enter a birth date, time, and place. Calculated with the Swiss Ephemeris.</p>
              <PendingNavLink href={CREATE_CHART_HREF} showInlineLoader={false}>
                Calculate my chart
              </PendingNavLink>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
