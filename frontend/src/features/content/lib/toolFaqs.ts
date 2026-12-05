// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { FaqItem } from "@/lib/seo/jsonld";

/** Home + top tool FAQs built from facts already stated on those pages (40–60 words). */
export const HOME_FAQS: FaqItem[] = [
  {
    question: "What can I calculate on Inner Light?",
    answer:
      "Inner Light offers free Western and Vedic birth charts, daily horoscopes for all twelve signs, moon phase and retrograde lists, city panchang and choghadiya tables, and classical numerology. Each tool uses your date, time, and place or a listed city so the result matches local sunrise and civil time.",
  },
  {
    question: "Do I need an account to use the calculators?",
    answer:
      "No account is required. Open a calculator, enter birth details or pick a city and date, then run the calculation in the browser. Results stay on the page for that session. Newsletter signup is optional if you want a short daily note by email.",
  },
  {
    question: "How is the daily horoscope produced?",
    answer:
      "Daily horoscope pages use the live sky for the civil day: planetary positions and simple thematic sentences for love, work, money, and wellbeing. Readings are educational astronomy-based notes, not personal predictions, and refresh when the site rebuilds for that UTC date.",
  },
];

export const WESTERN_NATAL_FAQS: FaqItem[] = [
  {
    question: "What is a Western natal chart?",
    answer:
      "A Western natal chart maps the tropical zodiac positions of the Sun, Moon, and planets at your birth moment for a chosen place. Inner Light’s natal chart tool returns those placements from the same birth date, time, and coordinates you enter, without requiring a login.",
  },
  {
    question: "What birth details do I need?",
    answer:
      "Enter a calendar birth date, a clock time, and a place so longitude and latitude can be resolved. Accurate time and place matter most for rising sign and house cusps. If time is unknown, the tool still shows planetary signs but rising data is less reliable.",
  },
];

export const HOROSCOPE_FAQS: FaqItem[] = [
  {
    question: "How often do daily horoscopes update?",
    answer:
      "Daily horoscope pages are rebuilt for the current civil day and cover all twelve sun signs. Weekly and monthly sections use longer date ranges. Open a sign page for love, career, and wellbeing themes written in plain language from that day’s sky context.",
  },
  {
    question: "Are these personal predictions?",
    answer:
      "No. The horoscope text is a general sky-tied reading for a sun sign on a given day, week, or month. It does not use your full birth chart. For personal placements, use the natal or Vedic birth chart calculators with your exact birth details.",
  },
];

export const MOON_PHASE_FAQS: FaqItem[] = [
  {
    question: "What does the moon phase page show?",
    answer:
      "The moon phase page reports today’s phase name, approximate illumination, and the next New and Full Moon dates. Figures come from astronomical position data for the reference sky used on the site, so you can check the current lunar cycle without an app install.",
  },
  {
    question: "Why does illumination change during the day?",
    answer:
      "The Moon’s illuminated fraction changes continuously as it moves relative to the Sun. The page shows a snapshot for the site’s reference calculation time. Nearby hours can differ slightly; the listed next New and Full dates mark the main cycle turns.",
  },
];

export const RETROGRADE_FAQS: FaqItem[] = [
  {
    question: "What does retrograde mean here?",
    answer:
      "Retrograde means a planet appears to move backward against the zodiac from Earth’s view. The retrogrades page lists which planets are retrograde today and when each is due to turn direct, based on ephemeris positions, so you can scan the list without reading a full chart.",
  },
  {
    question: "Does retrograde change my birth chart?",
    answer:
      "A birth chart records whether a planet was retrograde at your birth moment. Today’s retrograde list is about the current sky, not your natal file. Use the natal or Vedic chart tools if you need birth-time retrograde status for a person.",
  },
];

export const VEDIC_CHART_FAQS: FaqItem[] = [
  {
    question: "What is a Vedic birth chart (Kundli)?",
    answer:
      "A Vedic Kundli is a sidereal D1 chart of planetary signs and houses for your birth date, time, and place. Inner Light computes that map from the details you enter so you can inspect graha placements without creating an account.",
  },
  {
    question: "How is this different from a Western natal chart?",
    answer:
      "Vedic charts use the sidereal zodiac and Lahiri ayanamsha; Western natal charts on this site use the tropical zodiac. The same birth moment can place planets in different signs under each system. Pick the tool that matches the tradition you want to read.",
  },
];

export const NUMEROLOGY_FAQS: FaqItem[] = [
  {
    question: "Which numerology systems are available?",
    answer:
      "Inner Light covers classical Pythagorean life-path style numbers and a Chaldean name-number table. Open Numerology for the overview, Life Path for birth-date digits, and Chaldean for letter values. Each page explains the method before you calculate so you know which digit rules apply.",
  },
  {
    question: "Do numerology results use my birth place?",
    answer:
      "Life-path style numbers are derived from the calendar birth date digits, not from latitude or longitude. Name numbers use the spelling you enter under the chosen letter system. Place is not required for these numerology tools on Inner Light at all.",
  },
];

export const PANCHANG_FAQS: FaqItem[] = [
  {
    question: "What is panchang on this site?",
    answer:
      "Panchang here means the five limbs of a civil day at a place: tithi, vara, nakshatra, yoga, and karana, with sunrise and related muhurta windows. Enter a date and city or coordinates; the table is timed from that location’s local horizon, not a single national sheet.",
  },
  {
    question: "Why do city pages differ on the same date?",
    answer:
      "Sunrise and lunar limbs depend on longitude and latitude. Two cities that share a clock zone can still differ in sunrise and therefore in when a tithi or nakshatra boundary falls. Each city page uses that city’s stored coordinates for the table.",
  },
];

export const CHOGHADIYA_FAQS: FaqItem[] = [
  {
    question: "What is choghadiya?",
    answer:
      "Choghadiya divides the time from local sunrise to sunset, and sunset to the next sunrise, into eight named watches. The weekday sets the order of Amrit, Shubh, Labh, Chal, Rog, Kaal, and Udveg. Inner Light times those windows from the place you select.",
  },
  {
    question: "How do I read day versus night choghadiya?",
    answer:
      "Day choghadiya covers sunrise to sunset; night covers sunset to the next sunrise. Each block lists a quality name and a start–end clock time in local civil time for that place. Use Yesterday, Today, or Tomorrow to shift the civil date on city pages.",
  },
];

export const MOON_SIGN_FAQS: FaqItem[] = [
  {
    question: "How does the moon sign calculator work?",
    answer:
      "The moon sign calculator finds the sidereal or chart Moon sign from the birth date, time, and place you enter. Accurate time matters because the Moon moves quickly. The result is a calculated placement for that moment, not a daily horoscope paragraph for a sun sign.",
  },
  {
    question: "Why might my moon sign differ from another site?",
    answer:
      "Sites may use tropical versus sidereal zodiacs or different ayanamsha values. Inner Light’s Vedic-oriented moon tool follows the site’s sidereal method and ayanamsha setting. Compare those chart settings carefully before assuming an error if another app shows a neighbouring sign.",
  },
];

export const SYNASTRY_FAQS: FaqItem[] = [
  {
    question: "What does the synastry tool compare?",
    answer:
      "Synastry compares two natal charts from the birth details you enter for each person. The page highlights relationship-oriented contacts in plain language based on those charts. It is a chart comparison aid, not a guarantee of compatibility outcomes or advice.",
  },
  {
    question: "Do both people need exact birth times?",
    answer:
      "Exact times improve rising signs and house-based contacts between the two charts. If one time is unknown, planetary sign comparisons can still run, but angle and house overlays are weaker. Enter the best known clock times and places for both people.",
  },
];
