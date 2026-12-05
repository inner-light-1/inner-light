import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";

import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { FaqList } from "@/features/content/components/FaqList";
import { PageAnswerLead } from "@/features/content/components/PageAnswerLead";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { MOON_PHASE_NOTE } from "@/features/daily/copy";
import type { DailyPositionsState } from "@/features/daily/loadDaily";
import {
  lunarAgeDays,
  moonElongation,
  moonIllumination,
  moonPhaseFromLongitudes,
} from "@/features/daily/moonPhase";
import { SignName } from "@/features/chart/components/PlanetDisplay";
import { LocalDateTime, LocalDateTimeCells } from "@/features/sky/components/LocalDateTime";
import { getSkyGuide } from "@/features/sky/lib/skyGuideContent";
import { nextMoonPhases } from "@/features/sky/lib/skyStationsCatalog";
import { formatSkyDate } from "@/features/sky/lib/today";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { MOON_PHASE_FAQS } from "@/features/content/lib/toolFaqs";
import { MOON_PHASE_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import { SIGNS } from "@/shared/i18n/labels";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  type FaqItem,
} from "@/lib/seo/jsonld";

type MoonPhaseViewProps = {
  sky: DailyPositionsState;
  /** FAQs rendered elsewhere on the page that belong in this page’s FAQPage node. */
  extraFaqs?: FaqItem[];
};

export async function MoonPhaseView({ sky, extraFaqs = [] }: MoonPhaseViewProps) {
  const guide = getSkyGuide("moon-phase");
  const upcoming = nextMoonPhases(Date.now(), 8);
  const nextPhase = upcoming[0] ?? null;
  const url = pageUrl("/astrology/moon-phase");
  const elongation =
    sky.status === "success"
      ? moonElongation(sky.positions.sun.tropical, sky.positions.moon.tropical)
      : null;
  const phase =
    sky.status === "success" && elongation != null
      ? moonPhaseFromLongitudes(sky.positions.sun.tropical, sky.positions.moon.tropical)
      : null;
  const illumination = elongation != null ? moonIllumination(elongation) : null;
  const age = elongation != null ? lunarAgeDays(elongation) : null;

  const body = await MDXRemote({
    source: guide.body,
    components: blogMdxComponents,
  });

  const description =
    "The Moon phase today, with illumination, age and the date of the next New Moon, Full Moon and quarter.";
  const answer =
    sky.status === "success" && phase != null && illumination != null
      ? `Today (${formatSkyDate(sky.date)}) the Moon is ${phase}, about ${Math.round(illumination * 100)}% illuminated${
          nextPhase
            ? `; next ${nextPhase.phase} is ${formatSkyDate(nextPhase.utc.slice(0, 10))}.`
            : "."
        }`
      : description;

  const jsonLd = jsonLdDocument([
    articleJsonLd({
      headline: phase ? `Moon phase: ${phase}` : "Moon phase today",
      description,
      url,
      datePublished: sky.date,
      dateModified: sky.date,
    }),
    faqPageJsonLd([...MOON_PHASE_FAQS, ...extraFaqs]),
  ]);

  return (
    <main className="shell-container flex min-h-screen flex-col gap-10 py-8">
      <JsonLd data={jsonLd} />
      <header>
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Daily
          <span className="text-outline"> / </span>
          {formatSkyDate(sky.date)}
        </p>
        <h1 className="mt-1 font-serif text-display-lg text-on-surface">Moon phase today</h1>
        <PageAnswerLead
          answer={answer}
          updated={sky.date}
          related={MOON_PHASE_RELATED.slice(0, 5).map((item) => ({
            href: item.href,
            label: item.label,
          }))}
        />
      </header>

      <PageAd slot="upper" />

      {sky.status === "success" &&
      phase != null &&
      elongation != null &&
      illumination != null &&
      age != null ? (
        <section className="border border-outline-variant bg-surface-container-lowest p-6">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Phase</p>
          <p className="mt-2 font-serif text-display-lg text-on-surface">{phase}</p>
          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Illumination
              </dt>
              <dd className="mt-1 font-mono text-body-md text-on-surface">
                {(illumination * 100).toFixed(0)}%
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Lunar age
              </dt>
              <dd className="mt-1 font-mono text-body-md text-on-surface">{age.toFixed(1)} days</dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Elongation
              </dt>
              <dd className="mt-1 font-mono text-body-md text-on-surface">
                {elongation.toFixed(1)}°
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Next phase
              </dt>
              <dd className="mt-1 text-body-md text-on-surface">
                {nextPhase ? (
                  <>
                    {nextPhase.phase}
                    <span className="mt-1 block font-mono text-body-sm text-on-surface-variant">
                      <LocalDateTime utc={nextPhase.utc} />
                    </span>
                  </>
                ) : (
                  "No upcoming phase in the catalog"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Sun</dt>
              <dd className="mt-1">
                <SignName
                  name={SIGNS[signFromSidereal(sky.positions.sun.tropical)].english}
                  vedic={false}
                />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Moon</dt>
              <dd className="mt-1">
                <SignName
                  name={SIGNS[signFromSidereal(sky.positions.moon.tropical)].english}
                  vedic={false}
                />
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <p className="text-body-md text-on-surface-variant">
          {sky.status === "error" ? sky.message : "Moon phase could not be computed."}
        </p>
      )}

      {upcoming.length ? (
        <section>
          <h2 className="font-serif text-headline-md text-on-surface">Next phases</h2>
          <div className="table-wrap mt-4">
            <table>
              <thead>
                <tr>
                  <th scope="col">Phase</th>
                  <th scope="col">Date</th>
                  <th scope="col">Time</th>
                  <th scope="col">Moon sign</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((row) => (
                  <tr key={row.utc}>
                    <td>{row.phase}</td>
                    <LocalDateTimeCells utc={row.utc} />
                    <td>{row.moon}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <ReservedExplainer heading="How this page is counted" body={MOON_PHASE_NOTE} />

      <article className="prose">{body}</article>

      <PageAd slot="middle" />
      <FaqList items={guide.faqs} />

      <p className="text-body-md text-on-surface-variant">
        For the lunar day used in the almanac, open{" "}
        <Link href="/panchang" className="text-primary hover:text-primary-container">
          Panchang
        </Link>
        . For the Moon sign at a birth, use the{" "}
        <Link href="/astrology/moon-sign-calculator" className="text-primary hover:text-primary-container">
          Moon Sign calculator
        </Link>
        .
      </p>

      <PageAd slot="lower" />
      <RelatedLinks links={MOON_PHASE_RELATED} page="moonPhase" />
    </main>
  );
}
