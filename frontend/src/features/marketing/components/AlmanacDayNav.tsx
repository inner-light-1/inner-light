// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useMemo, type MouseEvent } from "react";

import {
  cityAlmanacHref,
  dateForAlmanacDay,
  parseAlmanacDateParam,
} from "@/features/panchang/lib/cityAlmanacDate";
import { DEFAULT_ALMANAC_TIMEZONE } from "@/features/panchang/lib/liveAlmanacToday";
import { useLiveAlmanacToday } from "@/features/panchang/lib/useLiveAlmanacToday";
import {
  dateParamFromSearch,
  softNavigate,
  useBrowserSearch,
} from "@/features/panchang/lib/useBrowserSearch";

type AlmanacDayNavProps = {
  toolLabel: string;
  today: string;
  timezone?: string;
  basePath?: string;
  yesterdayHref: string;
  todayHref: string;
  tomorrowHref: string;
};

const dayNavClass =
  "min-w-0 flex-1 whitespace-normal rounded px-1 py-2 text-center font-mono text-label-sm uppercase tracking-wider";

type DayKey = "yesterday" | "today" | "tomorrow";

function resolveActiveDay(date: string, today: string): DayKey | null {
  if (date === today) return "today";
  if (date === dateForAlmanacDay("yesterday", today)) return "yesterday";
  if (date === dateForAlmanacDay("tomorrow", today)) return "tomorrow";
  return null;
}

function activeDate(search: string, today: string): string {
  return dateParamFromSearch(search, parseAlmanacDateParam) ?? today;
}

function onDayClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return;
  }
  event.preventDefault();
  softNavigate(href, "push");
}

/** Yesterday / Today / Tomorrow — active state & hrefs follow live city-local today and browser ?date=. */
export function AlmanacDayNav({
  toolLabel,
  today,
  timezone = DEFAULT_ALMANAC_TIMEZONE,
  basePath,
  yesterdayHref,
  todayHref,
  tomorrowHref,
}: AlmanacDayNavProps) {
  const search = useBrowserSearch();
  const liveToday = useLiveAlmanacToday(today, timezone);
  const active = useMemo(
    () => resolveActiveDay(activeDate(search, liveToday), liveToday),
    [liveToday, search],
  );

  const effectiveYesterdayHref =
    basePath && liveToday !== today
      ? cityAlmanacHref(basePath, dateForAlmanacDay("yesterday", liveToday), liveToday)
      : yesterdayHref;
  const effectiveTomorrowHref =
    basePath && liveToday !== today
      ? cityAlmanacHref(basePath, dateForAlmanacDay("tomorrow", liveToday), liveToday)
      : tomorrowHref;

  const items: { key: DayKey; href: string; label: string }[] = [
    { key: "yesterday", href: effectiveYesterdayHref, label: "Yesterday" },
    { key: "today", href: todayHref, label: "Today" },
    { key: "tomorrow", href: effectiveTomorrowHref, label: "Tomorrow" },
  ];

  return (
    <nav aria-label={`${toolLabel} day`} className="max-w-md">
      <p className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
        Day
      </p>
      <div className="flex min-w-0 w-full gap-1 rounded-lg bg-surface-container-low p-1">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <a
              key={item.key}
              href={item.href}
              rel={item.href.includes("?date=") ? "nofollow" : undefined}
              onClick={(event) => onDayClick(event, item.href)}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? `${dayNavClass} bg-surface-container-lowest text-primary`
                  : `${dayNavClass} text-secondary hover:bg-surface-container hover:text-on-surface`
              }
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

type AlmanacCityHeadingProps = {
  current: "panchang" | "choghadiya";
  cityName: string;
  today: string;
  timezone?: string;
  initialDate: string;
};

function headingFor(current: "panchang" | "choghadiya", cityName: string, dayWord: string | null) {
  if (current === "panchang") {
    return dayWord ? `Panchang for ${cityName} ${dayWord}` : `Panchang for ${cityName}`;
  }
  return dayWord ? `Choghadiya in ${cityName} ${dayWord}` : `Choghadiya in ${cityName}`;
}

function dayWordFor(active: DayKey | null): string | null {
  if (active === "today") return "today";
  if (active === "yesterday") return "yesterday";
  if (active === "tomorrow") return "tomorrow";
  return null;
}

/** Eyebrow + H1 that follow live city-local today and the real browser ?date=. */
export function AlmanacCityHeading({
  current,
  cityName,
  today,
  timezone = DEFAULT_ALMANAC_TIMEZONE,
}: AlmanacCityHeadingProps) {
  const search = useBrowserSearch();
  const liveToday = useLiveAlmanacToday(today, timezone);
  const { eyebrow, heading } = useMemo(() => {
    const date = activeDate(search, liveToday);
    const day = resolveActiveDay(date, liveToday);
    return {
      eyebrow: date === liveToday ? "Today" : "Date",
      heading: headingFor(current, cityName, dayWordFor(day)),
    };
  }, [cityName, current, liveToday, search]);

  return (
    <>
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{eyebrow}</p>
      <h1 className="font-serif text-display-lg text-on-surface">{heading}</h1>
    </>
  );
}
