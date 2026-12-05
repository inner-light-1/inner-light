// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { DASHA_RELATED } from "@/features/learn/related";
import { DASHA_FAQS } from "@/features/dasha/lib/explainer";

const SECTIONS = [
  {
    heading: "A clock started by the Moon",
    paragraphs: [
      "Vimshottari Dasha is a timing system. The Nakshatra occupied by the Moon at birth determines which planetary period is already running, and how much of it remains. From there the sequence of nine Mahadashas unfolds: Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury — then the cycle continues.",
      "The lengths are fixed in the tradition: Ketu 7 years, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17. That is 120 years.",
    ],
  },
  {
    heading: "How the opening balance is counted",
    paragraphs: [
      "Each Nakshatra spans 13°20′. The Moon has already travelled some of that arc at birth. The remainder of the natal Nakshatra, divided by 13°20′ and multiplied by the ruling Graha’s full Mahadasha length, is the balance still to run.",
      "Inner Light does not re-derive that fraction in the browser. The dasha engine back-dates the first Mahadasha so it starts before birth; the remaining slice is the part from the birth moment to that period’s end.",
    ],
  },
  {
    heading: "How to read the current period",
    paragraphs: [
      "When this page shows a current Mahadasha, Antardasha, and Pratyantardasha, those are calculated from the birth Moon and today’s date. The names are the lords whose periods are running. Whether a period is easy or demanding is a separate judgment from the rest of the Kundli — sign, house, and aspects of that lord — which this timeline does not invent.",
      "Birth time is required, because the Moon’s Nakshatra and the remaining balance of the first dasha depend on an exact lunar longitude.",
    ],
  },
];

export function DashaEducation() {
  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={SECTIONS} />
      <FaqList items={DASHA_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={DASHA_RELATED} page="dasha" />
    </div>
  );
}
