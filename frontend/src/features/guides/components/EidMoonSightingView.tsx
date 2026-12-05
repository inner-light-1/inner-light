// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { CardLink } from "@/features/content/components/CardLink";
import { PageAd } from "@/shared/components/PageAd";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { FESTIVAL_RELATED } from "@/features/learn/related";
import type { MoonSightingGuide } from "@/features/guides/content/moonSighting";
import { loadMoonSightingRows } from "@/features/guides/lib/loadMoonSighting";
import { formatCivilClock, formatIsoDate } from "@/features/panchang/lib/civilTime";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { festivalArticleJsonLd } from "@/lib/seo/jsonld";

type EidMoonSightingViewProps = {
  guide: MoonSightingGuide;
};

function formatDegrees(value: number): string {
  const abs = Math.abs(value).toFixed(1);
  if (value < 0) return `−${abs}°`;
  return `${abs}°`;
}

export async function EidMoonSightingView({ guide }: EidMoonSightingViewProps) {
  let rows: Awaited<ReturnType<typeof loadMoonSightingRows>> = [];
  try {
    rows = await loadMoonSightingRows(guide);
  } catch {
    rows = [];
  }
  const jsonLd = festivalArticleJsonLd({
    headline: guide.title,
    description: guide.metadataDescription,
    path: `/guides/${guide.slug}`,
    datePublished: "2026-09-16",
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <header className="flex flex-col gap-3">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          <Link href="/festivals" className="text-primary hover:text-primary-container">
            Festivals
          </Link>
          <span className="text-secondary"> / </span>
          Moon-sighting
        </p>
        <h1 className="font-serif text-display-lg text-on-surface">{guide.title}</h1>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          Official Eid dates are confirmed by local moon-sighting authorities and can vary by
          country. Inner Light does not declare a single Eid date. The figures below are the
          Moon&apos;s position at sunset on the evenings committees typically watch after
          astronomical new moon.
        </p>
      </header>

      <PageAd slot="upper" />

      <section className="flex flex-col gap-3 border border-outline-variant bg-surface-container-lowest p-6">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          What is calculated
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          Elongation and altitude at sunset
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Two angles used by moon-sighting criteria: the Moon&apos;s elongation from the Sun (the
          angular separation, 0–180°), and the Moon&apos;s apparent altitude above the horizon at
          local sunset. Authorities such as Odeh and MABIMS apply different thresholds to those
          angles. A negative altitude means the Moon is still below the horizon at sunset.
        </p>
        <p className="text-body-md text-on-surface-variant">
          Evenings shown:{" "}
          {guide.watchDates.map((watchDate, index) => (
            <span key={watchDate}>
              {index > 0 ? " and " : null}
              <time dateTime={watchDate}>{formatIsoDate(watchDate)}</time>
            </span>
          ))}
          . Astronomical new moon is 8 March 2027 around 09:00 UTC.
        </p>
      </section>

      {guide.watchDates.map((watchDate) => {
        const cities = rows.filter((row) => row.date === watchDate);
        return (
          <section key={watchDate} className="flex flex-col gap-4">
            <div className="max-w-3xl">
              <h2 className="font-serif text-headline-md text-on-surface">
                The Moon&apos;s position at sunset on {formatIsoDate(watchDate)}
              </h2>
              {cities.length === 0 ? (
                <p className="mt-2 text-body-md text-on-surface-variant">
                  Local sunset angles for this evening could not be loaded.
                </p>
              ) : (
                <p className="mt-2 text-body-md text-on-surface-variant">
                  Inner Light panchang sunset at each city&apos;s coordinates, then the Moon&apos;s
                  elongation and altitude at that instant.
                </p>
              )}
            </div>
            {cities.length > 0 ? (
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {cities.map((row) => (
                  <li key={`${row.slug}@${row.date}`}>
                    <CardLink
                      href={`/panchang/${row.slug}`}
                      className="flex flex-col gap-3 border border-outline-variant bg-surface-container-lowest p-4 hover:border-primary hover:bg-surface-container-low"
                    >
                      <div>
                        <h3 className="font-serif text-title-lg text-on-surface">{row.name}</h3>
                        <p className="text-body-sm text-on-surface-variant">{row.country}</p>
                      </div>
                      <dl className="grid grid-cols-1 gap-2">
                        <div>
                          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                            Sunset
                          </dt>
                          <dd className="mt-1 font-mono text-title-lg text-on-surface">
                            {formatCivilClock(row.sunset)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-label-sm uppercase tracking-wider text-primary">
                            Elongation from the Sun
                          </dt>
                          <dd className="mt-1 font-mono text-title-lg text-on-surface">
                            {formatDegrees(row.elongationDegrees)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-label-sm uppercase tracking-wider text-primary">
                            Moon altitude
                          </dt>
                          <dd className="mt-1 font-mono text-title-lg text-on-surface">
                            {formatDegrees(row.moonAltitudeDegrees)}
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-auto pt-1 text-body-sm text-primary group-hover:text-primary-container">
                        Open panchang for {row.name}
                      </p>
                    </CardLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}

      <PageAd slot="middle" />

      <section className="max-w-3xl">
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
      <PageAd slot="lower" />
      <RelatedLinks links={FESTIVAL_RELATED} exclude={`/guides/${guide.slug}`} />
    </main>
  );
}
