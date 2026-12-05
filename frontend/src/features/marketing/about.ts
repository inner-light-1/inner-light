// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * About page body. Keep this text aligned with the published About copy;
 * do not invent claims beyond what is written here.
 */
export const ABOUT_TITLE = "About Inner Light";

/** Indexable meta description — summarized from the page body, no new claims. */
export const ABOUT_DESCRIPTION =
  "Inner Light uses the Swiss Ephemeris for calculated panchang, muhurat, and birth charts. Classical Vedic and Western rules, applied accurately — a calculation tool, not a substitute for a professional astrologer.";

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "Every position on this site comes from the Swiss Ephemeris, the astronomical calculation library built by Astrodienst and used by professional astrology software worldwide. It isn't a lookup table or an approximation. It's the same precision engine serious astrology tools are built on.",
  "I'm not a professional astrologer. I'm the person who built this tool, because I wanted panchang timings, muhurat windows, and birth charts that were actually calculated, not copied between sites or approximated from a table.",
  "What I did do: implement the astronomy correctly, and apply classical rules as they're documented. The tithi, nakshatra, and muhurat rules follow established texts like Dharmasindhu and Nirnayasindhu. Vedic calculations use the Lahiri ayanamsha, the standard most widely used in Indian astrology. Western calculations use the tropical zodiac, the standard in Western practice. None of that is my invention. It's documented tradition, accurately computed.",
  "The astronomy behind every chart and every timing on this site is independently verifiable. The interpretation layered on top of it, Vedic or Western, is traditional practice, not a scientifically validated system, and I'd rather say that plainly than pretend otherwise. This site is a calculation tool, not a substitute for a professional astrologer, especially for significant life decisions.",
  "Swiss Ephemeris is dual-licensed by Astrodienst AG, and Inner Light uses its GNU Affero General Public License (AGPL) option. The complete source code of this website, the application API, and the calculation service that produces planetary positions, houses, ayanamsa, and related timings is published together under the AGPL, version 3 or any later version (AGPL-3.0-or-later). The Source code link in the site footer points to that repository. Articles, guides, reading text, and brand artwork are not part of the published source and are not covered by that licence.",
  "If you find an error in a calculation, I want to know: support@inner-light.live",
];
