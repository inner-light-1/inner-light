import Link from "next/link";
import type { ReactNode } from "react";

import type { AlmanacCity } from "@/shared/config/cities";
import { cityPageCopy } from "@/shared/config/cityPageCopy";

import type { FaqItem, JsonLdNode } from "@/lib/seo/jsonld";
import { JsonLd } from "@/lib/seo/JsonLdTag";

import { FaqList } from "@/features/content/components/FaqList";
import {
  AlmanacCityHeading,
  AlmanacDayNav,
} from "@/features/marketing/components/AlmanacDayNav";
import { AlmanacDateNoIndex } from "@/features/panchang/components/AlmanacDateNoIndex";
import { FestivalPromoNotice } from "@/features/marketing/components/FestivalPromoNotice";
import { NearbyCities } from "@/features/marketing/components/NearbyCities";
import { PageAd } from "@/shared/components/PageAd";
import { StaticExplainer } from "@/features/marketing/components/StaticExplainer";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CityAlmanacDepthSection } from "@/features/panchang/components/CityAlmanacDepthSection";
import {
  cityAlmanacBasePath,
  cityAlmanacHref,
  dateForAlmanacDay,
  pairedAlmanacHref,
} from "@/features/panchang/lib/cityAlmanacDate";
import { getCityDepth } from "@/features/panchang/lib/cityDepth";
import { loadCityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import { isIndexableAlmanacCity } from "@/lib/seo/indexPolicy";

type AlmanacCityFrameProps = {
  current: "panchang" | "choghadiya";
  city: AlmanacCity;
  date: string;
  today: string;
  explainerHeading: string;
  explainerBody: ReactNode;
  jsonLd?: JsonLdNode;
  faq?: FaqItem[];
  placeSection?: ReactNode;
  /** Recovery-core enrichment block, rendered after the city FAQ. */
  enrichment?: ReactNode;
  /** Server-rendered city-specific numbers (visible to Googlebot without JS). */
  serverFacts?: ReactNode;
  children: ReactNode;
};

export async function AlmanacCityFrame({
  current,
  city,
  date,
  today,
  explainerHeading,
  explainerBody,
  jsonLd,
  faq,
  placeSection,
  enrichment,
  serverFacts,
  children,
}: AlmanacCityFrameProps) {
  const toolLabel = current === "panchang" ? "Panchang" : "Choghadiya";
  const copy = cityPageCopy(toolLabel, city, date);
  const basePath = cityAlmanacBasePath(current, city.slug);
  const yesterdayHref = cityAlmanacHref(basePath, dateForAlmanacDay("yesterday", today), today);
  const todayHref = cityAlmanacHref(basePath, today, today);
  const tomorrowHref = cityAlmanacHref(basePath, dateForAlmanacDay("tomorrow", today), today);
  const otherBase =
    current === "panchang" ? `/panchang/choghadiya/${city.slug}` : `/panchang/${city.slug}`;
  const otherHref = cityAlmanacHref(otherBase, date, today);
  const otherLabel = current === "panchang" ? "Choghadiya" : "Panchang";
  const indexHref = current === "panchang" ? "/panchang/cities" : "/panchang/choghadiya/cities";
  const isToday = date === today;
  // Same depth prose for panchang and choghadiya so both twins clear uniqueness.
  // Indexable cities always get the 30-day engine table + lat/tz note.
  const depth = getCityDepth(city.slug);
  const showEngineTables = Boolean(depth) || isIndexableAlmanacCity(city.slug);
  const depthTables = showEngineTables ? await loadCityDepthTables(city, today) : null;
  const toolLinks =
    current === "panchang"
      ? [
          {
            href: pairedAlmanacHref(
              "choghadiya",
              { date, city: city.name, country: city.country },
              today,
              city.slug,
            ),
            label: isToday
              ? "Check todays Choghadiya windows"
              : "Check Choghadiya windows for this day",
            description: "Eight day and night watches from local sunrise and sunset.",
          },
        ]
      : [
          {
            href: pairedAlmanacHref(
              "panchang",
              { date, city: city.name, country: city.country },
              today,
              city.slug,
            ),
            label: isToday ? "See todays Panchang" : "See the Panchang for this day",
            description: "Tithi, Nakshatra, yoga, karana, and sunrise.",
          },
          {
            href: "/astrology/moon-sign-calculator",
            label: "Moon sign calculator",
            description: "Find the Moon sign from birth date, time and place.",
          },
          {
            href: "/astrology/retrogrades-today",
            label: "Retrogrades today",
            description: "Which planets are retrograde on this civil day.",
          },
          {
            href: "/astrology/horoscope",
            label: "Daily horoscope",
            description: "Short readings for all 12 sun signs.",
          },
        ];

  return (
    <main className="min-h-screen w-full bg-surface">
      <div className="shell-container flex flex-col gap-10 py-8">
      {jsonLd ? <JsonLd data={jsonLd} /> : null}
      <AlmanacDateNoIndex />
      <header className="flex flex-col gap-3">
        <AlmanacCityHeading
          current={current}
          cityName={city.name}
          today={today}
          timezone={city.timezone}
          initialDate={date}
        />
        <p className="max-w-3xl text-body-md text-on-surface-variant">{copy.blurb}</p>
        <p className="max-w-3xl text-body-md text-on-surface-variant">{copy.fact}</p>
        <FestivalPromoNotice surface={current} date={date} />
        <AlmanacDayNav
          toolLabel={toolLabel}
          today={today}
          timezone={city.timezone}
          basePath={basePath}
          yesterdayHref={yesterdayHref}
          todayHref={todayHref}
          tomorrowHref={tomorrowHref}
        />
      </header>
      <PageAd slot="upper" />
      {children}
      {serverFacts}
      <PageAd slot="middle" />
      {placeSection}
      {depth || depthTables ? (
        <CityAlmanacDepthSection cityName={city.name} depth={depth} tables={depthTables} />
      ) : null}
      <StaticExplainer heading={explainerHeading}>{explainerBody}</StaticExplainer>
      <div className="max-w-3xl">
        <RelatedLinks title="Next steps" headingLevel={3} links={toolLinks} />
      </div>
      {faq && faq.length > 0 ? <FaqList heading="Today in this city" items={faq} /> : null}
      {enrichment}
      <PageAd slot="lower" />
      <NearbyCities current={current} city={city} />
      <nav className="flex flex-col gap-2 border-t border-outline-variant pt-6 text-body-md">
        <Link href={indexHref} className="text-primary hover:text-primary-container">
          All cities
        </Link>
        <Link href={otherHref} className="text-primary hover:text-primary-container">
          {otherLabel} for {city.name}
        </Link>
        <Link
          href={current === "panchang" ? "/learn/panchang" : "/learn/choghadiya"}
          className="text-primary hover:text-primary-container"
        >
          {current === "panchang" ? "What is Panchang?" : "What is Choghadiya?"}
        </Link>
      </nav>
      </div>
    </main>
  );
}
