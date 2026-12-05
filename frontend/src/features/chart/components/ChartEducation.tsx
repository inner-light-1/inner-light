// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import {
  ASCENDANT_RELATED,
  BIRTH_CHART_RELATED,
  MOON_SIGN_RELATED,
  NAVAMSHA_RELATED,
  SUN_SIGN_RELATED,
  WESTERN_CHART_RELATED,
} from "@/features/learn/related";
import {
  ASCENDANT_FAQS,
  ASCENDANT_SECTIONS,
  BIRTH_CHART_FAQS,
  MOON_SIGN_FAQS,
  MOON_SIGN_SECTIONS,
  NATAL_CHART_FAQ,
  NAVAMSHA_FAQS,
  NAVAMSHA_SECTIONS,
  SUN_SIGN_FAQS,
  SUN_SIGN_SECTIONS,
} from "@/features/chart/lib/explainer";
import type { BirthChartVariant } from "@/features/chart/lib/chartVariant";

const VEDIC_SECTIONS = [
  {
    heading: "Start with the three anchors",
    kicker: "How to read the chart",
    paragraphs: [
      "Begin with Lagna, the Moon, and the Sun. Lagna is the sign on the eastern horizon at the recorded time; it is the starting point of the houses. The Moon shows the mind’s weather and, in Vedic astrology, the Nakshatra that starts the dasha clock. The Sun is a third center: vitality, purpose, and the father.",
      "Those three are not the whole chart. They tell you where to stand before you read the rest of the planets.",
    ],
  },
  {
    heading: "Read the planets",
    paragraphs: [
      "Each Graha has a portfolio. The Sun is associated with vitality and authority; the Moon with mind and fluctuation; Mars with heat and courage; Mercury with speech and calculation; Jupiter with dharma and growth; Venus with pleasure and partnership; Saturn with time and endurance. Rahu and Ketu, the lunar nodes, are treated as Grahas as well: appetite and release, the foreign and the already-lived.",
      "A planet’s meaning in a chart is not that list alone. It is that list, colored by sign, housed by bhava, and timed by dasha.",
    ],
  },
  {
    heading: "Read the signs",
    paragraphs: [
      "The twelve rashis from Aries to Pisces are the styles through which a planet acts. Fire signs (Aries, Leo, Sagittarius) are initiating; earth (Taurus, Virgo, Capricorn) consolidating; air (Gemini, Libra, Aquarius) relating through idea; water (Cancer, Scorpio, Pisces) relating through feeling. The same Mars is a different instrument in Virgo than in Aries.",
    ],
  },
  {
    heading: "Read the houses",
    paragraphs: [
      "The twelve houses give those planets somewhere to act: body and presence in the first, livelihood in the tenth, partnership in the seventh, home in the fourth, and so on around the wheel. Inner Light counts Vedic houses as whole signs from the Lagna. Western houses use the system chosen in the form.",
    ],
  },
  {
    heading: "Bring them together",
    paragraphs: [
      "A useful reading is relational. The lord of the tenth sitting in the sixth is a different vocational picture from that same lord exalted in the tenth. Aspects, yogas, Nakshatra, and the current Mahadasha are ways of seeing those relationships. No single line in the table is the chart.",
    ],
  },
  {
    heading: "Vedic and Western, sidereal and tropical",
    paragraphs: [
      "The Vedic D1 chart uses the sidereal zodiac, usually with Lahiri ayanamsha: the signs stay with the stars. The Western natal chart uses the tropical zodiac: 0° Aries at the March equinox, so the signs stay with the seasons. Switch the tabs on this page to see both from the same birth details.",
      "If birth time is unknown, planetary signs are still calculated. The rising sign, houses, and dasha need a clock time because they depend on the horizon.",
    ],
  },
];

const WESTERN_SECTIONS = [
  {
    heading: "Start with rising, Moon, and Sun",
    kicker: "How to read the chart",
    paragraphs: [
      "The rising sign is the tropical sign on the eastern horizon. It begins the houses. The Moon is the faster, more intimate rhythm. The Sun is the seasonal center most people already know. Read those three before treating any one of them as the whole person.",
    ],
  },
  {
    heading: "Planets, signs, houses, aspects",
    paragraphs: [
      "Planets describe functions, signs describe style, houses describe the area of life, and aspects describe the conversation between two points. Conjunction, opposition, trine, square, and sextile are the five majors on Inner Light. The orb is how far the angle may stand from exact and still be counted.",
    ],
  },
  {
    heading: "Tropical and sidereal",
    paragraphs: [
      "This page uses the tropical zodiac. The same birth details on the birth chart page also produce a sidereal Kundli. Neither frame is a correction of the other; they are two long-standing ways of naming the same sky.",
    ],
  },
];

type ChartEducationProps = {
  variant?: BirthChartVariant;
};

export function ChartEducation({ variant = "birth-chart" }: ChartEducationProps) {
  const western = variant === "western-natal";

  const nextPage =
    variant === "navamsha"
      ? "navamsha"
      : variant === "moon-sign"
        ? "moonSign"
        : variant === "sun-sign"
          ? "sunSign"
          : variant === "ascendant"
            ? "ascendant"
            : western
              ? "westernChart"
              : "vedicChart";

  if (variant === "navamsha") {
    return (
      <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
        <EditorialSections sections={NAVAMSHA_SECTIONS} />
        <FaqList items={NAVAMSHA_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks
          links={NAVAMSHA_RELATED}
          page={nextPage}
          exclude="/astrology/navamsha-chart"
        />
      </div>
    );
  }

  if (variant === "moon-sign") {
    return (
      <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
        <EditorialSections sections={MOON_SIGN_SECTIONS} />
        <FaqList items={MOON_SIGN_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks
          links={MOON_SIGN_RELATED}
          page={nextPage}
          exclude="/astrology/moon-sign-calculator"
        />
      </div>
    );
  }

  if (variant === "sun-sign") {
    return (
      <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
        <EditorialSections sections={SUN_SIGN_SECTIONS} />
        <FaqList items={SUN_SIGN_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks
          links={SUN_SIGN_RELATED}
          page={nextPage}
          exclude="/astrology/sun-sign-calculator"
        />
      </div>
    );
  }

  if (variant === "ascendant") {
    return (
      <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
        <EditorialSections sections={ASCENDANT_SECTIONS} />
        <FaqList items={ASCENDANT_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks
          links={ASCENDANT_RELATED}
          page={nextPage}
          exclude="/astrology/ascendant-calculator"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={western ? WESTERN_SECTIONS : VEDIC_SECTIONS} />
      {!western ? (
        <section className="max-w-3xl">
          <h2 className="font-serif text-headline-md text-on-surface">What the words on the chart mean</h2>
          <ul className="mt-4 flex flex-col gap-3 text-body-md text-on-surface-variant">
            <li>
              <span className="text-on-surface">Kundli</span>: the Vedic birth chart, here the D1
              rashi chart.
            </li>
            <li>
              <span className="text-on-surface">Lagna</span>: the Ascendant, the sign rising in the
              east.
            </li>
            <li>
              <span className="text-on-surface">Nakshatra</span>: one of 27 lunar mansions; the
              Moon’s Nakshatra starts the dasha.
            </li>
            <li>
              <span className="text-on-surface">Pada</span>: a quarter of a Nakshatra (3°20′).
            </li>
            <li>
              <span className="text-on-surface">Graha</span>: a planetary factor, including Rahu
              and Ketu.
            </li>
            <li>
              <span className="text-on-surface">Mahadasha</span>: the current long planetary period
              in the 120-year Vimshottari sequence.
            </li>
          </ul>
          <p className="mt-4 text-body-md text-on-surface-variant">
            Longer notes live in the{" "}
            <Link href="/learn" className="text-primary hover:text-primary-container">
              guides
            </Link>
            .
          </p>
        </section>
      ) : null}
      <FaqList items={western ? [NATAL_CHART_FAQ] : BIRTH_CHART_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks
        links={western ? WESTERN_CHART_RELATED : BIRTH_CHART_RELATED}
        page={nextPage}
      />
    </div>
  );
}
