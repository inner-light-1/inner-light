// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  placeSearchParams,
  requestJson,
  type ApiFetchInit,
} from "@/shared/api/request";
import type {
  BirthEventRequest,
  ChartRequest,
  ChoghadiyaPeriod,
  CombinedChartResult,
  DashaTimeline,
  LocationCandidate,
  LocationSearchParams,
  MoonVisibilityResult,
  NumerologyProfileRequest,
  NumerologyProfileResult,
  PanchangQuery,
  PanchangResult,
  PlanetaryPositions,
  GunaMilanRequest,
  GunaMilanResult,
  SynastryRequest,
  SynastryResult,
} from "@/shared/api/types";

export type ApiUrls = {
  charts: (query?: string) => string;
  locationSearch: (query?: string) => string;
  panchang: (query?: string) => string;
  choghadiya: (query?: string) => string;
  moonVisibility: (query?: string) => string;
  numerologyProfile: (query?: string) => string;
  dasha: (query?: string) => string;
  positions: (query?: string) => string;
  synastry: (query?: string) => string;
  gunaMilan: (query?: string) => string;
};

export function createAstrologyApi(url: ApiUrls) {
  return {
    getChart(body: ChartRequest, init?: ApiFetchInit): Promise<CombinedChartResult> {
      return requestJson<CombinedChartResult>(url.charts(), {
        ...init,
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    searchLocation(
      params: LocationSearchParams,
      init?: ApiFetchInit,
    ): Promise<LocationCandidate[]> {
      const query = new URLSearchParams({ query: params.query });
      if (params.limit != null) {
        query.set("limit", String(params.limit));
      }
      return requestJson<LocationCandidate[]>(url.locationSearch(query.toString()), init);
    },

    getPanchang(query: PanchangQuery, init?: ApiFetchInit): Promise<PanchangResult> {
      const params = placeSearchParams(query);
      if (query.date) {
        params.set("date", query.date);
      }
      return requestJson<PanchangResult>(url.panchang(params.toString()), init);
    },

    getChoghadiya(query: PanchangQuery, init?: ApiFetchInit): Promise<ChoghadiyaPeriod[]> {
      const params = placeSearchParams(query);
      if (query.date) {
        params.set("date", query.date);
      }
      return requestJson<ChoghadiyaPeriod[]>(url.choghadiya(params.toString()), init);
    },

    getMoonVisibility(query: PanchangQuery, init?: ApiFetchInit): Promise<MoonVisibilityResult> {
      const params = placeSearchParams(query);
      if (query.date) {
        params.set("date", query.date);
      }
      return requestJson<MoonVisibilityResult>(url.moonVisibility(params.toString()), init);
    },

    getNumerologyProfile(body: NumerologyProfileRequest): Promise<NumerologyProfileResult> {
      return requestJson<NumerologyProfileResult>(url.numerologyProfile(), {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    getDasha(body: BirthEventRequest): Promise<DashaTimeline> {
      return requestJson<DashaTimeline>(url.dasha(), {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    getPlanetaryPositions(body: BirthEventRequest, init?: ApiFetchInit): Promise<PlanetaryPositions> {
      return requestJson<PlanetaryPositions>(url.positions(), {
        ...init,
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    getSynastry(body: SynastryRequest): Promise<SynastryResult> {
      return requestJson<SynastryResult>(url.synastry(), {
        method: "POST",
        body: JSON.stringify(body),
      });
    },

    getGunaMilan(body: GunaMilanRequest): Promise<GunaMilanResult> {
      return requestJson<GunaMilanResult>(url.gunaMilan(), {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
  };
}
