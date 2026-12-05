// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { CardLink } from "@/features/content/components/CardLink";

type TopicCard = {
  title: string;
  body: string;
  href: string;
  linkLabel: string;
};

const CARDS: TopicCard[] = [
  {
    title: "Kundli (D1)",
    body: "The main Vedic birth chart: Grahas in rashi, drawn North, South, or East Indian style.",
    href: "/learn/kundli",
    linkLabel: "What is a Kundli?",
  },
  {
    title: "Lagna",
    body: "The rising sign and the twelve houses, counted from the eastern horizon at birth.",
    href: "/learn/lagna",
    linkLabel: "What is Lagna?",
  },
  {
    title: "Natal Chart",
    body: "The classic Western zodiac — Sun, Moon, and rising sign.",
    href: "/astrology/western-natal-chart",
    linkLabel: "Open Natal Chart",
  },
  {
    title: "Nakshatra",
    body: "The Moon’s lunar mansion and Pada, which also start the Vimshottari dasha.",
    href: "/learn/nakshatras",
    linkLabel: "The 27 Nakshatras",
  },
  {
    title: "Panchang",
    body: "Tithi, Vara, Nakshatra, Yoga, and Karana for a date and place, with sunrise windows.",
    href: "/panchang",
    linkLabel: "Open panchang",
  },
  {
    title: "Choghadiya",
    body: "Eight daytime and eight nighttime watches for choosing a time to begin.",
    href: "/panchang/choghadiya",
    linkLabel: "Open choghadiya",
  },
  {
    title: "Vimshottari Dasha",
    body: "The current Mahadasha and Antardasha, counted from the Moon’s Nakshatra.",
    href: "/astrology/dasha",
    linkLabel: "Open Vimshottari Dasha",
  },
  {
    title: "Numerology",
    body: "Life Path and name numbers from a date and a name, in Pythagorean or Chaldean form.",
    href: "/numerology",
    linkLabel: "Open numerology",
  },
  {
    title: "Synastry",
    body: "Two charts compared by major aspects, with Ashta Koota from the two Moons.",
    href: "/astrology/synastry",
    linkLabel: "Compare two charts",
  },
];

export function TopicGrid() {
  return (
    <section className="flex flex-col gap-6">
      <div className="max-w-2xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">On this site</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">Where to go next</h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          The same birth details can be read as a Kundli, a natal wheel, or a comparison with
          another chart. Panchang and numerology answer different questions from the same day.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => (
          <CardLink
            key={card.title}
            href={card.href}
            className="flex flex-col justify-between gap-4 border border-outline-variant bg-surface-container-lowest p-5 hover:border-primary hover:bg-surface-container-low"
          >
            <div className="flex flex-col gap-2">
              <h3 className="font-serif text-title-lg text-on-surface">{card.title}</h3>
              <p className="text-body-md text-on-surface-variant">{card.body}</p>
            </div>
            <span className="text-label-sm text-primary group-hover:text-primary-container">
              {card.linkLabel}
            </span>
          </CardLink>
        ))}
      </div>
    </section>
  );
}
