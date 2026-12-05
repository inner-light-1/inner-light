import Link from "next/link";
import { notFound } from "next/navigation";

import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { CALENDAR_2027_PATH, type SkyEvent } from "@/features/sky/lib/skyEvents";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { calendar2027JsonLd } from "@/lib/seo/jsonld";
import { PageAd } from "@/shared/components/PageAd";

const KIND_LABEL: Record<SkyEvent["kind"], string> = {
  retrograde: "Retrograde",
  moon: "Moon",
  festival: "Festival",
  eclipse: "Eclipse",
  other: "Sky",
};

const KIND_ORDER: SkyEvent["kind"][] = ["retrograde", "moon", "eclipse", "other", "festival"];

const RELATED_LINKS = [
  { href: "/astrology/transit-calendar", label: "Transit calendar 2026-2028" },
  { href: "/astrology/retrogrades-today", label: "Retrogrades today" },
  { href: "/astrology/moon-phase", label: "Moon phase today" },
  { href: "/blog/mercury-retrograde-2027", label: "Mercury retrograde 2027" },
  { href: "/blog/eclipses-2027-dates-visibility", label: "Eclipses in 2027" },
  { href: "/festivals", label: "Festival guides" },
  { href: "/tools/planetary-positions", label: "Planetary positions" },
];

const MONTH_FORMAT = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

function isAllDay(event: SkyEvent): boolean {
  return event.kind === "festival" && /T00:00:00(\.000)?Z$/.test(event.startsAt);
}

function utcLabel(event: SkyEvent): string {
  const at = new Date(event.startsAt);
  if (Number.isNaN(at.getTime())) return event.startsAt;
  if (isAllDay(event)) return `${DAY_FORMAT.format(at)} (date)`;
  return `${DAY_FORMAT.format(at)}, ${TIME_FORMAT.format(at)} UTC`;
}

function groupByMonth(events: SkyEvent[]): { month: string; rows: SkyEvent[] }[] {
  const groups: { month: string; rows: SkyEvent[] }[] = [];
  for (const event of events) {
    const month = MONTH_FORMAT.format(new Date(event.startsAt));
    const last = groups[groups.length - 1];
    if (last?.month === month) last.rows.push(event);
    else groups.push({ month, rows: [event] });
  }
  return groups;
}

type Calendar2027ViewProps = {
  events: SkyEvent[];
  icsHref: string;
  updated?: string;
};

export function Calendar2027View({ events, icsHref, updated }: Calendar2027ViewProps) {
  if (events.length === 0) notFound();

  const counts = KIND_ORDER.map((kind) => ({
    kind,
    count: events.filter((event) => event.kind === kind).length,
  })).filter((entry) => entry.count > 0);
  const dated = updated ?? "2026-12-05";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={calendar2027JsonLd(dated)} />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Sky calendar</p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">Astrology calendar 2027</h1>
        <AuthorByline className="mt-3 normal-case tracking-normal" />
        <p className="mt-4 text-body-md text-on-surface-variant">
          Every planetary station, new and full moon, eclipse, equinox and solstice in 2027, plus major
          festival dates, with exact UTC and reference times for US Eastern, US Pacific, UK, and
          Australia Eastern. For degrees across 2026-2028 see the{" "}
          <Link href="/astrology/transit-calendar" className="text-primary hover:text-primary-container">
            transit calendar
          </Link>
          .
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 font-mono text-label-sm text-on-surface-variant">
          <li className="border border-outline-variant px-2 py-1">{events.length} events</li>
          {counts.map(({ kind, count }) => (
            <li key={kind} className="border border-outline-variant px-2 py-1">
              {KIND_LABEL[kind]}: {count}
            </li>
          ))}
        </ul>
        <p className="mt-4">
          <a
            href={icsHref}
            download
            className="inline-flex border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface hover:border-primary"
          >
            Download .ics
          </a>
        </p>
      </header>

      <PageAd slot="upper" />

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
          <thead>
            <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
              <th className="px-3 py-2">Event</th>
              <th className="px-3 py-2">Kind</th>
              <th className="px-3 py-2">UTC</th>
              <th className="px-3 py-2">US Eastern</th>
              <th className="px-3 py-2">US Pacific</th>
              <th className="px-3 py-2">UK</th>
              <th className="px-3 py-2">Australia Eastern</th>
            </tr>
          </thead>
          {groupByMonth(events).map(({ month, rows }) => (
            <tbody key={month}>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th colSpan={7} scope="rowgroup" className="px-3 py-2 font-serif text-headline-sm text-on-surface">
                  {month}
                </th>
              </tr>
              {rows.map((event) => (
                <tr
                  key={event.id}
                  id={event.id}
                  className="scroll-mt-24 border-b border-outline-variant/70 align-top"
                >
                  <td className="px-3 py-3">
                    <div className="font-medium text-on-surface">{event.title}</div>
                    <div className="mt-1 text-on-surface-variant">{event.summary}</div>
                    {event.href && !event.href.startsWith(CALENDAR_2027_PATH) ? (
                      <Link href={event.href} className="mt-2 inline-flex text-primary hover:text-primary-container">
                        Guide
                      </Link>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-on-surface-variant">{KIND_LABEL[event.kind]}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-mono text-label-sm">
                    <time dateTime={event.startsAt}>{utcLabel(event)}</time>
                  </td>
                  <td className="px-3 py-3 font-mono text-label-sm">{event.zones?.usEastern ?? "—"}</td>
                  <td className="px-3 py-3 font-mono text-label-sm">{event.zones?.usPacific ?? "—"}</td>
                  <td className="px-3 py-3 font-mono text-label-sm">{event.zones?.uk ?? "—"}</td>
                  <td className="px-3 py-3 font-mono text-label-sm">
                    {event.zones?.australiaEastern ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <PageAd slot="lower" />

      <section aria-labelledby="calendar-method" className="max-w-3xl space-y-3 text-body-sm text-on-surface-variant">
        <h2 id="calendar-method" className="font-serif text-headline-md text-on-surface">
          Method and sources
        </h2>
        <p>
          Planetary stations, new and full moons, equinoxes, solstices, and eclipse maxima are computed
          with the Swiss Ephemeris (Moshier analytical ephemeris), geocentric apparent positions in the
          tropical zodiac, and rounded to the minute in UTC. Eclipse times agree with the{" "}
          <a
            href="https://eclipse.gsfc.nasa.gov/OH/OH2027.html"
            className="text-primary hover:text-primary-container"
            rel="noopener"
          >
            NASA GSFC 2027 eclipse list
          </a>
          . Local columns convert the UTC instant with IANA time zones, including daylight saving.
        </p>
        <p>
          Hindu festival dates use New Delhi sunrise and sunset with amanta lunar months and the Lahiri
          ayanamsa; Eid and Ramadan dates are Umm al-Qura-style astronomical estimates for Mecca. Both
          are civil dates and can differ by a day in your city or with local moon sighting.
        </p>
        <p className="font-mono text-label-sm">
          Data: <code>data/sky-events.json</code>, generated{" "}
          <time dateTime={dated}>{dated}</time> by <code>scripts/gen-sky-events-2027.py</code>.
        </p>
      </section>

      <nav aria-labelledby="calendar-related" className="max-w-3xl">
        <h2 id="calendar-related" className="font-serif text-headline-md text-on-surface">
          Related tools
        </h2>
        <ul className="mt-3 flex flex-wrap gap-3 text-body-sm">
          {RELATED_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-primary hover:text-primary-container">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
