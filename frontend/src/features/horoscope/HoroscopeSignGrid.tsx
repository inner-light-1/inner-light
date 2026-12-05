// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { MarkIcon } from "@/features/discovery/Discovery";
import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug } from "@/features/daily/signSlugs";
import { horoscopePath } from "@/features/horoscope/paths";
import type { ExploreIconName } from "@/features/discovery/catalog";
import { SIGNS } from "@/shared/i18n/labels";

type HubPeriod = "today" | "tomorrow" | "weekly" | "monthly" | "love" | "career";
type ElementFilter = "all" | "fire" | "earth" | "air" | "water";

const HUB_TABS: { id: HubPeriod; label: string; href: string; icon: ExploreIconName }[] = [
  { id: "today", label: "Today", href: "/astrology/horoscope", icon: "sun" },
  { id: "tomorrow", label: "Tomorrow", href: "/astrology/horoscope#tomorrow", icon: "sun" },
  { id: "weekly", label: "Weekly", href: "/astrology/horoscope#weekly", icon: "calendar" },
  { id: "monthly", label: "Monthly", href: "/astrology/horoscope#monthly", icon: "calendar" },
  { id: "love", label: "Love", href: "/astrology/horoscope#love", icon: "heart" },
  { id: "career", label: "Career", href: "/astrology/horoscope#career", icon: "briefcase" },
];

const ELEMENT_FILTERS: { id: ElementFilter; label: string }[] = [
  { id: "all", label: "All (12)" },
  { id: "fire", label: "Fire (Aries, Leo, Sag)" },
  { id: "earth", label: "Earth (Taurus, Virgo, Cap)" },
  { id: "air", label: "Air (Gemini, Libra, Aqua)" },
  { id: "water", label: "Water (Cancer, Scorpio, Pisces)" },
];

function hashToPeriod(hash: string): HubPeriod {
  if (hash === "tomorrow" || hash === "weekly" || hash === "monthly" || hash === "love" || hash === "career") {
    return hash;
  }
  return "today";
}

function signHref(slug: (typeof TROPICAL_SIGN_SLUGS)[number], period: HubPeriod): string {
  if (period === "today" || period === "tomorrow") return horoscopePath(slug);
  if (period === "love") return `${horoscopePath(slug)}#love`;
  if (period === "career") return `${horoscopePath(slug)}#career`;
  return horoscopePath(slug, period);
}

function headingFor(period: HubPeriod): string {
  if (period === "tomorrow") return "Tomorrow’s horoscope";
  if (period === "weekly") return "Weekly horoscope";
  if (period === "monthly") return "Monthly horoscope";
  if (period === "love") return "Love horoscope";
  if (period === "career") return "Career horoscope";
  return "Horoscope by zodiac sign";
}

export function HoroscopeSignGrid() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [element, setElement] = useState<ElementFilter>("all");

  useEffect(() => {
    function read() {
      setHash(window.location.hash.replace(/^#/, ""));
    }
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  const period = hashToPeriod(hash);

  return (
    <section id="signs" className="scroll-mt-8 space-y-4">
      <span id="tomorrow" />
      <span id="weekly" />
      <span id="monthly" />
      <span id="love" />
      <span id="career" />

      <div className="flex flex-wrap items-center gap-2">
        {HUB_TABS.map((tab) => {
          const active = tab.id === period;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setHash(tab.id === "today" ? "" : tab.id)}
              className={
                active
                  ? "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary-container px-3.5 py-1.5 text-label-sm text-on-primary-container shadow-sm"
                  : "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3.5 py-1.5 text-label-sm text-on-surface-variant shadow-sm hover:bg-surface-container hover:text-on-surface"
              }
            >
              <MarkIcon name={tab.icon} size="sm" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-nowrap">
        <span className="mr-1 font-mono text-label-sm uppercase tracking-wider text-outline">
          Filter signs:
        </span>
        {ELEMENT_FILTERS.map((item) => {
          const active = item.id === element;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setElement(item.id)}
              className={
                active
                  ? "rounded bg-secondary-fixed px-2.5 py-1 font-mono text-label-sm font-medium text-on-secondary-fixed"
                  : "rounded bg-surface-container-high px-2.5 py-1 font-mono text-label-sm text-on-surface-variant hover:text-on-surface"
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-headline-md text-on-surface">{headingFor(period)}</h2>
        <span className="font-mono text-label-sm uppercase text-outline">Open any sign</span>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TROPICAL_SIGN_SLUGS.filter((slug) => {
          if (element === "all") return true;
          return SIGN_PROFILES[slug].element.toLowerCase() === element;
        }).map((slug) => {
          const key = signKeyFromTropicalSlug(slug);
          const label = key ? SIGNS[key] : null;
          const name = label?.english ?? slug;
          const profile = SIGN_PROFILES[slug];
          const primaryHref = signHref(slug, period);
          return (
            <li key={slug} data-element={profile.element.toLowerCase()}>
              <article className="flex h-full flex-col justify-between rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm motion-safe:transition-all hover:border-primary hover:shadow-md">
                <Link
                  href={primaryHref}
                  className="group flex flex-1 flex-col p-4 pb-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="font-mono text-label-sm uppercase tracking-tight text-outline">
                      {profile.dates}
                    </p>
                    {label ? <AstroIcon kind="sign" value={label.english} size="lg" /> : null}
                  </div>
                  <div className="mb-1.5 flex items-baseline gap-2">
                    <h3 className="font-serif text-headline-sm text-on-surface group-hover:text-primary">
                      {name}
                    </h3>
                    {label ? (
                      <span className="font-mono text-label-sm text-outline-variant">
                        {label.transliteration}
                      </span>
                    ) : null}
                  </div>
                  <p className="line-clamp-2 text-body-sm text-on-surface-variant">
                    {profile.element} · {profile.modality} · ruled by {profile.ruler}
                  </p>
                </Link>
                <nav
                  aria-label={`${name} readings`}
                  className="flex flex-wrap justify-between gap-1 border-t border-outline-variant/30 px-4 py-3 font-mono text-label-sm"
                >
                  {HUB_TABS.map((tab) => (
                    <Link
                      key={tab.id}
                      href={signHref(slug, tab.id)}
                      className={
                        tab.id === period
                          ? "rounded px-1.5 py-1 font-semibold text-primary hover:bg-primary-fixed"
                          : "rounded px-1.5 py-1 text-on-surface-variant hover:bg-surface-container"
                      }
                    >
                      {tab.id === "today"
                        ? "Today"
                        : tab.id === "tomorrow"
                          ? "Tmrw"
                          : tab.id === "weekly"
                            ? "Wk"
                            : tab.id === "monthly"
                              ? "Mo"
                              : tab.label}
                    </Link>
                  ))}
                </nav>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
