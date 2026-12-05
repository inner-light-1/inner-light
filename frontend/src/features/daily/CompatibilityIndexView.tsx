// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ContinueReading } from "@/features/content/components/ContinueReading";
import { Divider } from "@/features/content/components/Divider";
import { SectionMarkHeading } from "@/features/content/components/ContinueReading";
import { compatibilityPath, compatibilityPairs } from "@/features/daily/pairs";
import { getPairReadingForSigns } from "@/features/daily/pairsData";
import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug, type TropicalSignSlug } from "@/features/daily/signSlugs";
import { COMPATIBILITY_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import { SIGNS } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

const selectClass =
  "w-full appearance-none rounded-xl border border-border-hairline bg-surface-card px-3 py-2.5 text-body-md text-ink-primary focus:outline-none focus:ring-1 focus:ring-primary";

function english(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].english : slug;
}

function glyph(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].glyph ?? "" : "";
}

function PairTeaser({
  a,
  b,
  href,
}: {
  a: TropicalSignSlug;
  b: TropicalSignSlug;
  href: string;
}) {
  const reading = getPairReadingForSigns(a, b);
  if (!reading) return null;
  return (
    <div className="space-y-3">
      <h3 className="font-headline-md text-headline-md text-ink-primary">{reading.headline}</h3>
      <p className="line-clamp-3 text-body-md text-ink-secondary">{reading.summary}</p>
      <div className="flex flex-wrap gap-2">
        <span className="rounded bg-surface-container-high px-2.5 py-1 font-label-data text-label-data text-ink-secondary">
          {reading.facts.aspect}
        </span>
        <span className="rounded bg-surface-container-high px-2.5 py-1 font-label-data text-label-data text-ink-secondary">
          {reading.facts.elements}
        </span>
      </div>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-body-sm font-medium text-on-primary"
      >
        Read the full reading
      </Link>
    </div>
  );
}

export function CompatibilityIndexView() {
  const pairs = useMemo(() => compatibilityPairs(), []);
  const [signA, setSignA] = useState<TropicalSignSlug>("aries");
  const [signB, setSignB] = useState<TropicalSignSlug>("leo");

  const pairHref = compatibilityPath(signA, signB);
  const reading = getPairReadingForSigns(signA, signB);

  const jsonLd = useMemo(
    () =>
      jsonLdDocument([
        itemListJsonLd({
          name: "Love Compatibility",
          description: "Seventy-eight sun-sign love pairings, including same-sign pairs.",
          url: pageUrl("/astrology/compatibility"),
          items: pairs.map((pair) => {
            const a = signKeyFromTropicalSlug(pair.a);
            const b = signKeyFromTropicalSlug(pair.b);
            const name =
              a && b
                ? pair.a === pair.b
                  ? `${SIGNS[a].english} and ${SIGNS[a].english}`
                  : `${SIGNS[a].english} and ${SIGNS[b].english}`
                : pair.param;
            return { name, url: pageUrl(`/astrology/compatibility/${pair.param}`) };
          }),
        }),
      ]),
    [pairs],
  );

  return (
    <main className="min-h-screen w-full bg-surface">
      <div className="shell-container flex flex-col gap-10 py-8">
        <JsonLd data={jsonLd} />

        <header className="max-w-4xl">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-surface-container px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            <span className="font-label-data text-label-data uppercase tracking-widest text-ink-muted">
              Astrology · Sun sign pairings
            </span>
          </div>
          <h1 className="font-display-lg text-display-lg tracking-tight text-ink-primary">Love Compatibility</h1>
          <div className="relative mt-4 space-y-3 overflow-hidden rounded-2xl bg-surface-container-low p-4 shadow-sm md:p-6">
            <p className="text-body-md leading-relaxed text-ink-primary">
              Sun-sign compatibility looks at how two zodiac signs tend to relate, based on their
              element and modality. It is the broadest, quickest way to think about a pairing, using
              only birth dates, no birth time required.
            </p>
            <p className="text-body-md leading-relaxed text-ink-secondary">
              For a deeper look using the full birth chart of each person, including planetary
              aspects and the Moon-based Ashta Koota score used in Vedic matching, see our synastry
              calculator instead. Sun-sign compatibility is a starting point, not the final word.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/astrology/synastry"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-body-sm text-on-primary"
              >
                Open synastry
              </Link>
              <span className="font-label-data text-label-data text-ink-muted">78 unique solar combinations</span>
            </div>
          </div>
        </header>

        <section className="w-full rounded-2xl border border-border-hairline bg-surface-card p-4 shadow-sm md:p-6">
          <div className="mb-4">
            <span className="block font-label-caps text-label-caps uppercase tracking-wider text-primary">
              Pair explorer
            </span>
            <h2 className="font-headline-md text-headline-md text-ink-primary">Choose two signs</h2>
            <p className="text-body-sm text-ink-secondary">
              Open the hand-written reading for any of the 78 pairings. No percentage scores.
            </p>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-surface-container-low p-3">
              <label htmlFor="sign-a-select" className="mb-1 block font-label-caps text-label-caps uppercase text-ink-muted">
                First sign
              </label>
              <select
                id="sign-a-select"
                className={selectClass}
                value={signA}
                onChange={(e) => setSignA(e.target.value as TropicalSignSlug)}
              >
                {TROPICAL_SIGN_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {glyph(slug)} {english(slug)}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-xl bg-surface-container-low p-3">
              <label htmlFor="sign-b-select" className="mb-1 block font-label-caps text-label-caps uppercase text-ink-muted">
                Second sign
              </label>
              <select
                id="sign-b-select"
                className={selectClass}
                value={signB}
                onChange={(e) => setSignB(e.target.value as TropicalSignSlug)}
              >
                {TROPICAL_SIGN_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {glyph(slug)} {english(slug)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div id="pair-preview" className="rounded-xl bg-surface-container-low p-4 md:p-6">
            <div className="mb-3">
              <h3 className="font-headline-md text-headline-md text-ink-primary">
                {english(signA)} and {english(signB)}
              </h3>
            </div>
            {reading ? (
              <PairTeaser a={signA} b={signB} href={pairHref} />
            ) : (
              <Link href={pairHref} className="text-primary hover:underline">
                Read the full reading
              </Link>
            )}
          </div>
        </section>

        <Divider label="78-pair archive" />

        <PageAd slot="upper" />

        <section className="w-full space-y-8">
          <div className="max-w-4xl">
            <span className="font-label-caps text-label-caps uppercase tracking-wider text-primary">
              All combinations
            </span>
            <h2 className="mt-1 font-headline-md text-headline-md text-ink-primary">By sign</h2>
            <p className="mt-1 text-body-md text-ink-secondary">
              Each sign links to all twelve pairings, including same sign.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1 pb-2">
            <span className="mr-1 shrink-0 font-label-data text-label-data text-ink-muted">Anchor:</span>
            {TROPICAL_SIGN_SLUGS.map((first) => (
              <a
                key={first}
                href={`#matrix-${first}`}
                className="whitespace-nowrap rounded bg-surface-container px-2.5 py-1 text-body-sm text-ink-primary transition-colors hover:bg-primary hover:text-on-primary"
              >
                {english(first)} (12)
              </a>
            ))}
          </div>

          {TROPICAL_SIGN_SLUGS.map((first) => {
            const profile = SIGN_PROFILES[first];
            return (
              <div
                key={first}
                id={`matrix-${first}`}
                className="scroll-mt-24 rounded-2xl bg-surface-container-low p-4"
              >
                <div className="mb-3 flex items-center justify-between pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-headline-md text-headline-md text-primary">
                      {glyph(first)} {english(first)} pairings
                    </span>
                    <span className="rounded bg-surface-container px-2 py-0.5 font-label-data text-label-data text-ink-muted">
                      {profile.modality} {profile.element}
                    </span>
                  </div>
                  <span className="font-label-data text-label-data text-ink-muted">12 pairings</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {TROPICAL_SIGN_SLUGS.map((other) => {
                    const href = compatibilityPath(first, other);
                    const card = getPairReadingForSigns(first, other);
                    return (
                      <article
                        key={`${first}-${other}`}
                        className="flex flex-col justify-between rounded-xl bg-surface-card p-4 shadow-sm"
                      >
                        <div className="space-y-2">
                          <div className="font-body-md font-medium text-ink-primary">
                            {english(first)} and {english(other)}
                          </div>
                          {card ? (
                            <>
                              <h3 className="font-headline-md text-[1.25rem] text-ink-primary leading-snug">
                                {card.headline}
                              </h3>
                              <p className="line-clamp-3 text-body-sm text-ink-secondary">{card.summary}</p>
                              <div className="flex flex-wrap gap-2 pt-1">
                                <span className="rounded bg-surface-container px-2 py-0.5 font-label-data text-[11px] text-ink-secondary">
                                  {card.facts.aspect}
                                </span>
                                <span className="rounded bg-surface-container px-2 py-0.5 font-label-data text-[11px] text-ink-secondary">
                                  {card.facts.elements}
                                </span>
                              </div>
                            </>
                          ) : null}
                        </div>
                        <Link
                          href={href}
                          className="mt-4 inline-flex min-h-11 items-center text-body-sm font-medium text-primary hover:underline"
                        >
                          Read the full reading
                        </Link>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        <PageAd slot="middle" />

        <section className="w-full space-y-6">
          <div className="max-w-4xl">
            <SectionMarkHeading icon="orbit" title="How to read these pages" />
            <p className="mt-3 text-body-md leading-relaxed text-ink-secondary">
              Each pair page has a short answer, then sections on how it feels, where it works, where
              it strains, and what helps, plus a table of aspect, elements, modalities, rulers, houses
              and Bhakoot. There are no percentage scores.
            </p>
          </div>
        </section>

        <Divider label="Further calculations" />

        <PageAd slot="lower" />

        <ContinueReading
          eyebrow="Related"
          title="Continue reading"
          links={COMPATIBILITY_RELATED}
          page="compatibility"
          exclude="/astrology/compatibility"
        />
      </div>
    </main>
  );
}
