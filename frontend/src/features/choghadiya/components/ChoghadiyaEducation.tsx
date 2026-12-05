// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { PERIOD_SENSE } from "@/features/choghadiya/lib/quality";
import { CHOGHADIYA_RELATED } from "@/features/learn/related";
import { CHOGHADIYA_FAQS } from "@/features/choghadiya/lib/explainer";

const SECTIONS = [
  {
    heading: "What is Choghadiya?",
    paragraphs: [
      "Choghadiya is an electional clock. Daylight from local sunrise to sunset is cut into eight equal watches, and night from sunset to the next sunrise into eight more. The name of each watch comes from a cycle of seven traditional classifications. The exact clock times change with the length of day and night, which is why two cities, or two seasons, do not share a table.",
    ],
  },
  {
    heading: "Why eight in the day and eight at night",
    paragraphs: [
      "A choghadiya is four ghatis. A ghati is 24 minutes, so four ghatis are 96 minutes — the length of one watch when day and night are equal. When daylight stretches in summer, each daytime watch stretches with it. Night watches do the same after sunset. Eight watches fill whichever half of the nychthemeron you are in.",
    ],
  },
  {
    heading: "Why the weekday changes the order",
    paragraphs: [
      "Each weekday has a ruling planet, and that planet chooses which of the seven names begins the daytime sequence. Night begins from a different name. The names then cycle, and the eighth watch repeats the first. Inner Light shows the resulting table for the date and place you enter.",
    ],
  },
];

const NAME_ORDER = ["amrit", "shubh", "labh", "chal", "rog", "kaal", "udveg"] as const;

export function ChoghadiyaEducation() {
  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={SECTIONS} />
      <section className="max-w-3xl">
        <h2 className="font-serif text-headline-md text-on-surface">The seven names</h2>
        <p className="mt-4 text-body-md text-on-surface-variant">
          These are classifications inside the traditional muhurta system, not scientific findings.
        </p>
        <dl className="mt-6 flex flex-col gap-4">
          {NAME_ORDER.map((name) => (
            <div key={name}>
              <dt className="font-serif text-headline-sm text-on-surface">
                {name.charAt(0).toUpperCase() + name.slice(1)}
              </dt>
              <dd className="mt-1 text-body-md text-on-surface-variant">{PERIOD_SENSE[name]}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="max-w-3xl text-body-md">
        <Link href="/panchang/choghadiya/cities" className="text-primary hover:text-primary-container">
          Today’s choghadiya by city
        </Link>
      </p>
      <FaqList items={CHOGHADIYA_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={CHOGHADIYA_RELATED} />
    </div>
  );
}
