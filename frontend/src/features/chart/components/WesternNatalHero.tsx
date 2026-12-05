// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { PageAnswerLead } from "@/features/content/components/PageAnswerLead";
import { WESTERN_CHART_RELATED } from "@/features/learn/related";
import { todayUtcDate } from "@/features/sky/lib/today";

export function WesternNatalHero() {
  return (
    <section className="max-w-3xl">
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
        Western astrology
      </p>
      <h1 className="mt-1 font-serif text-display-lg text-on-surface">Natal Chart</h1>
      <PageAnswerLead
        answer="A tropical natal chart maps the Sun, Moon, rising sign, houses, and major aspects from your birth date, time, and place. Enter those details below for an instant calculation."
        updated={todayUtcDate()}
        related={WESTERN_CHART_RELATED.slice(0, 5).map((item) => ({
          href: item.href,
          label: item.label,
        }))}
      />
    </section>
  );
}
