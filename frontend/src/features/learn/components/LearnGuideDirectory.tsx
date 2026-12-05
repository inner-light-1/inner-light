// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { LearnGroup } from "@/features/learn/types";
import { PageAd } from "@/shared/components/PageAd";

export type LearnDirectoryArticle = {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  group: LearnGroup;
};

export type LearnDirectoryGroup = {
  id: LearnGroup;
  title: string;
  intro: string;
  tradition: string;
  mark: string;
};

const SEARCH_TAGS = [
  "Kundli",
  "Lagna",
  "Nakshatras",
  "Panchang",
  "Life Path",
  "Synastry",
] as const;

type LearnGuideDirectoryProps = {
  groups: LearnDirectoryGroup[];
  articles: LearnDirectoryArticle[];
  totalCount: number;
};

function articleMatches(article: LearnDirectoryArticle, query: string): boolean {
  if (!query) return true;
  const haystack = `${article.title} ${article.kicker} ${article.description} ${article.slug}`.toLowerCase();
  return haystack.includes(query);
}

function matchesNakshatraCard(query: string): boolean {
  if (!query) return true;
  const haystack = "nakshatra directory lunar mansions padas ruling planet";
  return haystack.includes(query) || query.includes("nakshatra");
}

export function LearnGuideDirectory({
  groups,
  articles,
  totalCount,
}: LearnGuideDirectoryProps) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<LearnGroup | "all">("all");
  const normalized = query.trim().toLowerCase();

  const counts = useMemo(() => {
    const byGroup = Object.fromEntries(
      groups.map((group) => [
        group.id,
        articles.filter((article) => article.group === group.id).length,
      ]),
    ) as Record<LearnGroup, number>;
    return byGroup;
  }, [articles, groups]);

  const visibleByGroup = useMemo(() => {
    return Object.fromEntries(
      groups.map((group) => [
        group.id,
        articles.filter(
          (article) =>
            article.group === group.id && articleMatches(article, normalized),
        ),
      ]),
    ) as Record<LearnGroup, LearnDirectoryArticle[]>;
  }, [articles, groups, normalized]);

  function selectGroup(next: LearnGroup | "all") {
    setActiveGroup(next);
    if (next === "all") return;
    window.requestAnimationFrame(() => {
      document.getElementById(`section-${next}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-10">
      <div className="flex flex-col gap-3 rounded-lg bg-surface-container-lowest p-3 shadow-sm sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search guides</span>
          <span
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-body-sm text-on-surface-variant"
            aria-hidden
          >
            ⌕
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search terms, yogas, dasha cycles, grahas, or nakshatras..."
            className="w-full rounded bg-surface-container-low py-2 pl-9 pr-4 text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:bg-surface-container-lowest focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="shrink-0 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Tags:
          </span>
          {SEARCH_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="shrink-0 rounded-sm bg-surface-container-high px-2 py-0.5 font-mono text-body-sm text-on-surface transition-colors hover:bg-surface-container"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <nav
        aria-label="Guide topics"
        className="sticky top-0 z-20 w-full border-y border-outline-variant/60 bg-surface/95 py-2 backdrop-blur-md"
      >
        <div className="flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex shrink-0 items-center gap-1.5">
            <FilterTab
              active={activeGroup === "all"}
              onClick={() => selectGroup("all")}
              label={`All Guides (${totalCount})`}
            />
            {groups.map((group) => (
              <FilterTab
                key={group.id}
                active={activeGroup === group.id}
                onClick={() => selectGroup(group.id)}
                label={`${group.title} (${counts[group.id]})`}
              />
            ))}
          </div>
          <p className="hidden shrink-0 self-center font-mono text-body-sm leading-none text-on-surface-variant xl:block">
            Indexed by topic
          </p>
        </div>
      </nav>

      {groups.map((group, index) => {
        const visible = visibleByGroup[group.id];
        const showSection =
          (activeGroup === "all" || activeGroup === group.id) &&
          (normalized === "" || visible.length > 0);

        if (!showSection) return null;

        return (
          <div key={group.id} className="flex w-full min-w-0 flex-col gap-10">
            <section
              id={`section-${group.id}`}
              className={`w-full min-w-0 scroll-mt-16 ${
                index % 2 === 1 ? "rounded-xl bg-surface-container-low/40" : ""
              }`}
              aria-labelledby={`heading-${group.id}`}
            >
              <div className="mb-6 flex w-full flex-col justify-between gap-3 md:flex-row md:items-end">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-container-high font-mono text-body-sm text-primary"
                      aria-hidden
                    >
                      {group.mark}
                    </span>
                    <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                      {group.tradition}
                    </span>
                  </div>
                  <h2
                    id={`heading-${group.id}`}
                    className="font-serif text-headline-md text-on-surface lg:text-headline-lg"
                  >
                    {group.title}
                  </h2>
                  <p className="mt-1 text-body-md text-on-surface-variant">{group.intro}</p>
                </div>
                <p className="shrink-0 font-mono text-body-sm text-on-surface-variant">
                  {counts[group.id]} Canonical Entries
                </p>
              </div>

              {visible.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">No guides match this search.</p>
              ) : (
                <ul className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visible.map((article) => (
                    <li key={article.slug} className="min-w-0">
                      <Link
                        href={`/learn/${article.slug}`}
                        className="group flex h-full min-w-0 flex-col justify-between rounded-md bg-surface-container-lowest p-6 shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-sm bg-surface-container px-2 py-0.5 font-mono text-body-sm font-medium text-on-surface">
                              {article.kicker}
                            </span>
                          </div>
                          <h3 className="font-serif text-headline-sm text-on-surface transition-colors group-hover:text-primary md:text-headline-md">
                            {article.title}
                          </h3>
                          <p className="text-body-md text-on-surface-variant">
                            {article.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between pt-3 font-mono text-body-sm text-on-surface-variant">
                          <span className="text-primary">{group.title}</span>
                          <span className="inline-flex items-center text-primary transition-transform group-hover:translate-x-1">
                            Read guide →
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {group.id === "vedic" && matchesNakshatraCard(normalized) ? (
                    <li>
                      <Link
                        href="/learn/nakshatra"
                        className="group flex h-full flex-col justify-between rounded-md bg-surface-container-lowest p-6 shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <div className="space-y-2">
                          <span className="rounded-sm bg-surface-container px-2 py-0.5 font-mono text-body-sm font-medium text-on-surface">
                            नक्षत्र · Nakshatra System
                          </span>
                          <h3 className="font-serif text-headline-sm text-on-surface transition-colors group-hover:text-primary md:text-headline-md">
                            Nakshatra directory
                          </h3>
                          <p className="text-body-md text-on-surface-variant">
                            All 27 lunar mansions: ruling planet, signs spanned, and four padas.
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between pt-3 font-mono text-body-sm text-on-surface-variant">
                          <span className="text-primary">Stellar Architecture</span>
                          <span className="inline-flex items-center text-primary transition-transform group-hover:translate-x-1">
                            Read guide →
                          </span>
                        </div>
                      </Link>
                    </li>
                  ) : null}
                </ul>
              )}
            </section>

            {index === 0 ? <PageAd slot="middle" /> : null}
          </div>
        );
      })}
    </div>
  );
}

function FilterTab({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        active
          ? "shrink-0 rounded-sm bg-surface-container px-3 py-1.5 text-label-sm font-semibold text-on-surface shadow-sm"
          : "shrink-0 rounded-sm px-3 py-1.5 text-label-sm text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
      }
    >
      {label}
    </button>
  );
}
