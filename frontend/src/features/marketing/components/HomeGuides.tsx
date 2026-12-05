// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { CardLink } from "@/features/content/components/CardLink";
import { MarkIcon } from "@/features/discovery/Discovery";
import type { ExploreIconName } from "@/features/discovery/catalog";
import { LEARN_GROUPS, learnArticlesInGroup } from "@/features/learn/catalog";
import { LEARN_GROUP_ICON } from "@/features/learn/learnIcons";
import type { LearnGroup } from "@/features/learn/types";

/** Additive top-border + light tint so guide cards keep visual weight past Calculators. */
const GROUP_CARD_ACCENT: Record<LearnGroup, string> = {
  vedic: "border-t-4 border-t-tertiary-container bg-tertiary-container/10",
  panchang: "border-t-4 border-t-secondary bg-secondary/10",
  western: "border-t-4 border-t-primary-container bg-primary-container/10",
  numerology: "border-t-4 border-t-planet-mercury bg-planet-mercury/10",
};

export function HomeGuides() {
  return (
    <section id="guides" className="flex flex-col gap-6">
      <div className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Guides</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">
          Read beside the calculation
        </h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Permanent pages on Kundli, Lagna, Panchang limbs, aspects, and numerology numbers. Use
          them when a result names something you want in fuller English.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {LEARN_GROUPS.map((group) => {
          const icon: ExploreIconName = LEARN_GROUP_ICON[group.id];
          const accent = GROUP_CARD_ACCENT[group.id];
          const first = learnArticlesInGroup(group.id)[0];
          if (!first) {
            return (
              <div
                key={group.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border border-outline-variant p-5 ${accent}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif text-title-lg text-on-surface">{group.title}</h3>
                  <MarkIcon name={icon} size="lg" />
                </div>
                <p className="text-body-md text-on-surface-variant">{group.intro}</p>
              </div>
            );
          }
          return (
            <CardLink
              key={group.id}
              href={`/learn/${first.slug}`}
              className={`flex flex-col justify-between gap-3 rounded-xl border border-outline-variant p-5 hover:border-primary hover:bg-surface-container-low ${accent}`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-title-lg text-on-surface">{group.title}</h3>
                <MarkIcon name={icon} size="lg" />
              </div>
              <p className="text-body-md text-on-surface-variant">{group.intro}</p>
              <span className="text-label-sm text-primary group-hover:text-primary-container">
                Start with {first.title}
              </span>
            </CardLink>
          );
        })}
      </div>
      <p className="text-body-md">
        <Link href="/learn" className="text-primary hover:text-primary-container">
          All guides →
        </Link>
      </p>
    </section>
  );
}
