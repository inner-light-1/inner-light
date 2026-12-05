// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import type { AspectHit, GunaMilanMoon, GunaMilanResult, NatalChartResult } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { PlanetName, SignName } from "@/features/chart/components/PlanetDisplay";
import { UnknownTimeNotice } from "@/features/chart/components/UnknownTimeNotice";
import { findPlanet, mapWestern } from "@/features/chart/lib/chartMapper";
import { formatDms } from "@/features/chart/lib/formatDegree";
import { formatCoordinates } from "@/features/location/lib/formatCoordinates";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";
import { GunaMilanSection, KootaMoonAttr } from "@/features/synastry/components/GunaMilanSection";
import { MangalDoshaSection } from "@/features/synastry/components/MangalDoshaSection";
import { SynastryAspectReading } from "@/features/synastry/components/SynastryAspectReading";
import { VedicChartsSection } from "@/features/synastry/components/VedicChartsSection";
import type { SynastryPageData } from "@/features/synastry/hooks/useSynastry";
import {
  ASPECT_LABELS,
  aspectPointLabel,
  formatOrb,
} from "@/features/synastry/lib/aspectPoints";
import {
  findKoota,
  formatGunaPoints,
  gunaPercent,
  KOOTA_TERM,
} from "@/features/synastry/lib/kootas";

type SynastryResultsProps = {
  personA: BirthFormValue;
  personB: BirthFormValue;
  data: SynastryPageData;
};

function personLabel(form: BirthFormValue, fallback: string): string {
  const name = form.name.trim();
  return name || fallback;
}

function formatPlace(form: BirthFormValue): string {
  const place = [form.city, form.country].filter(Boolean).join(", ");
  if (form.latitude != null && form.longitude != null) {
    return `${place} (${formatCoordinates(form.latitude, form.longitude)})`;
  }
  return place;
}

function formatTime(form: BirthFormValue): string {
  if (form.unknownTime) return "Time unknown";
  return form.time || "Time unknown";
}

function FactRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border border-outline-variant bg-surface-container-lowest p-3">
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{label}</p>
      <div className="font-serif text-headline-sm text-on-surface">{children}</div>
    </div>
  );
}

function StoryCard({
  kicker,
  value,
  note,
  description,
  accent,
}: {
  kicker: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  description: ReactNode;
  accent: string;
}) {
  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className={`absolute inset-x-0 top-0 h-2 ${accent}`} />
      <p className="pt-2 font-mono text-label-sm uppercase tracking-wider text-secondary">{kicker}</p>
      <p className="mt-3 font-serif text-display-lg leading-none text-on-surface">{value}</p>
      {note ? <p className="mt-2 font-mono text-body-sm text-on-surface">{note}</p> : null}
      <p className="mt-3 text-body-sm text-on-surface-variant">{description}</p>
    </article>
  );
}

function MoonRibbon({ moon }: { moon: GunaMilanMoon }) {
  return (
    <p className="font-mono text-label-sm text-on-surface-variant">
      <NakshatraLink value={moon.nakshatra} />
      <span aria-hidden> · </span>
      <SignName name={moon.sign} vedic />
      <span aria-hidden> · </span>
      <PlanetName name={moon.rashi_lord} vedic />
      <span aria-hidden> · </span>
      {moon.varna}
    </p>
  );
}

function PersonFacts({
  kicker,
  form,
  natal,
  housesAvailable,
  moon,
}: {
  kicker: string;
  form: BirthFormValue;
  natal: NatalChartResult | null;
  housesAvailable: boolean;
  moon?: GunaMilanMoon;
}) {
  const mapped = natal ? mapWestern(natal) : null;
  const sun = mapped ? findPlanet(mapped.planets, "Sun") : undefined;
  const natalMoon = mapped ? findPlanet(mapped.planets, "Moon") : undefined;
  const hasAscendant = housesAvailable && Boolean(mapped?.lagnaSign);

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 md:p-6">
      <header>
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{kicker}</p>
        <h3 className="mt-1 font-serif text-headline-sm text-on-surface">
          {personLabel(form, kicker)}
        </h3>
        <p className="mt-2 font-mono text-body-sm text-on-surface-variant">
          {formatIsoDate(form.date)}
          <span aria-hidden> · </span>
          {formatTime(form)}
          <span aria-hidden> · </span>
          {formatPlace(form)}
        </p>
        {moon ? <div className="mt-2"><MoonRibbon moon={moon} /></div> : null}
      </header>

      {housesAvailable ? null : <UnknownTimeNotice note={mapped?.note} />}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FactRow label="Sun">
          {sun ? (
            <>
              <SignName name={sun.sign} vedic={false} />{" "}
              {sun.degree != null ? formatDms(sun.degree) : null}
            </>
          ) : (
            "—"
          )}
        </FactRow>
        <FactRow label="Moon">
          {natalMoon ? (
            <>
              <SignName name={natalMoon.sign} vedic={false} />{" "}
              {natalMoon.degree != null ? formatDms(natalMoon.degree) : null}
            </>
          ) : (
            "—"
          )}
        </FactRow>
        <FactRow label="Ascendant">
          {hasAscendant && mapped?.lagnaSign ? (
            <>
              <SignName name={mapped.lagnaSign} vedic={false} />{" "}
              {mapped.lagnaDegree != null ? formatDms(mapped.lagnaDegree) : null}
            </>
          ) : (
            "—"
          )}
        </FactRow>
      </div>
    </article>
  );
}

function AspectsTable({
  aspects,
  personAName,
  personBName,
}: {
  aspects: AspectHit[];
  personAName: string;
  personBName: string;
}) {
  if (aspects.length === 0) {
    return (
      <p className="border border-outline-variant bg-surface-container-lowest p-6 text-body-md text-on-surface-variant">
        No major aspects were returned for these two charts.
      </p>
    );
  }

  const rows = [...aspects].sort((left, right) => left.orb - right.orb);

  return (
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-surface-container-high font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
              <th className="px-4 py-3">{personAName}</th>
              <th className="px-4 py-3">Aspect</th>
              <th className="px-4 py-3">{personBName}</th>
              <th className="px-4 py-3 text-right">Angle</th>
              <th className="px-4 py-3 text-right">Orb</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((hit, index) => (
              <tr
                key={`${hit.planet_a}-${hit.aspect}-${hit.planet_b}-${index}`}
                className="border-t border-outline-variant"
              >
                <td className="px-4 py-3 text-body-md text-on-surface">
                  {aspectPointLabel(hit.planet_a)}
                </td>
                <td className="px-4 py-3 font-mono text-body-md uppercase tracking-wider text-primary">
                  {ASPECT_LABELS[hit.aspect]}
                </td>
                <td className="px-4 py-3 text-body-md text-on-surface">
                  {aspectPointLabel(hit.planet_b)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-body-md text-on-surface-variant">
                  {formatOrb(hit.angle)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-body-md text-on-surface">
                  {formatOrb(hit.orb)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type StoryCardModel = {
  key: string;
  kicker: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  description: ReactNode;
  accent: string;
};

function gunaStoryCards(result: GunaMilanResult): StoryCardModel[] {
  const gana = findKoota(result.kootas, "gana");
  const nadi = findKoota(result.kootas, "nadi");
  const yoni = findKoota(result.kootas, "yoni");
  return [
    {
      key: "total",
      kicker: "Ashta Koota",
      value: `${formatGunaPoints(result.total)} / ${formatGunaPoints(result.maximum)}`,
      note: `${gunaPercent(result.total, result.maximum)}% of the 36-point table`,
      description:
        "Sarva Guna total from the eight kootas. Inner Light reports the score; it does not apply a pass/fail band.",
      accent: "bg-primary",
    },
    {
      key: "nadi",
      kicker: <TermLabel type="term" value={KOOTA_TERM.nadi} />,
      value: nadi ? `${formatGunaPoints(nadi.obtained)} / ${formatGunaPoints(nadi.maximum)}` : "—",
      note: (
        <>
          <KootaMoonAttr koota="nadi" moon={result.person_a} />
          {" · "}
          <KootaMoonAttr koota="nadi" moon={result.person_b} />
        </>
      ),
      description: result.nadi_dosha_note,
      accent: "bg-secondary",
    },
    {
      key: "gana",
      kicker: <TermLabel type="term" value={KOOTA_TERM.gana} />,
      value: gana ? `${formatGunaPoints(gana.obtained)} / ${formatGunaPoints(gana.maximum)}` : "—",
      note: (
        <>
          <KootaMoonAttr koota="gana" moon={result.person_a} />
          {" · "}
          <KootaMoonAttr koota="gana" moon={result.person_b} />
        </>
      ),
      description: gana?.detail ?? "Temperament grouping of the two natal Nakshatras.",
      accent: "bg-tertiary",
    },
    {
      key: "yoni",
      kicker: <TermLabel type="term" value={KOOTA_TERM.yoni} />,
      value: yoni ? `${formatGunaPoints(yoni.obtained)} / ${formatGunaPoints(yoni.maximum)}` : "—",
      note: (
        <>
          <KootaMoonAttr koota="yoni" moon={result.person_a} />
          {" · "}
          <KootaMoonAttr koota="yoni" moon={result.person_b} />
        </>
      ),
      description: yoni?.detail ?? "Nakshatra animal pairing.",
      accent: "bg-primary-container",
    },
  ];
}

export function SynastryResults({ personA, personB, data }: SynastryResultsProps) {
  const nameA = personLabel(personA, "Person A");
  const nameB = personLabel(personB, "Person B");
  const guna = data.gunaMilan;
  const aspectCount = data.synastry.aspects.length;
  const storyCards: StoryCardModel[] = guna
    ? gunaStoryCards(guna)
    : [
        {
          key: "aspects",
          kicker: "Major aspects",
          value: String(aspectCount),
          note: "Conjunction, opposition, trine, square, sextile",
          description: "Counted from the two tropical natal charts.",
          accent: "bg-primary",
        },
        {
          key: "houses-a",
          kicker: `${nameA} houses`,
          value: data.synastry.person_a_houses_available ? "Known" : "Omitted",
          description: data.synastry.person_a_houses_available
            ? "Birth time known, so the Ascendant and houses are drawn."
            : "Birth time unknown. Houses are left unset rather than filled at midnight.",
          accent: "bg-secondary",
        },
        {
          key: "houses-b",
          kicker: `${nameB} houses`,
          value: data.synastry.person_b_houses_available ? "Known" : "Omitted",
          description: data.synastry.person_b_houses_available
            ? "Birth time known, so the Ascendant and houses are drawn."
            : "Birth time unknown. Houses are left unset rather than filled at midnight.",
          accent: "bg-tertiary",
        },
        {
          key: "guna",
          kicker: "Ashta Koota",
          value: "Needs time",
          description:
            data.gunaMilanUnavailable ??
            "Guna Milan is scored from the two Moons and needs a known birth time for both people.",
          accent: "bg-primary-container",
        },
      ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-6">
        <div className="flex flex-wrap items-center gap-2">
          {guna ? (
            <span className="bg-primary px-2 py-1 font-mono text-label-sm text-on-primary">
              Ashta Koota {formatGunaPoints(guna.total)} / {formatGunaPoints(guna.maximum)}
            </span>
          ) : (
            <span className="bg-surface-container-highest px-2 py-1 font-mono text-label-sm text-on-surface">
              Ashta Koota needs both birth times
            </span>
          )}
          {guna ? (
            <span
              className={`px-2 py-1 font-mono text-label-sm ${
                guna.nadi_dosha
                  ? "bg-error-container text-on-error-container"
                  : "bg-secondary-container text-on-secondary-container"
              }`}
            >
              {guna.nadi_dosha ? "Nadi dosha present" : "Nadi dosha not present"}
            </span>
          ) : null}
          <span className="bg-surface-container-highest px-2 py-1 font-mono text-label-sm text-on-surface">
            {aspectCount} major aspects
          </span>
        </div>
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            {nameA} · {nameB}
          </p>
          <h2 className="mt-1 font-serif text-headline-md text-on-surface">
            {guna
              ? `${formatGunaPoints(guna.total)} of ${formatGunaPoints(guna.maximum)} gunas`
              : "Two charts compared"}
          </h2>
        </div>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          {formatIsoDate(personA.date)} and {formatIsoDate(personB.date)}. Western synastry lists
          the major aspects between the two tropical charts
          {guna
            ? `. Ashta Koota scores ${formatGunaPoints(guna.total)} of ${formatGunaPoints(guna.maximum)} from the two Moons (${gunaPercent(guna.total, guna.maximum)}% of the table). ${guna.nadi_dosha_note}`
            : ". Ashta Koota is omitted until both birth times are known, so the Moon is not guessed."}
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PersonFacts
          kicker="Person A"
          form={personA}
          natal={data.personA}
          housesAvailable={data.synastry.person_a_houses_available}
          moon={guna?.person_a}
        />
        <PersonFacts
          kicker="Person B"
          form={personB}
          natal={data.personB}
          housesAvailable={data.synastry.person_b_houses_available}
          moon={guna?.person_b}
        />
      </section>

      <section aria-label="Compatibility story" className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">The story</p>
          <h3 className="font-serif text-headline-sm text-on-surface">
            {guna ? "Four kootas to start with" : "What this comparison contains"}
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {storyCards.map((card) => (
            <StoryCard
              key={card.key}
              kicker={card.kicker}
              value={card.value}
              note={card.note}
              description={card.description}
              accent={card.accent}
            />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
          <h3 className="font-serif text-headline-sm text-on-surface">Ashta Koota from the two Moons</h3>
          <p className="mt-3 text-body-md text-on-surface-variant">
            {guna
              ? guna.nadi_dosha_note
              : (data.gunaMilanUnavailable ??
                "Guna Milan needs a known birth time for both people. The eight kootas are computed from each Moon’s Nakshatra and sign.")}
          </p>
        </article>
        <article className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
          <h3 className="font-serif text-headline-sm text-on-surface">Western aspects beside the kootas</h3>
          <p className="mt-3 text-body-md text-on-surface-variant">
            {aspectCount} major aspects between {nameA} and {nameB}: conjunction, opposition, trine,
            square, and sextile, sorted by orb. They are a separate comparison from Ashta Koota, not
            a restatement of the 36-point table.
          </p>
        </article>
      </section>

      <p className="text-center">
        <a
          href="#synastry-detail"
          className="inline-flex rounded-lg border border-outline-variant bg-surface-container-lowest px-6 py-2 text-label-sm text-on-surface hover:bg-surface-container-low"
        >
          Full koota table, Mangal Dosha, charts, and aspects
        </a>
      </p>

      <div id="synastry-detail" className="flex scroll-mt-8 flex-col gap-8">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">The detail</p>
          <h2 className="font-serif text-headline-md text-on-surface">
            Kootas, Mars counts, charts, and aspects
          </h2>
        </div>

        <GunaMilanSection
          result={data.gunaMilan}
          unavailable={data.gunaMilanUnavailable}
          personAName={nameA}
          personBName={nameB}
        />

        <MangalDoshaSection
          personAName={nameA}
          personBName={nameB}
          mangalA={data.vedicA?.mangal_dosha}
          mangalB={data.vedicB?.mangal_dosha}
          timeUnknownA={personA.unknownTime}
          timeUnknownB={personB.unknownTime}
        />

        <VedicChartsSection
          personAName={nameA}
          personBName={nameB}
          vedicA={data.vedicA}
          vedicB={data.vedicB}
        />

        <section className="flex flex-col gap-4">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              Inter-chart aspects
            </p>
            <h3 className="font-serif text-headline-sm text-on-surface">Major aspects</h3>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Conjunction, opposition, trine, square, and sextile between {nameA}’s points and{" "}
              {nameB}’s points, sorted by the tightest orb.
            </p>
          </div>
          <AspectsTable
            aspects={data.synastry.aspects}
            personAName={nameA}
            personBName={nameB}
          />
        </section>

        <SynastryAspectReading
          aspects={data.synastry.aspects}
          personAName={nameA}
          personBName={nameB}
        />
      </div>

      <section className="flex max-w-3xl flex-col gap-3 border-t border-outline-variant pt-8">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          How this comparison is made
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          Two charts, read where they meet
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Each person’s Sun, Moon, and rising sign come from that person’s natal chart. The table
          lists the major aspects between the two: conjunction, opposition, trine, square, and
          sextile, with the measured angle and orb. If a birth time is unknown, that person’s
          houses are left unset rather than filled with a guessed noon. Ashta Koota is the Vedic
          lunar matching table, listed separately from these tropical aspects. Mangal Dosha is
          counted whole-sign from Lagna, Moon, and Venus on each Kundli when time is known.
        </p>
      </section>
    </div>
  );
}
