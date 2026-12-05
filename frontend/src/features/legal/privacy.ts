// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LEGAL_OPERATOR_NAME,
  assertNoLegalPlaceholders,
} from "@/features/legal/placeholders";

export const PRIVACY_TITLE = "Privacy Policy";
export const PRIVACY_DESCRIPTION =
  "How Inner Light handles calculator inputs, browser storage, analytics, and your choices.";

export const PRIVACY_LAST_UPDATED = LEGAL_LAST_UPDATED;

export const PRIVACY_INTRO = `Inner Light ("we," "us," "the site") provides astrology, panchang, and numerology calculators and content at inner-light.live. This policy explains what information we collect, how it's used, and what choices you have.`;

export const PRIVACY_SECTIONS: EditorialSection[] = [
  {
    heading: "Information you provide",
    paragraphs: [
      "When you use a calculator (birth chart, dasha, synastry, numerology, or similar), you may enter details such as a birth date, birth time, birth place, and, for numerology, a name. This information is used only to perform the calculation you've requested.",
      "If you join our email newsletter, you provide your email address. We use it only to send that newsletter. Buttondown stores the address and handles delivery; signup uses double opt-in (a confirmation email before you are fully subscribed). You can unsubscribe from any message they send.",
      "We do not require an account or login to use any calculator on this site. Calculations are anonymous: we don't ask who you are, and we don't build a profile tied to your identity.",
    ],
  },
  {
    heading: "How calculation data is handled",
    paragraphs: [
      "Your inputs are sent to our calculation service to compute your results. To avoid recomputing identical requests, we may cache a result using a one-way hash of your inputs (for example, a hashed combination of date, time, and location) alongside the computed result. This cached entry is not stored as a named or identifiable record, it's keyed to the hash of the inputs, not to you.",
      "We do not maintain a database of named birth profiles from calculator use. A separate account-based profile feature exists in our systems for future functionality, but the public calculators on this site do not use it.",
    ],
  },
  {
    heading: "Information stored in your browser",
    paragraphs: [
      "If you save a person's details for later reference (for example, to quickly recalculate a chart for the same birth details), that information is stored locally in your browser's storage, not on our servers. It stays on your device and is not transmitted to us beyond the calculation itself. You can clear this at any time by clearing your browser's local storage for this site.",
      "On panchang, choghadiya, Rahu Kaal, and Abhijit pages, a preferred place may also be saved in localStorage so the form can reopen with the same location. That saved place stays only in your browser.",
      "The optional share link for chart results contains birth date, time, and place only — never a name. Be mindful that sharing that link shares those birth details with whoever receives it.",
    ],
  },
  {
    heading: "Approximate and precise location on timing pages",
    paragraphs: [
      "For panchang-style timing tools, we may suggest an approximate place from the network request's IP-derived city and coordinates (provided by the hosting edge at request time). That approximate location is used only to prefill the form. We do not store it in a user database or log it for profiling.",
      "If you choose \"Use my current location,\" your browser may share precise coordinates with the page. Those coordinates are used only as calculation inputs for the timing request and are not stored or logged by us as a profile. The choice can be saved in your browser's localStorage so the form remembers it. Birth-place fields on chart and related calculators do not request or auto-fill visitor location.",
    ],
  },
  {
    heading: "Analytics",
    paragraphs: [
      "We use Google Analytics to understand how visitors use the site in aggregate: which pages are visited, how long people stay, and general traffic patterns. This helps us improve the site. Analytics loads only after you Accept on the cookie notice; if you Decline, we do not run Google Analytics in that browser until you clear this site's stored data.",
      `We take steps to prevent birth details and names entered into calculators from being sent to Google Analytics through page tracking. If you notice otherwise, please contact us at ${LEGAL_CONTACT_EMAIL}.`,
      "Google Analytics may use cookies or similar technology as part of its standard operation once you have accepted. You can also control or opt out through your browser settings or available opt-out tools.",
    ],
  },
  {
    heading: "Advertising",
    paragraphs: [
      "At present, this site does not display third-party advertising. If we introduce advertising in the future (such as Google AdSense), this policy will be updated to describe what data that involves, and any required consent mechanisms will be added before ads go live.",
    ],
  },
  {
    heading: "Third parties",
    paragraphs: [
      "Aside from Google Analytics as described above and Buttondown for optional newsletter email as described above, we do not sell, rent, or share your information with third parties. We do not send calculator inputs to any advertising or data broker service.",
    ],
  },
  {
    heading: "Data retention",
    paragraphs: [
      "Cached calculation results (hashed inputs plus computed output) may be retained to improve performance for repeated identical requests. Because these are not linked to an identifiable person, they are not something we can look up, remove, or associate with you individually beyond clearing the cache entry itself.",
      "Information saved in your browser's local storage is retained only on your device, under your control, until you clear it.",
    ],
  },
  {
    heading: "Your choices",
    paragraphs: [
      "You can use every calculator on this site without providing a name. You can clear locally saved people/results at any time via your browser settings. You can Decline analytics cookies on the first-visit notice (or clear this site's local storage to see the notice again). You can also opt out of Google Analytics using your browser or available opt-out extensions. You can avoid sharing calculator result links if you don't want the birth details in that URL shared further.",
    ],
  },
  {
    heading: "Children's privacy",
    paragraphs: [
      "This site is not directed at children, and we don't knowingly collect information from children. Birth chart and numerology calculations are general-interest content, not a data collection service, and require no account or persistent identity to use.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      'We may update this policy from time to time. The "Last updated" date at the top of this page reflects the most recent revision. Continued use of the site after a change constitutes acceptance of the updated policy.',
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `Questions about this policy or how your data is handled can be sent to ${LEGAL_CONTACT_EMAIL}.`,
    ],
  },
];

function privacyPlainText(): string {
  return [
    PRIVACY_TITLE,
    PRIVACY_DESCRIPTION,
    PRIVACY_LAST_UPDATED,
    PRIVACY_INTRO,
    LEGAL_OPERATOR_NAME,
    ...PRIVACY_SECTIONS.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join("\n");
}

assertNoLegalPlaceholders("privacy-policy", privacyPlainText());
