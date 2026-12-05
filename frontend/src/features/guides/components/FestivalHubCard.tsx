// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { MarkIcon } from "@/features/discovery/Discovery";
import { festivalHubCards } from "@/features/guides/content/festivals2026";
import { todayInKolkata } from "@/features/sky/lib/today";

export function FestivalHubCard() {
  const cards = festivalHubCards();
  const today = todayInKolkata();
  const next = cards.find((card) => card.sortDate >= today) ?? cards[0];

  return (
    <section>
      <Link
        href="/festivals"
        className="group flex flex-col gap-4 rounded-xl border border-outline-variant border-t-4 border-t-secondary bg-secondary/10 p-6 hover:border-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Festivals</p>
            <h2 className="font-serif text-headline-md text-on-surface">Festival guides</h2>
          </div>
          <MarkIcon name="calendar" size="lg" />
        </div>
        <p className="max-w-3xl text-body-md text-on-surface-variant">
          The full 2026 festival calendar from the Delhi seed — including Diwali, Karwa Chauth, and
          named Ekadashis — plus Eid al-Fitr as the Moon&apos;s position at sunset, not a single
          declared Eid date.
        </p>
        {next ? (
          <p className="text-body-md text-on-surface">
            Next: {next.title}
            <span className="text-on-surface-variant"> · {next.dateLabel}</span>
          </p>
        ) : null}
        <span className="text-label-sm text-primary group-hover:text-primary-container">
          All festival guides →
        </span>
      </Link>
    </section>
  );
}
