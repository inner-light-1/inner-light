// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { MARK_ICON_SIZE } from "@/features/chart/components/AstroIcon";
import { MarkIcon } from "@/features/discovery/Discovery";
import type {
  ComposedMonthly,
  ComposedWeekly,
} from "@/lib/horoscope/composePeriod";
import { formatHoroscopeDayLabel } from "@/lib/horoscope/dateLabel";
import { titleCaseSign } from "@/lib/horoscope/houseMath";
import { PageAd } from "@/shared/components/PageAd";

const readingClass = "max-w-[65ch] text-[18px] leading-[1.6] text-on-surface";
const mutedReadingClass = "max-w-[65ch] text-[18px] leading-[1.6] text-on-surface-variant";

export function SkyTiedWeeklyBody({ reading }: { reading: ComposedWeekly }) {
  return (
    <div className="flex flex-col gap-6">
      <article className="relative overflow-hidden rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-6 shadow-sm">
        <div className="mb-3 flex items-start justify-between gap-4">
          <div className="max-w-4xl">
            <span className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
              {reading.weekLabel}
            </span>
            <h2 className="font-serif text-headline-md tracking-tight text-primary">
              This week&apos;s horoscope: {reading.themeHeadline}
            </h2>
          </div>
          <MarkIcon name="sun" size={MARK_ICON_SIZE.header} />
        </div>
        <p className={readingClass}>{reading.intro}</p>
        {reading.retroLine ? <p className={`mt-3 ${readingClass}`}>{reading.retroLine}</p> : null}
      </article>

      <PageAd slot="upper" id="horoscope-weekly-after-intro" />

      <section aria-label="Day by day" className="space-y-3">
        <h2 className="font-serif text-headline-sm text-on-surface">Day by day</h2>
        <ul className="space-y-3">
          {reading.days.map((day) => (
            <li
              key={day.date}
              className="rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-4"
            >
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {formatHoroscopeDayLabel(day.date)}
                </p>
                <p className="font-mono text-label-sm text-on-surface">
                  Moon in {titleCaseSign(day.moonSign)}
                </p>
              </div>
              <h3 className="font-serif text-headline-sm text-primary">{day.headline}</h3>
              <p className={`mt-2 ${mutedReadingClass}`}>{day.paragraph}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-label="Focus of the week"
        className="rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-6 shadow-sm"
      >
        <p className="mb-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          Focus of the week
        </p>
        <h2 className="font-serif text-headline-md tracking-tight text-primary">
          {reading.focus.headline}
        </h2>
        <p className="mt-1 font-mono text-label-sm text-on-surface-variant">{reading.focus.area}</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              { id: "love", title: "Love", body: reading.focus.love, icon: "heart" as const },
              { id: "work", title: "Work", body: reading.focus.work, icon: "briefcase" as const },
              { id: "money", title: "Money", body: reading.focus.money, icon: "coins" as const },
              { id: "health", title: "Health", body: reading.focus.health, icon: "pulse" as const },
            ] as const
          ).map((card) => (
            <div
              key={card.id}
              id={card.id}
              className="rounded-lg border border-outline-variant/70 bg-surface p-3"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <h3 className="font-serif text-headline-sm text-on-surface">{card.title}</h3>
                <MarkIcon name={card.icon} size={MARK_ICON_SIZE.card} />
              </div>
              <p className={mutedReadingClass}>{card.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
            <h3 className="font-mono text-label-sm uppercase tracking-wider text-primary">Do</h3>
            <p className={`mt-1 ${readingClass}`}>{reading.focus.doToday}</p>
          </div>
          <div className="rounded-lg border border-outline-variant/70 bg-surface-container-low p-4">
            <h3 className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
              Avoid
            </h3>
            <p className={`mt-1 ${readingClass}`}>{reading.focus.avoidToday}</p>
          </div>
        </div>
      </section>

      <div className="rounded-lg border border-outline-variant/70 bg-surface-container-low p-4">
        <span className="mb-1 block font-mono text-label-sm uppercase tracking-widest text-on-surface-variant">
          Key theme
        </span>
        <h3 className="font-serif text-headline-sm text-primary">{reading.themeHeadline}</h3>
      </div>
    </div>
  );
}

export function SkyTiedMonthlyBody({ reading }: { reading: ComposedMonthly }) {
  return (
    <div className="flex flex-col gap-6">
      <article className="relative overflow-hidden rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-6 shadow-sm">
        <div className="mb-3 flex items-start justify-between gap-4">
          <div className="max-w-4xl">
            <span className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
              {reading.monthLabel}
            </span>
            <h2 className="font-serif text-headline-md tracking-tight text-primary">
              This month&apos;s horoscope: {reading.themeHeadline}
            </h2>
          </div>
          <MarkIcon name="sun" size={MARK_ICON_SIZE.header} />
        </div>
        <div className="space-y-4">
          {reading.sunBlocks.map((block, index) => (
            <div key={`${block.house}-${block.fromDate ?? "start"}`}>
              {block.fromDate ? (
                <p className="mb-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  From {formatHoroscopeDayLabel(block.fromDate)}
                </p>
              ) : index === 0 ? (
                <p className="mb-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Sun house
                </p>
              ) : null}
              <h3 className="font-serif text-headline-sm text-primary">{block.headline}</h3>
              <p className={`mt-2 ${readingClass}`}>{block.text}</p>
            </div>
          ))}
        </div>
      </article>

      <PageAd slot="upper" id="horoscope-monthly-after-intro" />

      {reading.keyDates.length > 0 ? (
        <section aria-label="Key dates this month" className="space-y-3">
          <h2 className="font-serif text-headline-sm text-on-surface">Key dates this month</h2>
          <ul className="space-y-3">
            {reading.keyDates.map((row) => (
              <li
                key={`${row.kind}-${row.atUtc}`}
                className="rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-4"
              >
                <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {row.kind === "new_moon" ? "New Moon" : "Full Moon"} · {row.utcLabel} ·{" "}
                  {row.easternLabel} ET
                </p>
                <p className={`mt-2 ${readingClass}`}>{row.line}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reading.stations.length > 0 ? (
        <section aria-label="Planet stations" className="space-y-3">
          <h2 className="font-serif text-headline-sm text-on-surface">Planet stations</h2>
          <ul className="space-y-3">
            {reading.stations.map((row) => (
              <li
                key={row.id}
                className="rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-4"
              >
                <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  {row.title} · {row.utcLabel} · {row.easternLabel} ET
                </p>
                <p className={`mt-2 ${readingClass}`}>{row.retroLine}</p>
                {row.href ? (
                  <p className="mt-2">
                    <Link href={row.href} className="text-primary hover:underline">
                      {row.title}
                    </Link>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="rounded-lg border border-outline-variant/70 bg-surface-container-low p-4">
        <span className="mb-1 block font-mono text-label-sm uppercase tracking-widest text-on-surface-variant">
          Key theme
        </span>
        <h3 className="font-serif text-headline-sm text-primary">{reading.themeHeadline}</h3>
      </div>
    </div>
  );
}
