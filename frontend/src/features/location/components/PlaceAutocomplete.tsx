// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type { LocationCandidate } from "@/shared/api/types";

import { useLocationSearch } from "@/features/location/hooks/useLocationSearch";
import { readLastPlace, writeLastPlace } from "@/features/location/lib/lastPlace";
import { findExactCandidateMatch, loadLocalPlaces } from "@/features/location/lib/localPlaces";
import { shouldReopenSuggestions } from "@/features/location/lib/placeAutocompleteBehavior";
import {
  requestBrowserGeolocation,
  writeSavedVisitorPlace,
  type VisitorPlace,
} from "@/features/location/lib/visitorPlace";

export { formatCoordinates } from "@/features/location/lib/formatCoordinates";

export type PlaceSelection = {
  city: string;
  country: string;
  displayName?: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
};

export type PlaceAutocompleteHandle = {
  getSuggestionCount: () => number;
  hasExactMatch: () => boolean;
  /** Apply the top live suggestion; returns the selection or null. */
  commitTopSuggestion: () => PlaceSelection | null;
  /** Apply an exact text match from the live list; returns the selection or null. */
  commitExactMatch: () => PlaceSelection | null;
  /** Exact match, else top suggestion. */
  resolveOnSubmit: () => PlaceSelection | null;
  /** Scroll into view, focus the field, and show the inline choose-place error. */
  focusAndShowError: () => void;
};

type PlaceAutocompleteProps = {
  city: string;
  country: string;
  onChange: (place: PlaceSelection) => void;
  label?: string;
  /**
   * Panchang-style pages only. Never enable on birth-place fields.
   * Shows "Use my current location" when the input is focused and empty.
   */
  offerCurrentLocation?: boolean;
  /** Persist picks to visitor-place localStorage (panchang pages). */
  persistVisitorPlace?: boolean;
  /** Optional input class override (home form uses white fields). */
  inputClassName?: string;
  /** Optional label class override. */
  labelClassName?: string;
  /** When true, suppress last-place prefill (e.g. second synastry person). */
  skipLastPlacePrefill?: boolean;
};

const fieldInputClass =
  "w-full rounded-lg bg-surface-container-low px-4 py-2.5 text-body-md text-on-surface outline-none transition-colors focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary disabled:opacity-40";

const ROW_CLASS =
  "flex min-h-11 w-full items-center px-3 py-2.5 text-left text-body-md text-on-surface hover:bg-surface-container-low";

function LocationIcon() {
  return (
    <svg
      className="h-5 w-5 text-secondary"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        className="stroke-secondary"
        strokeWidth="1.5"
        d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"
      />
      <circle className="stroke-secondary" cx="12" cy="10" r="2.5" strokeWidth="1.5" />
    </svg>
  );
}

function selectionFromCandidate(candidate: LocationCandidate): PlaceSelection {
  return {
    city: candidate.city,
    country: candidate.country,
    displayName: candidate.display_name ?? `${candidate.city}, ${candidate.country}`,
    latitude: candidate.latitude,
    longitude: candidate.longitude,
    timezone: candidate.timezone ?? null,
  };
}

export const PlaceAutocomplete = forwardRef<PlaceAutocompleteHandle, PlaceAutocompleteProps>(
  function PlaceAutocomplete(
    {
      city,
      country,
      onChange,
      label = "Birth place",
      offerCurrentLocation = false,
      persistVisitorPlace = false,
      inputClassName,
      labelClassName,
      skipLastPlacePrefill = false,
    },
    ref,
  ) {
    const listId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const pushedKey = useRef(`${city}|${country}`);
    const resultsRef = useRef<LocationCandidate[]>([]);
    const inputValueRef = useRef("");
    const onChangeRef = useRef(onChange);
    const persistVisitorPlaceRef = useRef(persistVisitorPlace);
    const prefilledRef = useRef(false);
    const [input, setInput] = useState(city && country ? `${city}, ${country}` : city || "");
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [locating, setLocating] = useState(false);
    const [placeError, setPlaceError] = useState(false);
    const [prefetch, setPrefetch] = useState(false);

    const search = useLocationSearch(input, { prefetch });
    resultsRef.current = search.results;
    inputValueRef.current = input;
    onChangeRef.current = onChange;
    persistVisitorPlaceRef.current = persistVisitorPlace;

    useEffect(() => {
      if (skipLastPlacePrefill || prefilledRef.current) return;
      if (city.trim() || country.trim()) {
        prefilledRef.current = true;
        return;
      }
      prefilledRef.current = true;
      const last = readLastPlace();
      if (!last) return;
      pushedKey.current = `${last.city}|${last.country}`;
      setInput(last.displayName ?? `${last.city}, ${last.country}`);
      onChangeRef.current({
        city: last.city,
        country: last.country,
        displayName: last.displayName,
        latitude: last.latitude,
        longitude: last.longitude,
        timezone: last.timezone ?? null,
      });
    }, [city, country, skipLastPlacePrefill]);

    useEffect(() => {
      const key = `${city}|${country}`;
      if (key === pushedKey.current) return;
      pushedKey.current = key;
      setInput(city && country ? `${city}, ${country}` : city || "");
      setPlaceError(false);
    }, [city, country]);

    useEffect(() => {
      if (!open) return;
      function onPointerDown(event: PointerEvent) {
        if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    useEffect(() => {
      const count = search.results.length;
      if (!shouldReopenSuggestions(document.activeElement === inputRef.current, count)) {
        return;
      }
      setOpen(true);
    }, [search.results]);

    useEffect(() => {
      setActiveIndex(-1);
    }, [search.results]);

    function persist(place: VisitorPlace) {
      if (!persistVisitorPlaceRef.current) return;
      writeSavedVisitorPlace(place);
    }

    function pick(candidate: LocationCandidate) {
      const selection = selectionFromCandidate(candidate);
      pushedKey.current = `${selection.city}|${selection.country}`;
      onChangeRef.current(selection);
      setInput(selection.displayName ?? `${selection.city}, ${selection.country}`);
      setOpen(false);
      setPlaceError(false);
      setActiveIndex(-1);
      writeLastPlace({
        city: selection.city,
        country: selection.country,
        displayName: selection.displayName,
        latitude: candidate.latitude,
        longitude: candidate.longitude,
        timezone: selection.timezone ?? null,
      });
      persist({
        city: selection.city,
        country: selection.country,
        latitude: candidate.latitude,
        longitude: candidate.longitude,
        source: "manual",
      });
      return selection;
    }

    useImperativeHandle(ref, () => ({
      getSuggestionCount: () => resultsRef.current.length,
      hasExactMatch: () => Boolean(findExactCandidateMatch(inputValueRef.current, resultsRef.current)),
      commitTopSuggestion: () => {
        const top = resultsRef.current[0];
        if (!top) return null;
        return pick(top);
      },
      commitExactMatch: () => {
        const exact = findExactCandidateMatch(inputValueRef.current, resultsRef.current);
        if (!exact) return null;
        return pick(exact);
      },
      resolveOnSubmit: () => {
        const exact = findExactCandidateMatch(inputValueRef.current, resultsRef.current);
        if (exact) return pick(exact);
        const top = resultsRef.current[0];
        if (!top) return null;
        return pick(top);
      },
      focusAndShowError: () => {
        setPlaceError(true);
        setOpen(true);
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      },
    }));

    async function handleUseCurrentLocation() {
      setLocating(true);
      try {
        const place = await requestBrowserGeolocation();
        pushedKey.current = `${place.city}|${place.country}`;
        onChange({
          city: place.city,
          country: place.country,
          displayName: place.city,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        });
        setInput(place.city);
        setOpen(false);
        setPlaceError(false);
        if (typeof place.latitude === "number" && typeof place.longitude === "number") {
          writeLastPlace({
            city: place.city,
            country: place.country,
            displayName: place.city,
            latitude: place.latitude,
            longitude: place.longitude,
            timezone: place.timezone,
          });
        }
        persist(place);
      } catch {
        setOpen(false);
        setInput("");
        onChange({ city: "", country: "", latitude: null, longitude: null });
        window.requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      } finally {
        setLocating(false);
      }
    }

    function ensurePlacesLoaded() {
      setPrefetch(true);
      void loadLocalPlaces().catch(() => undefined);
    }

    const trimmed = input.trim();
    const showCurrentLocationRow =
      offerCurrentLocation && open && !trimmed && !locating;
    const showSearching = open && Boolean(trimmed) && search.searching && search.results.length === 0;
    const showSearchingMore = open && Boolean(trimmed) && search.searchingMore;
    const showNotFoundHint = open && Boolean(trimmed) && search.notFoundHint;
    const showSearchResults = open && search.results.length > 0;
    const showList =
      showCurrentLocationRow ||
      showSearching ||
      showSearchingMore ||
      showNotFoundHint ||
      showSearchResults;

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
        return;
      }
      if (!showSearchResults) {
        if (event.key === "Enter" && trimmed) {
          // Allow form submit to resolve exact/top via resolveOnSubmit.
          return;
        }
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, search.results.length - 1));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        return;
      }
      if (event.key === "Enter" && activeIndex >= 0) {
        event.preventDefault();
        const candidate = search.results[activeIndex];
        if (candidate) pick(candidate);
      }
    }

    return (
      <div ref={rootRef} className="relative">
        <label
          className={
            labelClassName ??
            "mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
          }
          htmlFor={listId}
        >
          {label}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
            <LocationIcon />
          </span>
          <input
            ref={inputRef}
            id={listId}
            value={input}
            autoComplete="off"
            role="combobox"
            aria-expanded={showList}
            aria-controls={`${listId}-list`}
            aria-autocomplete="list"
            aria-invalid={placeError || undefined}
            placeholder="City, country"
            className={`${inputClassName ?? fieldInputClass} mt-0 pl-10`}
            onChange={(event) => {
              const value = event.target.value;
              setInput(value);
              setOpen(true);
              setPlaceError(false);
              ensurePlacesLoaded();
              const [maybeCity, maybeCountry] = value.split(",").map((part) => part.trim());
              pushedKey.current = `${maybeCity ?? ""}|${maybeCountry ?? ""}`;
              onChange({
                city: maybeCity ?? "",
                country: maybeCountry ?? "",
                latitude: null,
                longitude: null,
                timezone: null,
              });
            }}
            onFocus={() => {
              setOpen(true);
              ensurePlacesLoaded();
            }}
            onKeyDown={onKeyDown}
          />
        </div>
        {showList ? (
          <ul
            id={`${listId}-list`}
            role="listbox"
            className="absolute z-[100] mt-1 max-h-56 w-full overflow-auto rounded border border-outline-variant bg-surface-container-lowest shadow-lg"
          >
            {showCurrentLocationRow ? (
              <li role="option" aria-selected={false}>
                <button
                  type="button"
                  className={`${ROW_CLASS} text-primary`}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    void handleUseCurrentLocation();
                  }}
                >
                  Use my current location
                </button>
              </li>
            ) : null}
            {showSearching ? (
              <li className={`${ROW_CLASS} text-on-surface-variant`} aria-live="polite">
                Searching
              </li>
            ) : null}
            {showSearchResults
              ? search.results.map((candidate, index) => (
                  <li
                    key={`${candidate.latitude},${candidate.longitude},${candidate.city}`}
                    role="option"
                    aria-selected={index === activeIndex}
                  >
                    <button
                      type="button"
                      className={`${ROW_CLASS} ${
                        index === activeIndex ? "bg-surface-container-low" : ""
                      }`}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        pick(candidate);
                      }}
                    >
                      <span>
                        {candidate.display_name ?? `${candidate.city}, ${candidate.country}`}
                        {candidate.region &&
                        !(candidate.display_name ?? "").includes(candidate.region) ? (
                          <span className="block font-mono text-label-sm text-on-surface-variant">
                            {candidate.region}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))
              : null}
            {showSearchingMore ? (
              <li className={`${ROW_CLASS} text-on-surface-variant`} aria-live="polite">
                Searching more places
              </li>
            ) : null}
            {showNotFoundHint ? (
              <li className={`${ROW_CLASS} text-on-surface-variant`} role="status">
                Not found? Type the nearest city
              </li>
            ) : null}
          </ul>
        ) : null}
        {placeError ? (
          <p className="mt-2 text-body-sm text-error" role="alert">
            Choose a place from the list
          </p>
        ) : null}
        {locating ? (
          <p className="mt-2 text-body-sm text-on-surface-variant">Finding your location…</p>
        ) : null}
      </div>
    );
  },
);
