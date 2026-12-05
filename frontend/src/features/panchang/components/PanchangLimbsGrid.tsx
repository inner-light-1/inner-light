// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { LabelKind } from "@/shared/i18n/labels";
import type { PanchangLimb } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

import { formatCivilClock } from "@/features/panchang/lib/civilTime";

type LimbKind = "tithi" | "vaara" | "nakshatra" | "yoga" | "karana";

const LIMBS: {
  kind: LimbKind;
  nameKind: LabelKind;
  accent: string;
  cycle?: number;
}[] = [
  { kind: "tithi", nameKind: "tithi", accent: "bg-primary", cycle: 30 },
  { kind: "vaara", nameKind: "vaara", accent: "bg-secondary" },
  { kind: "nakshatra", nameKind: "nakshatra", accent: "bg-tertiary", cycle: 27 },
  { kind: "yoga", nameKind: "yoga", accent: "bg-primary-container", cycle: 27 },
  { kind: "karana", nameKind: "karana", accent: "bg-secondary" },
];

type PanchangLimbsGridProps = {
  limbs: Record<LimbKind, PanchangLimb>;
};

export function PanchangLimbsGrid({ limbs }: PanchangLimbsGridProps) {
  return (
    <section aria-label="Five limbs of the panchang" className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          Five limbs of the day
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          <TermLabel type="term" value="tithi" />,{" "}
          <TermLabel type="term" value="vaara" />,{" "}
          <TermLabel type="term" value="nakshatra" />,{" "}
          <TermLabel type="term" value="yoga" />, and{" "}
          <TermLabel type="term" value="karana" />
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {LIMBS.map((item) => {
          const limb = limbs[item.kind];
          return (
            <article
              key={item.kind}
              className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${item.accent}`} />
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <TermLabel type="term" value={item.kind} />
                </span>
                {item.cycle ? (
                  <span className="font-mono text-label-sm text-secondary">
                    {limb.index} of {item.cycle}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-3 font-serif text-headline-sm text-on-surface">
                <TermLabel type={item.nameKind} value={limb.name} />
              </h3>
              {limb.ends_at ? (
                <p className="mt-4 flex justify-between font-mono text-body-sm text-secondary">
                  <span>Ends at</span>
                  <span className="text-on-surface">{formatCivilClock(limb.ends_at)}</span>
                </p>
              ) : (
                <p className="mt-4 font-mono text-body-sm text-secondary">Holds for this civil day</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
