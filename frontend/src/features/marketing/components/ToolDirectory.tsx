// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { CardLink } from "@/features/content/components/CardLink";
import { MarkGlyph } from "@/features/discovery/Discovery";
import type { ExploreIconName } from "@/features/discovery/catalog";

type ToolCard = {
  name: string;
  body: string;
  href: string;
  linkLabel: string;
  icon: ExploreIconName;
};

/** Six primary tools: Western sky tools first, Vedic and numerology after. */
const HOME_TOOLS: ToolCard[] = [
  {
    name: "Natal Chart",
    body: "The classic Western zodiac: Sun, Moon, and rising sign from the same birth details.",
    href: "/astrology/western-natal-chart",
    linkLabel: "Open Natal Chart",
    icon: "chart",
  },
  {
    name: "Daily Horoscope",
    body: "Today’s reading for all twelve signs: love, career, money, and wellbeing.",
    href: "/astrology/horoscope",
    linkLabel: "Open daily horoscope",
    icon: "sun",
  },
  {
    name: "Moon Phase",
    body: "Today’s phase, illumination, and the next New and Full Moon dates.",
    href: "/astrology/moon-phase",
    linkLabel: "Open moon phase",
    icon: "moon",
  },
  {
    name: "Retrogrades Today",
    body: "Which planets are retrograde now, and when each turns direct.",
    href: "/astrology/retrogrades-today",
    linkLabel: "Open retrogrades",
    icon: "sparkle",
  },
  {
    name: "Vedic Birth Chart (Kundli)",
    body: "A map of the sky at birth: Vedic D1 Kundli from date, time, and place.",
    href: "/astrology/birth-chart",
    linkLabel: "Open Vedic Birth Chart (Kundli)",
    icon: "vedic",
  },
  {
    name: "Numerology",
    body: "Life path and name numbers from classical Pythagorean and Chaldean methods.",
    href: "/numerology",
    linkLabel: "Open numerology",
    icon: "numbers",
  },
];

export function ToolDirectory() {
  return (
    <section id="calculators" aria-label="Calculators" className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="section-rule" aria-hidden />
          <h2 className="font-headline-lg text-headline-lg text-ink-primary">Calculators</h2>
        </div>
        <p className="font-body-md text-body-md text-ink-secondary">
          Start with a chart, a day, or a name - each tool returns a real calculation.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {HOME_TOOLS.map((tool) => (
          <li key={tool.href}>
            <CardLink
              href={tool.href}
              className="il-card flex h-full flex-col justify-between space-y-4 rounded-2xl p-6 shadow-card transition-all hover:shadow-card-hover"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-low text-primary">
                  <MarkGlyph name={tool.icon} />
                </div>
                <h3 className="font-headline-md text-headline-md text-ink-primary">{tool.name}</h3>
                <p className="font-body-sm text-body-sm leading-relaxed text-ink-secondary">
                  {tool.body}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-body-sm text-[13px] font-medium text-primary">
                {tool.linkLabel} →
              </span>
            </CardLink>
          </li>
        ))}
      </ul>
      <p className="pt-2 font-body-sm text-body-sm text-ink-muted">
        Looking for more?{" "}
        <Link href="/tools/degrees-to-nakshatra" className="text-primary hover:underline">
          Degrees to Nakshatra
        </Link>
        ,{" "}
        <Link href="/tools/planetary-positions" className="text-primary hover:underline">
          Planetary Positions
        </Link>
        ,{" "}
        <Link href="/tools/moon-nakshatra" className="text-primary hover:underline">
          Moon nakshatra by date
        </Link>
        ,{" "}
        <Link href="/tools/sidereal-sun-moon" className="text-primary hover:underline">
          Sidereal Sun and Moon
        </Link>
        ,{" "}
        <Link href="/tools/vimshottari-dasha" className="text-primary hover:underline">
          Vimshottari from birth details
        </Link>
        ,{" "}
        <Link href="/numerology/chaldean" className="text-primary hover:underline">
          Chaldean numerology
        </Link>
        ,{" "}
        <Link href="/panchang" className="text-primary hover:underline">
          Panchang
        </Link>
        ,{" "}
        <Link href="/astrology/synastry" className="text-primary hover:underline">
          Synastry
        </Link>
        , the{" "}
        <Link href="/love-calculator" className="text-primary hover:underline">
          Love Calculator
        </Link>
        , and free{" "}
        <Link href="/widgets" className="text-primary hover:underline">
          embeddable astrology widgets
        </Link>{" "}
        for your own site.
      </p>
    </section>
  );
}
