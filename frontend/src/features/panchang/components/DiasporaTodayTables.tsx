// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import {
  AbhijitTodayTable,
  ChoghadiyaTodayTable,
  RahuKaalTodayTable,
  type ChoghadiyaTodayRow,
  type PanchangTodayRow,
} from "@/features/panchang/components/DiasporaTodayTablesClient";
import {
  civilDateInZone,
  formatCivilClock,
  formatTimeWindow,
} from "@/features/panchang/lib/civilTime";
import { loadCityChoghadiya, loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { getAlmanacCity, type AlmanacCity } from "@/shared/config/cities";
import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";

const US_CHOGHADIYA_SLUGS = [
  "los-angeles",
  "houston",
  "irving",
  "sugar-land",
  "las-vegas",
] as const;

const UK_CHOGHADIYA_SLUGS = ["nottingham", "milton-keynes"] as const;
const CANADA_CHOGHADIYA_SLUGS = ["hamilton", "markham", "ottawa"] as const;
const UAE_CHOGHADIYA_SLUGS = ["sharjah"] as const;
const AU_CHOGHADIYA_SLUGS = ["gold-coast"] as const;

/** Indexable diaspora pages that can carry Rahu Kaal / Abhijit without a noindex href. */
const RAHU_CITY_LINKS: { slug: string; href: string }[] = [
  { slug: "new-york", href: "/panchang/new-york" },
  { slug: "los-angeles", href: "/panchang/los-angeles" },
  { slug: "houston", href: "/panchang/choghadiya/houston" },
  { slug: "london", href: "/panchang/london" },
  { slug: "leeds", href: "/panchang/leeds" },
  { slug: "hamilton", href: "/panchang/hamilton" },
  { slug: "ottawa", href: "/panchang/choghadiya/ottawa" },
  { slug: "sharjah", href: "/panchang/sharjah" },
  { slug: "gold-coast", href: "/panchang/choghadiya/gold-coast" },
];

const ABHIJIT_CITY_LINKS = RAHU_CITY_LINKS;

function indexableHref(href: string): string | null {
  return shouldIndex(href) ? href : null;
}

function firstAuspiciousDaySlot(periods: ChoghadiyaPeriod[] | null): string | null {
  if (!periods?.length) return null;
  const day = periods.filter((period) => period.session === "day");
  const hit =
    day.find((period) => /^(amrit|shubh|labh)$/i.test(period.name)) ??
    periods.find((period) => /^(amrit|shubh|labh)$/i.test(period.name));
  return hit ? `${hit.name} ${formatTimeWindow(hit.start, hit.end)}` : null;
}

async function loadChoghadiyaRow(slug: string): Promise<ChoghadiyaTodayRow | null> {
  const href = indexableHref(`/panchang/choghadiya/${slug}`);
  const city = getAlmanacCity(slug);
  if (!href || !city) return null;
  const date = civilDateInZone(city.timezone);
  const [panchang, periods] = await Promise.all([
    loadCityPanchang(city, date, false, { requirePrebuilt: true }),
    loadCityChoghadiya(city, date, false, { requirePrebuilt: true }),
  ]);
  const dayStart = periods?.find((period) => period.session === "day")?.start;
  return {
    slug: city.slug,
    name: city.name,
    timezone: city.timezone,
    href,
    date,
    sunrise: panchang?.sunrise
      ? formatCivilClock(panchang.sunrise)
      : dayStart
        ? formatCivilClock(dayStart)
        : null,
    firstAuspicious: firstAuspiciousDaySlot(periods),
  };
}

async function loadPanchangRow(slug: string, href: string): Promise<PanchangTodayRow | null> {
  const safeHref = indexableHref(href);
  const city = getAlmanacCity(slug);
  if (!safeHref || !city) return null;
  const date = civilDateInZone(city.timezone);
  const panchang = await loadCityPanchang(city, date, false, { requirePrebuilt: true });
  return panchangRowFromResult(city, safeHref, date, panchang);
}

function panchangRowFromResult(
  city: AlmanacCity,
  href: string,
  date: string,
  panchang: PanchangResult | null,
): PanchangTodayRow {
  return {
    slug: city.slug,
    name: city.name,
    timezone: city.timezone,
    href,
    date,
    weekday: panchang?.vaara.name ?? null,
    sunrise: panchang?.sunrise ? formatCivilClock(panchang.sunrise) : null,
    rahu: panchang ? formatTimeWindow(panchang.rahu_kaal.start, panchang.rahu_kaal.end) : null,
    yamaganda: panchang ? formatTimeWindow(panchang.yamaganda.start, panchang.yamaganda.end) : null,
    gulika: panchang ? formatTimeWindow(panchang.gulika.start, panchang.gulika.end) : null,
    abhijit: panchang
      ? formatTimeWindow(panchang.abhijit_muhurta.start, panchang.abhijit_muhurta.end)
      : null,
  };
}

export async function UsaChoghadiyaTodayBlock() {
  const rows = (
    await Promise.all(US_CHOGHADIYA_SLUGS.map((slug) => loadChoghadiyaRow(slug)))
  ).filter((row): row is ChoghadiyaTodayRow => row != null);
  const delhi = getAlmanacCity("delhi");
  const delhiDate = delhi ? civilDateInZone(delhi.timezone) : null;
  const delhiPanchang =
    delhi && delhiDate
      ? await loadCityPanchang(delhi, delhiDate, false, { requirePrebuilt: true })
      : null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-serif text-headline-md text-on-surface">Choghadiya today in the USA</h2>
      <p className="max-w-3xl text-body-md text-on-surface-variant">
        US clock times follow each city’s sunrise, not Delhi. Los Angeles is on Pacific Time, Houston
        and Irving on Central Time, and the civil date can still be yesterday in the US while India
        is already on the next morning. Compare the indexable US city tables below, then open a city
        for the full day and night watches.
      </p>
      {delhiPanchang ? (
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          Delhi sunrise today is {formatCivilClock(delhiPanchang.sunrise)} IST. A US table copied
          from that clock will be hours off.
        </p>
      ) : null}
      <ChoghadiyaTodayTable
        initialRows={rows}
        caption="Today’s Choghadiya for indexable US cities, timed from local sunrise"
      />
    </section>
  );
}

export async function ChoghadiyaHubDiasporaBlock() {
  const groups: { heading: string; slugs: readonly string[]; note: string }[] = [
    {
      heading: "United States",
      slugs: US_CHOGHADIYA_SLUGS,
      note: "US times follow Pacific or Central sunrise. They are not Delhi times converted by a fixed offset.",
    },
    {
      heading: "United Kingdom",
      slugs: UK_CHOGHADIYA_SLUGS,
      note: "UK tables use Europe/London, including British Summer Time when it applies. Leeds and London Panchang pages stay on the Panchang hub.",
    },
    {
      heading: "Canada",
      slugs: CANADA_CHOGHADIYA_SLUGS,
      note: "Hamilton, Markham and Ottawa use America/Toronto. Other Canadian city pages stay online for calculation and are not linked here while they remain outside the index.",
    },
    {
      heading: "United Arab Emirates",
      slugs: UAE_CHOGHADIYA_SLUGS,
      note: "Sharjah uses Asia/Dubai with no daylight saving. Gulf sunrise is closer to India than to North America, but the clock is still local.",
    },
    {
      heading: "Australia",
      slugs: AU_CHOGHADIYA_SLUGS,
      note: "Gold Coast uses Australia/Brisbane and does not observe daylight saving.",
    },
  ];

  const loaded = await Promise.all(
    groups.map(async (group) => ({
      ...group,
      rows: (await Promise.all(group.slugs.map((slug) => loadChoghadiyaRow(slug)))).filter(
        (row): row is ChoghadiyaTodayRow => row != null,
      ),
    })),
  );

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-md text-on-surface">
          Choghadiya today in the USA, UK, Canada and UAE
        </h2>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          Each row uses that city’s local civil date and sunrise. Only indexable city pages are
          linked. Open the{" "}
          <Link href="/panchang/choghadiya/cities" className="text-primary hover:text-primary-container">
            city index
          </Link>{" "}
          for the full sixteen-city list.
        </p>
      </div>
      {loaded.map((group) =>
        group.rows.length ? (
          <div key={group.heading} className="flex flex-col gap-3">
            <h3 className="font-serif text-title-lg text-on-surface">{group.heading}</h3>
            <p className="max-w-3xl text-body-md text-on-surface-variant">{group.note}</p>
            <ChoghadiyaTodayTable
              initialRows={group.rows}
              caption={`${group.heading} — today’s sunrise and first favourable day watch`}
            />
          </div>
        ) : null,
      )}
    </section>
  );
}

export async function RahuKaalDiasporaBlock() {
  const rows = (
    await Promise.all(RAHU_CITY_LINKS.map((item) => loadPanchangRow(item.slug, item.href)))
  ).filter((row): row is PanchangTodayRow => row != null);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-serif text-headline-md text-on-surface">
        Rahu Kaal today in the USA, UK, Canada, UAE and Australia
      </h2>
      <p className="max-w-3xl text-body-md text-on-surface-variant">
        Rahu Kaal, Yamaganda and Gulika are eighths of local daylight. The weekday rule is the same
        everywhere; the clock is not. A Delhi window will not match New York or London. Times below
        come from the same Panchang engine as the city pages. Read{" "}
        <Link
          href="/blog/rahu-kaal-weekday-vs-city-sunrise"
          className="text-primary hover:text-primary-container"
        >
          Rahu Kaal by weekday and city sunrise
        </Link>{" "}
        for a worked Delhi vs London example.
      </p>
      <RahuKaalTodayTable initialRows={rows} />
    </section>
  );
}

export async function AbhijitDiasporaBlock() {
  const rows = (
    await Promise.all(ABHIJIT_CITY_LINKS.map((item) => loadPanchangRow(item.slug, item.href)))
  ).filter((row): row is PanchangTodayRow => row != null);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-serif text-headline-md text-on-surface">
        Abhijit Muhurta today in the USA, UK, Canada and UAE
      </h2>
      <p className="max-w-3xl text-body-md text-on-surface-variant">
        Abhijit is the eighth of fifteen daylight muhurtas, centred on local solar noon. US and UK
        windows sit on local clocks, so they do not match the Delhi slot. Wednesday remains the
        traditional exception even when the calculation is unchanged.
      </p>
      <AbhijitTodayTable initialRows={rows} />
    </section>
  );
}
