// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { compatibilityPath } from "@/features/daily/pairs";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { horoscopePath, signProfilePath } from "@/features/horoscope/paths";
import { formatHoroscopeDayLabel } from "@/lib/horoscope/dateLabel";
import { titleCaseSign } from "@/lib/horoscope/houseMath";
import type { ComposedReading, HoroscopeSignSlug } from "@/lib/horoscope/types";
import { PageAd } from "@/shared/components/PageAd";

type SkyTiedDailyBodyProps = {
  reading: ComposedReading;
  period: "yesterday" | "today" | "tomorrow";
};

function periodHeading(period: SkyTiedDailyBodyProps["period"], sign: string, dateLabel: string): string {
  if (period === "yesterday") return `${sign} Horoscope Yesterday, ${dateLabel}`;
  if (period === "tomorrow") return `${sign} Horoscope Tomorrow, ${dateLabel}`;
  return `${sign} Horoscope Today, ${dateLabel}`;
}

/** Body-only sky-tied reading. Shell, header, compatibility and newsletter live in HoroscopeReadingView. */
export function SkyTiedDailyBody({ reading, period }: SkyTiedDailyBodyProps) {
  const sign = titleCaseSign(reading.signSlug);
  const slug = reading.signSlug as TropicalSignSlug;
  const dateLabel = formatHoroscopeDayLabel(reading.date);
  const compatOther = (reading.signSlug === "aries" ? "leo" : "aries") as TropicalSignSlug;
  const readingClass = "max-w-[65ch] text-[18px] leading-[1.6] text-on-surface";
  const mutedReadingClass = "max-w-[65ch] text-[18px] leading-[1.6] text-on-surface-variant";
  const cardClass =
    "rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-4 shadow-sm";

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="Today's headline"
        className="rounded-lg border-l-4 border-l-primary border border-outline-variant/80 bg-surface-container-lowest p-5 shadow-sm sm:p-6"
      >
        <p className="mb-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          {dateLabel}
        </p>
        <p className="font-serif text-headline-lg tracking-tight text-primary sm:text-display-sm">
          {reading.headline}
        </p>
        <AuthorByline className="mt-3" />
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface">
            House {reading.house}
          </span>
          <span className="rounded bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface">
            {reading.phaseName}
          </span>
        </div>
      </section>

      <article className="space-y-4">
        <p className={readingClass}>{reading.paragraph}</p>
        <p className={readingClass}>{reading.paragraph2}</p>
      </article>

      <section aria-label="Life areas" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(
          [
            ["Love", reading.love],
            ["Work", reading.work],
            ["Money", reading.money],
            ["Health", reading.health],
          ] as const
        ).map(([label, text]) => (
          <div key={label} className={cardClass}>
            <h2 className="font-mono text-label-sm uppercase tracking-wider text-secondary">{label}</h2>
            <p className="mt-2 text-[17px] leading-[1.55] text-on-surface">{text}</p>
          </div>
        ))}
      </section>

      <section aria-label="Do and avoid" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-700/30 bg-emerald-50 p-4 shadow-sm">
          <h2 className="font-mono text-label-sm uppercase tracking-wider text-emerald-900">Do</h2>
          <p className="mt-2 font-serif text-title-lg text-emerald-950">{reading.doToday}</p>
        </div>
        <div className="rounded-lg border border-red-700/30 bg-red-50 p-4 shadow-sm">
          <h2 className="font-mono text-label-sm uppercase tracking-wider text-red-900">Avoid</h2>
          <p className="mt-2 font-serif text-title-lg text-red-950">{reading.avoidToday}</p>
        </div>
      </section>

      <section aria-label="Sky notes" className="space-y-2">
        <p className={readingClass}>{reading.phaseLine}</p>
        {reading.retroLines.map((line) => (
          <p key={line} className={readingClass}>
            {line}
          </p>
        ))}
        <p className={readingClass}>{reading.moonAspectLine}</p>
        {reading.moonChangeLine ? <p className={readingClass}>{reading.moonChangeLine}</p> : null}
      </section>

      <PageAd slot="upper" id="horoscope-after-reading" />

      <details className="rounded-lg border border-outline-variant/80 bg-surface-container-low/40 p-4">
        <summary className="cursor-pointer font-serif text-headline-sm text-on-surface">
          Sky math and method
        </summary>
        <div className="mt-4 space-y-3">
          <p className={mutedReadingClass}>{reading.skyPointerLine}</p>
          <p className={mutedReadingClass}>
            Shared sky detail:{" "}
            <Link href="/astrology/moon-phase" className="text-primary hover:underline">
              Moon phase
            </Link>
            {" · "}
            <Link href="/astrology/retrogrades-today" className="text-primary hover:underline">
              Retrogrades today
            </Link>
          </p>
          <p className={mutedReadingClass}>{reading.rulingPlanetLine}</p>
          <p className={mutedReadingClass}>{reading.moonRulerAspectLine}</p>
          <p className={mutedReadingClass}>{reading.sunRulerAspectLine}</p>
          {reading.nextDayLines.length > 0 ? (
            <div className="space-y-2">
              <h3 className="font-serif text-title-lg text-on-surface">Next three days</h3>
              <ul className="list-none space-y-2 p-0">
                {reading.nextDayLines.map((line) => (
                  <li key={line} className={mutedReadingClass}>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className={mutedReadingClass}>
            {reading.methodLine}{" "}
            <Link href="/methodology" className="text-primary hover:underline">
              Full methodology
            </Link>
            .
          </p>
        </div>
      </details>

      <nav aria-label="Related horoscope links" className="flex flex-wrap gap-x-4 gap-y-2 text-[16px]">
        {period !== "tomorrow" ? (
          <Link href={horoscopePath(slug)} className="text-primary hover:underline">
            Tomorrow
          </Link>
        ) : (
          <Link href={horoscopePath(slug)} className="text-primary hover:underline">
            Today
          </Link>
        )}
        <Link href={signProfilePath(slug)} className="text-primary hover:underline">
          {sign} sign guide
        </Link>
        <Link href={horoscopePath(slug, "weekly")} className="text-primary hover:underline">
          {sign} weekly horoscope
        </Link>
        <Link href={horoscopePath(slug, "monthly")} className="text-primary hover:underline">
          This month
        </Link>
        <Link href={compatibilityPath(slug, compatOther)} className="text-primary hover:underline">
          {sign} compatibility
        </Link>
        <Link href="/panchang/choghadiya" className="text-primary hover:underline">
          Choghadiya for your city
        </Link>
      </nav>
    </div>
  );
}

/** Exported for the page H1 so layout and metadata stay aligned. */
export function skyTiedPageH1(
  signSlug: HoroscopeSignSlug,
  date: string,
  period: "yesterday" | "today" | "tomorrow",
): string {
  const sign = titleCaseSign(signSlug);
  const dateLabel = formatHoroscopeDayLabel(date);
  return periodHeading(period, sign, dateLabel);
}
