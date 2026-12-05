// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";

import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { ContinueReading } from "@/features/content/components/ContinueReading";
import { FaqList } from "@/features/content/components/FaqList";
import { PeriodNav, SignSwitcher, englishSignName } from "@/features/horoscope/HoroscopeNav";
import { getSignGuide } from "@/features/horoscope/signGuideContent";
import { horoscopePath, signProfilePath } from "@/features/horoscope/paths";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { PageAd } from "@/shared/components/PageAd";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
} from "@/lib/seo/jsonld";
import { todayUtcDate } from "@/features/sky/lib/today";

function continueReadingLinks(slug: TropicalSignSlug, name: string) {
  return [
    { href: horoscopePath(slug), label: `${name} horoscope today` },
    { href: horoscopePath(slug, "weekly"), label: `${name} weekly horoscope` },
    { href: horoscopePath(slug, "monthly"), label: `${name} monthly horoscope` },
    { href: "/astrology/compatibility", label: "Compatibility hub" },
    { href: "/astrology/moon-sign-calculator", label: "Moon sign calculator" },
    { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
  ];
}

/** Evergreen sign guide from data/signs markdown. */
export async function SignProfileView({ slug }: { slug: TropicalSignSlug }) {
  const guide = getSignGuide(slug);
  const name = englishSignName(slug);
  const profile = SIGN_PROFILES[slug];
  const path = signProfilePath(slug);
  const url = pageUrl(path);

  const body = await MDXRemote({
    source: guide.body,
    components: blogMdxComponents,
  });

  return (
    <main className="shell-container flex min-h-screen flex-col gap-10 py-8">
      <JsonLd
        data={jsonLdDocument([
          articleJsonLd({
            headline: guide.title,
            description: guide.description,
            url,
            datePublished: todayUtcDate(),
          }),
          breadcrumbListJsonLd([
            { name: "Inner Light", path: "/" },
            { name: "Horoscope", path: "/astrology/horoscope" },
            { name: name, path: horoscopePath(slug) },
            { name: "Sign guide", path },
          ]),
          faqPageJsonLd(guide.faqs),
        ])}
      />
      <header className="w-full">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          <Link href="/astrology/horoscope" className="hover:text-on-surface">
            Horoscope
          </Link>
          <span className="text-outline"> / </span>
          <Link href={horoscopePath(slug)} className="hover:text-on-surface">
            {name}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{guide.title}</h1>
        <AuthorByline className="mt-3" />
        <SignSwitcher slug={slug} />
        <p className="mt-4 text-body-md text-on-surface-variant">{guide.description}</p>
        <p className="mt-3 text-body-md text-on-surface-variant">
          {name} is commonly listed as {profile.dates}. Element {profile.element},{" "}
          {profile.modality}, ruled by {profile.ruler}. For an exact Sun sign from a birth date, use
          the{" "}
          <Link href="/astrology/sun-sign-calculator" className="text-primary hover:text-primary-container">
            Sun sign calculator
          </Link>
          .
        </p>
      </header>

      <PeriodNav slug={slug} current="today" />

      <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Dates</dt>
          <dd className="mt-1 text-body-md text-on-surface">{profile.dates}</dd>
        </div>
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Element</dt>
          <dd className="mt-1 text-body-md text-on-surface">{profile.element}</dd>
        </div>
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Modality</dt>
          <dd className="mt-1 text-body-md text-on-surface">{profile.modality}</dd>
        </div>
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Ruler</dt>
          <dd className="mt-1 text-body-md text-on-surface">{profile.ruler}</dd>
        </div>
      </dl>

      <article className="prose">{body}</article>

      <PageAd slot="upper" />

      <FaqList items={guide.faqs} />

      <PageAd slot="middle" />
      <PageAd slot="lower" />

      <ContinueReading
        title="Continue reading"
        links={continueReadingLinks(slug, name)}
        page="horoscope"
      />
    </main>
  );
}
