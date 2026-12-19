// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { searchLocation, type LocationCandidate } from "@/shared/api/client";
import type { ApiFetchInit } from "@/shared/api/request";
import type { LocationSearchParams } from "@/shared/api/types";
import { API_DEBOUNCE_MS } from "@/shared/lib/useDebouncedValue";
import {
  findExactCandidateMatch,
  loadLocalPlaces,
  localPlacesReady,
  searchLocalPlaces,
} from "@/features/location/lib/localPlaces";

type LocationSearch = (
  params: LocationSearchParams,
  init?: ApiFetchInit,
) => Promise<LocationCandidate[]>;

const REMOTE_MIN_CHARS = 3;
const REMOTE_WHEN_LOCAL_BELOW = 5;
/** Hard client cap: visitor never waits on remote longer than this. */
export const REMOTE_TIMEOUT_MS = 2000;
/** Remote location search is debounced by 300ms (public API call per settled query). */
const REMOTE_DEBOUNCE_MS = API_DEBOUNCE_MS;

/** Builds the React Query queryFn so the AbortSignal is forwarded into fetch. */
export function locationSearchQueryFn(
  trimmed: string,
  limit = 8,
  search: LocationSearch = searchLocation,
) {
  return ({ signal }: { signal: AbortSignal }) => {
    let timeoutSignal: AbortSignal;
    if (typeof AbortSignal.timeout === "function") {
      timeoutSignal = AbortSignal.timeout(REMOTE_TIMEOUT_MS);
    } else {
      const controller = new AbortController();
      window.setTimeout(() => controller.abort(), REMOTE_TIMEOUT_MS);
      timeoutSignal = controller.signal;
    }
    const combined =
      typeof AbortSignal.any === "function"
        ? AbortSignal.any([signal, timeoutSignal])
        : signal;
    return search({ query: trimmed, limit }, { signal: combined });
  };
}

export type LocationSearchState = {
  results: LocationCandidate[];
  localResults: LocationCandidate[];
  localReady: boolean;
  localLoading: boolean;
  remoteLoading: boolean;
  remoteError: boolean;
  remoteTimedOut: boolean;
  /** True while local index is still loading and there are no local hits yet. */
  searching: boolean;
  /** True while a remote fallback is in flight (local results may already show). */
  searchingMore: boolean;
  /** Remote finished with no usable extras, or timed out / errored with empty merge. */
  notFoundHint: boolean;
};

export function useLocationSearch(
  query: string,
  options?: { prefetch?: boolean },
): LocationSearchState {
  const trimmed = query.trim();
  const [localReady, setLocalReady] = useState(localPlacesReady());
  const [localLoading, setLocalLoading] = useState(false);
  const [debouncedRemote, setDebouncedRemote] = useState("");

  useEffect(() => {
    if (!options?.prefetch && !trimmed) return;
    if (localPlacesReady()) {
      setLocalReady(true);
      return;
    }
    let cancelled = false;
    setLocalLoading(true);
    void loadLocalPlaces()
      .then(() => {
        if (!cancelled) {
          setLocalReady(true);
          setLocalLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLocalLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [trimmed, options?.prefetch]);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedRemote(trimmed), REMOTE_DEBOUNCE_MS);
    return () => window.clearTimeout(handle);
  }, [trimmed]);

  const localResults = useMemo(() => {
    if (!localReady || !trimmed) return [];
    return searchLocalPlaces(trimmed, 8);
  }, [localReady, trimmed]);

  const localRemoteProbe = localReady
    ? searchLocalPlaces(debouncedRemote, REMOTE_WHEN_LOCAL_BELOW)
    : [];
  const needRemote =
    debouncedRemote.length >= REMOTE_MIN_CHARS &&
    localReady &&
    localRemoteProbe.length < REMOTE_WHEN_LOCAL_BELOW &&
    findExactCandidateMatch(debouncedRemote, localRemoteProbe) == null;

  const remote = useQuery<LocationCandidate[], Error>({
    queryKey: ["location-search", debouncedRemote],
    queryFn: locationSearchQueryFn(debouncedRemote),
    enabled: needRemote,
    retry: false,
    staleTime: 7 * 24 * 60 * 60 * 1000,
  });

  const results = useMemo(() => {
    if (!needRemote || !remote.data?.length) return localResults;
    const seen = new Set(
      localResults.map((row) => `${row.city.toLowerCase()}|${row.country.toLowerCase()}`),
    );
    const merged = [...localResults];
    for (const row of remote.data) {
      const key = `${row.city.toLowerCase()}|${row.country.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(row);
      if (merged.length >= 8) break;
    }
    return merged;
  }, [localResults, needRemote, remote.data]);

  const remoteError = Boolean(needRemote && remote.isError);
  const remoteTimedOut = Boolean(
    remoteError &&
      (remote.error?.name === "TimeoutError" ||
        /aborted|timeout/i.test(remote.error?.message ?? "")),
  );
  const remoteLoading = Boolean(needRemote && remote.isFetching);
  const searching = Boolean(trimmed) && (localLoading || (!localReady && Boolean(trimmed)));
  const searchingMore = remoteLoading;
  const remoteSettled = needRemote && !remote.isFetching && (remote.isSuccess || remote.isError);
  const notFoundHint = Boolean(
    trimmed.length >= REMOTE_MIN_CHARS &&
      localReady &&
      results.length === 0 &&
      (remoteSettled || (!needRemote && !searching)),
  );

  return {
    results,
    localResults,
    localReady,
    localLoading,
    remoteLoading,
    remoteError,
    remoteTimedOut,
    searching,
    searchingMore,
    notFoundHint,
  };
}
