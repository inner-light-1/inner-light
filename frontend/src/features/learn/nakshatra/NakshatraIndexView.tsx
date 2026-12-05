// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { nakshatraLabel, NAKSHATRA_PAGES, nakshatraPagePath } from "@/features/learn/nakshatra/structure";
import { PageAd } from "@/shared/components/PageAd";
import { TermLabel } from "@/shared/components/TermLabel";
import { PLANETS, SIGNS } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

export function NakshatraIndexView() {
  const jsonLd = jsonLdDocument([
    itemListJsonLd({
      name: "Nakshatra directory",
      description:
        "Directory of the 27 Vedic lunar mansions: Vimshottari lord, signs spanned, and four padas.",
      url: pageUrl("/learn/nakshatra"),
      items: NAKSHATRA_PAGES.map((item) => ({
        name: nakshatraLabel(item.key).transliteration,
        url: pageUrl(nakshatraPagePath(item.key)),
      })),
    }),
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
          Vedic astrology
        </p>
          <h1 className="mt-2 font-serif text-display-lg text-on-surface">Nakshatra directory</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">
          Each lunar mansion spans 13°20′ and four padas of 3°20′. The ruling planet is the
          Vimshottari dasha lord. Open a name for its signs and padas.
        </p>
      </header>

      <PageAd slot="upper" />

      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {NAKSHATRA_PAGES.map((item) => {
          const label = nakshatraLabel(item.key);
          const lord = PLANETS[item.lord];
          return (
            <li key={item.key}>
              <Link
                href={nakshatraPagePath(item.key)}
                className="flex h-full flex-col gap-2 border border-outline-variant bg-surface-container-lowest p-4 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                  {item.number}
                </span>
                <span className="font-serif text-title-lg text-on-surface">{label.transliteration}</span>
                <span className="text-body-sm text-on-surface-variant">{label.sanskritDisplay}</span>
                <span className="mt-auto pt-2 text-body-sm text-on-surface">
                  <TermLabel type="planet" value={item.lord} />
                  <span className="text-on-surface-variant"> · {lord.english} · </span>
                  {item.signs.map((sign) => SIGNS[sign].transliteration).join(" / ")}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <PageAd slot="middle" />
      <PageAd slot="lower" />
      <RelatedLinks
        links={[
          { href: "/learn/nakshatras", label: "What is a Nakshatra?" },
          { href: "/learn/moon-sign", label: "What is a Moon sign?" },
          { href: "/learn/vimshottari-dasha", label: "Vimshottari Dasha" },
          { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
        ]}
      />
    </main>
  );
}
