// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";

import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { FaqList } from "@/features/content/components/FaqList";
import { PageAnswerLead } from "@/features/content/components/PageAnswerLead";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { RETROGRADE_EXPLAINER } from "@/features/daily/copy";
import type { DailyChartState } from "@/features/daily/loadDaily";
import { PlanetName, SignName } from "@/features/chart/components/PlanetDisplay";
import { LocalDateTime, LocalDateTimeCells } from "@/features/sky/components/LocalDateTime";
import { getSkyGuide } from "@/features/sky/lib/skyGuideContent";
import {
  formatDegreeMinute,
  hasStationHistory,
  isPlanetRetrogradeAt,
  nextDirectOn,
  nextStations,
  titleCasePlanet,
} from "@/features/sky/lib/skyStationsCatalog";
import { formatSkyDate } from "@/features/sky/lib/today";
import { RETROGRADE_FAQS } from "@/features/content/lib/toolFaqs";
import { RETROGRADES_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
} from "@/lib/seo/jsonld";
import type { NatalPlanet } from "@/shared/api/types";

const RETROGRADE_SUBJECTS: Record<string, string> = {
  Mercury: "messages, plans, and short trips",
  Venus: "affection, taste, and what you spend",
  Mars: "effort, conflict, and initiative",
  Jupiter: "belief, study, and growth",
  Saturn: "duty, time, and the long climb",
  Uranus: "sudden change and the group pattern",
  Neptune: "ideals, film, and the unnamed",
  Pluto: "power, endings, and what will not stay buried",
  "True Node": "the nodal axis: direction versus habit",
};

function isListedPlanet(planet: NatalPlanet): boolean {
  return planet.name !== "Sun" && planet.name !== "Moon";
}

type RetrogradesViewProps = {
  sky: DailyChartState;
};

export async function RetrogradesView({ sky }: RetrogradesViewProps) {
  const guide = getSkyGuide("retrogrades");
  const atMs = Date.parse(`${sky.date}T12:00:00.000Z`);
  const planets = sky.status === "success" ? sky.planets.filter(isListedPlanet) : [];
  const retrogrades = planets.filter((planet) => {
    if (planet.name === "True Node") return false;
    if (hasStationHistory(planet.name)) return isPlanetRetrogradeAt(planet.name, atMs);
    return planet.retrograde;
  });
  const stations = nextStations(Date.now(), 10);
  const url = pageUrl("/astrology/retrogrades-today");
  const description =
    "Which planets are retrograde today, when each turns direct, and the next retrograde dates.";
  const answer =
    sky.status === "error"
      ? description
      : retrogrades.length === 0
        ? `No listed planets are retrograde on ${formatSkyDate(sky.date)}. The station table below shows the next turns.`
        : retrogrades.length === 1
          ? `${titleCasePlanet(retrogrades[0]!.name)} is retrograde today (${formatSkyDate(sky.date)}); see when it turns direct below.`
          : `${retrogrades.map((p) => titleCasePlanet(p.name)).join(", ")} are retrograde today (${formatSkyDate(sky.date)}); each direct date is listed below.`;

  const body = await MDXRemote({
    source: guide.body,
    components: blogMdxComponents,
  });

  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: "Planets retrograde today",
      description,
      url,
      datePublished: sky.date,
      dateModified: sky.date,
    }),
    faqPageJsonLd(RETROGRADE_FAQS),
  ]);

  return (
    <main className="shell-container flex min-h-screen flex-col gap-10 py-8">
      <JsonLd data={jsonLd} />
      <header className="w-full">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Daily
          <span className="text-outline"> / </span>
          {formatSkyDate(sky.date)}
        </p>
        <h1 className="mt-1 font-serif text-display-lg text-on-surface">
          Planets retrograde today
        </h1>
        <PageAnswerLead
          answer={answer}
          updated={sky.date}
          related={RETROGRADES_RELATED.slice(0, 5).map((item) => ({
            href: item.href,
            label: item.label,
          }))}
        />
      </header>

      <PageAd slot="upper" />

      {sky.status === "error" ? (
        <p className="w-full text-body-md text-on-surface-variant">{sky.message}</p>
      ) : retrogrades.length ? (
        <section className="w-full">
          <h2 className="font-serif text-headline-md text-on-surface">Retrograde now</h2>
          <ul className="mt-4 divide-y divide-outline-variant border border-outline-variant bg-surface-container-lowest">
            {retrogrades.map((planet) => {
              const direct = nextDirectOn(planet.name);
              return (
                <li
                  key={planet.name}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="flex flex-col gap-1">
                    <span className="flex items-center gap-3">
                      <PlanetName name={planet.name} vedic={false} />
                      <SignName name={planet.sign} vedic={false} />
                    </span>
                    {direct ? (
                      <span className="text-body-sm text-on-surface-variant">
                        Direct on <LocalDateTime utc={direct.utc} mode="date" />
                      </span>
                    ) : (
                      <span className="text-body-sm text-on-surface-variant">
                        Direct on date not in catalog
                      </span>
                    )}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {RETROGRADE_SUBJECTS[planet.name] ?? "Review this planet subject."}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className="w-full text-body-md text-on-surface-variant">
          No planets are marked retrograde today.
        </p>
      )}

      {sky.status === "success" ? (
        <section className="w-full">
          <h2 className="font-serif text-headline-md text-on-surface">All planets</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {planets.map((planet) => (
              <li
                key={planet.name}
                className="flex items-center justify-between gap-4 border-b border-outline-variant py-2"
              >
                <PlanetName name={planet.name} vedic={false} />
                <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                  {planet.retrograde ? "Retrograde" : "Direct"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {stations.length ? (
        <section className="w-full">
          <h2 className="font-serif text-headline-md text-on-surface">Next stations</h2>
          <div className="table-wrap mt-4">
            <table>
              <thead>
                <tr>
                  <th scope="col">Planet</th>
                  <th scope="col">Event</th>
                  <th scope="col">Date</th>
                  <th scope="col">Time</th>
                  <th scope="col">Sign</th>
                  <th scope="col">Degree</th>
                </tr>
              </thead>
              <tbody>
                {stations.map((row) => (
                  <tr key={`${row.planet}-${row.event}-${row.utc}`}>
                    <td>{titleCasePlanet(row.planet)}</td>
                    <td>{row.event}</td>
                    <LocalDateTimeCells utc={row.utc} />
                    <td>{row.sign}</td>
                    <td>{formatDegreeMinute(row.degree, row.minute)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <ReservedExplainer heading="How we got these times" body={RETROGRADE_EXPLAINER} />

      <article className="prose">{body}</article>

      <PageAd slot="middle" />
      <FaqList items={guide.faqs} />

      <p className="w-full text-body-md text-on-surface-variant">
        The{" "}
        <Link
          href="/astrology/transit-calendar"
          className="text-primary hover:text-primary-container"
        >
          transit calendar 2026-2028
        </Link>{" "}
        lists every station in the sky catalog by year and planet. See also{" "}
        <Link
          href="/blog/mercury-retrograde-scorpio-each-sign"
          className="text-primary hover:text-primary-container"
        >
          Mercury retrograde in Scorpio for each sign
        </Link>
        ,{" "}
        <Link href="/astrology/horoscope" className="text-primary hover:text-primary-container">
          today horoscope
        </Link>{" "}
        for sun-sign transits, or{" "}
        <Link href="/learn/grahas" className="text-primary hover:text-primary-container">
          the nine Grahas
        </Link>{" "}
        for the Vedic planetary set.
      </p>

      <PageAd slot="lower" />
      <RelatedLinks links={RETROGRADES_RELATED} page="retrogrades" />
    </main>
  );
}
