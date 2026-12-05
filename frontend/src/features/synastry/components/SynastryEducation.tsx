// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { SYNASTRY_RELATED } from "@/features/learn/related";
import { SYNASTRY_FAQS } from "@/features/synastry/lib/explainer";

const SECTIONS = [
  {
    heading: "What is synastry?",
    paragraphs: [
      "Synastry is the comparison of two birth charts. Each person’s planets stay in their own signs. The question is how those planets aspect one another — whether one person’s Moon sits with the other’s Sun, whether Mars squares Venus, whether the Ascendants ease or tense each other.",
    ],
  },
  {
    heading: "How two charts are compared",
    paragraphs: [
      "Inner Light calculates two tropical natal charts from the two birth records, then lists the major aspects between them: conjunction, opposition, trine, square, and sextile, with the measured angle and orb. When both birth times are known, house overlays can appear in that table — one person’s planet in the other person’s house.",
    ],
  },
  {
    heading: "Conjunction, opposition, trine, square, sextile",
    paragraphs: [
      "A conjunction fuses two themes. An opposition sets them across the wheel. A trine describes ease of flow. A square describes friction that wants work. A sextile describes opportunity that still has to be taken. An orb is how far the angle may stand from exact and still be counted.",
    ],
  },
  {
    heading: "Moon and Ascendant",
    paragraphs: [
      "Moon-to-Moon contacts are the emotional weather of the pair. Ascendant-to-Ascendant contacts describe how two people meet the world together. They are important aspects among others, not a single compatibility score.",
    ],
  },
  {
    heading: "Ashta Koota, beside the aspects",
    paragraphs: [
      "Ashta Koota (Guna Milan) is a separate Vedic matching table scored from the two Moons — signs, Nakshatras, and eight kootas totaling 36. It is not a restatement of the Western aspects. Mangal Dosha is another Vedic count, from Mars in certain houses of each D1 chart. Both need birth time so the Moon and Lagna are not guessed.",
    ],
  },
];

export function SynastryEducation() {
  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={SECTIONS} />
      <FaqList items={SYNASTRY_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={SYNASTRY_RELATED} page="synastry" />
    </div>
  );
}
