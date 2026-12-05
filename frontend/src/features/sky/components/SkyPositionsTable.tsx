// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PlanetaryPositions } from "@/shared/api/types";

import { DataTable } from "@/shared/components/DataTable";
import { TermLabel } from "@/shared/components/TermLabel";
import { SignName } from "@/features/chart/components/PlanetDisplay";
import { PlanetName } from "@/features/chart/components/PlanetDisplay";
import { formatAbsoluteDms, formatDms } from "@/features/chart/lib/formatDegree";
import { degreeInSign, nakshatraFromSidereal, signFromSidereal } from "@/features/sky/lib/fromLongitude";

const BODIES: { key: keyof Omit<PlanetaryPositions, "lahiri_ayanamsha" | "precision_note">; name: string }[] =
  [
    { key: "sun", name: "Sun" },
    { key: "moon", name: "Moon" },
    { key: "mars", name: "Mars" },
    { key: "mercury", name: "Mercury" },
    { key: "jupiter", name: "Jupiter" },
    { key: "venus", name: "Venus" },
    { key: "saturn", name: "Saturn" },
    { key: "rahu", name: "Rahu" },
    { key: "ketu", name: "Ketu" },
  ];

type SkyPositionsTableProps = {
  positions: PlanetaryPositions;
};

export function SkyPositionsTable({ positions }: SkyPositionsTableProps) {
  return (
    <DataTable
      aria-label="Planetary positions"
      footer={
        <>
          <TermLabel type="term" value="ayanamsha" />
          {` · Lahiri ${formatAbsoluteDms(positions.lahiri_ayanamsha)}`}
        </>
      }
    >
      <table>
        <thead>
          <tr>
            <th scope="col">Planet</th>
            <th scope="col">Sign</th>
            <th scope="col">Degree in sign</th>
            <th scope="col">Nakshatra</th>
            <th scope="col" className="text-center">
              Pada
            </th>
          </tr>
        </thead>
        <tbody>
          {BODIES.map((body) => {
            const sidereal = positions[body.key].sidereal;
            const sign = signFromSidereal(sidereal);
            const { key: nakshatra, pada } = nakshatraFromSidereal(sidereal);
            return (
              <tr key={body.key}>
                <td>
                  <PlanetName name={body.name} vedic />
                </td>
                <td>
                  <SignName name={sign} vedic />
                </td>
                <td className="font-mono tabular-nums">{formatDms(degreeInSign(sidereal))}</td>
                <td>
                  <TermLabel type="nakshatra" value={nakshatra} />
                </td>
                <td className="text-center font-mono tabular-nums">{pada}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DataTable>
  );
}
