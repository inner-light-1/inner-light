// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { ContinueReading } from "@/features/content/components/ContinueReading";
import { Divider } from "@/features/content/components/Divider";
import { MARK_ICON_SIZE } from "@/features/chart/components/AstroIcon";
import { MarkIcon } from "@/features/discovery/Discovery";
import { HoroscopeSignGrid } from "@/features/horoscope/HoroscopeSignGrid";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug } from "@/features/daily/signSlugs";
import { horoscopePath } from "@/features/horoscope/paths";
import { HOROSCOPE_RELATED } from "@/features/learn/related";
import { formatUpdatedLabel } from "@/features/horoscope/dates";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { moonPhaseFromLongitudes } from "@/features/daily/moonPhase";
import { WesternSkyFrame } from "@/features/sky/components/WesternSkyFrame";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { loadWesternSky } from "@/features/sky/lib/loadWesternSky";
import { formatSkyDate } from "@/features/sky/lib/today";
import { PageAd } from "@/shared/components/PageAd";
import { englishLabel, SIGNS } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

type HoroscopeIndexViewProps = {
  date: string;
};

export async function HoroscopeIndexView({ date }: HoroscopeIndexViewProps) {
  const sky = await loadWesternSky(date);
  const jsonLd = jsonLdDocument([
    itemListJsonLd({
      name: "Daily horoscope",
      description:
        "Twelve tropical-sign horoscopes for today, plus yesterday, tomorrow, weekly, and monthly readings.",
      url: pageUrl("/astrology/horoscope"),
      items: TROPICAL_SIGN_SLUGS.map((slug) => {
        const key = signKeyFromTropicalSlug(slug);
        return {
          name: key ? SIGNS[key].english : slug,
          url: pageUrl(horoscopePath(slug)),
        };
      }),
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      {sky.status === "ready" ? (
        <p className="text-center font-label-data text-[13px] tracking-wide text-ink-secondary">
          Sun in {englishLabel("sign", signFromSidereal(sky.sunTropical))} · Moon in{" "}
          {englishLabel("sign", signFromSidereal(sky.moonTropical))} ·{" "}
          {moonPhaseFromLongitudes(sky.sunTropical, sky.moonTropical)}
        </p>
      ) : null}

      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-label-sm uppercase tracking-widest text-outline">
            <Link href="/astrology/horoscope" className="hover:text-primary">
              Horoscopes
            </Link>
            <span className="text-outline-variant">/</span>
            <span className="font-semibold text-on-surface">{formatSkyDate(date)}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded bg-surface-container-high px-2.5 py-1 font-mono text-label-sm text-on-surface-variant">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden />
            <span>Ephemeris · noon UTC reference</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 pt-1 md:flex-row md:items-baseline md:justify-between">
          <h1 className="font-serif text-display-lg font-normal tracking-tight text-on-surface">
            Daily horoscope
          </h1>
          <span className="font-mono text-label-sm text-secondary">Tropical Sun signs</span>
        </div>
        <p className="max-w-4xl text-body-md leading-relaxed text-on-surface-variant">
          Twelve tropical Sun signs. Each daily page is a short reading for love, work, money, and
          wellbeing. Yesterday, tomorrow, weekly, and monthly live one click further. Sign traits sit
          on their own pages and are not mixed into the day.
        </p>
        <AuthorByline />
        <p className="font-mono text-label-sm text-on-surface-variant">
          Updated <time dateTime={date}>{formatUpdatedLabel(date)}</time>
        </p>
      </header>

      <section className="space-y-4 rounded-xl bg-surface-container-low p-4 shadow-sm md:p-5">
        <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
          <div className="flex items-center gap-2">
            <MarkIcon name="orbit" size={MARK_ICON_SIZE.card} />
            <h2 className="font-serif text-headline-sm text-on-surface">Celestial state today</h2>
          </div>
          <span className="font-mono text-label-sm text-outline">Live sky computation</span>
        </div>
        {sky.status === "error" ? (
          <p className="max-w-4xl text-body-md text-on-surface-variant">{sky.message}</p>
        ) : (
          <WesternSkyFrame
            date={sky.date}
            sunTropical={sky.sunTropical}
            moonTropical={sky.moonTropical}
            positions={sky.positions}
            delhi={sky.delhi}
          />
        )}
      </section>

      <PageAd slot="upper" />

      <HoroscopeSignGrid />

      <PageAd slot="middle" />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm uppercase text-outline">Observatory focus</span>
              <MarkIcon name="chart" size={MARK_ICON_SIZE.card} />
            </div>
            <h3 className="font-serif text-headline-md text-on-surface">The planetary engine</h3>
            <p className="max-w-4xl text-body-md text-on-surface-variant">
              Compute a Natal Chart or Vedic Birth Chart (Kundli) from exact date, time, and place —
              tropical or sidereal — with houses and aspects from our astronomical engine.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between pt-3">
            <span className="font-mono text-label-sm text-secondary">Natal & transit tools</span>
            <Link
              href="/astrology/birth-chart"
              className="inline-flex items-center gap-1 text-label-sm font-medium text-primary hover:text-primary-container"
            >
              Open Vedic Birth Chart (Kundli) →
            </Link>
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-5 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm uppercase text-outline">Synergy matrix</span>
              <MarkIcon name="connection" size={MARK_ICON_SIZE.card} />
            </div>
            <h3 className="font-serif text-headline-md text-on-surface">Sun-sign compatibility</h3>
            <p className="max-w-4xl text-body-md text-on-surface-variant">
              Explore all 78 solar pairings by element, modality, and geometric aspect — without
              fabricated percentage scores.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between pt-3">
            <span className="font-mono text-label-sm text-secondary">78 unique pairs</span>
            <Link
              href="/astrology/compatibility"
              className="inline-flex items-center gap-1 text-label-sm font-medium text-primary hover:text-primary-container"
            >
              Open compatibility →
            </Link>
          </div>
        </div>
      </section>

      <Divider label="Companion instruments" />

      <PageAd slot="lower" />
      <ContinueReading
        title="Continue reading & exploring"
        links={HOROSCOPE_RELATED}
        page="horoscope"
        exclude="/astrology/horoscope"
      />
    </main>
  );
}
