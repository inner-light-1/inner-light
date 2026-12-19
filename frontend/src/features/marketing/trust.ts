// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Trust / contact copy. Keep claims aligned with About and Methodology.
 */

export const CONTACT_TITLE = "Contact Inner Light";
export const CONTACT_DESCRIPTION =
  "Contact Inner Light about calculation errors, privacy questions, or editorial feedback. Include the page URL and the birth or city inputs you used.";

export const EDITORIAL_POLICY_TITLE = "Editorial policy";
export const EDITORIAL_POLICY_DESCRIPTION =
  "How Inner Light writes astrology and numerology pages: calculation first, tradition labeled, no invented predictions.";

export const METHODOLOGY_TITLE = "Methodology";
export const METHODOLOGY_DESCRIPTION =
  "Swiss Ephemeris positions, Lahiri ayanamsha for Vedic charts, tropical zodiac for Western charts, and civil time-zone handling.";

export const DISCLAIMER_TITLE = "Disclaimer";
export const DISCLAIMER_DESCRIPTION =
  "Inner Light is a calculation reference, not a substitute for a professional astrologer or financial, medical, or legal advice.";

export const CONTACT_PARAGRAPHS: readonly string[] = [
  "Email support@inner-light.live for calculation discrepancies, privacy requests, or questions about how a page was built.",
  "Include the page URL, the inputs you used (date, time, place), and what you expected versus what you saw. We cannot offer personal readings by email.",
];

export const EDITORIAL_POLICY_PARAGRAPHS: readonly string[] = [
  "Pages lead with calculated facts (positions, timings, numbers) and then explain the traditional language those facts sit in. We do not invent ephemeris data or mass-generate fortune-cookie copy.",
  "When a page mixes Western and Vedic frames, both are labeled. Interpretive language is traditional practice, not a claim of scientific validation.",
  "Corrections: if a calculation is wrong, we fix the engine or the presentation and note material corrections on trust pages when needed. Opinion or wording tweaks are not always dated.",
];

export const METHODOLOGY_PARAGRAPHS: readonly string[] = [
  "Planetary positions come from the Swiss Ephemeris (Astrodienst), the same high-precision library used in professional astrology software.",
  "Vedic / sidereal calculations use the Lahiri ayanamsha, the standard most widely used in Indian astrology. Western / tropical calculations use the season-anchored zodiac.",
  "House systems and chart options follow the selectors on each calculator page. Civil dates and clock times are interpreted in the place’s IANA time zone for that location.",
  "Panchang limbs and muhurta windows apply classical rules (as documented in sources such as Dharmasindhu and Nirnayasindhu) to those computed positions — they are not copied from third-party tables.",
];

export const DISCLAIMER_PARAGRAPHS: readonly string[] = [
  "Inner Light provides astronomical calculations and traditional interpretive frameworks for education and personal reflection.",
  "Astrology and numerology are not scientifically validated predictive systems. Do not use this site as a substitute for professional advice on health, finance, law, or safety.",
  "For significant life decisions, consult a qualified professional. If you find an error in a calculation, email support@inner-light.live.",
];
