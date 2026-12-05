// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { PANCHANG_RELATED } from "@/features/learn/related";
import { PANCHANG_FAQS } from "@/features/panchang/lib/explainer";

const SECTIONS = [
  {
    heading: "What is a Panchang?",
    paragraphs: [
      "Panchang means five limbs. For a civil day at a chosen place those limbs are Tithi (lunar day), Vara (weekday), Nakshatra (the Moon’s mansion), Yoga (a combined Sun–Moon angle), and Karana (half a Tithi). The names on the page are the limbs in force at local sunrise. End times mark when a limb gives way to the next.",
    ],
  },
  {
    heading: "Sunrise, sunset, and the Moon’s rising",
    paragraphs: [
      "Sunrise and sunset are the horizon events that divide day from night for this location. Moonrise and moonset are the Moon’s corresponding crossings. Because they depend on latitude, longitude, and date, a Panchang calculated for one city will not match another city’s clocks.",
    ],
  },
  {
    heading: "Rahu Kala, Yamaganda, Gulika, Abhijit",
    paragraphs: [
      "These are electional windows counted as fractions of the time between local sunrise and sunset. Rahu Kala, Yamaganda, and Gulika are weekday slices that are poor times to begin certain work. Abhijit Muhurta sits near the middle of the day and is favorable. They belong to the muhurta system; they are not astronomical warnings.",
    ],
  },
  {
    heading: "How to read the table",
    paragraphs: [
      "Read the five names first, then the end times, then sunrise and sunset, then the weekday windows. Choghadiya, further down, cuts the same sunrise-to-sunset and sunset-to-sunrise spans into eight named periods each.",
    ],
  },
];

export function PanchangEducation() {
  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={SECTIONS} />
      <p className="max-w-3xl text-body-md">
        <Link href="/panchang/cities" className="text-primary hover:text-primary-container">
          Today’s panchang by city
        </Link>
      </p>
      <FaqList items={PANCHANG_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={PANCHANG_RELATED} />
    </div>
  );
}
