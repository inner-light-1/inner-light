// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { GunaMilanMoon, GunaMilanResult, KootaName } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

import { PlanetName, SignName } from "@/features/chart/components/PlanetDisplay";
import {
  formatGunaPoints,
  KOOTA_DIMENSION,
  KOOTA_TERM,
  kootaMoonValue,
  kootasInApiOrder,
} from "@/features/synastry/lib/kootas";

export function KootaMoonAttr({ koota, moon }: { koota: KootaName; moon: GunaMilanMoon }) {
  const raw = kootaMoonValue(koota, moon);
  if (koota === "tara") {
    return (
      <span>
        <NakshatraLink value={moon.nakshatra} />
        <span className="text-on-surface-variant">
          {" "}
          · <TermLabel type="term" value="pada" /> {moon.pada}
        </span>
      </span>
    );
  }
  if (koota === "bhakoot") {
    return <SignName name={moon.sign} vedic />;
  }
  if (koota === "graha_maitri") {
    return <PlanetName name={moon.rashi_lord} vedic />;
  }
  return <>{raw}</>;
}

export function GunaMilanSection({
  result,
  unavailable,
  personAName,
  personBName,
}: {
  result: GunaMilanResult | null;
  unavailable: string | null;
  personAName: string;
  personBName: string;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h3 className="font-serif text-headline-sm text-on-surface">Ashta Koota ledger</h3>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Eight kootas from the two Moons, scored out of 36. Person A is vara and Person B is vadhu;
          some kootas are directional if the two people are swapped. The last column is the engine’s
          scoring note, not a prediction.{" "}
          <Link href="/learn/ashta-koota" className="text-primary hover:text-primary-container">
            What is Ashta Koota?
          </Link>
        </p>
      </div>

      {unavailable ? (
        <p className="border border-outline-variant bg-surface-container-lowest p-6 text-body-md text-on-surface-variant">
          {unavailable}
        </p>
      ) : null}

      {result ? (
        <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-high font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  <th className="px-4 py-3">Koota</th>
                  <th className="px-4 py-3">Attribute</th>
                  <th className="px-4 py-3 text-right">Max</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3">{personAName}</th>
                  <th className="px-4 py-3">{personBName}</th>
                  <th className="px-4 py-3">Scoring note</th>
                </tr>
              </thead>
              <tbody>
                {kootasInApiOrder(result.kootas).map((koota) => (
                  <tr key={koota.name} className="border-t border-outline-variant">
                    <td className="px-4 py-3 text-body-md text-on-surface">
                      <TermLabel type="term" value={KOOTA_TERM[koota.name]} mode="compact" />
                    </td>
                    <td className="px-4 py-3 text-body-md text-on-surface-variant">
                      {KOOTA_DIMENSION[koota.name]}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-body-md text-on-surface-variant">
                      {formatGunaPoints(koota.maximum)}
                    </td>
                    <td className="px-4 py-3 text-right font-serif text-headline-sm text-on-surface">
                      {formatGunaPoints(koota.obtained)}
                    </td>
                    <td className="px-4 py-3 text-body-md text-on-surface">
                      <KootaMoonAttr koota={koota.name} moon={result.person_a} />
                    </td>
                    <td className="px-4 py-3 text-body-md text-on-surface">
                      <KootaMoonAttr koota={koota.name} moon={result.person_b} />
                    </td>
                    <td className="px-4 py-3 text-body-md text-on-surface-variant">{koota.detail}</td>
                  </tr>
                ))}
                <tr className="border-t border-outline-variant bg-surface-container-high">
                  <td className="px-4 py-3 font-serif text-headline-sm text-on-surface" colSpan={2}>
                    Total
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-body-md text-on-surface">
                    {formatGunaPoints(result.maximum)}
                  </td>
                  <td className="px-4 py-3 text-right font-serif text-headline-sm text-primary">
                    {formatGunaPoints(result.total)}
                  </td>
                  <td className="px-4 py-3 text-body-md text-on-surface-variant" colSpan={3}>
                    {result.nadi_dosha_note}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
