// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { KundliResult } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

import { ChartRenderer } from "@/features/chart/components/ChartRenderer";
import { mapVedic } from "@/features/chart/lib/chartMapper";

function OneChart({ title, kundli }: { title: string; kundli: KundliResult }) {
  const mapped = mapVedic(kundli);
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="font-serif text-title-lg text-on-surface">{title}</h4>
        <span className="font-mono text-label-sm text-secondary">
          {mapped.lagnaSign ? (
            <>
              Lagna <TermLabel type="sign" value={mapped.lagnaSign} />
            </>
          ) : (
            "Sidereal"
          )}
        </span>
      </div>
      <ChartRenderer
        planets={mapped.planets}
        houses={mapped.houses}
        style="north"
        housesAvailable={mapped.housesAvailable}
        lagnaSign={mapped.lagnaSign}
        lagnaDegree={mapped.lagnaDegree}
        system="vedic"
        caption={mapped.housesAvailable ? undefined : "Sign placement only — houses omitted"}
      />
    </div>
  );
}

export function VedicChartsSection({
  personAName,
  personBName,
  vedicA,
  vedicB,
}: {
  personAName: string;
  personBName: string;
  vedicA: KundliResult | null;
  vedicB: KundliResult | null;
}) {
  if (!vedicA && !vedicB) return null;
  return (
    <section className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Vedic D1</p>
        <h3 className="font-serif text-headline-sm text-on-surface">Both Kundlis</h3>
        <p className="mt-1 text-body-md text-on-surface-variant">
          North-Indian whole-sign drawings from each birth. Houses appear only when that person’s
          birth time is known.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {vedicA ? <OneChart title={personAName} kundli={vedicA} /> : null}
        {vedicB ? <OneChart title={personBName} kundli={vedicB} /> : null}
      </div>
    </section>
  );
}
