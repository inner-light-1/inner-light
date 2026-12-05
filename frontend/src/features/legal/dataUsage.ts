// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LEGAL_OPERATOR_NAME,
  assertNoLegalPlaceholders,
} from "@/features/legal/placeholders";

export const DATA_USAGE_TITLE = "Data Usage";
export const DATA_USAGE_DESCRIPTION =
  "Terms for using Inner Light calculated panchang, choghadiya, and almanac timings: personal reference is fine; scraping, republishing, and commercial reuse are restricted.";

export const DATA_USAGE_LAST_UPDATED = LEGAL_LAST_UPDATED;

export const DATA_USAGE_INTRO = `This page describes the terms under which calculated timing and almanac data on Inner Light (inner-light.live), operated by ${LEGAL_OPERATOR_NAME}, may be used. It applies to city panchang and choghadiya pages and other calculator results that present computed astronomical or traditional timing tables.`;

export const DATA_USAGE_SECTIONS: EditorialSection[] = [
  {
    heading: "Personal reference use",
    paragraphs: [
      "Calculated data on this site — including tithi, nakshatra, sunrise and sunset, choghadiya windows, and related muhurta tables — is provided for personal reference, educational, and informational use. You may view it, bookmark a specific dated result, and use it to plan your own day.",
    ],
  },
  {
    heading: "Calculated on request",
    paragraphs: [
      "Values shown for a place and date are computed when you (or our page generation) request them, using astronomical libraries and traditional calendrical rules. They are not a separately published open dataset, API feed, or downloadable bulk dump.",
    ],
  },
  {
    heading: "Not for redistribution or scraping",
    paragraphs: [
      "You may not scrape, bulk-download, mirror, republish, or commercially redistribute substantial volumes of calculated results from this site, or present them as your own dataset, without prior written permission from us.",
      "Automated access that places excessive load on our servers is also prohibited under our Terms of Service.",
    ],
  },
  {
    heading: "Traditional knowledge vs. our presentation",
    paragraphs: [
      "Astrological and calendrical concepts themselves are traditional knowledge and are not claimed as our exclusive IP. The site's design, written explanations, and the particular presentation of calculated results are owned by us or used under appropriate license.",
    ],
  },
  {
    heading: "Related terms",
    paragraphs: [
      "Use of the site generally remains subject to our Terms of Service and Privacy Policy. If this page and those documents conflict on a point about data reuse, this Data Usage page controls for calculated almanac and timing tables.",
    ],
  },
  {
    heading: "Search engine notifications (IndexNow)",
    paragraphs: [
      "When pages are created or meaningfully updated, Inner Light may notify participating search engines through IndexNow. IndexNow currently notifies Bing and Yandex only — not Google. Google discovers and re-crawls this site through its own sitemap and crawling processes.",
    ],
  },
  {
    heading: "Place name data (GeoNames)",
    paragraphs: [
      "City and place suggestions on Inner Light may use a local index derived from GeoNames populated-place dumps (cities5000 or cities15000, depending on file size). GeoNames data is provided under the Creative Commons Attribution 4.0 License. Attribution: GeoNames (https://www.geonames.org/). When fewer local matches are available, we may also query our location search API for additional candidates, with a short timeout so typing is never blocked.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `Questions about reuse of calculated data can be sent to ${LEGAL_CONTACT_EMAIL}.`,
    ],
  },
];

function dataUsagePlainText(): string {
  return [
    DATA_USAGE_TITLE,
    DATA_USAGE_DESCRIPTION,
    DATA_USAGE_LAST_UPDATED,
    DATA_USAGE_INTRO,
    LEGAL_OPERATOR_NAME,
    ...DATA_USAGE_SECTIONS.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join("\n");
}

assertNoLegalPlaceholders("data-usage", dataUsagePlainText());
