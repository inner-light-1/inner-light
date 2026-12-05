// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { FaqItem } from "@/lib/seo/jsonld";

export const MOON_SIGN_EXPLAINER_BODY = `Your Sun sign is calculated from the date you were born. Your Moon sign depends on the time too, because the Moon moves through a new zodiac sign roughly every two and a half days. Two people born on the same date can have different Moon signs if the Moon changed sign sometime between their births.

In astrology, the Moon is usually read as the part of you that runs underneath the surface: mood, instinct, what makes you feel safe, how you respond before you've had time to think it through. Where the Sun describes how you show up, the Moon describes how you feel while you're doing it.`;

export const MOON_SIGN_SECTIONS: EditorialSection[] = [
  {
    heading: "How it's calculated",
    paragraphs: [
      "We take your birth date, time, and place, and calculate the Moon's exact tropical longitude at that moment using ephemeris data, then map that position to one of the 12 zodiac signs. Because the Moon changes sign roughly every 2.5 days, birth time matters here more than it does for your Sun sign. If your birth time is uncertain by more than a couple of hours, your Moon sign could fall on either side of a sign boundary.",
    ],
  },
  {
    heading: "Moon sign vs Sun sign vs Ascendant",
    paragraphs: [
      "Three placements, three different questions. Sun sign: your core identity and how you express it. Moon sign: your emotional instincts and inner world. Ascendant (Rising sign): the impression you give before anyone knows you.",
      "None of the three overrides the others. A person can have a bold Sun sign and a much quieter Moon sign, and both are accurate, just describing different layers.",
    ],
  },
];

export const MOON_SIGN_FAQS: FaqItem[] = [
  {
    question: "Can my Moon sign be the same as my Sun sign?",
    answer:
      "Yes. If the Moon happened to be passing through the same sign you were born under, both placements match. It's not more or less significant than having different signs, just a coincidence of timing.",
  },
  {
    question: "Do I need my exact birth time for this?",
    answer:
      "You need it to be accurate. Since the Moon changes sign every 2.5 days, an unknown or rough birth time can put you on the wrong side of a sign change, especially if you were born close to a sign boundary.",
  },
  {
    question: "Is the Moon sign more \"true\" than the Sun sign?",
    answer:
      "Neither is more true. They describe different things: outward identity versus inner emotional pattern. Full birth charts use both, along with the Ascendant and the rest of the planets.",
  },
  {
    question: "Why does my Moon sign feel more accurate to me than my Sun sign?",
    answer:
      "Some people relate more to their emotional patterns than their public persona, so the Moon sign can feel closer to home. That's a common, normal reaction, not a sign anything was calculated wrong.",
  },
];

export const SUN_SIGN_EXPLAINER_BODY = `Your Sun sign is the zodiac sign the Sun was passing through, from Earth's point of view, on the day you were born. It's the placement most people mean when they ask "what's your sign," and it's the only one of the major three that doesn't need your birth time to calculate, just the date.

In astrology, the Sun is generally read as your core identity: the version of you that's consistent across situations, and the qualities you're working toward expressing more fully over your life.`;

export const SUN_SIGN_SECTIONS: EditorialSection[] = [
  {
    heading: "How it's calculated",
    paragraphs: [
      "The zodiac is divided into 12 roughly month-long segments, corresponding to the tropical positions the Sun moves through over the year. We calculate the Sun's exact tropical longitude for your birth date and map it to the segment it falls in. Near a sign's start or end date, the exact year matters, since the Sun doesn't cross into the next sign on precisely the same calendar day every year.",
    ],
  },
  {
    heading: "Sun sign vs Moon sign vs Ascendant",
    paragraphs: [
      "The Sun sign is your headline. The Moon sign is your emotional interior. The Ascendant is your outward first impression, calculated from your birth time and location rather than the date alone. A full birth chart reads all three together, plus the other planets, rather than any one in isolation.",
    ],
  },
  {
    heading: "The tropical zodiac and the seasons",
    paragraphs: [
      "Western astrology uses the tropical zodiac, which is anchored to the seasons rather than to fixed background stars. Aries always begins at the spring equinox in the Northern Hemisphere, regardless of where the constellations have drifted to over the centuries. This is different from the sidereal zodiac used in Vedic astrology, which does track the visible constellations. Neither is more \"correct,\" they're two different reference systems.",
    ],
  },
];

export const SUN_SIGN_FAQS: FaqItem[] = [
  {
    question: "Why does my Sun sign sometimes show up differently on different sites?",
    answer:
      "Usually a time zone issue. If you were born close to a sign's start or end date, the exact moment of the Sun's sign change (often calculated in UTC) can shift your sign depending on which time zone a site assumes for your birth date. Using your correct birth date and location avoids this.",
  },
  {
    question: "Is the Sun sign the most important part of a birth chart?",
    answer:
      "It's the most commonly known, but not necessarily the most psychologically significant. Many astrologers weigh the Ascendant and Moon sign just as heavily, sometimes more, depending on the chart.",
  },
  {
    question: "Why do Western and Vedic sites sometimes give me different signs?",
    answer:
      "They use different zodiac systems: tropical (Western) versus sidereal (Vedic). The sidereal zodiac is offset from the tropical one by roughly 24 degrees today, which can shift a placement into the neighboring sign. Neither calculation is wrong, they're answering the question differently.",
  },
];

export const ASCENDANT_EXPLAINER_BODY = `The Ascendant, or Rising sign, is the zodiac sign that was rising on the eastern horizon at the exact moment and place you were born. Unlike the Sun sign, it depends entirely on birth time and location, not just date, which is why it's often the hardest of the three major placements to calculate accurately.

In astrology, the Ascendant is generally read as the impression you give before people get to know you: your instinctive first reaction to new situations, and the "front door" through which the rest of your chart gets expressed.`;

export const ASCENDANT_SECTIONS: EditorialSection[] = [
  {
    heading: "Why birth time matters",
    paragraphs: [
      "The Ascendant changes roughly every two hours as the Earth rotates, meaning two people born on the same date and even the same city can have different Ascendants if they were born a few hours apart. A birth time that's off by even 15-20 minutes can be enough to shift the calculated Ascendant near a sign boundary. If you don't know your exact birth time, your Ascendant result here should be treated as approximate.",
    ],
  },
  {
    heading: "How it's calculated",
    paragraphs: [
      "We use your birth date, time, and precise location (latitude and longitude) to calculate which zodiac degree was crossing the eastern horizon at that moment. This also determines the starting point for the 12 houses in a full birth chart, since houses are counted from the Ascendant.",
    ],
  },
  {
    heading: "Ascendant vs Sun sign vs Moon sign",
    paragraphs: [
      "The Sun sign describes your core identity. The Moon sign describes your emotional interior. The Ascendant describes your instinctive outward approach, the way you tend to walk into a room before anyone's spoken to you. All three are read together in a full chart, not as competing answers to the same question.",
    ],
  },
  {
    heading: "The Ascendant and the 12 houses",
    paragraphs: [
      "In a full birth chart, the sign on your Ascendant becomes the first house, and the remaining 11 houses follow in zodiac order from there. This is why the same planet placement can mean something different for two people with different Ascendants, the houses it falls into shift depending on where the chart starts counting.",
    ],
  },
];

export const ASCENDANT_FAQS: FaqItem[] = [
  {
    question: "I don't know my exact birth time. Can I still get an accurate Ascendant?",
    answer:
      "Not reliably. Since the Ascendant changes roughly every two hours, an unknown birth time makes this calculation approximate at best. If your birth certificate or hospital record has a time, that's worth tracking down before trusting this result closely.",
  },
  {
    question: "Why is my Ascendant a completely different sign from my Sun sign?",
    answer:
      "This is normal and expected for most people. The two are calculated independently, one from your birth date, the other from the exact moment and place, so there's no reason they'd usually match.",
  },
  {
    question: "Does the Ascendant matter more than the Sun sign?",
    answer:
      "Different astrologers weigh them differently. Many consider the Ascendant highly significant since it anchors the entire house system in a full chart, but it's not universally treated as more important than the Sun sign, just a different kind of information.",
  },
  {
    question: "What happens if my birth time is off by a few minutes?",
    answer:
      "For most of the two-hour window, a few minutes won't change your Ascendant sign. Near the edges of that window, close to a sign change, a small error could shift the result into the neighboring sign. This is the main reason chart readers ask for as precise a birth time as possible.",
  },
];

export const NAVAMSHA_EXPLAINER_BODY = `The Navamsha, or D9 chart, is one of the divisional charts used in Vedic astrology. It's built by dividing each sign of your main birth chart (the D1, or Rashi chart) into nine equal parts, then plotting where your planets fall within those finer divisions. Traditionally, it's read alongside the D1 for a more detailed look at a person's inner strength and marriage or partnership potential.`;

export const NAVAMSHA_SECTIONS: EditorialSection[] = [
  {
    heading: "When the D9 is used",
    paragraphs: [
      "Vedic astrologers commonly look at the D9 in two situations: to check how strong a planet's placement really is, since a planet that looks weak in the D1 can look stronger in the D9 or vice versa, and specifically for questions about marriage, long-term partnership, and a person's spouse.",
    ],
  },
  {
    heading: "How the D9 differs from the D1",
    paragraphs: [
      "The D1 (Rashi) chart is the main birth chart, calculated directly from your birth date, time, and place. The D9 is derived from the D1 by subdividing each sign into nine parts and reassigning a new sign to each of your planets based on which of those nine parts they fall into. It's a finer lens on the same birth data, not a separate, independent chart.",
    ],
  },
  {
    heading: "How to read the nine divisions",
    paragraphs: [
      "Each zodiac sign in your D1 chart is split into nine equal 3°20' segments. Depending on which segment a planet falls into, and whether the sign is cardinal, fixed, or mutable, that segment maps to one of the 12 zodiac signs in the D9. A planet doesn't need to be in the same sign in both charts, and often isn't.",
    ],
  },
];

export const NAVAMSHA_FAQS: FaqItem[] = [
  {
    question: "Do I need my exact birth time for an accurate Navamsha?",
    answer:
      "Yes, for the same reason your D1 chart does. Since the D9 subdivides each sign into small segments, even a small birth time error can shift a planet into the wrong Navamsha segment.",
  },
  {
    question: "Why is my D9 so different from my D1?",
    answer:
      "This is expected and normal. The D9 is a finer subdivision of your D1, so planets frequently land in different signs across the two charts, that difference is part of what the D9 is meant to reveal.",
  },
  {
    question: "Is the Navamsha more important than the main birth chart?",
    answer:
      "They serve different purposes. The D1 is the primary chart for most general reading; the D9 adds a more detailed layer, especially for questions about strength and partnership. Most Vedic astrologers read them together rather than choosing one over the other.",
  },
];

export const BIRTH_CHART_EXPLAINER_BODY =
  "A birth chart is a map of the sky at a particular moment and place. The date sets the planetary positions. The time and location set the eastern horizon and the houses. The astrological system, Vedic (sidereal) or Western (tropical), decides how those positions are named and drawn. Inner Light calculates both from the same birth details: a D1 Kundli and a Western natal chart, with Lagna, Moon, Sun, Nakshatra, houses, and the current Vimshottari dasha when birth time is known.";

export const NATAL_CHART_EXPLAINER_HEADING = "What is a natal chart?";

export const NATAL_CHART_EXPLAINER_BODY =
  "A natal chart is a map of where the Sun, Moon, and planets stood at birth. Western astrology uses the tropical zodiac, aligned to the seasons, with 0° Aries at the March equinox. Vedic astrology uses the sidereal zodiac, aligned to the stars, usually with the Lahiri ayanamsha. The planets are the same; the frame that names their signs differs, which is why a tropical Sun sign is often the sign after the sidereal one. Inner Light calculates both from one set of birth details.";

export const NATAL_CHART_FAQ = {
  question: NATAL_CHART_EXPLAINER_HEADING,
  answer: NATAL_CHART_EXPLAINER_BODY,
} as const;

export const BIRTH_CHART_FAQS: FaqItem[] = [
  {
    question: "What is a birth chart?",
    answer: BIRTH_CHART_EXPLAINER_BODY,
  },
  {
    question: "Why does birth time matter?",
    answer:
      "The rising sign moves about every two hours. Lagna, the twelve houses, and Vimshottari dasha all need a clock time. Without one, planetary signs are still calculated; the Ascendant and houses wait until a time is known.",
  },
  {
    question: "What is the difference between Vedic and Western charts?",
    answer:
      "Vedic charts on this page use the sidereal zodiac and a D1 rashi drawing. Western charts use the tropical zodiac and a natal wheel with major aspects. Both are calculated from the same date, time, and place.",
  },
  {
    question: "What is Lahiri ayanamsha?",
    answer:
      "Ayanamsha is the offset between the tropical and sidereal starting points. Lahiri is the offset most widely used in Indian astrology. Vedic positions on Inner Light use it when that option is selected.",
  },
];
