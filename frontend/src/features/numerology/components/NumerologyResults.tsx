// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { ReactNode } from "react";

import type {
  NumerologyNumberQualities,
  NumerologyProfileResult,
  NumerologySystem,
} from "@/shared/api/types";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { LoShuGridView } from "@/features/numerology/components/LoShuGridView";
import { NumerologySystemTabs } from "@/features/numerology/components/NumerologySystemTabs";
import { PinnaclesTimeline } from "@/features/numerology/components/PinnaclesTimeline";
import {
  DISCORDANT_PILL_CLASS,
  FRIENDLY_PILL_CLASS,
  elementSurfaceClass,
} from "@/features/numerology/lib/correspondences";
import {
  birthDayWorkedExample,
  formatMaster,
  weekdayUtc,
} from "@/features/numerology/lib/formatNumber";
import { numberSense, numberTitle } from "@/features/numerology/lib/numberMeanings";
import {
  CYCLE_NUMBERS,
  HIDDEN_PASSION_COPY,
  KARMIC_LESSONS_COPY,
  MATURITY_NUMBER,
} from "@/features/numerology/lib/numberCopy";
import {
  PINNACLE_LABELS,
  ageOnIsoDate,
  formatPinnacleAges,
  pinnacleContainsAge,
} from "@/features/numerology/lib/pinnacles";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";

type NumerologyResultsProps = {
  data: NumerologyProfileResult;
  onSystemChange: (system: NumerologySystem) => void;
  variant?: "full" | "life-path";
};

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

function NumberPills({
  values,
  className,
  align = "end",
}: {
  values: number[];
  className: string;
  align?: "start" | "end";
}) {
  if (values.length === 0) {
    return <span className="font-mono text-body-sm text-on-surface-variant">none</span>;
  }
  return (
    <span className={`inline-flex flex-wrap gap-1 ${align === "start" ? "justify-start" : "justify-end"}`}>
      {values.map((value) => (
        <span key={value} className={`inline-flex px-2 py-1 font-mono text-label-sm ${className}`}>
          {value}
        </span>
      ))}
    </span>
  );
}

function NumberQualitiesRows({ qualities }: { qualities: NumerologyNumberQualities }) {
  const hasPublishedRow = Boolean(
    qualities.ruling_planet || qualities.element || qualities.auspicious_day,
  );
  if (!hasPublishedRow) return null;

  return (
    <dl className="mt-3 flex flex-col gap-2">
      {qualities.ruling_planet ? (
        <MetaRow label="Planet">
          <span className="inline-flex items-center gap-2 font-mono text-body-sm text-on-surface">
            <AstroIcon kind="planet" value={qualities.ruling_planet} size="sm" />
            {qualities.ruling_planet}
          </span>
        </MetaRow>
      ) : null}
      {qualities.element ? (
        <MetaRow label="Element">
          <span
            className={`inline-flex px-2 py-1 font-mono text-label-sm uppercase tracking-wider ${elementSurfaceClass(qualities.element)}`}
          >
            {qualities.element}
          </span>
        </MetaRow>
      ) : null}
      <MetaRow label="Friendly">
        <NumberPills values={qualities.friendly_numbers} className={FRIENDLY_PILL_CLASS} />
      </MetaRow>
      <MetaRow label="Discordant">
        <NumberPills values={qualities.discordant_numbers} className={DISCORDANT_PILL_CLASS} />
      </MetaRow>
      {qualities.auspicious_day ? (
        <MetaRow label="Day">
          <span className="font-mono text-body-sm text-on-surface">{qualities.auspicious_day}</span>
        </MetaRow>
      ) : null}
    </dl>
  );
}

function NumberCard({
  kicker,
  value,
  worked,
  qualities,
  description,
  accent,
}: {
  kicker: string;
  value: number;
  worked?: string;
  qualities?: NumerologyNumberQualities;
  description: string;
  accent: string;
}) {
  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className={`absolute inset-x-0 top-0 h-2 ${accent}`} />
      <p className="pt-2 font-mono text-label-sm uppercase tracking-wider text-secondary">{kicker}</p>
      <p className="mt-3 font-serif text-display-lg leading-none text-on-surface">
        {formatMaster(value)}
      </p>
      {worked ? <p className="mt-2 font-mono text-body-sm text-on-surface">{worked}</p> : null}
      {qualities ? <NumberQualitiesRows qualities={qualities} /> : null}
      <p className="mt-3 text-body-sm text-on-surface-variant">{description}</p>
    </article>
  );
}

function DigitSetCard({
  label,
  description,
  empty,
  accent,
  values,
}: {
  label: string;
  description: string;
  empty: string;
  accent: string;
  values: number[];
}) {
  const hasValues = values.length > 0;
  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className={`absolute inset-x-0 top-0 h-2 ${accent}`} />
      <p className="pt-2 font-mono text-label-sm uppercase tracking-wider text-secondary">{label}</p>
      <p className="mt-3 font-serif text-display-lg leading-none text-on-surface">
        {hasValues ? values.join(", ") : "None"}
      </p>
      <p className="mt-3 text-body-sm text-on-surface-variant">{hasValues ? description : empty}</p>
    </article>
  );
}

type LedgerRow = {
  key: string;
  label: string;
  note: string;
  qualities: NumerologyNumberQualities;
};

function PlanetCell({ name }: { name: string | null }) {
  if (!name) return <span className="text-on-surface-variant">—</span>;
  return (
    <span className="inline-flex items-center gap-2">
      <AstroIcon kind="planet" value={name} size="sm" />
      {name}
    </span>
  );
}

function letterSystemLabel(system: NumerologySystem): string {
  return system === "chaldean" ? "Chaldean (Cheiro)" : "Pythagorean";
}

export function NumerologyResults({
  data,
  onSystemChange,
  variant = "full",
}: NumerologyResultsProps) {
  const birthDay = data.birth_day;
  const cores = {
    life_path: data.life_path,
    destiny: data.destiny,
    soul_urge: data.soul_urge,
    personality: data.personality,
    maturity: data.maturity,
  };
  const cycles = {
    personal_year: data.personal_year,
    personal_month: data.personal_month,
    personal_day: data.personal_day,
  };
  const weekday = weekdayUtc(data.birth_date);

  if (variant === "life-path") {
    return (
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-6">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            {data.full_name}
          </p>
          <h2 className="font-serif text-headline-md text-on-surface">
            Life Path {formatMaster(data.life_path.value)} — {numberTitle(data.life_path.value)}
          </h2>
          <p className="max-w-3xl text-body-md text-on-surface-variant">
            Born {formatIsoDate(data.birth_date)}
            {weekday ? ` (${weekday})` : ""}. The Life Path is{" "}
            {formatMaster(data.life_path.value)}, from the full date.{" "}
            {numberSense(data.life_path.value)}
          </p>
        </header>

        <NumberCard
          kicker="Life Path / Bhagyank"
          value={data.life_path.value}
          worked="Month + day + year"
          qualities={data.life_path}
          description="Digit sum of the full birth date. The path of the life. Masters 11, 22, and 33 are kept."
          accent="bg-secondary"
        />

        <p className="text-body-md">
          <Link href="/numerology" className="text-primary hover:text-primary-container">
            Looking for Destiny, Soul Urge, and the rest? →
          </Link>
        </p>
      </div>
    );
  }

  const age = ageOnIsoDate(data.birth_date, data.target_date);
  const currentIndex = data.pinnacles.findIndex((period) => pinnacleContainsAge(period, age));
  const currentPinnacle = currentIndex >= 0 ? data.pinnacles[currentIndex] : undefined;
  const letterSystem = letterSystemLabel(data.system);
  const destinyLabel = data.system === "chaldean" ? "Destiny / Namank" : "Destiny / Expression";

  const ledger: LedgerRow[] = [
    {
      key: "birth_day",
      label: "Birth day (Mulank)",
      note: "Calendar day of the month, reduced",
      qualities: birthDay,
    },
    {
      key: "life_path",
      label: "Life Path (Bhagyank)",
      note: "Month + day + year, reduced",
      qualities: data.life_path,
    },
    {
      key: "destiny",
      label: destinyLabel,
      note: "All letters of the name",
      qualities: data.destiny,
    },
    {
      key: "soul_urge",
      label: "Soul Urge",
      note: "Vowels of the name",
      qualities: data.soul_urge,
    },
    {
      key: "personality",
      label: "Personality",
      note: "Consonants of the name",
      qualities: data.personality,
    },
    {
      key: "maturity",
      label: "Maturity",
      note: "Life Path + Destiny, reduced",
      qualities: data.maturity,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-primary px-2 py-1 font-mono text-label-sm text-on-primary">
            Birth day {formatMaster(birthDay.value)}
          </span>
          <span className="bg-secondary-container px-2 py-1 font-mono text-label-sm text-on-secondary-container">
            Life Path {formatMaster(data.life_path.value)}
          </span>
          <span className="bg-surface-container-highest px-2 py-1 font-mono text-label-sm text-on-surface">
            Destiny {formatMaster(data.destiny.value)}
          </span>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              {data.full_name}
            </p>
            <h2 className="mt-1 font-serif text-headline-md text-on-surface">
              Number {formatMaster(data.life_path.value)} — {numberTitle(data.life_path.value)}
            </h2>
          </div>
          <NumerologySystemTabs value={data.system} onChange={onSystemChange} />
        </div>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          Born {formatIsoDate(data.birth_date)}
          {weekday ? ` (${weekday})` : ""}. The Life Path is {formatMaster(data.life_path.value)},
          from the full date. The birth-day number is {formatMaster(birthDay.value)}, from the
          calendar day alone. Destiny {formatMaster(data.destiny.value)} comes from the letters of
          the name in the {letterSystem} chart. {numberSense(data.life_path.value)}
        </p>
        <p className="font-mono text-body-sm text-on-surface-variant">
          Cycles for {formatIsoDate(data.target_date)}
        </p>
      </header>

      <section aria-label="Core numbers" className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">The story</p>
          <h3 className="font-serif text-headline-sm text-on-surface">Four numbers to start with</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberCard
            kicker="Birth day / Mulank"
            value={birthDay.value}
            worked={birthDayWorkedExample(data.birth_date)}
            qualities={birthDay}
            description="The reduced calendar day. In Indian numerology this is Mulank — the temperament of the day you were born."
            accent="bg-primary"
          />
          <NumberCard
            kicker="Life Path / Bhagyank"
            value={data.life_path.value}
            worked="Month + day + year"
            qualities={data.life_path}
            description="Digit sum of the full birth date. The path of the life. Masters 11, 22, and 33 are kept."
            accent="bg-secondary"
          />
          <NumberCard
            kicker={destinyLabel}
            value={data.destiny.value}
            worked={letterSystem}
            qualities={data.destiny}
            description={
              data.system === "chaldean"
                ? "Cheiro letter values of the full name, reduced to a single digit."
                : "Digit sum of every letter in the name. How the name is expressed."
            }
            accent="bg-tertiary"
          />
          <NumberCard
            kicker="Maturity"
            value={cores.maturity.value}
            worked="Life Path + Destiny"
            qualities={cores.maturity}
            description={MATURITY_NUMBER.description}
            accent={MATURITY_NUMBER.accent}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
          <h3 className="font-serif text-headline-sm text-on-surface">
            Birth day {formatMaster(birthDay.value)} and Life Path{" "}
            {formatMaster(data.life_path.value)}
          </h3>
          <p className="mt-3 text-body-md text-on-surface-variant">
            {numberSense(birthDay.value)} The Life Path is a different calculation from the same
            date: {numberSense(data.life_path.value)} Read them together as temperament (the day)
            and trajectory (the whole date), not as a single blended score.
          </p>
        </article>
        <article className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
          <h3 className="font-serif text-headline-sm text-on-surface">
            Name number {formatMaster(data.destiny.value)}
          </h3>
          <p className="mt-3 text-body-md text-on-surface-variant">
            {numberSense(data.destiny.value)} Destiny is taken from the spelling you entered, in the{" "}
            {letterSystem} letter chart. It does not change the Life Path. Soul Urge and Personality
            split the same name into vowels and consonants.
          </p>
        </article>
      </section>

      <p className="text-center">
        <a
          href="#numerology-detail"
          className="inline-flex rounded-lg border border-outline-variant bg-surface-container-lowest px-6 py-2 text-label-sm text-on-surface hover:bg-surface-container-low"
        >
          Full number table, pinnacles, and Lo Shu
        </a>
      </p>

      <section id="numerology-detail" className="flex scroll-mt-8 flex-col gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            The detail
          </p>
          <h2 className="font-serif text-headline-md text-on-surface">Number ledger</h2>
          <p className="mt-1 text-body-md text-on-surface-variant">
            Planet, weekday, and harmonic numbers follow Cheiro. Element is the Lo Shu five-phase
            palace of the same digit. Master numbers keep their value; the lookup uses the reduced
            digit.
          </p>
        </div>
        <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-lowest">
          <table className="w-full min-w-[48rem] border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-high font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                <th className="px-4 py-2">Number</th>
                <th className="px-4 py-2 text-center">Value</th>
                <th className="px-4 py-2">Planet</th>
                <th className="px-4 py-2">Element</th>
                <th className="px-4 py-2">Friendly</th>
                <th className="px-4 py-2">Discordant</th>
                <th className="px-4 py-2">Day</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((row) => (
                <tr key={row.key} className="border-t border-outline-variant">
                  <td className="px-4 py-3">
                    <span className="block text-body-md text-on-surface">{row.label}</span>
                    <span className="block text-body-sm text-on-surface-variant">{row.note}</span>
                  </td>
                  <td className="px-4 py-3 text-center font-serif text-headline-sm text-on-surface">
                    {formatMaster(row.qualities.value)}
                  </td>
                  <td className="px-4 py-3 text-body-md text-on-surface">
                    <PlanetCell name={row.qualities.ruling_planet} />
                  </td>
                  <td className="px-4 py-3">
                    {row.qualities.element ? (
                      <span
                        className={`inline-flex px-2 py-1 font-mono text-label-sm uppercase tracking-wider ${elementSurfaceClass(row.qualities.element)}`}
                      >
                        {row.qualities.element}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <NumberPills
                      values={row.qualities.friendly_numbers}
                      className={FRIENDLY_PILL_CLASS}
                      align="start"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <NumberPills
                      values={row.qualities.discordant_numbers}
                      className={DISCORDANT_PILL_CLASS}
                      align="start"
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-body-md text-on-surface">
                    {row.qualities.auspicious_day ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DigitSetCard {...KARMIC_LESSONS_COPY} values={data.karmic_lessons} />
          <DigitSetCard {...HIDDEN_PASSION_COPY} values={data.hidden_passion} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PinnaclesTimeline
            pinnacles={data.pinnacles}
            challenges={data.challenges}
            birthDate={data.birth_date}
            onDate={data.target_date}
          />
          {currentPinnacle ? (
            <p className="mt-3 rounded-lg border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface-variant">
              On {formatIsoDate(data.target_date)} this profile is in the{" "}
              {(PINNACLE_LABELS[currentIndex] ?? "current").toLowerCase()} pinnacle, number{" "}
              {formatMaster(currentPinnacle.number)} ({formatPinnacleAges(currentPinnacle)}).
              Challenge {data.challenges[currentIndex] ?? "—"}.
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 sm:p-6 lg:col-span-4">
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            From the birth date
          </p>
          <h3 className="font-serif text-headline-sm text-on-surface">Lo Shu grid</h3>
          <LoShuGridView rows={data.lo_shu_grid.rows} birthDateLabel={formatIsoDate(data.birth_date)} />
        </div>
      </section>

      <section aria-label="Personal cycles" className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            For {formatIsoDate(data.target_date)}
          </p>
          <h3 className="font-serif text-headline-sm text-on-surface">Personal year, month, and day</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {CYCLE_NUMBERS.map((copy) => (
            <NumberCard
              key={copy.key}
              kicker={copy.label}
              value={cycles[copy.key as keyof typeof cycles]}
              description={copy.description}
              accent={copy.accent}
            />
          ))}
        </div>
      </section>

      <section className="flex max-w-3xl flex-col gap-3 border-t border-outline-variant pt-8">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          How these numbers are made
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          Dates, a name, and two letter charts
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Birth day and Life Path come from the calendar date. Destiny, Soul Urge, and Personality
          come from the name in the selected {letterSystem} system. Maturity is Life Path plus
          Destiny. Karmic lessons and hidden passion count Pythagorean letter values 1–9. Pinnacles
          and challenges pair month, day, and year the classical way. Planet and weekday follow
          Cheiro; the Lo Shu grid counts digits 1–9 in the birth date only.
        </p>
      </section>
    </div>
  );
}
