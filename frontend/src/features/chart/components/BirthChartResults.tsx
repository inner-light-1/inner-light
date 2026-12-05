// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { memo } from "react";

import { PageAd } from "@/shared/components/PageAd";
import type { ChartSystem, CombinedChartResult, DashaTimeline } from "@/shared/api/types";

import { AscendantNote } from "@/features/chart/components/AscendantNote";
import type { BirthFormValue } from "@/features/chart/components/BirthChartForm";
import { ChartReading } from "@/features/chart/components/ChartReading";
import { ChartRenderer } from "@/features/chart/components/ChartRenderer";
import type { ChartStyle } from "@/features/chart/components/ChartRenderer.types";
import { ChartStyleSelector } from "@/features/chart/components/ChartStyleSelector";
import { DashaTimelinePanel } from "@/features/chart/components/DashaTimelinePanel";
import { HeadlineFacts, type DashaCardState } from "@/features/chart/components/HeadlineFacts";
import { PlanetaryTable } from "@/features/chart/components/PlanetaryTable";
import { ResultsSummary } from "@/features/chart/components/ResultsSummary";
import { SystemTabs } from "@/features/chart/components/SystemTabs";
import { UnknownTimeNotice } from "@/features/chart/components/UnknownTimeNotice";
import { FocusedPlacementResults } from "@/features/chart/components/FocusedPlacementResults";
import { findPlanet, mapChart, mapNavamsha } from "@/features/chart/lib/chartMapper";
import type { BirthChartVariant } from "@/features/chart/lib/chartVariant";
import { isFocusedChartVariant } from "@/features/chart/lib/chartVariant";
import { moonSignMayChangeThatDay } from "@/features/chart/lib/moonSignMayChange";

type BirthChartResultsProps = {
  snapshot: BirthFormValue;
  data: CombinedChartResult;
  viewSystem: ChartSystem;
  style: ChartStyle;
  dasha: DashaCardState;
  dashaTimeline: DashaTimeline | null;
  onViewSystemChange: (system: ChartSystem) => void;
  onStyleChange: (style: ChartStyle) => void;
  onChangeDetails: () => void;
  westernPageHref?: string;
  variant?: BirthChartVariant;
};

function NavamshaMissingNotice() {
  return (
    <div className="border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface">
      <p className="font-serif text-headline-sm text-on-surface">Navamsha needs a birth time</p>
      <p className="mt-2 text-on-surface-variant">
        The D9 chart is omitted when birth time is unknown. The D1 Kundli below is still calculated
        from the date and place.
      </p>
    </div>
  );
}

export const BirthChartResults = memo(function BirthChartResults({
  snapshot,
  data,
  viewSystem,
  style,
  dasha,
  dashaTimeline,
  onViewSystemChange,
  onStyleChange,
  onChangeDetails,
  westernPageHref,
  variant = "birth-chart",
}: BirthChartResultsProps) {
  const mapped = mapChart(data);
  const vedic = mapped.vedic;
  const western = mapped.western;
  const navamshaPage = variant === "navamsha";
  const d9 = navamshaPage && data.vedic?.d9 ? mapNavamsha(data.vedic.d9) : null;

  if (isFocusedChartVariant(variant)) {
    return (
      <FocusedPlacementResults
        snapshot={snapshot}
        data={data}
        variant={variant}
        onChangeDetails={onChangeDetails}
      />
    );
  }

  if (navamshaPage) {
    if (!vedic) return null;
    const whose = snapshot.name.trim() ? `${snapshot.name.trim()}'s` : "Your";
    const d9Moon = d9 ? findPlanet(d9.planets, "Moon") : undefined;
    const d9Sun = d9 ? findPlanet(d9.planets, "Sun") : undefined;
    const d1Moon = findPlanet(vedic.planets, "Moon");

    return (
      <>
        <ResultsSummary
          snapshot={snapshot}
          moon={d1Moon}
          vedic
          onChangeDetails={onChangeDetails}
          heading={`${whose} Navamsha (D9)`}
        />

        <div className="flex flex-col gap-2">
          <div className="flex flex-col items-stretch justify-between gap-3 border border-outline-variant bg-surface-container-low p-2 md:flex-row md:items-center">
            <ChartStyleSelector value={style} onChange={onStyleChange} />
          </div>
          <Link
            href="/astrology/birth-chart"
            className="text-label-sm text-primary hover:text-primary-container"
          >
            Looking for the D1 Vedic Birth Chart (Kundli)? →
          </Link>
        </div>

        {snapshot.unknownTime || !d9 ? <NavamshaMissingNotice /> : null}

        <HeadlineFacts
          vedicTerms
          lagnaSign={d9?.lagnaSign ?? null}
          lagnaDegree={null}
          lagnaNakshatra={null}
          lagnaPada={null}
          moon={d9Moon}
          sun={d9Sun}
          housesAvailable={Boolean(d9?.housesAvailable)}
          dasha={dasha}
        />

        {d9 ? (
          <ChartReading
            snapshot={snapshot}
            vedicTerms
            lagnaSign={d9.lagnaSign}
            lagnaDegree={null}
            lagnaNakshatra={null}
            lagnaPada={null}
            moon={d9Moon}
            sun={d9Sun}
            housesAvailable={d9.housesAvailable}
            dasha={dasha}
            chartFrame="navamsha"
          />
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            {d9 ? (
              <div className="border border-outline-variant bg-surface-container-lowest p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-serif text-title-lg text-on-surface">Navamsha (D9)</h2>
                  <span className="font-mono text-label-sm text-secondary">Sign only</span>
                </div>
                <ChartRenderer
                  planets={d9.planets}
                  houses={d9.houses}
                  style={style}
                  housesAvailable={d9.housesAvailable}
                  lagnaSign={d9.lagnaSign}
                  lagnaDegree={null}
                  system="vedic"
                  caption="Sign-only Navamsha (D9)"
                />
              </div>
            ) : null}
            <div className="border border-outline-variant bg-surface-container-lowest p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-serif text-title-lg text-on-surface">D1 Kundli</h2>
                <span className="font-mono text-label-sm text-secondary">Sidereal</span>
              </div>
              <ChartRenderer
                planets={vedic.planets}
                houses={vedic.houses}
                style={style}
                housesAvailable={vedic.housesAvailable}
                lagnaSign={vedic.lagnaSign}
                lagnaDegree={vedic.lagnaDegree}
                system="vedic"
                caption={
                  vedic.housesAvailable ? "D1 for comparison" : "Sign placement only — houses omitted"
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-5">
            {d9?.housesAvailable && d9.lagnaSign ? (
              <p className="border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface-variant">
                D9 Lagna is {d9.lagnaSign}. Houses in the Navamsha chart are whole-sign from this
                sign. Degrees are not returned for D9.
              </p>
            ) : (
              <p className="border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface-variant">
                D9 Lagna appears when birth time is known. The D1 Kundli on this page is for
                comparison.
              </p>
            )}
            <a
              href="#planetary-details"
              className="flex items-center justify-center bg-primary-container px-4 py-3 text-center text-label-sm text-on-primary-container"
            >
              Explore planetary positions
            </a>
          </div>
        </div>

        <PageAd slot="upper" />

        <section id="planetary-details" className="flex scroll-mt-8 flex-col gap-6">
          <div>
            <h2 className="font-serif text-headline-md text-on-surface">Planetary positions</h2>
          </div>

          {d9 ? (
            <PlanetaryTable caption="Navamsha (D9) signs" planets={d9.planets} vedic signOnly />
          ) : null}
          <PlanetaryTable caption="D1 sidereal positions" planets={vedic.planets} vedic />

          <PageAd slot="middle" />
        </section>
      </>
    );
  }

  const activeVedic = viewSystem !== "western" ? vedic : null;
  const activeWestern = viewSystem !== "vedic" ? western : null;
  const factsSource = activeVedic ?? activeWestern;
  if (!factsSource) return null;

  const housesAvailable = factsSource.housesAvailable;
  const partial = !housesAvailable;
  const vedicTerms = viewSystem !== "western";
  const moon = findPlanet(vedic?.planets ?? factsSource.planets, "Moon");
  const whose = snapshot.name.trim();
  const summaryHeading =
    variant === "western-natal"
      ? undefined
      : whose
        ? `${whose}'s Vedic Birth Chart (Kundli)`
        : "Vedic Birth Chart (Kundli)";

  return (
    <>
      <ResultsSummary
        snapshot={snapshot}
        moon={moon}
        vedic={vedicTerms}
        onChangeDetails={onChangeDetails}
        heading={summaryHeading}
      />

      <div className="flex flex-col gap-2">
        <div className="flex flex-col items-stretch justify-between gap-3 border border-outline-variant bg-surface-container-low p-2 md:flex-row md:items-center">
          <SystemTabs value={viewSystem} onChange={onViewSystemChange} />
          <ChartStyleSelector
            value={style}
            onChange={onStyleChange}
            disabled={viewSystem === "western"}
          />
        </div>
        {westernPageHref ? (
          <Link
            href={westernPageHref}
            className="text-label-sm text-primary hover:text-primary-container"
          >
            Looking for a dedicated Natal Chart page? →
          </Link>
        ) : null}
      </div>

      {partial ? (
        <UnknownTimeNotice
          note={factsSource.note}
          moonSignMayChange={moonSignMayChangeThatDay(
            findPlanet(factsSource.planets, "Moon")?.degree ?? null,
          )}
        />
      ) : null}

      <HeadlineFacts
        vedicTerms={vedicTerms}
        lagnaSign={factsSource.lagnaSign}
        lagnaDegree={factsSource.lagnaDegree}
        lagnaNakshatra={activeVedic?.lagnaNakshatra ?? null}
        lagnaPada={activeVedic?.lagnaPada ?? null}
        moon={findPlanet(factsSource.planets, "Moon")}
        sun={findPlanet(factsSource.planets, "Sun")}
        housesAvailable={housesAvailable}
        dasha={dasha}
      />

      <ChartReading
        snapshot={snapshot}
        vedicTerms={vedicTerms}
        lagnaSign={factsSource.lagnaSign}
        lagnaDegree={factsSource.lagnaDegree}
        lagnaNakshatra={activeVedic?.lagnaNakshatra ?? null}
        lagnaPada={activeVedic?.lagnaPada ?? null}
        moon={findPlanet(factsSource.planets, "Moon")}
        sun={findPlanet(factsSource.planets, "Sun")}
        housesAvailable={housesAvailable}
        dasha={dasha}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          {activeVedic ? (
            <div className="border border-outline-variant bg-surface-container-lowest p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-serif text-title-lg text-on-surface">D1 Kundli</h2>
                <span className="font-mono text-label-sm text-secondary">Sidereal</span>
              </div>
              <ChartRenderer
                planets={activeVedic.planets}
                houses={activeVedic.houses}
                style={style}
                housesAvailable={activeVedic.housesAvailable}
                lagnaSign={activeVedic.lagnaSign}
                lagnaDegree={activeVedic.lagnaDegree}
                system="vedic"
                caption={
                  activeVedic.housesAvailable
                    ? undefined
                    : "Sign placement only — houses omitted"
                }
              />
            </div>
          ) : null}
          {activeWestern ? (
            <div className="border border-outline-variant bg-surface-container-lowest p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-serif text-title-lg text-on-surface">Natal Chart</h2>
                <span className="font-mono text-label-sm text-secondary">Tropical</span>
              </div>
              <ChartRenderer
                planets={activeWestern.planets}
                houses={activeWestern.houses}
                style={style}
                housesAvailable={activeWestern.housesAvailable}
                lagnaSign={activeWestern.lagnaSign}
                lagnaDegree={activeWestern.lagnaDegree}
                system="western"
                caption={
                  activeWestern.housesAvailable
                    ? data.western?.houses?.system
                      ? `${data.western.houses.system} houses`
                      : undefined
                    : "Sign placement only — houses omitted"
                }
              />
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          {housesAvailable && factsSource.lagnaSign ? (
            <AscendantNote sign={factsSource.lagnaSign} vedic={vedicTerms} />
          ) : (
            <p className="border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface-variant">
              A short note about the rising sign appears when the ascendant can be calculated.
            </p>
          )}
          <a
            href="#planetary-details"
            className="flex items-center justify-center bg-primary-container px-4 py-3 text-center text-label-sm text-on-primary-container"
          >
            Explore planetary positions
          </a>
        </div>
      </div>

      <PageAd slot="upper" />

      <section id="planetary-details" className="flex scroll-mt-8 flex-col gap-6">
        <div>
          <h2 className="font-serif text-headline-md text-on-surface">Planetary positions</h2>
        </div>

        {activeVedic ? (
          <PlanetaryTable caption="Sidereal positions" planets={activeVedic.planets} vedic />
        ) : null}
        {activeWestern ? (
          <PlanetaryTable
            caption="Tropical positions"
            planets={activeWestern.planets}
            vedic={false}
          />
        ) : null}

        {vedicTerms && dashaTimeline ? <DashaTimelinePanel timeline={dashaTimeline} vedic /> : null}

        <PageAd slot="middle" />
      </section>
    </>
  );
});
