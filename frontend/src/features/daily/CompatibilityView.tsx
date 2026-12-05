// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { ContinueReading } from "@/features/content/components/ContinueReading";
import { CardLink } from "@/features/content/components/CardLink";
import { getPairExtended } from "@/features/daily/extendedPairs";
import type { CompatibilityPair } from "@/features/daily/pairs";
import { getPairReading } from "@/features/daily/pairsData";
import { COMPATIBILITY_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import { SignName } from "@/features/chart/components/PlanetDisplay";
import { SIGNS, type SignKey } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { articleJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

type CompatibilityViewProps = {
  pair: CompatibilityPair;
  signA: SignKey;
  signB: SignKey;
};

const CLOSING =
  "Sun sign pairings are a coarse reading. Synastry compares two full birth charts.";

export function CompatibilityView({ pair, signA, signB }: CompatibilityViewProps) {
  const a = SIGNS[signA];
  const b = SIGNS[signB];
  const reading = getPairReading(pair.param);
  const extended = getPairExtended(pair.param);
  const headlineNames =
    pair.a === pair.b ? `${a.english} and ${a.english}` : `${a.english} and ${b.english}`;
  const url = pageUrl(`/astrology/compatibility/${pair.param}`);
  const description =
    reading?.summary ??
    `Love compatibility for ${headlineNames}. For a birth-time comparison, use synastry.`;
  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: `${headlineNames} love compatibility`,
      description,
      url,
      datePublished: "2026-09-13",
    }),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inner Light", item: pageUrl("/") },
        {
          "@type": "ListItem",
          position: 2,
          name: "Love Compatibility",
          item: pageUrl("/astrology/compatibility"),
        },
        { "@type": "ListItem", position: 3, name: headlineNames, item: url },
      ],
    },
  ]);

  const facts = reading?.facts;

  return (
    <main className="min-h-screen w-full bg-surface">
      <div className="shell-container flex flex-col gap-10 py-8">
        <JsonLd data={jsonLd} />
        <header>
          <p className="font-label-data text-label-data uppercase tracking-wider text-ink-muted">
            <Link href="/astrology/compatibility" className="hover:text-ink-primary">
              Love Compatibility
            </Link>
            <span className="text-outline"> / </span>
            Sun signs
          </p>
          <h1 className="mt-2 font-display-lg text-display-lg text-ink-primary">{headlineNames}</h1>
          {reading?.headline ? (
            <p className="mt-3 font-headline-md text-headline-md text-ink-secondary">{reading.headline}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-6">
            <SignName name={a.english} vedic={false} mode="full" />
            {pair.a !== pair.b ? <SignName name={b.english} vedic={false} mode="full" /> : null}
          </div>
        </header>

        <PageAd slot="upper" />

        {reading ? (
          <article className="prose">
            <aside className="quick-answer">
              <p className="font-label-caps text-label-caps uppercase tracking-wider text-primary">
                Quick answer
              </p>
              <p>{reading.summary}</p>
            </aside>

            <h2>How this pairing feels</h2>
            <p>{reading.feels}</p>

            {extended?.kind === "legacy" ? (
              <>
                <h2>Attraction and chemistry</h2>
                <p>{extended.chemistry}</p>

                <h2>Daily life together</h2>
                <p>{extended.everyday}</p>
              </>
            ) : null}

            {extended?.kind === "sections" ? (
              <>
                <h2>Love</h2>
                <p>{extended.love}</p>

                <h2>Communication</h2>
                <p>{extended.communication}</p>

                <h2>Friendship</h2>
                <p>{extended.friendship}</p>
              </>
            ) : null}

            <h2>Where it works</h2>
            <p>{reading.works}</p>

            <h2>Where it strains</h2>
            <p>{reading.strains}</p>

            {extended?.kind === "legacy" ? (
              <>
                <h2>The long run</h2>
                <p>{extended.longTerm}</p>
              </>
            ) : null}

            {extended?.kind === "sections" ? (
              <>
                <h2>Challenges</h2>
                <p>{extended.challenges}</p>

                <h2>Advice</h2>
                <p>{extended.advice}</p>
              </>
            ) : null}

            <h2>What helps</h2>
            <p>{reading.helps}</p>

            <h2>The pairing in numbers</h2>
            {facts ? (
              <div className="table-wrap not-prose">
                <table>
                  <tbody>
                    <tr>
                      <th scope="row">Aspect and angle</th>
                      <td>
                        {facts.aspect} ({facts.angle}&deg;)
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Elements</th>
                      <td>{facts.elements}</td>
                    </tr>
                    <tr>
                      <th scope="row">Modalities</th>
                      <td>{facts.modalities}</td>
                    </tr>
                    <tr>
                      <th scope="row">Rulers</th>
                      <td>{facts.rulers}</td>
                    </tr>
                    <tr>
                      <th scope="row">Houses</th>
                      <td>{facts.houses}</td>
                    </tr>
                    <tr>
                      <th scope="row">Traditional relation</th>
                      <td>{facts.relationType}</td>
                    </tr>
                    <tr>
                      <th scope="row">Ashta Koota Bhakoot score</th>
                      <td>
                        {facts.bhakoot}. {facts.bhakootNote}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : null}

            <p className="text-body-md text-ink-secondary">
              {CLOSING}{" "}
              <Link href="/astrology/synastry" className="text-primary hover:underline">
                Open synastry
              </Link>
              . See also the{" "}
              <Link href="/methodology" className="text-primary hover:underline">
                methodology
              </Link>{" "}
              page.
            </p>

            <h2>Sources</h2>
            <ul>
              <li>
                Inner Light pair facts table: tropical angle/aspect, elements, modalities, and
                classical sign-to-sign relation labels (including Bhakoot) stored with this pair.
              </li>
              <li>
                Ashta Koota Bhakoot and Graha Maitri: computed live on the{" "}
                <Link href="/astrology/synastry" className="text-primary hover:underline">
                  Synastry
                </Link>{" "}
                tool from both Moon signs; see also{" "}
                <Link href="/learn/ashta-koota" className="text-primary hover:underline">
                  Ashta Koota
                </Link>
                .
              </li>
              <li>
                Planetary longitudes for natal work: Swiss Ephemeris via the Inner Light{" "}
                <Link href="/methodology" className="text-primary hover:underline">
                  methodology
                </Link>
                .
              </li>
            </ul>
          </article>
        ) : null}

        <CardLink
          href="/astrology/synastry"
          className="flex w-full flex-col border border-border-hairline bg-surface-card p-6 shadow-sm hover:border-primary"
        >
          <h2 className="font-headline-md text-headline-md text-ink-primary">Birth-time comparison</h2>
          <p className="mt-4 text-body-md text-ink-secondary">
            Two Sun signs are a coarse pairing. Synastry uses both birth dates, times, and places:
            major aspects, Ashta Koota from the Moons, and both D1 charts.
          </p>
          <span className="mt-6 inline-flex min-h-11 items-center justify-center self-start rounded-xl bg-primary px-4 py-2 text-body-sm text-on-primary">
            Open synastry
          </span>
        </CardLink>

        <PageAd slot="middle" />
        <PageAd slot="lower" />

        <ContinueReading
          eyebrow="Related"
          title="Continue reading"
          links={COMPATIBILITY_RELATED}
          page="compatibility"
          exclude={`/astrology/compatibility/${pair.param}`}
        />
      </div>
    </main>
  );
}
