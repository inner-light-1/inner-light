// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { englishLabel } from "@/shared/i18n/labels";

import type { BirthFormValue } from "@/features/chart/components/BirthChartForm";
import type { ChartPlanet } from "@/features/chart/components/ChartRenderer.types";
import type { DashaCardState } from "@/features/chart/components/HeadlineFacts";
import { formatDms } from "@/features/chart/lib/formatDegree";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

type ChartReadingProps = {
  snapshot: BirthFormValue;
  vedicTerms: boolean;
  lagnaSign: string | null;
  lagnaDegree: number | null;
  lagnaNakshatra: string | null;
  lagnaPada: number | null;
  moon: ChartPlanet | undefined;
  sun: ChartPlanet | undefined;
  housesAvailable: boolean;
  dasha: DashaCardState;
  /** Navamsha reading uses D9 Lagna and sign-only placements, not D1 horizon language. */
  chartFrame?: "natal" | "navamsha";
};

function signPhrase(sign: string | null | undefined): string | null {
  if (!sign) return null;
  return englishLabel("sign", sign);
}

function degreePhrase(degree: number | null | undefined): string | null {
  if (degree == null || !Number.isFinite(degree)) return null;
  return formatDms(degree);
}

export function ChartReading({
  snapshot,
  vedicTerms,
  lagnaSign,
  lagnaDegree,
  lagnaNakshatra,
  lagnaPada,
  moon,
  sun,
  housesAvailable,
  dasha,
  chartFrame = "natal",
}: ChartReadingProps) {
  const navamsha = chartFrame === "navamsha";
  const risingName = vedicTerms ? "Lagna" : "Ascendant";
  const risingSign = signPhrase(lagnaSign);
  const risingDegree = degreePhrase(lagnaDegree);
  const moonSign = signPhrase(moon?.sign);
  const moonDegree = moon ? degreePhrase(moon.degree) : null;
  const sunSign = signPhrase(sun?.sign);
  const sunDegree = sun ? degreePhrase(sun.degree) : null;
  const whose = snapshot.name.trim() ? `${snapshot.name.trim()}'s` : "Your";

  return (
    <section className="max-w-3xl">
      <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
        How to read this result
      </p>
      <h2 className="mt-1 font-serif text-headline-md text-on-surface">
        {whose} {navamsha ? "Navamsha" : "chart"}, in order
      </h2>
      <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
        {housesAvailable && risingSign ? (
          <p>
            {risingName} is {risingSign}
            {risingDegree ? ` at ${risingDegree}` : ""}.
            {navamsha
              ? " That is the Navamsha Lagna from the kundli D9 field. Houses in this chart are whole-sign from that Lagna. Signs are sign-only; degrees are not returned for D9."
              : ` In the chart, that sign sits on the eastern horizon at the recorded birth time, and the houses are counted from there${
                  vedicTerms ? " in the Vedic D1 chart" : " in the natal wheel"
                }.`}
            {lagnaNakshatra ? (
              <>
                {" "}
                The {risingName} falls in <NakshatraLink value={lagnaNakshatra} />
                {lagnaPada ? `, Pada ${lagnaPada}` : ""}.
              </>
            ) : null}{" "}
            <Link href="/learn/lagna" className="text-primary hover:text-primary-container">
              About Lagna
            </Link>
          </p>
        ) : (
          <p>
            Birth time is unknown, so {risingName.toLowerCase()} and the houses are not placed.
            Planetary signs below are still calculated from the date and location.{" "}
            <Link href="/learn/lagna" className="text-primary hover:text-primary-container">
              Why birth time matters
            </Link>
          </p>
        )}
        {moonSign ? (
          <p>
            The Moon is in {moonSign}
            {moonDegree ? ` at ${moonDegree}` : ""}
            {moon?.nakshatra ? (
              <>
                , in <NakshatraLink value={moon.nakshatra} />
                {moon.pada ? `, Pada ${moon.pada}` : ""}
              </>
            ) : null}
            {navamsha
              ? ". That is the Moon’s Navamsha sign."
              : ". In Vedic astrology the Moon is a primary marker of mind and daily feeling, and its Nakshatra starts the Vimshottari dasha."}{" "}
            <Link href="/learn/moon-sign" className="text-primary hover:text-primary-container">
              About the Moon sign
            </Link>
            {moon?.nakshatra ? (
              <>
                {" "}
                ·{" "}
                <Link
                  href="/learn/nakshatra"
                  className="text-primary hover:text-primary-container"
                >
                  All Nakshatras
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
        {sunSign ? (
          <p>
            The Sun is in {sunSign}
            {sunDegree ? ` at ${sunDegree}` : ""}.
            {navamsha
              ? " That is the Sun’s Navamsha sign."
              : ` That is the solar placement in ${
                  vedicTerms ? "the sidereal zodiac used for this Kundli" : "the tropical zodiac"
                }.`}
          </p>
        ) : null}
        {vedicTerms && dasha.status === "ready" ? (
          <p>
            The current Mahadasha is {englishLabel("planet", dasha.mahaLord)}
            {dasha.antaraLord
              ? `, with ${englishLabel("planet", dasha.antaraLord)} Antardasha`
              : ""}
            {dasha.range ? ` (${dasha.range})` : ""}. Those periods are counted from the Moon’s
            Nakshatra at birth.{" "}
            <Link
              href="/learn/vimshottari-dasha"
              className="text-primary hover:text-primary-container"
            >
              How Vimshottari Dasha works
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}
