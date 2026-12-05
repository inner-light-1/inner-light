// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { ContinueReading } from "@/features/content/components/ContinueReading";
import { Divider } from "@/features/content/components/Divider";
import { PageAnswerLead } from "@/features/content/components/PageAnswerLead";
import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import { compatibilityPath } from "@/features/daily/pairs";
import { TROPICAL_SIGN_SLUGS, type TropicalSignSlug } from "@/features/daily/signSlugs";
import { solarAspect } from "@/features/daily/solarAspect";
import { formatUpdatedLabel, type HoroscopePeriod } from "@/features/horoscope/dates";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { GuideLinks, englishSignName } from "@/features/horoscope/HoroscopeNav";
import { horoscopePath } from "@/features/horoscope/paths";
import type { LoadedReading } from "@/features/horoscope/loadReading";
import { SkyTiedDailyBody, skyTiedPageH1 } from "@/features/horoscope/SkyTiedDailyBody";
import { SkyTiedMonthlyBody, SkyTiedWeeklyBody } from "@/features/horoscope/SkyTiedPeriodBody";
import { MercuryScorpioBanner } from "@/features/horoscope/MercuryScorpioBanner";
import { HOROSCOPE_RELATED } from "@/features/learn/related";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { PageAd } from "@/shared/components/PageAd";
import { PendingNavLink } from "@/shared/components/PendingNavLink";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { articleJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";
import { answerLeadFromReading, formatHoroscopeDayLabel } from "@/lib/horoscope/dateLabel";
import { todayUtcDate } from "@/features/sky/lib/today";

type ReadingViewProps = {
  slug: TropicalSignSlug;
  period: HoroscopePeriod;
  loaded: LoadedReading;
};

function CompatibilityGrid({ slug, name }: { slug: TropicalSignSlug; name: string }) {
  return (
    <section className="rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-6 shadow-sm">
      <div className="max-w-4xl">
        <h2 className="font-serif text-headline-md tracking-tight text-on-surface">
          {name} compatibility
        </h2>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-label-sm sm:grid-cols-3 lg:grid-cols-4">
        {TROPICAL_SIGN_SLUGS.map((other) => {
          const asp = solarAspect(slug, other);
          return (
            <PendingNavLink
              key={other}
              href={compatibilityPath(slug, other)}
              showInlineLoader={false}
              className="flex items-center justify-between rounded border border-outline-variant/50 bg-surface p-2.5 transition-colors hover:bg-surface-container"
            >
              <span className="font-medium text-on-surface">
                {name} & {englishSignName(other)}
              </span>
              <span className="text-primary">{asp.name}</span>
            </PendingNavLink>
          );
        })}
      </div>
    </section>
  );
}

function headingFor(period: HoroscopePeriod): string {
  if (period === "yesterday") return "Yesterday horoscope";
  if (period === "tomorrow") return "Tomorrow horoscope";
  if (period === "weekly") return "This week horoscope";
  if (period === "monthly") return "This month horoscope";
  return "Today horoscope";
}

function pageH1(name: string, period: HoroscopePeriod): string {
  if (period === "yesterday") return `${name} horoscope for yesterday`;
  if (period === "tomorrow") return `${name} horoscope for tomorrow`;
  if (period === "weekly") return `${name} weekly horoscope`;
  if (period === "monthly") return `${name} monthly horoscope`;
  return `${name} horoscope`;
}

function isDailyPeriod(period: HoroscopePeriod): period is "yesterday" | "today" | "tomorrow" {
  return period === "yesterday" || period === "today" || period === "tomorrow";
}

function datePill(loaded: LoadedReading): string {
  if (loaded.mode === "daily") return formatHoroscopeDayLabel(loaded.reading.date);
  if (loaded.mode === "weekly") return loaded.reading.weekLabel;
  return loaded.reading.monthLabel;
}

function breadcrumbDate(loaded: LoadedReading): string {
  if (loaded.mode === "daily") return formatHoroscopeDayLabel(loaded.reading.date);
  if (loaded.mode === "weekly") return loaded.reading.weekLabel;
  return loaded.reading.monthLabel;
}

function jsonLdDate(loaded: LoadedReading): string {
  if (loaded.mode === "daily") return loaded.reading.date;
  if (loaded.mode === "weekly") return loaded.reading.weekDates[0] ?? loaded.reading.weekLabel;
  return `${loaded.reading.monthKey}-01`;
}

function metaDescription(loaded: LoadedReading, period: HoroscopePeriod, name: string): string {
  if (loaded.mode === "daily") {
    return loaded.reading.introFromP1;
  }
  if (loaded.mode === "weekly") {
    return `${headingFor(period)} for ${name}: ${loaded.reading.themeHeadline}. ${loaded.reading.intro.slice(0, 120)}`;
  }
  const first = loaded.reading.sunBlocks[0];
  return `${headingFor(period)} for ${name}: ${first?.headline ?? loaded.reading.themeHeadline}. ${(first?.text ?? "").slice(0, 120)}`;
}

/** Body-only reading. Shell (header, sign strip, tabs) lives in [sign]/layout.tsx. */
export function HoroscopeReadingView({ slug, period, loaded }: ReadingViewProps) {
  const name = englishSignName(slug);
  const profile = SIGN_PROFILES[slug];
  const dailyMode = loaded.mode === "daily" && isDailyPeriod(period);
  const weeklyMode = loaded.mode === "weekly" && period === "weekly";
  const monthlyMode = loaded.mode === "monthly" && period === "monthly";
  const pill = datePill(loaded);
  const dateLabel = breadcrumbDate(loaded);
  const url = pageUrl(horoscopePath(slug, period === "today" ? undefined : period));
  const headline = dailyMode
    ? skyTiedPageH1(loaded.reading.signSlug, loaded.reading.date, period)
    : `${name} horoscope - ${dateLabel}`;
  const description = metaDescription(loaded, period, name);
  const published = jsonLdDate(loaded);
  const updated = loaded.mode === "daily" ? loaded.reading.date : todayUtcDate();
  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline,
      description,
      url,
      datePublished: published,
      dateModified: updated,
    }),
  ]);

  const h1 = dailyMode
    ? skyTiedPageH1(loaded.reading.signSlug, loaded.reading.date, period)
    : pageH1(name, period);

  return (
    <>
      <JsonLd data={jsonLd} />

      <header className="max-w-4xl">
        <nav
          aria-label="Reading date"
          className="mb-2 flex flex-wrap items-center gap-1 font-mono text-label-sm uppercase text-on-surface-variant"
        >
          <Link href="/astrology/horoscope" prefetch className="hover:text-primary">
            Horoscope
          </Link>
          <span className="text-outline">/</span>
          <span>{dateLabel}</span>
          <span className="text-outline">/</span>
          <span className="font-semibold text-primary">{name}</span>
        </nav>
        <div className="mb-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <h1 className="font-serif text-display-lg tracking-tight text-on-surface">{h1}</h1>
          <span className="self-start rounded bg-surface-container px-2 py-1 font-mono text-label-sm text-on-surface-variant sm:self-auto">
            {pill}
          </span>
        </div>
        {dailyMode ? (
          <PageAnswerLead
            answer={answerLeadFromReading(loaded.reading.headline, loaded.reading.paragraph)}
            updated={updated}
            related={HOROSCOPE_RELATED.slice(0, 5).map((item) => ({
              href: item.href,
              label: item.label,
            }))}
          />
        ) : (
          <>
            <AuthorByline className="mt-2" />
            <p className="mt-1 font-mono text-label-sm text-on-surface-variant">
              Updated <time dateTime={updated}>{formatUpdatedLabel(updated)}</time>
            </p>
          </>
        )}
        <p className="sr-only">
          {profile.element} sign {name}
        </p>
      </header>

      {dailyMode ? (
        <>
          <MercuryScorpioBanner date={loaded.reading.date} />
          <SkyTiedDailyBody reading={loaded.reading} period={period} />
          <CompatibilityGrid slug={slug} name={name} />
          <NewsletterBox />
          <Divider label="Astrological library" />
          <PageAd slot="lower" />
          <ContinueReading links={HOROSCOPE_RELATED} page="horoscope" />
        </>
      ) : weeklyMode && loaded.mode === "weekly" ? (
        <>
          <SkyTiedWeeklyBody reading={loaded.reading} />
          <PageAd slot="middle" />
          <GuideLinks slug={slug} />
          <CompatibilityGrid slug={slug} name={name} />
          <NewsletterBox />
          <Divider label="Astrological library" />
          <PageAd slot="lower" />
          <ContinueReading links={HOROSCOPE_RELATED} page="horoscope" />
        </>
      ) : monthlyMode && loaded.mode === "monthly" ? (
        <>
          <SkyTiedMonthlyBody reading={loaded.reading} />
          <PageAd slot="middle" />
          <GuideLinks slug={slug} />
          <CompatibilityGrid slug={slug} name={name} />
          <NewsletterBox />
          <Divider label="Astrological library" />
          <PageAd slot="lower" />
          <ContinueReading links={HOROSCOPE_RELATED} page="horoscope" />
        </>
      ) : null}
    </>
  );
}
