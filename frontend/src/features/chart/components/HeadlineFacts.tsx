// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import { TermLabel } from "@/shared/components/TermLabel";
import { englishLabel } from "@/shared/i18n/labels";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { DashaIcon } from "./FactIcons";
import { SignName } from "./PlanetDisplay";
import type { ChartPlanet } from "./ChartRenderer.types";
import { formatDms } from "@/features/chart/lib/formatDegree";
import { moonSignMayChangeThatDay } from "@/features/chart/lib/moonSignMayChange";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

type FactCardProps = {
  kicker: string;
  icon: ReactNode;
  title: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
};

function FactCard({ kicker, icon, title, value, detail }: FactCardProps) {
  return (
    <div className="flex flex-col justify-between border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{kicker}</p>
        {icon}
      </div>
      <div className="my-3">
        <div className="font-serif text-headline-sm text-primary">{title}</div>
        <div className="mt-1 font-mono text-title-lg text-on-surface">{value}</div>
      </div>
      <div className="bg-surface-container-low px-2 py-1 font-mono text-label-sm text-on-surface-variant">
        {detail}
      </div>
    </div>
  );
}

export type DashaCardState =
  | { status: "hidden" }
  | { status: "requires-time" }
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      mahaLord: string;
      antaraLord: string | null;
      range: string;
    };

type HeadlineFactsProps = {
  vedicTerms: boolean;
  lagnaSign: string | null;
  lagnaDegree: number | null;
  lagnaNakshatra: string | null;
  lagnaPada: number | null;
  moon: ChartPlanet | undefined;
  sun: ChartPlanet | undefined;
  housesAvailable: boolean;
  dasha: DashaCardState;
};

export function HeadlineFacts({
  vedicTerms,
  lagnaSign,
  lagnaDegree,
  lagnaNakshatra,
  lagnaPada,
  moon,
  sun,
  housesAvailable,
  dasha,
}: HeadlineFactsProps) {
  const hasLagna = housesAvailable && Boolean(lagnaSign);
  const moonMayChange = !housesAvailable && moonSignMayChangeThatDay(moon?.degree ?? null);

  return (
    <div
      className={
        dasha.status === "hidden"
          ? "grid grid-cols-1 gap-4 sm:grid-cols-3"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      }
    >
      <FactCard
        kicker="Ascendant"
        icon={lagnaSign ? <AstroIcon kind="sign" value={lagnaSign} size="lg" /> : null}
        title={vedicTerms ? "Lagna" : "Ascendant"}
        value={
          hasLagna && lagnaSign ? (
            <>
              <SignName name={lagnaSign} vedic={vedicTerms} />{" "}
              {lagnaDegree != null ? formatDms(lagnaDegree) : null}
            </>
          ) : (
            "—"
          )
        }
        detail={
          hasLagna && lagnaNakshatra && vedicTerms ? (
            <>
              <TermLabel type="term" value="nakshatra" /> <NakshatraLink value={lagnaNakshatra} />
              {lagnaPada != null ? (
                <>
                  {" "}
                  <TermLabel type="term" value="pada" /> {lagnaPada}
                </>
              ) : null}
            </>
          ) : hasLagna && lagnaDegree == null ? (
            "Sign only"
          ) : hasLagna ? (
            "Rising sign"
          ) : (
            "Requires exact birth time"
          )
        }
      />
      <FactCard
        kicker="Moon sign"
        icon={<AstroIcon kind="planet" value="Moon" size="lg" />}
        title={vedicTerms ? "Moon sign" : "Moon"}
        value={
          moon ? (
            <>
              <SignName name={moon.sign} vedic={vedicTerms} />
              {moon.degree != null ? <> {formatDms(moon.degree)}</> : null}
            </>
          ) : (
            "—"
          )
        }
        detail={
          moon?.nakshatra && vedicTerms ? (
            <>
              <TermLabel type="term" value="nakshatra" /> <NakshatraLink value={moon.nakshatra} />
              {moon.pada != null ? (
                <>
                  {" "}
                  <TermLabel type="term" value="pada" /> {moon.pada}
                </>
              ) : null}
            </>
          ) : moonMayChange ? (
            "Moon sign may change that day"
          ) : moon && moon.degree == null ? (
            "Sign only"
          ) : (
            "From lunar longitude"
          )
        }
      />
      <FactCard
        kicker="Sun sign"
        icon={<AstroIcon kind="planet" value="Sun" size="lg" />}
        title={vedicTerms ? "Sun sign" : "Sun"}
        value={
          sun ? (
            <>
              <SignName name={sun.sign} vedic={vedicTerms} />
              {sun.degree != null ? <> {formatDms(sun.degree)}</> : null}
            </>
          ) : (
            "—"
          )
        }
        detail={
          sun?.nakshatra && vedicTerms ? (
            <>
              <TermLabel type="term" value="nakshatra" /> <NakshatraLink value={sun.nakshatra} />
              {sun.pada != null ? (
                <>
                  {" "}
                  <TermLabel type="term" value="pada" /> {sun.pada}
                </>
              ) : null}
            </>
          ) : sun && sun.degree == null ? (
            "Sign only"
          ) : (
            "From solar longitude"
          )
        }
      />
      {dasha.status === "hidden" ? null : (
        <FactCard
          kicker="Current period"
          icon={
            dasha.status === "ready" ? (
              <AstroIcon kind="planet" value={dasha.mahaLord} size="lg" />
            ) : (
              <DashaIcon />
            )
          }
          title={vedicTerms ? "Mahadasha" : "Planetary period"}
          value={dashaValue(dasha, vedicTerms)}
          detail={dashaDetail(dasha, vedicTerms)}
        />
      )}
    </div>
  );
}

function dashaValue(dasha: DashaCardState, vedicTerms: boolean): ReactNode {
  if (dasha.status === "loading") return "…";
  if (dasha.status === "requires-time") return "—";
  if (dasha.status === "error") return "—";
  if (dasha.status !== "ready") return "—";
  const maha = vedicTerms ? (
    <TermLabel type="planet" value={dasha.mahaLord} />
  ) : (
    englishLabel("planet", dasha.mahaLord)
  );
  if (!dasha.antaraLord) {
    return (
      <span className="inline-flex items-center gap-2">
        <AstroIcon kind="planet" value={dasha.mahaLord} size="sm" />
        {maha}
      </span>
    );
  }
  const antara = vedicTerms ? (
    <TermLabel type="planet" value={dasha.antaraLord} />
  ) : (
    englishLabel("planet", dasha.antaraLord)
  );
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5">
        <AstroIcon kind="planet" value={dasha.mahaLord} size="sm" />
        {maha}
      </span>
      <span aria-hidden>–</span>
      <span className="inline-flex items-center gap-1.5">
        <AstroIcon kind="planet" value={dasha.antaraLord} size="sm" />
        {antara}
      </span>
    </span>
  );
}

function dashaDetail(dasha: DashaCardState, vedicTerms: boolean): ReactNode {
  if (dasha.status === "requires-time") return "Requires exact birth time";
  if (dasha.status === "loading") return "Loading current period";
  if (dasha.status === "error") return "Could not load this period";
  if (dasha.status !== "ready") return "—";
  const antara = dasha.antaraLord
    ? vedicTerms
      ? (
          <>
            {" · "}
            Antardasha <TermLabel type="planet" value={dasha.antaraLord} />
          </>
        )
      : ` · ${englishLabel("planet", dasha.antaraLord)}`
    : null;
  return (
    <>
      {dasha.range}
      {antara}
    </>
  );
}
