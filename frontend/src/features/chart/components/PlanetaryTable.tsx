// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChartPlanet } from "./ChartRenderer.types";
import { LongitudeWithRetro, PlanetName, SignName } from "./PlanetDisplay";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";
import { degreeWithinSign, formatDegreeInSign } from "@/features/chart/lib/formatDegree";

type PlanetaryTableProps = {
  planets: ChartPlanet[];
  caption: string;
  vedic: boolean;
  /** Sign and whole-sign house only — used for D9, which has no degrees on the payload. */
  signOnly?: boolean;
};

export function PlanetaryTable({ planets, caption, vedic, signOnly = false }: PlanetaryTableProps) {
  return (
    <div className="overflow-hidden border border-outline-variant bg-surface-container-lowest">
      <div className="flex items-center justify-between bg-surface-container-low px-4 py-3">
        <h3 className="font-serif text-title-lg text-on-surface">{caption}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <thead>
            <tr className="bg-surface-container-high font-mono text-label-sm uppercase text-on-surface-variant">
              <th className="sticky left-0 z-10 bg-surface-container-high px-2 py-3 sm:px-4">
                Planet
              </th>
              {signOnly ? null : <th className="px-2 py-3 sm:px-4">Position</th>}
              {signOnly ? null : <th className="px-2 py-3 sm:px-4">Degree</th>}
              <th className="px-2 py-3 sm:px-4">Sign</th>
              {vedic && !signOnly ? <th className="px-2 py-3 sm:px-4">Sign Lord</th> : null}
              {vedic && !signOnly ? <th className="px-2 py-3 sm:px-4">Nakshatra</th> : null}
              {vedic && !signOnly ? <th className="px-2 py-3 sm:px-4">Nakshatra Lord</th> : null}
              {vedic && !signOnly ? <th className="px-2 py-3 text-center sm:px-4">Pada</th> : null}
              <th className="px-2 py-3 text-right sm:px-4">House</th>
            </tr>
          </thead>
          <tbody>
            {planets.map((planet) => (
              <tr
                key={planet.name}
                className="border-t border-outline-variant font-mono text-body-md"
              >
                <td className="sticky left-0 z-10 bg-surface-container-lowest px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                  <PlanetName name={planet.name} vedic={vedic} />
                </td>
                {signOnly ? null : (
                  <td className="whitespace-nowrap px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                    {planet.longitude != null ? (
                      <LongitudeWithRetro
                        longitude={planet.longitude}
                        retrograde={planet.retrograde}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                )}
                {signOnly ? null : (
                  <td className="whitespace-nowrap px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                    {planet.longitude != null
                      ? formatDegreeInSign(degreeWithinSign(planet.longitude, planet.degree))
                      : "—"}
                  </td>
                )}
                <td className="px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                  <SignName name={planet.sign} vedic={vedic} />
                </td>
                {vedic && !signOnly ? (
                  <td className="px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                    <PlanetName name={planet.rashiLord} vedic />
                  </td>
                ) : null}
                {vedic && !signOnly ? (
                  <td className="px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                    {planet.nakshatra ? <NakshatraLink value={planet.nakshatra} /> : "—"}
                  </td>
                ) : null}
                {vedic && !signOnly ? (
                  <td className="px-2 py-2 text-on-surface sm:px-4 sm:py-2.5">
                    <PlanetName name={planet.nakshatraLord} vedic />
                  </td>
                ) : null}
                {vedic && !signOnly ? (
                  <td className="px-2 py-2 text-center text-on-surface sm:px-4 sm:py-2.5">
                    {planet.pada ?? "—"}
                  </td>
                ) : null}
                <td className="px-2 py-2 text-right text-on-surface sm:px-4 sm:py-2.5">
                  {planet.house ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
