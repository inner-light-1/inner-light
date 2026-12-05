import Link from "next/link";

import { filterCoreLinks } from "@/lib/seo/recoveryCore";

type TopicLink = { href: string; label: string };

type TopicGroup = {
  id: string;
  title: string;
  blurb: string;
  links: TopicLink[];
};

/** Topic groups for the home page. Every href must be a recovery core path. */
const TOPIC_GROUPS: TopicGroup[] = [
  {
    id: "panchang",
    title: "Panchang & muhurta",
    blurb: "The day’s five limbs and timing windows from local sunrise.",
    links: [
      { href: "/panchang", label: "Today’s Panchang" },
      { href: "/panchang/choghadiya", label: "Choghadiya today" },
      { href: "/panchang/rahu-kaal", label: "Rahu Kaal" },
      { href: "/panchang/abhijit-muhurta", label: "Abhijit Muhurta" },
      { href: "/panchang/cities", label: "Panchang by city" },
      { href: "/panchang/choghadiya/cities", label: "Choghadiya by city" },
    ],
  },
  {
    id: "cities",
    title: "Popular city pages",
    blurb: "Prebuilt daily tables for the cities readers check most.",
    links: [
      { href: "/panchang/choghadiya/sharjah", label: "Sharjah Choghadiya" },
      { href: "/panchang/choghadiya/hamilton", label: "Hamilton Choghadiya" },
      { href: "/panchang/choghadiya/los-angeles", label: "Los Angeles Choghadiya" },
      { href: "/panchang/choghadiya/delhi", label: "Delhi Choghadiya" },
      { href: "/panchang/delhi", label: "Delhi Panchang" },
      { href: "/panchang/hamilton", label: "Hamilton Panchang" },
    ],
  },
  {
    id: "charts",
    title: "Charts & calculators",
    blurb: "Real ephemeris calculations from your date, time and place.",
    links: [
      { href: "/astrology/birth-chart", label: "Vedic birth chart (Kundli)" },
      { href: "/astrology/western-natal-chart", label: "Western natal chart" },
      { href: "/astrology/moon-sign-calculator", label: "Moon sign calculator" },
      { href: "/astrology/sun-sign-calculator", label: "Sun sign calculator" },
      { href: "/astrology/ascendant-calculator", label: "Ascendant calculator" },
      { href: "/numerology/life-path-calculator", label: "Life Path calculator" },
    ],
  },
  {
    id: "sky",
    title: "Sky & calendar",
    blurb: "Phases, stations and eclipses with exact UTC times.",
    links: [
      { href: "/astrology/2027-calendar", label: "Astrology calendar 2027" },
      { href: "/astrology/moon-phase", label: "Moon phase today" },
      { href: "/astrology/retrogrades-today", label: "Retrogrades today" },
      { href: "/astrology/transit-calendar", label: "Transit calendar 2026–2028" },
      { href: "/tools/planetary-positions", label: "Planetary positions" },
    ],
  },
  {
    id: "horoscopes",
    title: "Horoscopes & signs",
    blurb: "Sky-tied readings built from the Moon’s house each day.",
    links: [
      { href: "/astrology/horoscope", label: "Daily horoscope" },
      { href: "/astrology/horoscope/virgo/weekly", label: "Virgo weekly horoscope" },
      { href: "/astrology/horoscope/sagittarius/weekly", label: "Sagittarius weekly horoscope" },
      { href: "/astrology/compatibility", label: "Zodiac compatibility" },
      { href: "/astrology/signs/virgo", label: "Virgo sign profile" },
    ],
  },
  {
    id: "nakshatras",
    title: "Nakshatras & learning",
    blurb: "Sidereal tools and the guides behind them.",
    links: [
      { href: "/tools/degrees-to-nakshatra", label: "Degrees to nakshatra" },
      { href: "/tools/moon-nakshatra", label: "Moon nakshatra by date" },
      { href: "/tools/vimshottari-dasha", label: "Vimshottari dasha" },
      { href: "/learn/sidereal-vs-tropical", label: "Sidereal vs tropical" },
      { href: "/learn/nakshatras", label: "What is a nakshatra?" },
      { href: "/learn", label: "All guides" },
    ],
  },
];

/** Home topic hubs: links only to indexable recovery core URLs. */
export function HomeCoreTopics() {
  return (
    <section id="topics" aria-labelledby="home-topics-heading" className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="section-rule" aria-hidden />
          <h2 id="home-topics-heading" className="font-headline-lg text-headline-lg text-ink-primary">
            Explore by topic
          </h2>
        </div>
        <p className="font-body-md text-body-md text-ink-secondary">
          The most used Inner Light pages, grouped by what you want to check.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TOPIC_GROUPS.map((group) => {
          const links = filterCoreLinks(group.links);
          if (links.length === 0) return null;
          return (
            <nav
              key={group.id}
              aria-labelledby={`home-topic-${group.id}`}
              className="il-card rounded-2xl p-6 shadow-card"
            >
              <h3
                id={`home-topic-${group.id}`}
                className="font-headline-md text-headline-md text-ink-primary"
              >
                {group.title}
              </h3>
              <p className="mt-1 font-body-sm text-body-sm text-ink-secondary">{group.blurb}</p>
              <ul className="mt-4 flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-body-sm text-body-sm font-medium text-primary hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          );
        })}
      </div>
    </section>
  );
}
