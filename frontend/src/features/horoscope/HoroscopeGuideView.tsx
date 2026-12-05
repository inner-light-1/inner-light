// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import type { HoroscopeGuide } from "@/features/horoscope/dates";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { GuideLinks, PeriodNav, SignSwitcher, englishSignName } from "@/features/horoscope/HoroscopeNav";
import { HOROSCOPE_RELATED } from "@/features/learn/related";
import { horoscopePath } from "@/features/horoscope/paths";
import { PageAd } from "@/shared/components/PageAd";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { articleJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";
import { todayUtcDate } from "@/features/sky/lib/today";

const GUIDE_META: Record<HoroscopeGuide, { title: string; kicker: string }> = {
  personality: { title: "Personality & traits", kicker: "Evergreen" },
  friendship: { title: "Friendship", kicker: "Evergreen" },
  lifestyle: { title: "Lifestyle", kicker: "Evergreen" },
  spirituality: { title: "Spirituality", kicker: "Evergreen" },
  dates: { title: "Sign dates & traits", kicker: "Evergreen" },
};

export function HoroscopeGuideView({ slug, guide }: { slug: TropicalSignSlug; guide: HoroscopeGuide }) {
  const name = englishSignName(slug);
  const profile = SIGN_PROFILES[slug];
  const meta = GUIDE_META[guide];
  const url = pageUrl(horoscopePath(slug, guide));
  const body =
    guide === "personality"
      ? profile.personality
      : guide === "friendship"
        ? profile.friendship
        : guide === "lifestyle"
          ? profile.lifestyle
          : guide === "spirituality"
            ? profile.spirituality
            : `${name} is commonly listed as ${profile.dates}. Element ${profile.element}, ${profile.modality}, ruled by ${profile.ruler}. The Sun’s actual ingress moves a little each year.`;

  const description =
    guide === "dates"
      ? `${name} dates, element, modality, and ruler — plus a link to calculate the Sun sign for a birth date.`
      : `${meta.title} for ${name}: ${body.slice(0, 140)}`;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd
        data={jsonLdDocument([
          articleJsonLd({
            headline: `${name}: ${meta.title}`,
            description,
            url,
            datePublished: todayUtcDate(),
          }),
        ])}
      />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          <Link href="/astrology/horoscope" className="hover:text-on-surface">
            Horoscope
          </Link>
          <span className="text-outline"> / </span>
          <Link href={horoscopePath(slug)} className="hover:text-on-surface">
            {name}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{`${name}: ${meta.title.toLowerCase()}`}</h1>
        <SignSwitcher slug={slug} section={guide} />
      </header>

      <PeriodNav slug={slug} current="today" />

      <article className="max-w-3xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{meta.kicker}</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">{meta.title}</h2>
        <p className="mt-4 text-body-md text-on-surface-variant">{body}</p>
        {guide === "dates" ? (
          <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
        ) : null}
        {guide === "dates" ? (
          <p className="mt-4 text-body-md text-on-surface-variant">
            For a birth date, use the{" "}
            <Link href="/astrology/sun-sign-calculator" className="text-primary hover:text-primary-container">
              Sun Sign calculator
            </Link>
            .
          </p>
        ) : null}
      </article>

      <PageAd slot="upper" />

      <p className="max-w-3xl text-body-md text-on-surface-variant">
        Read today’s {name} horoscope on the{" "}
        <Link href={horoscopePath(slug)} className="text-primary hover:text-primary-container">
          daily page
        </Link>
        .
      </p>

      <GuideLinks slug={slug} />
      <PageAd slot="middle" />
      <PageAd slot="lower" />
      <RelatedLinks links={HOROSCOPE_RELATED} page="horoscope" />
    </main>
  );
}
