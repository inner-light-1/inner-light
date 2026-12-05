// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import {
  CREATE_CHART_HREF,
  LIFE_PATH_HREF,
  PANCHANG_HREF,
} from "@/features/marketing/lib/nav";
import { LearnBeginnerPath } from "@/features/learn/components/LearnBeginnerPath";
import {
  LearnGuideDirectory,
  type LearnDirectoryGroup,
} from "@/features/learn/components/LearnGuideDirectory";
import { allLearnArticles, LEARN_GROUPS } from "@/features/learn/catalog";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";
import { PageAd } from "@/shared/components/PageAd";

const GROUP_META: Record<
  LearnDirectoryGroup["id"],
  Pick<LearnDirectoryGroup, "tradition" | "mark">
> = {
  vedic: { tradition: "Tradition I // Jyotisha Shastra", mark: "ॐ" },
  panchang: { tradition: "Tradition II // Astronomical Chronometry", mark: "◷" },
  western: { tradition: "Tradition III // Hellenistic & Tropical", mark: "◎" },
  numerology: { tradition: "Tradition IV // Quantitative Vibration", mark: "#" },
};

const TAPESTRY = [
  { label: "Sidereal Lagna Maps", href: "/learn/kundli" },
  { label: "Five Limbs of Time", href: "/learn/panchang" },
  { label: "Western Tropical Wheels", href: "/learn/natal-chart" },
  { label: "Pythagorean Cycles", href: "/learn/life-path" },
] as const;

export function LearnIndex() {
  const articles = allLearnArticles();
  const guideCount = articles.length + 1; // + Nakshatra directory
  const groups: LearnDirectoryGroup[] = LEARN_GROUPS.map((group) => ({
    ...group,
    ...GROUP_META[group.id],
  }));

  const directoryArticles = articles.map((article) => ({
    slug: article.slug,
    title: article.title,
    kicker: article.kicker,
    description: article.description,
    group: article.group,
  }));

  const jsonLd = jsonLdDocument([
    itemListJsonLd({
      name: "Inner Light guides",
      description:
        "Evergreen guides to Vedic astrology, Panchang, Western astrology, and numerology.",
      url: pageUrl("/learn"),
      items: [
        ...articles.map((article) => ({
          name: article.title,
          url: pageUrl(`/learn/${article.slug}`),
        })),
        {
          name: "Nakshatra directory",
          url: pageUrl("/learn/nakshatra"),
        },
      ],
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 overflow-x-clip px-4 py-8">
      <JsonLd data={jsonLd} />

      <header className="rounded-xl bg-surface-container-low/70 p-6 sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-sm bg-surface-container px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-container" aria-hidden />
              <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                Ephemeris &amp; Canonical Guides
              </span>
            </div>
            <h1 className="font-serif text-display-lg tracking-tight text-on-surface">
              A place to keep reading
            </h1>
            <p className="max-w-2xl text-body-md leading-relaxed text-on-surface-variant md:text-[1.0625rem] md:leading-7">
              These pages stay useful after the calculation is done. They explain the terms on the
              charts and almanacs, how numbers are formed, and how to read a celestial result without
              leaving Inner Light for a second definition.
            </p>
            <p className="max-w-2xl text-body-md text-on-surface-variant">
              <Link
                href="/blog/vedic-scorpio-season-2026-dates"
                className="text-primary hover:text-primary-container"
              >
                Vedic Scorpio season 2026 dates
              </Link>
              {" · "}
              <Link
                href="/tools/degrees-to-nakshatra"
                className="text-primary hover:text-primary-container"
              >
                Degrees to Nakshatra
              </Link>
              {" · "}
              <Link
                href="/tools/planetary-positions"
                className="text-primary hover:text-primary-container"
              >
                Planetary positions
              </Link>
              {" · "}
              <Link
                href="/tools/moon-nakshatra"
                className="text-primary hover:text-primary-container"
              >
                Moon nakshatra by date
              </Link>
              {" · "}
              <Link
                href="/tools/sidereal-sun-moon"
                className="text-primary hover:text-primary-container"
              >
                Sidereal Sun and Moon
              </Link>
              {" · "}
              <Link
                href="/tools/vimshottari-dasha"
                className="text-primary hover:text-primary-container"
              >
                Vimshottari from birth details
              </Link>
              {" · "}
              <Link
                href="/numerology/chaldean"
                className="text-primary hover:text-primary-container"
              >
                Chaldean numerology
              </Link>
            </p>
          </div>
          <aside className="flex shrink-0 flex-col justify-between gap-2 rounded-lg bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                Archival Canon
              </span>
            </div>
            <p className="font-mono text-title-lg font-semibold text-on-surface">
              {guideCount} Canonical Guides
            </p>
            <p className="font-mono text-body-sm text-on-surface-variant">
              Vedic &amp; Western · high-precision ephemeris
            </p>
          </aside>
        </div>

        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {TAPESTRY.map((tile) => (
            <li key={tile.href}>
              <Link
                href={tile.href}
                className="group relative flex h-24 items-end overflow-hidden rounded-md bg-surface-container-highest p-3 shadow-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="absolute inset-0 bg-gradient-to-t from-inverse-surface/70 via-inverse-surface/20 to-transparent" />
                <span className="relative font-mono text-body-sm font-medium text-surface-container-lowest">
                  {tile.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <PageAd slot="upper" />

      <LearnBeginnerPath />

      <LearnGuideDirectory
        groups={groups}
        articles={directoryArticles}
        totalCount={guideCount}
      />

      <PageAd slot="lower" />

      <section
        className="rounded-lg bg-surface-container-low p-6 shadow-sm sm:p-8"
        aria-labelledby="learn-tools-heading"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              Direct Observational Tools
            </p>
            <h2 id="learn-tools-heading" className="font-serif text-headline-md text-on-surface lg:text-headline-lg">
              Ready to calculate your own planetary coordinates?
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Inner Light generates charts and daily almanacs from the same high-precision astronomical
              ephemeris data used across these guides.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href={CREATE_CHART_HREF}
              className="inline-flex items-center gap-1.5 rounded bg-primary px-4 py-2 text-label-sm text-on-primary shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Generate Kundli Chart →
            </Link>
            <Link
              href={PANCHANG_HREF}
              className="inline-flex items-center rounded bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface shadow-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Today&apos;s Panchang
            </Link>
            <Link
              href={LIFE_PATH_HREF}
              className="inline-flex items-center rounded bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface shadow-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Life Path Matrix
            </Link>
            <Link
              href="/tools/planetary-positions"
              className="inline-flex items-center rounded bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface shadow-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Planetary Positions
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
