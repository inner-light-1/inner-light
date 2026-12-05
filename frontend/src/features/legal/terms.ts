// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_JURISDICTION,
  LEGAL_LAST_UPDATED,
  LEGAL_OPERATOR_NAME,
  assertNoLegalPlaceholders,
} from "@/features/legal/placeholders";

export const TERMS_TITLE = "Terms of Service";
export const TERMS_DESCRIPTION =
  "Terms governing use of Inner Light astrology, panchang, and numerology calculators and content.";

export const TERMS_LAST_UPDATED = LEGAL_LAST_UPDATED;

export const TERMS_INTRO = `These terms govern your use of Inner Light (inner-light.live), operated by ${LEGAL_OPERATOR_NAME}. By using this site, you agree to these terms.`;

export const TERMS_SECTIONS: EditorialSection[] = [
  {
    heading: "What this site offers",
    paragraphs: [
      "Inner Light provides astrology, panchang (Vedic calendar), and numerology calculators and educational content, covering both Vedic and Western traditions. Results are generated using astronomical calculation libraries and traditional astrological/numerological methods.",
    ],
  },
  {
    heading: "For entertainment and informational purposes",
    paragraphs: [
      "Astrology, numerology, and panchang timing are traditional systems of interpretation, not scientifically validated predictive tools. Content and calculations on this site are provided for entertainment, cultural, and informational purposes. They should not be relied on as a substitute for professional advice, including medical, legal, financial, or psychological advice, and should not be used as the sole basis for significant life, financial, medical, or legal decisions.",
    ],
  },
  {
    heading: "Accuracy of calculations",
    paragraphs: [
      "We aim for our astronomical and numerological calculations to be accurate, based on standard ephemeris data and established calculation methods. However:",
      "Results depend on the accuracy of the information you provide, particularly birth time, which significantly affects chart-based calculations.",
      'Different astrological systems (for example, tropical versus sidereal zodiacs, or Pythagorean versus Chaldean numerology) can produce different results for the same input. Neither is objectively "more correct"; they\'re different traditions.',
      "We do not guarantee the site will be free of errors, uninterrupted, or available at all times.",
    ],
  },
  {
    heading: "Acceptable use",
    paragraphs: [
      "You agree not to: use the site to violate any applicable law; attempt to disrupt, overload, or interfere with the site's infrastructure, including automated scraping that places excessive load on our servers; attempt to access non-public areas of the site or its underlying systems without authorization; or use content from this site in a way that misrepresents its source.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      `The site's design, original written content, and calculation presentation are owned by ${LEGAL_OPERATOR_NAME} or used under appropriate license. Astrological and numerological concepts themselves are traditional knowledge and not owned by us. You may not reproduce substantial portions of our written content elsewhere without permission.`,
    ],
  },
  {
    heading: "No warranty",
    paragraphs: [
      'This site and its content are provided "as is," without warranties of any kind, express or implied, including but not limited to warranties of accuracy, reliability, or fitness for a particular purpose.',
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      `To the fullest extent permitted by law, ${LEGAL_OPERATOR_NAME} is not liable for any indirect, incidental, or consequential damages arising from your use of, or inability to use, this site or its content, including decisions made based on astrological, numerological, or panchang information provided here.`,
    ],
  },
  {
    heading: "Changes to these terms",
    paragraphs: [
      'We may update these terms from time to time. The "Last updated" date reflects the most recent revision. Continued use of the site after a change constitutes acceptance of the updated terms.',
    ],
  },
  {
    heading: "Governing law",
    paragraphs: [
      `These terms are governed by the laws of ${LEGAL_JURISDICTION}, without regard to conflict of law principles.`,
    ],
  },
  {
    heading: "Contact",
    paragraphs: [`Questions about these terms can be sent to ${LEGAL_CONTACT_EMAIL}.`],
  },
];

function termsPlainText(): string {
  return [
    TERMS_TITLE,
    TERMS_DESCRIPTION,
    TERMS_LAST_UPDATED,
    TERMS_INTRO,
    LEGAL_OPERATOR_NAME,
    LEGAL_JURISDICTION,
    ...TERMS_SECTIONS.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join("\n");
}

assertNoLegalPlaceholders("terms-of-service", termsPlainText());
