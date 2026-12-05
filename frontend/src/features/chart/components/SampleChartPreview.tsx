// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ChartRenderer } from "@/features/chart/components/ChartRenderer";
import { mapVedic } from "@/features/chart/lib/chartMapper";
import type { KundliResult } from "@/shared/api/types";

/** Frozen D1 sample for 1994-10-14 08:32:15, Mumbai. */
const SAMPLE_KUNDLI: KundliResult = {
  lagna: {
    sign: "Libra",
    degree: 23.490325757876235,
    longitude: 203.49032575787624,
    nakshatra: "Vishakha",
    pada: 2,
  },
  grahas: [
    {
      name: "Sun",
      sign: "Virgo",
      degree: 26.757131000627595,
      longitude: 176.7571310006276,
      house: 12,
      retrograde: false,
      nakshatra: "Chitra",
      pada: 2,
      rashi_lord: "Mercury",
      nakshatra_lord: "Mars",
    },
    {
      name: "Moon",
      sign: "Capricorn",
      degree: 25.355290694588405,
      longitude: 295.3552906945884,
      house: 4,
      retrograde: false,
      nakshatra: "Dhanishtha",
      pada: 1,
      rashi_lord: "Saturn",
      nakshatra_lord: "Mars",
    },
    {
      name: "Mars",
      sign: "Cancer",
      degree: 11.450310122011203,
      longitude: 101.4503101220112,
      house: 9,
      retrograde: false,
      nakshatra: "Pushya",
      pada: 3,
      rashi_lord: "Moon",
      nakshatra_lord: "Saturn",
    },
    {
      name: "Mercury",
      sign: "Libra",
      degree: 11.160949745572026,
      longitude: 191.16094974557203,
      house: 12,
      retrograde: false,
      nakshatra: "Swati",
      pada: 2,
      rashi_lord: "Venus",
      nakshatra_lord: "Rahu",
    },
    {
      name: "Jupiter",
      sign: "Libra",
      degree: 23.930246108833842,
      longitude: 203.93024610883384,
      house: 1,
      retrograde: false,
      nakshatra: "Vishakha",
      pada: 2,
      rashi_lord: "Venus",
      nakshatra_lord: "Jupiter",
    },
    {
      name: "Venus",
      sign: "Libra",
      degree: 24.20743251194466,
      longitude: 204.20743251194466,
      house: 1,
      retrograde: false,
      nakshatra: "Vishakha",
      pada: 2,
      rashi_lord: "Venus",
      nakshatra_lord: "Jupiter",
    },
    {
      name: "Saturn",
      sign: "Aquarius",
      degree: 12.473893798116762,
      longitude: 312.47389379811676,
      house: 4,
      retrograde: false,
      nakshatra: "Shatabhisha",
      pada: 2,
      rashi_lord: "Saturn",
      nakshatra_lord: "Rahu",
    },
    {
      name: "Rahu",
      sign: "Libra",
      degree: 22.157000245713704,
      longitude: 202.1570002457137,
      house: 12,
      retrograde: true,
      nakshatra: "Vishakha",
      pada: 1,
      rashi_lord: "Venus",
      nakshatra_lord: "Jupiter",
    },
    {
      name: "Ketu",
      sign: "Aries",
      degree: 22.157000245713675,
      longitude: 22.157000245713675,
      house: 6,
      retrograde: true,
      nakshatra: "Bharani",
      pada: 3,
      rashi_lord: "Mars",
      nakshatra_lord: "Venus",
    },
  ],
  bhavas: [
    { house: 1, cusp_longitude: 203.49032575787624, sign: "Libra", lord: "Venus" },
    { house: 2, cusp_longitude: 233.49032575787626, sign: "Scorpio", lord: "Mars" },
    { house: 3, cusp_longitude: 263.49032575787624, sign: "Sagittarius", lord: "Jupiter" },
    { house: 4, cusp_longitude: 293.49032575787624, sign: "Capricorn", lord: "Saturn" },
    { house: 5, cusp_longitude: 323.49032575787624, sign: "Aquarius", lord: "Saturn" },
    { house: 6, cusp_longitude: 353.49032575787624, sign: "Pisces", lord: "Jupiter" },
    { house: 7, cusp_longitude: 23.490325757876253, sign: "Aries", lord: "Mars" },
    { house: 8, cusp_longitude: 53.49032575787625, sign: "Taurus", lord: "Venus" },
    { house: 9, cusp_longitude: 83.49032575787625, sign: "Gemini", lord: "Mercury" },
    { house: 10, cusp_longitude: 113.49032575787625, sign: "Cancer", lord: "Moon" },
    { house: 11, cusp_longitude: 143.49032575787626, sign: "Leo", lord: "Sun" },
    { house: 12, cusp_longitude: 173.49032575787626, sign: "Virgo", lord: "Mercury" },
  ],
  backend: "sample",
  houses_available: true,
};

const SAMPLE = mapVedic(SAMPLE_KUNDLI);

export function SampleChartPreview() {
  return (
    <aside className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 md:p-6">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Example</p>
        <h2 className="mt-1 font-serif text-title-lg text-on-surface">Sample D1 chart</h2>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          A real chart from this site (14 Oct 1994, 08:32, Mumbai). Not calculated from the form on
          this page.
        </p>
      </div>
      <ChartRenderer
        planets={SAMPLE.planets}
        houses={SAMPLE.houses}
        style="north"
        housesAvailable={SAMPLE.housesAvailable}
        lagnaSign={SAMPLE.lagnaSign}
        lagnaDegree={SAMPLE.lagnaDegree}
        system="vedic"
      />
    </aside>
  );
}
