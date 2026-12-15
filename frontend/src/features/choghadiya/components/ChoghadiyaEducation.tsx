// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { PageAd } from "@/shared/components/PageAd";
import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CHOGHADIYA_RELATED } from "@/features/learn/related";
import { CHOGHADIYA_FAQS } from "@/features/choghadiya/lib/explainer";
import { qualityLabel, choghadiyaQuality } from "@/features/choghadiya/lib/quality";
import {
  groupChoghadiyaCities,
  indexableChoghadiyaCities,
} from "@/features/choghadiya/lib/indexCities";
import { formatCivilClock, formatIsoDate, formatTimeWindow } from "@/features/panchang/lib/civilTime";

const H2 = "font-serif text-headline-md text-on-surface";
const H3 = "font-serif text-headline-sm text-on-surface";

export type ChoghadiyaTodaySeed = {
  cityName: string;
  country: string;
  timezone: string;
  date: string;
  periods: ChoghadiyaPeriod[] | null;
};

const NAMES: { name: string; body: string }[] = [
  {
    name: "Amrit",
    body: "Nectar. This is the watch most often chosen for a beginning you want to go cleanly: a rite, a contract, a departure. It is a classification of the hour, not a promise about the outcome. Monday’s day opens on Amrit because the Moon rules Monday. On every other weekday Amrit falls later in the rotation, and the night sequence has its own Amrit, which is not the same clock time.",
  },
  {
    name: "Shubh",
    body: "The auspicious or good watch, especially where the action is a ceremony or a settled start rather than a dash out the door. Families often treat Shubh and Amrit as the two names they will accept for a wedding or a house ritual, then separate them when the hour is short. Thursday’s day opens with Shubh because Thursday is ruled by Jupiter. Sunday night also opens with Shubh.",
  },
  {
    name: "Labh",
    body: "Gain. The traditional use is errands, purchases, and work you hope will return something. It is classed with Amrit and Shubh as favorable for a new start, and it is not a forecast of profit. Wednesday’s day opens with Labh, Mercury’s weekday. Saturday night opens with Labh, so a gain watch can fall after dark even when the daytime sequence began on Kaal.",
  },
  {
    name: "Chal",
    body: "Moving, or ordinary. The watch is mixed: not one of the three favorable names, and not one of the three that are avoided for beginnings. Travel and routine movement are the usual reading. Friday’s day opens with Chal, and Monday’s night opens with Chal. The eighth watch repeats the first, so a Friday daytime sequence also closes on Chal, from the last eighth of daylight up to sunset.",
  },
  {
    name: "Rog",
    body: "Illness and strain. The traditional rule is not to begin a venture in Rog. Tuesday’s day, ruled by Mars, opens with Rog, and Friday night opens with Rog. The name does not mean the hour will make anyone ill. It means the electional cycle marks that watch as a poor time to start. People still travel and work through it; they simply do not schedule the beginning there when they have a choice.",
  },
  {
    name: "Kaal",
    body: "Time, in the sense of an ending or an inauspicious clock. New undertakings are postponed. Saturday’s day opens with Kaal, Saturn’s weekday, and Tuesday night opens with Kaal. On a Friday the daytime Kaal slot is the same eighth of daylight as Rahu Kaal, which is why the two rules can point at one window. Inner Light shows both and leaves the priority to you.",
  },
  {
    name: "Udveg",
    body: "Agitation or anxiety. Avoided for beginnings, especially agreements and departures you want to stay calm. Sunday’s day opens with Udveg, and Wednesday night opens with Udveg. It sits in the same caution group as Rog and Kaal. A Sunday that looks empty of good watches in the first hour is not a broken table: the day is supposed to open on Udveg, and Amrit comes later in the cycle.",
  },
];

const WEEKDAY_ROWS: [string, string, string, string][] = [
  ["Sunday", "Sun", "Udveg", "Shubh"],
  ["Monday", "Moon", "Amrit", "Chal"],
  ["Tuesday", "Mars", "Rog", "Kaal"],
  ["Wednesday", "Mercury", "Labh", "Udveg"],
  ["Thursday", "Jupiter", "Shubh", "Amrit"],
  ["Friday", "Venus", "Chal", "Rog"],
  ["Saturday", "Saturn", "Kaal", "Labh"],
];

const LATITUDE_ROWS: string[][] = [
  ["Sharjah", "25.35° N", "1 Jan 2027", "10h 36m 00s", "79m 30s", "100m 32s"],
  ["Delhi", "28.63° N", "1 Jan 2027", "10h 21m 53s", "77m 44s", "102m 18s"],
  ["Los Angeles", "34.05° N", "1 Jan 2027", "9h 56m 38s", "74m 35s", "105m 27s"],
  ["Hamilton", "43.26° N", "1 Jan 2027", "9h 03m 29s", "67m 56s", "112m 04s"],
  ["Equal day and night", "any", "near an equinox", "12h", "90m", "90m"],
];

const SECTIONS = [
  {
    heading: "What the clock is measuring",
    paragraphs: [
      "Choghadiya is an electional clock, not a forecast. Daylight from local sunrise to sunset is cut into eight equal watches, and night from sunset to the next sunrise into eight more. The name of each watch comes from a cycle of seven traditional classifications. A choghadiya is four ghatis. A ghati is 24 minutes, so four ghatis are 96 minutes, which is the length of one watch only when day and night are equal. When daylight stretches, each daytime watch stretches with it. Night watches do the same after sunset.",
      "The weekday chooses which name opens the daytime sequence. Night begins from a different name. The names then follow one fixed rotation: Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog, and the eighth watch repeats the first. Two cities on the same Friday share that order of names. They do not share the clock times, because sunrise and sunset are local.",
    ],
  },
];

function dayPeriods(periods: ChoghadiyaPeriod[] | null): ChoghadiyaPeriod[] {
  return periods?.filter((period) => period.session === "day") ?? [];
}

function DataTable({
  caption,
  columns,
  rows,
  note,
}: {
  caption: string;
  columns: string[];
  rows: string[][];
  note?: string;
}) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-outline-variant/70">
      <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
        <caption className="caption-top px-3 pt-3 text-left font-mono text-label-sm uppercase tracking-wider text-secondary">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            {columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")} className="border-b border-outline-variant/60 align-top last:border-b-0">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row" className="px-3 py-2.5 font-medium text-on-surface">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} className="px-3 py-2.5 font-mono text-label-sm text-on-surface-variant">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {note ? (
        <p className="border-t border-outline-variant/60 px-3 py-2 text-body-sm text-on-surface-variant">{note}</p>
      ) : null}
    </div>
  );
}

function TodayTable({ today }: { today: ChoghadiyaTodaySeed | null }) {
  const periods = today?.periods ?? null;
  const day = dayPeriods(periods);
  const night = periods?.filter((period) => period.session === "night") ?? [];
  const sunrise = day[0]?.start ?? null;
  const sunset = day[day.length - 1]?.end ?? null;
  const amrit = day.find((period) => period.name.toLowerCase() === "amrit") ?? null;
  const place = today ? `${today.cityName}, ${today.country}` : "Delhi, India";
  const when = today ? formatIsoDate(today.date) : "today";

  return (
    <section className="flex flex-col gap-4">
      <h2 className={H2}>Today’s table for {today?.cityName ?? "Delhi"}</h2>
      <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
        The hub is seeded to {place}
        {today ? ` (${today.timezone})` : ""}. The calculator above uses that place so the first
        paint is a real city, not an empty form. The table here is the same day’s watches in the
        page HTML. Sunrise opens the day sequence. The first daytime Amrit is the Amrit row in
        that day half, which is the opening watch only on Monday.
      </p>
      {periods && periods.length > 0 && sunrise && sunset ? (
        <>
          <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
            On {when}, sunrise in {today?.cityName} is {formatCivilClock(sunrise)} and sunset is{" "}
            {formatCivilClock(sunset)}
            {today ? ` ${today.timezone}` : ""}.
            {amrit
              ? ` The first daytime Amrit runs ${formatTimeWindow(amrit.start, amrit.end)}.`
              : " This date’s day sequence has no Amrit watch in the loaded table."}
          </p>
          <DataTable
            caption={`${today?.cityName ?? "Delhi"} choghadiya, ${when}`}
            columns={["#", "Half", "Choghadiya", "Start", "End", "Reading"]}
            rows={periods.map((period, index) => [
              String(index + 1),
              period.session === "day" ? "Day" : "Night",
              period.name,
              formatCivilClock(period.start),
              formatCivilClock(period.end),
              qualityLabel(choghadiyaQuality(period.name)),
            ])}
            note={
              night.length === 0
                ? "Night watches were not in this payload."
                : "Night rows run from sunset to the next sunrise and keep this sunrise’s weekday, including after midnight."
            }
          />
        </>
      ) : (
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
          Today’s sunrise-to-sunrise table for {place} on {when} is not in the prebuilt almanac
          for this build. The calculator above is still seeded to that city and will fill the
          watches when the daily file or the calculation service is available. The dated Delhi,
          Sharjah, Hamilton, and Los Angeles tables further down are engine fixtures, so the
          method is visible even when today’s file is missing.
        </p>
      )}
    </section>
  );
}

export function ChoghadiyaEducation({ today = null }: { today?: ChoghadiyaTodaySeed | null }) {
  const groups = groupChoghadiyaCities(indexableChoghadiyaCities());

  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <TodayTable today={today} />
      <EditorialSections sections={SECTIONS} />

      <section className="max-w-3xl">
        <h2 className={H2}>What the seven choghadiya mean</h2>
        <p className="mt-4 text-body-md leading-relaxed text-on-surface-variant">
          These are classifications inside the traditional muhurta system. Inner Light labels
          Amrit, Shubh, and Labh as favorable, Chal as neutral, and Rog, Kaal, and Udveg as times
          to avoid for a new start. The paragraphs below are the reading of each name, not a
          scientific claim about the hour.
        </p>
        <dl className="mt-6 flex flex-col gap-6">
          {NAMES.map((item) => (
            <div key={item.name}>
              <dt className={H3}>{item.name}</dt>
              <dd className="mt-2 text-body-md leading-relaxed text-on-surface-variant">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className={H2}>Which name starts the day</h2>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
          The first day slot belongs to the planet that rules the weekday. The first night slot is
          fixed separately and is not the next name after the day’s opener. After the opener, both
          halves walk the same cycle: Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog. Eight watches
          and seven names means the eighth watch repeats the first. Three of the day-openers below
          are checked against prebuilt Delhi fixtures in the method section: Monday Amrit, Friday
          Chal, and Saturday Kaal.
        </p>
        <DataTable
          caption="Weekday ruler, first day choghadiya, first night choghadiya"
          columns={["Weekday", "Ruler", "First day slot", "First night slot"]}
          rows={WEEKDAY_ROWS}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className={H2}>How latitude changes the length of a slot</h2>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
          Divide the real daylight by eight and the real night by eight. Longitude moves sunrise
          earlier or later on the clock. Latitude, together with the date, changes how long the
          sun is up, and that is what stretches or shrinks every slot. A city at 25° N in early
          January still has more than ten hours of daylight. A city at 43° N has about nine. The
          Friday order of names is identical in all four cities below. The boundaries are not.
        </p>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
          On the December solstice the gap is wider still. Hamilton’s day slot on 21 December 2026
          was 67 minutes 23 seconds and the night slot 112 minutes 41 seconds. Sharjah, fourteen
          degrees further south, does not compress the day that far. South of the equator the
          seasons reverse: Gold Coast in January has a long day, so its daytime watches are longer
          than Delhi’s, not shorter. The last row of the table is the arithmetic case, when day
          and night are both twelve hours and every watch is 90 minutes. Refraction moves the real
          equal-slot day a little off the equinox. It is not an engine fixture for a city.
        </p>
        <DataTable
          caption="Slot length against latitude — engine fixtures, local civil time"
          columns={["City", "Latitude", "Date", "Daylight", "Day slot", "Night slot"]}
          rows={LATITUDE_ROWS}
          note="1 January 2027 rows are copied from the prebuilt city fixtures. The equal-day row is the twelve-hour arithmetic case."
        />
      </section>

      <section className="max-w-3xl">
        <h2 className={H2}>How to pick a slot</h2>
        <ol className="mt-4 flex list-decimal flex-col gap-3 pl-5 text-body-md leading-relaxed text-on-surface-variant">
          <li>
            Use the city where the action happens. A Delhi table does not time a wedding in
            Sharjah or a filing in Houston. The sixteen city pages linked below are the indexed
            tables; any other place can be entered in the calculator.
          </li>
          <li>
            Stay inside the half of the day you are actually in. From sunrise to sunset, read the
            day watches. From sunset to the next sunrise, read the night watches. A clock time
            after midnight is still the night sequence of the weekday that started at sunrise.
          </li>
          <li>
            For a beginning, prefer the row named Amrit, Shubh, or Labh. Use Chal when the task is
            travel or ordinary movement. Leave Rog, Kaal, and Udveg for things already in motion
            rather than for the start.
          </li>
          <li>
            If the favorable name is the same eighth of daylight as Rahu Kaal, decide which rule
            you follow before you book the hour. Tuesday shares that eighth with Shubh, and
            Thursday shares it with Amrit. The next favorable watch is usually one or two slots
            later.
          </li>
          <li>
            Read the slot as an electional label. It does not describe the weather, the traffic, or
            the outcome of the errand. It says which traditional name covers that stretch of local
            daylight or night.
          </li>
        </ol>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className={H2}>Choghadiya city tables</h2>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">
          These are the city pages that stay in the index. Each link opens today’s day and night
          watches for that place, timed from its own sunrise and sunset. Country and time zone are
          listed so a shared name is not confused with another city. Places Inner Light can
          calculate but does not index are left off this list; enter them in the calculator above.
        </p>
        {groups.map((group) => (
          <div key={group.id}>
            <h3 className={H3}>{group.title}</h3>
            <ul className="mt-3 flex max-w-3xl flex-col gap-2">
              {group.cities.map((city) => (
                <li key={city.slug} className="text-body-md text-on-surface-variant">
                  <Link
                    href={`/panchang/choghadiya/${city.slug}`}
                    className="text-primary hover:text-primary-container"
                  >
                    {city.name} Choghadiya
                  </Link>
                  <span>
                    {" "}
                    — {city.country}, {city.timezone}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="max-w-3xl text-body-md">
          <Link href="/panchang/choghadiya/cities" className="text-primary hover:text-primary-container">
            City index with today’s sunrise and first Amrit
          </Link>
        </p>
      </section>

      <FaqList items={CHOGHADIYA_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={CHOGHADIYA_RELATED} />
    </div>
  );
}
