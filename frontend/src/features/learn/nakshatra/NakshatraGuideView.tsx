// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { NAKSHATRA_CLASSICAL_COPY, type NakshatraSource } from "@/features/learn/nakshatra/copy";
import { formatNakshatraSpan } from "@/features/learn/nakshatra/formatSpan";
import {
  nakshatraLabel,
  nakshatraPagePath,
  NAKSHATRA_PAGES,
  type NakshatraStructure,
} from "@/features/learn/nakshatra/structure";
import { DataTable } from "@/shared/components/DataTable";
import { PageAd } from "@/shared/components/PageAd";
import { TermLabel } from "@/shared/components/TermLabel";
import { PLANETS, SIGNS } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { articleJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

const PUBLISHED = "2026-09-13";

type NakshatraGuideViewProps = {
  item: NakshatraStructure;
};

function ClassicalCopy({ body, heading }: { body: string; heading: string }) {
  const paragraphs = body
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return null;
  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <h2 className="font-serif text-headline-md text-on-surface">{heading}</h2>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="text-body-md text-on-surface-variant">
          {paragraph}
        </p>
      ))}
    </section>
  );
}

function SourcesList({ sources }: { sources: NakshatraSource[] }) {
  if (sources.length === 0) return null;
  return (
    <section className="max-w-3xl">
      <h2 className="font-serif text-headline-md text-on-surface">Sources</h2>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-body-sm text-on-surface-variant">
        {sources.map((source) => {
          const external = /^https?:\/\//.test(source.href);
          return (
            <li key={`${source.href}-${source.label}`}>
              {external ? (
                <a
                  href={source.href}
                  className="text-primary hover:text-primary-container"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {source.label}
                </a>
              ) : (
                <Link href={source.href} className="text-primary hover:text-primary-container">
                  {source.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function NakshatraGuideView({ item }: NakshatraGuideViewProps) {
  const label = nakshatraLabel(item.key);
  const copy = NAKSHATRA_CLASSICAL_COPY[item.key];
  const lord = PLANETS[item.lord];
  const url = pageUrl(nakshatraPagePath(item.key));
  const signNames = item.signs.map((sign) => SIGNS[sign].english).join(" and ");
  const description = `${label.transliteration} is Nakshatra ${item.number} of 27. Vimshottari lord ${lord.english}. Occupies ${signNames} (${formatNakshatraSpan(item.startLongitude, item.endLongitude)}). Four padas of 3°20′.`;
  const index = NAKSHATRA_PAGES.findIndex((page) => page.key === item.key);
  const previous = index > 0 ? NAKSHATRA_PAGES[index - 1] : null;
  const next = index >= 0 && index < NAKSHATRA_PAGES.length - 1 ? NAKSHATRA_PAGES[index + 1] : null;

  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: label.transliteration,
      description,
      url,
      datePublished: PUBLISHED,
    }),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inner Light", item: pageUrl("/") },
        { "@type": "ListItem", position: 2, name: "Guides", item: pageUrl("/learn") },
        { "@type": "ListItem", position: 3, name: "Nakshatras", item: pageUrl("/learn/nakshatra") },
        { "@type": "ListItem", position: 4, name: label.transliteration, item: url },
      ],
    },
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          <Link href="/learn" className="hover:text-on-surface">
            Guides
          </Link>
          <span className="text-outline"> / </span>
          <Link href="/learn/nakshatra" className="hover:text-on-surface">
            Nakshatra
          </Link>
          <span className="text-outline"> / </span>
          {item.number} of 27
        </p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{label.transliteration}</h1>
        <p className="mt-2 font-serif text-headline-sm text-on-surface-variant">
          {label.sanskritDisplay}
        </p>
        <p className="mt-4 text-body-md text-on-surface-variant">{description}</p>
      </header>

      <PageAd slot="upper" />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-outline-variant bg-surface-container-lowest p-4">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Ruling planet
          </p>
          <p className="mt-2 font-serif text-headline-sm text-on-surface">
            <span className="inline-flex items-center gap-2">
              <AstroIcon kind="planet" value={lord.english} size="lg" />
              <TermLabel type="planet" value={item.lord} mode="full" />
            </span>
          </p>
          <p className="mt-2 text-body-sm text-on-surface-variant">Vimshottari dasha lord</p>
        </div>
        <div className="border border-outline-variant bg-surface-container-lowest p-4">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Sign{item.signs.length > 1 ? "s" : ""} spanned
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {item.signs.map((sign) => (
              <li key={sign} className="font-serif text-headline-sm text-on-surface">
                <span className="inline-flex items-center gap-2">
                  <AstroIcon kind="sign" value={SIGNS[sign].english} size="lg" />
                  <TermLabel type="sign" value={sign} mode="full" />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 font-mono text-body-sm text-on-surface-variant">
            {formatNakshatraSpan(item.startLongitude, item.endLongitude)}
          </p>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-headline-md text-on-surface">Four padas</h2>
        <p className="mt-2 max-w-3xl text-body-md text-on-surface-variant">
          Each Nakshatra is four padas of 3°20′. The Navamsha sign for a pada is the ninth-part of
          the ecliptic that pada occupies.
        </p>
        <DataTable aria-label="Four padas and Navamsha signs">
          <table>
            <thead>
              <tr>
                <th scope="col">Pada</th>
                <th scope="col">Navamsha sign</th>
                <th scope="col" className="text-right">
                  Sidereal span
                </th>
              </tr>
            </thead>
            <tbody>
              {item.padas.map((pada) => (
                <tr key={pada.number}>
                  <td className="font-mono tabular-nums">{pada.number}</td>
                  <td>
                    <TermLabel type="sign" value={pada.navamshaSign} mode="full" />
                  </td>
                  <td className="text-right font-mono tabular-nums">
                    {formatNakshatraSpan(pada.startLongitude, pada.endLongitude)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataTable>
      </section>

      <PageAd slot="middle" />

      <ClassicalCopy body={copy.body} heading={`${label.transliteration} in the classical tradition`} />

      <SourcesList sources={copy.sources} />

      <nav className="flex flex-wrap justify-between gap-4 border-t border-outline-variant pt-6 text-label-sm">
        {previous ? (
          <Link
            href={nakshatraPagePath(previous.key)}
            className="text-primary hover:text-primary-container"
          >
            ← {nakshatraLabel(previous.key).transliteration}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={nakshatraPagePath(next.key)}
            className="text-primary hover:text-primary-container"
          >
            {nakshatraLabel(next.key).transliteration} →
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <PageAd slot="lower" />
      <RelatedLinks
        links={[
          { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
          { href: "/learn/nakshatras", label: "What is a Nakshatra?" },
          { href: "/learn/moon-sign", label: "What is a Moon sign?" },
          { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
        ]}
      />
    </main>
  );
}
