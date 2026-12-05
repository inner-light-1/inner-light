// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { ReactNode } from "react";

import { PageAd } from "@/shared/components/PageAd";
import { TermLabel } from "@/shared/components/TermLabel";
import type { CombinedChartResult } from "@/shared/api/types";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import type { BirthFormValue } from "@/features/chart/components/BirthChartForm";
import type { ChartPlanet } from "@/features/chart/components/ChartRenderer.types";
import { SignName } from "@/features/chart/components/PlanetDisplay";
import { ResultsSummary } from "@/features/chart/components/ResultsSummary";
import { UnknownTimeNotice } from "@/features/chart/components/UnknownTimeNotice";
import type { FocusedChartVariant } from "@/features/chart/lib/chartVariant";
import { findPlanet, mapChart } from "@/features/chart/lib/chartMapper";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";
import { formatDms } from "@/features/chart/lib/formatDegree";
import { moonSignMayChangeThatDay } from "@/features/chart/lib/moonSignMayChange";

type FocusedPlacementResultsProps = {
  snapshot: BirthFormValue;
  data: CombinedChartResult;
  variant: FocusedChartVariant;
  onChangeDetails: () => void;
};

function FactCard({
  kicker,
  icon,
  title,
  value,
  detail,
}: {
  kicker: string;
  icon: ReactNode;
  title: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
}) {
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
      {detail ? (
        <div className="bg-surface-container-low px-2 py-1 font-mono text-label-sm text-on-surface-variant">
          {detail}
        </div>
      ) : null}
    </div>
  );
}

function planetValue(planet: ChartPlanet | undefined, vedic: boolean): ReactNode {
  if (!planet) return "—";
  return (
    <>
      <SignName name={planet.sign} vedic={vedic} />
      {planet.degree != null ? <> {formatDms(planet.degree)}</> : null}
    </>
  );
}

function nakshatraDetail(planet: ChartPlanet | undefined): ReactNode {
  if (!planet?.nakshatra) return "Sign from the kundli";
  return (
    <>
      <TermLabel type="term" value="nakshatra" /> <NakshatraLink value={planet.nakshatra} />
      {planet.pada != null ? (
        <>
          {" "}
          <TermLabel type="term" value="pada" /> {planet.pada}
        </>
      ) : null}
    </>
  );
}

function headingFor(variant: FocusedChartVariant, name: string): string {
  const whose = name.trim() ? `${name.trim()}'s` : "Your";
  if (variant === "moon-sign") return `${whose} Moon sign`;
  if (variant === "sun-sign") return `${whose} Sun sign`;
  return `${whose} Ascendant`;
}

export function FocusedPlacementResults({
  snapshot,
  data,
  variant,
  onChangeDetails,
}: FocusedPlacementResultsProps) {
  const mapped = mapChart(data);
  const vedic = mapped.vedic;
  const western = mapped.western;
  const vedicMoon = vedic ? findPlanet(vedic.planets, "Moon") : undefined;
  const westernMoon = western ? findPlanet(western.planets, "Moon") : undefined;
  const vedicSun = vedic ? findPlanet(vedic.planets, "Sun") : undefined;
  const westernSun = western ? findPlanet(western.planets, "Sun") : undefined;
  const summaryMoon = vedicMoon ?? westernMoon;

  return (
    <>
      <ResultsSummary
        snapshot={snapshot}
        moon={summaryMoon}
        vedic={variant !== "sun-sign"}
        onChangeDetails={onChangeDetails}
        heading={headingFor(variant, snapshot.name)}
      />

      {snapshot.unknownTime && (variant === "ascendant" || variant === "moon-sign") ? (
        <UnknownTimeNotice
          note={vedic?.note ?? western?.note}
          moonSignMayChange={moonSignMayChangeThatDay(
            (vedicMoon ?? westernMoon)?.degree ?? null,
          )}
        />
      ) : null}

      {variant === "moon-sign" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FactCard
            kicker="Sidereal"
            icon={<AstroIcon kind="planet" value="Moon" size="lg" />}
            title="Moon sign"
            value={planetValue(vedicMoon, true)}
            detail={nakshatraDetail(vedicMoon)}
          />
          <FactCard
            kicker="Tropical"
            icon={<AstroIcon kind="planet" value="Moon" size="lg" />}
            title="Moon sign"
            value={planetValue(westernMoon, false)}
            detail="Western natal Moon"
          />
        </div>
      ) : null}

      {variant === "sun-sign" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FactCard
            kicker="Tropical"
            icon={<AstroIcon kind="planet" value="Sun" size="lg" />}
            title="Sun sign"
            value={planetValue(westernSun, false)}
            detail="Western natal Sun"
          />
          <FactCard
            kicker="Sidereal"
            icon={<AstroIcon kind="planet" value="Sun" size="lg" />}
            title="Sun sign"
            value={planetValue(vedicSun, true)}
            detail="Vedic Kundli Sun"
          />
        </div>
      ) : null}

      {variant === "ascendant" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FactCard
            kicker="Vedic"
            icon={
              vedic?.lagnaSign ? <AstroIcon kind="sign" value={vedic.lagnaSign} size="lg" /> : null
            }
            title="Lagna"
            value={
              vedic?.housesAvailable && vedic.lagnaSign ? (
                <>
                  <SignName name={vedic.lagnaSign} vedic />
                  {vedic.lagnaDegree != null ? <> {formatDms(vedic.lagnaDegree)}</> : null}
                </>
              ) : (
                "—"
              )
            }
            detail={
              vedic?.housesAvailable && vedic.lagnaNakshatra ? (
                <>
                  <TermLabel type="term" value="nakshatra" />{" "}
                  <NakshatraLink value={vedic.lagnaNakshatra} />
                  {vedic.lagnaPada != null ? (
                    <>
                      {" "}
                      <TermLabel type="term" value="pada" /> {vedic.lagnaPada}
                    </>
                  ) : null}
                </>
              ) : vedic?.housesAvailable ? (
                "Rising sign"
              ) : (
                "Requires exact birth time"
              )
            }
          />
          <FactCard
            kicker="Western"
            icon={
              western?.lagnaSign ? (
                <AstroIcon kind="sign" value={western.lagnaSign} size="lg" />
              ) : null
            }
            title="Ascendant"
            value={
              western?.housesAvailable && western.lagnaSign ? (
                <>
                  <SignName name={western.lagnaSign} vedic={false} />
                  {western.lagnaDegree != null ? <> {formatDms(western.lagnaDegree)}</> : null}
                </>
              ) : (
                "—"
              )
            }
            detail={
              western?.housesAvailable ? "Tropical rising sign" : "Requires exact birth time"
            }
          />
        </div>
      ) : null}

      <PageAd slot="upper" />

      <p className="text-body-md">
        <Link href="/astrology/birth-chart" className="text-primary hover:text-primary-container">
          Looking for the full Vedic Birth Chart (Kundli)? →
        </Link>
      </p>

      <PageAd slot="middle" />
    </>
  );
}
