// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";

import { TermLabel } from "@/shared/components/TermLabel";

import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { AddToCalendarButton } from "@/features/guides/components/AddToCalendarButton";
import { FestivalCityTimings } from "@/features/guides/components/FestivalCityTimings";
import type { FestivalGuide } from "@/features/guides/content/festivals2026";
import { festivalGuideHref } from "@/features/guides/content/festivals2026";
import { getFestivalArticle } from "@/features/guides/content/festivalArticleContent";
import {
  buildFestivalCalendar,
  festivalCountdownLabel,
  festivalGuidesInSameMonth,
  guideSoughtInstant,
  neighboringFestivalGuides,
  timingFocusIcon,
} from "@/features/guides/lib/festivalMoment";
import { loadFestivalCityTimings } from "@/features/guides/lib/loadFestivalCityTimings";
import {
  PUBLISHED_FESTIVAL_CITIES,
  observeFestivalCivilDate,
  pradoshClockPair,
  publishedCityLabel,
} from "@/features/guides/lib/observeFestivalCivilDate";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { MarkGlyph, MarkIcon } from "@/features/discovery/Discovery";
import { FESTIVAL_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import { pairedAlmanacHref } from "@/features/panchang/lib/cityAlmanacDate";
import { formatCivilClock, formatIsoDate } from "@/features/panchang/lib/civilTime";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  faqPageJsonLd,
  festivalEventJsonLd,
  jsonLdDocument,
  pageUrl,
} from "@/lib/seo/jsonld";

type FestivalGuideViewProps = {
  guide: FestivalGuide;
};

export async function FestivalGuideView({ guide }: FestivalGuideViewProps) {
  const cityTimings = await loadFestivalCityTimings(guide);
  const article = getFestivalArticle(guide.slug);
  const today = todayInKolkata();
  const place = { date: guide.date, city: guide.city, country: guide.country };
  const panchangDayHref = pairedAlmanacHref("panchang", place, today);
  const choghadiyaDayHref = pairedAlmanacHref("choghadiya", place, today);
  const countdown = festivalCountdownLabel(guide);
  const calendar = buildFestivalCalendar(guide);
  const sought = guideSoughtInstant(guide);
  const { previous, next } = neighboringFestivalGuides(guide.slug);
  const sameMonth = festivalGuidesInSameMonth(guide.slug);
  const focusIcon = timingFocusIcon(guide.timingFocus);

  const headline = article?.title ?? guide.title;
  const description = article?.description ?? guide.metadataDescription;
  const path = `/guides/${guide.slug}`;
  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline,
      description,
      url: pageUrl(path),
      datePublished: "2026-09-13",
    }),
    festivalEventJsonLd({
      name: headline,
      description,
      path,
      startDate: sought?.toISOString() ?? guide.date,
      city: guide.city,
      country: guide.country,
    }),
    ...(article?.faqs.length ? [faqPageJsonLd(article.faqs)] : []),
  ]);

  const articleBody = article
    ? await MDXRemote({
        source: article.body,
        components: blogMdxComponents,
      })
    : null;

  return (
    <main className="shell-container flex min-h-screen flex-col gap-10 py-8">
      <JsonLd data={jsonLd} />

      <header className="flex flex-col gap-5">
        <div className="w-full">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            <Link href="/festivals" className="text-primary hover:text-primary-container">
              Festivals
            </Link>
            <span className="text-secondary"> / </span>
            Festival guide
          </p>
          <h1 className="mt-2 font-serif text-display-lg text-on-surface">{guide.title}</h1>
          <p className="mt-3 w-full text-body-md text-on-surface-variant">
            <TermLabel type="tithi" value={guide.tithi} mode="full" /> in {guide.city}, {guide.country}:
            the city used to confirm the date and the sought window below.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li className="flex items-start gap-3 border border-outline-variant bg-surface-container-lowest p-4">
            <MarkIcon name="calendar" size="md" />
            <div>
              <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Date</p>
              <time dateTime={guide.date} className="mt-1 block font-serif text-title-lg text-on-surface">
                {formatIsoDate(guide.date)}
              </time>
            </div>
          </li>
          <li className="flex items-start gap-3 border border-outline-variant bg-surface-container-lowest p-4">
            <MarkIcon name="moon" size="md" />
            <div>
              <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Tithi</p>
              <p className="mt-1 font-serif text-title-lg text-on-surface">{guide.tithi}</p>
            </div>
          </li>
          <li className="flex items-start gap-3 border border-outline-variant bg-surface-container-lowest p-4">
            <MarkIcon name="sparkle" size="md" />
            <div>
              <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Reference</p>
              <p className="mt-1 font-serif text-title-lg text-on-surface">
                {guide.city}, {guide.country}
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 border border-outline-variant bg-surface-container-lowest p-4">
            <MarkIcon name="clock" size="md" />
            <div>
              <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Countdown</p>
              <p className="mt-1 font-serif text-title-lg text-on-surface">{countdown}</p>
            </div>
          </li>
        </ul>

        {calendar ? (
          <AddToCalendarButton
            ics={calendar.ics}
            filename={calendar.filename}
            googleUrl={calendar.googleUrl}
          />
        ) : null}
      </header>

      <PageAd slot="upper" />

      <section className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-6">
        <div className="flex items-start gap-3">
          <MarkIcon name={focusIcon} size="lg" />
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Sought window</p>
            <h2 className="mt-1 font-serif text-headline-md text-on-surface">{guide.muhuratHeading}</h2>
          </div>
        </div>
        <p className="text-body-md text-on-surface-variant">{guide.soughtWindow}</p>
        <dl className="mt-1 grid grid-cols-1 gap-3 md:grid-cols-3">
          <TimingFact
            icon="sunrise"
            label={`${guide.city} sunrise`}
            value={formatCivilClock(guide.sunrise)}
          />
          <TimingFact
            icon="sunset"
            label={`${guide.city} sunset`}
            value={formatCivilClock(guide.sunset)}
          />
          <TimingFact
            icon="moon"
            label={`${guide.city} moonrise`}
            value={formatCivilClock(guide.moonrise)}
          />
        </dl>
        {guide.nextSunrise ? (
          <p className="flex items-center gap-2 text-body-sm text-on-surface-variant">
            <MarkGlyph name="sunrise" size="sm" />
            Next sunrise in {guide.city}: {formatCivilClock(guide.nextSunrise)}
          </p>
        ) : null}
        {guide.tithiEndsAt ? (
          <p className="flex items-center gap-2 text-body-sm text-on-surface-variant">
            <MarkGlyph name="moon" size="sm" />
            This tithi ends at {formatCivilClock(guide.tithiEndsAt)} in {guide.city}
          </p>
        ) : null}
      </section>

      {guide.slug === "dhanteras" ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-serif text-headline-md text-on-surface">Pradosh Kaal by city</h2>
          <p className="w-full text-body-md text-on-surface-variant">
            Each row uses the sunset for that city. Pradosh Kaal is 2 hours 24 minutes, three
            muhurtas of 48 minutes, starting at that sunset. The dates and clocks are the same ones
            used in the Dhanteras and Diwali articles.
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-3 py-2">City</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Sunset</th>
                  <th className="px-3 py-2">Pradosh Kaal</th>
                </tr>
              </thead>
              <tbody>
                {PUBLISHED_FESTIVAL_CITIES.map((slug) => {
                  const row = observeFestivalCivilDate("dhanteras", slug);
                  const clocks = pradoshClockPair(row);
                  return (
                    <tr key={slug} className="border-b border-outline-variant/70">
                      <td className="px-3 py-2">{publishedCityLabel(slug)}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{clocks.sunset}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">
                        {clocks.sunset} to {clocks.end}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <FestivalCityTimings date={guide.date} focus={guide.timingFocus} cities={cityTimings} />

      {articleBody ? (
        <article className="prose">{articleBody}</article>
      ) : null}

      {article?.faqs.length ? <FaqList items={article.faqs} /> : null}

      <PageAd slot="middle" />

      <section className="w-full">
        <h2 className="font-serif text-headline-md text-on-surface">About this festival</h2>
        <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
          {guide.about
            .split(/\n\n+/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean)
            .map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
        </div>
      </section>

      <section className="w-full">
        <h2 className="font-serif text-headline-sm text-on-surface">Date checked against</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {guide.sources.map((source) => (
            <li key={source.href}>
              <a
                href={source.href}
                className="inline-flex items-center gap-2 text-body-md text-primary hover:text-primary-container"
                rel="noreferrer"
                target="_blank"
              >
                <span>{source.name}</span>
                <MarkGlyph name="external" size="sm" className="text-secondary" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav
        aria-label="On this day and related tools"
        className="flex flex-col gap-2 border-t border-outline-variant pt-6 text-body-md"
      >
        <Link href={panchangDayHref} className="text-primary hover:text-primary-container">
          Panchang for {formatIsoDate(guide.date)} in {guide.city}
        </Link>
        <Link href={choghadiyaDayHref} className="text-primary hover:text-primary-container">
          Choghadiya for {formatIsoDate(guide.date)} in {guide.city}
        </Link>
        <Link href="/astrology/moon-phase" className="text-primary hover:text-primary-container">
          Moon phase
        </Link>
        <Link href="/astrology/horoscope" className="text-primary hover:text-primary-container">
          Daily horoscope
        </Link>
        <Link href="/learn/panchang" className="text-primary hover:text-primary-container">
          What is Panchang?
        </Link>
      </nav>

      <RelatedLinks
        title="More festival guides"
        links={[
          ...(previous
            ? [
                {
                  href: festivalGuideHref(previous.slug),
                  label: `Previous: ${previous.title}`,
                  description: formatIsoDate(previous.date),
                },
              ]
            : []),
          ...(next
            ? [
                {
                  href: festivalGuideHref(next.slug),
                  label: `Next: ${next.title}`,
                  description: formatIsoDate(next.date),
                },
              ]
            : []),
          ...sameMonth.map((peer) => ({
            href: festivalGuideHref(peer.slug),
            label: peer.title,
            description: formatIsoDate(peer.date),
          })),
          { href: "/festivals", label: "All festival guides" },
        ]}
      />

      <PageAd slot="lower" />
      <RelatedLinks links={FESTIVAL_RELATED} exclude={`/guides/${guide.slug}`} />
    </main>
  );
}

function TimingFact({
  icon,
  label,
  value,
}: {
  icon: "sunrise" | "sunset" | "moon";
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 border border-outline-variant bg-surface-container-low p-3">
      <MarkGlyph name={icon} size="md" className="mt-0.5 text-secondary" />
      <div>
        <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">{label}</dt>
        <dd className="mt-1 font-mono text-title-lg text-on-surface">{value}</dd>
      </div>
    </div>
  );
}
