// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import type { BirthEventRequest, ChartRequest, ChartSystem } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";

import { BirthChartForm, type BirthFormValue } from "@/features/chart/components/BirthChartForm";
import { BirthChartResults } from "@/features/chart/components/BirthChartResults";
import { SampleChartPreview } from "@/features/chart/components/SampleChartPreview";
import { ChartEducation } from "@/features/chart/components/ChartEducation";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { ChartErrorCard } from "@/features/chart/components/ChartErrorCard";
import { ChartLoadingSkeleton } from "@/features/chart/components/ChartLoadingSkeleton";
import type { ChartStyle } from "@/features/chart/components/ChartRenderer.types";
import type { DashaCardState } from "@/features/chart/components/HeadlineFacts";
import { NavamshaExplainer, NavamshaHero } from "@/features/chart/components/NavamshaHero";
import { WesternNatalHero } from "@/features/chart/components/WesternNatalHero";
import { useChart } from "@/features/chart/hooks/useChart";
import { useDasha } from "@/features/chart/hooks/useDasha";
import { toChartRequest } from "@/features/chart/lib/birthRequest";
import {
  chartRequestSystem,
  defaultChartViewSystem,
  hideChartDasha,
  isDedicatedChartLanding,
  isFocusedChartVariant,
  type BirthChartVariant,
} from "@/features/chart/lib/chartVariant";
import { findCurrentDasha, formatDashaRange } from "@/features/chart/lib/currentDasha";
import {
  buildShareSearchParams,
  hasBirthChartQuery,
  loadChartFormSession,
  parseBirthChartSearch,
  saveChartFormSession,
  type BirthChartDefaults,
} from "@/features/chart/lib/parseBirthChartSearch";
import {
  ASCENDANT_EXPLAINER_BODY,
  MOON_SIGN_EXPLAINER_BODY,
  SUN_SIGN_EXPLAINER_BODY,
} from "@/features/chart/lib/explainer";
import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { PageAnswerLead } from "@/features/content/components/PageAnswerLead";
import { ShareResultButton } from "@/features/content/components/ShareResultButton";
import { MOON_SIGN_RELATED, SUN_SIGN_RELATED } from "@/features/learn/related";
import { useSaveCalculatedPerson } from "@/features/profile/hooks/useSaveCalculatedPerson";
import { Hero } from "@/features/marketing/components/Hero";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { PageAd } from "@/shared/components/PageAd";
import { TopicGrid } from "@/features/marketing/components/TopicGrid";
import { todayUtcDate } from "@/features/sky/lib/today";
import { pageUrl } from "@/lib/seo/jsonld";
import { site } from "@/shared/config/site";

export type { BirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";

function cloneForm(form: BirthFormValue): BirthFormValue {
  return { ...form };
}

function toDashaRequest(request: ChartRequest): BirthEventRequest {
  const { system: _system, ...body } = request;
  return body;
}

type BirthChartViewProps = {
  defaults: BirthChartDefaults;
  children?: ReactNode;
  variant?: BirthChartVariant;
};

export function BirthChartView({
  defaults,
  children,
  variant = "birth-chart",
}: BirthChartViewProps) {
  const router = useRouter();
  const pathname = usePathname();

  const requestSystem = chartRequestSystem(variant);
  const [form, setForm] = useState<BirthFormValue>(defaults);
  const [submitted, setSubmitted] = useState<BirthFormValue | null>(() =>
    toChartRequest(defaults, requestSystem) ? cloneForm(defaults) : null,
  );
  const [formOpen, setFormOpen] = useState(() => !toChartRequest(defaults, requestSystem));
  const [viewSystem, setViewSystem] = useState<ChartSystem>(
    defaultChartViewSystem(variant, defaults.system),
  );
  const [style, setStyle] = useState<ChartStyle>("north");
  const [shareCopied, setShareCopied] = useState(false);

  const chartRequest = useMemo(() => {
    if (!submitted) return null;
    return toChartRequest(submitted, requestSystem);
  }, [submitted, requestSystem]);
  const query = useChart(chartRequest);
  const { saveBirth } = useSaveCalculatedPerson();
  const dashaEnabled =
    !hideChartDasha(variant) && chartRequest != null && chartRequest.birth_time_unknown !== true;
  const dashaQuery = useDasha(dashaEnabled && chartRequest ? toDashaRequest(chartRequest) : null);

  // Share links are read in the browser so the page can be cached. The Western/Vedic choice is localStorage, already client-only.
  useEffect(() => {
    if (submitted) return;
    const query = Object.fromEntries(new URLSearchParams(window.location.search).entries());
    if (hasBirthChartQuery(query)) {
      const parsed = parseBirthChartSearch(query, defaults.system);
      setForm(cloneForm(parsed));
      setViewSystem(defaultChartViewSystem(variant, parsed.system));
      if (toChartRequest(parsed, requestSystem)) {
        setSubmitted(cloneForm(parsed));
        setFormOpen(false);
      }
      return;
    }
    const stored = loadChartFormSession(pathname);
    if (!stored || !toChartRequest(stored, requestSystem)) return;
    setForm(cloneForm(stored));
    setSubmitted(cloneForm(stored));
    setFormOpen(false);
    router.replace(pathname);
  }, [defaults.system, pathname, requestSystem, router, submitted, variant]);

  useEffect(() => {
    if (!query.isSuccess || !submitted) return;
    saveBirth(submitted);
  }, [query.isSuccess, submitted, saveBirth]);

  const dashaState = useMemo<DashaCardState>(() => {
    if (viewSystem === "western") return { status: "hidden" };
    if (!chartRequest || chartRequest.birth_time_unknown) return { status: "requires-time" };
    if (dashaQuery.isPending && !dashaQuery.data) return { status: "loading" };
    if (dashaQuery.isError) return { status: "error" };
    if (!dashaQuery.data) return { status: "loading" };
    const current = findCurrentDasha(dashaQuery.data);
    if (!current) return { status: "error" };
    return {
      status: "ready",
      mahaLord: current.mahadasha.lord,
      antaraLord: current.antardasha?.lord ?? null,
      range: formatDashaRange(current.mahadasha.start, current.mahadasha.end),
    };
  }, [viewSystem, chartRequest, dashaQuery.isPending, dashaQuery.isError, dashaQuery.data]);

  const clearUrlQuery = useCallback(() => {
    router.replace(pathname);
  }, [pathname, router]);

  const onSubmit = useCallback(
    (nextForm: BirthFormValue) => {
      const next = toChartRequest(nextForm, requestSystem);
      if (!next) return;
      const snapshot = cloneForm(nextForm);
      setSubmitted(snapshot);
      setFormOpen(false);
      saveChartFormSession(pathname, snapshot);
      clearUrlQuery();
    },
    [clearUrlQuery, pathname, requestSystem],
  );

  const onChangeDetails = useCallback(() => {
    if (!formOpen && submitted) setForm(cloneForm(submitted));
    setFormOpen(true);
  }, [formOpen, submitted]);

  const onViewSystemChange = useCallback((next: ChartSystem) => {
    setViewSystem(next);
  }, []);

  const onCopyShareLink = useCallback(async () => {
    if (!submitted) return;
    const qs = buildShareSearchParams(submitted).toString();
    const shareUrl = qs ? `${pageUrl(pathname)}?${qs}` : pageUrl(pathname);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(false);
    }
  }, [pathname, submitted]);

  const showForm = formOpen || !submitted || query.isError;
  const showResults = submitted != null;
  const westernLanding = variant === "western-natal";
  const navamshaLanding = variant === "navamsha";
  const focusedLanding = isFocusedChartVariant(variant);
  const dedicatedLanding = isDedicatedChartLanding(variant);

  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? query.error.message
        : "The calculation service did not respond.";

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8"
      data-chart-system={viewSystem}
    >

      {navamshaLanding ? (
        <>
          {!showResults ? <NavamshaHero /> : null}
          <NavamshaExplainer />
        </>
      ) : focusedLanding ? (
        <>
          {!showResults ? (
            <>
              <CalculatorHero
                kicker="Vedic and Western"
                title={
                  variant === "moon-sign"
                    ? "Moon sign"
                    : variant === "sun-sign"
                      ? "Sun sign"
                      : "Ascendant"
                }
              />
              {variant === "sun-sign" || variant === "moon-sign" ? (
                <PageAnswerLead
                  answer={
                    variant === "sun-sign"
                      ? "Your Sun sign is the tropical zodiac sign the Sun occupied at birth; enter date, time, and place below to calculate it, with the sidereal Vedic Sun shown for comparison."
                      : "Your Moon sign is the sidereal zodiac sign the Moon occupied at birth, with Nakshatra from the same chart; enter date, time, and place below to calculate it."
                  }
                  updated={todayUtcDate()}
                  related={(variant === "sun-sign" ? SUN_SIGN_RELATED : MOON_SIGN_RELATED)
                    .slice(0, 5)
                    .map((item) => ({ href: item.href, label: item.label }))}
                />
              ) : null}
            </>
          ) : null}
          <ReservedExplainer
            heading={
              variant === "moon-sign"
                ? "What is a Moon sign?"
                : variant === "sun-sign"
                  ? "What is a Sun sign?"
                  : "What is the Ascendant (Lagna)?"
            }
            body={
              variant === "moon-sign"
                ? MOON_SIGN_EXPLAINER_BODY
                : variant === "sun-sign"
                  ? SUN_SIGN_EXPLAINER_BODY
                  : ASCENDANT_EXPLAINER_BODY
            }
          />
        </>
      ) : westernLanding && !showResults ? (
        <WesternNatalHero />
      ) : !showResults ? (
        <Hero />
      ) : null}

      {showForm && !showResults ? (
        dedicatedLanding ? (
          <BirthChartForm
            value={form}
            onChange={setForm}
            pending={query.isFetching}
            onSubmit={onSubmit}
            showAyanamsha={!westernLanding}
            heading={
              westernLanding ? "Calculate a Natal Chart" : "Calculate a Vedic Birth Chart (Kundli)"
            }
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <SampleChartPreview />
            <BirthChartForm
              value={form}
              onChange={setForm}
              pending={query.isFetching}
              onSubmit={onSubmit}
              showAyanamsha={!westernLanding}
              heading={
              westernLanding ? "Calculate a Natal Chart" : "Calculate a Vedic Birth Chart (Kundli)"
            }
            />
          </div>
        )
      ) : showForm ? (
        <BirthChartForm
          value={form}
          onChange={setForm}
          pending={query.isFetching}
          onSubmit={onSubmit}
          showAyanamsha={!westernLanding}
          heading={
              westernLanding ? "Calculate a Natal Chart" : "Calculate a Vedic Birth Chart (Kundli)"
            }
        />
      ) : null}

      {/* Ads stay below the calculator form; never between form and result. */}
      {showResults ? null : <PageAd slot="upper" />}

      {showResults && !query.data && !query.isError ? <ChartLoadingSkeleton /> : null}

      {showResults && query.isError ? (
        <ChartErrorCard message={errorMessage} onRetry={() => query.refetch()} />
      ) : null}

      {showResults && query.data && submitted ? (
        <>
          <BirthChartResults
            snapshot={submitted}
            data={query.data}
            viewSystem={viewSystem}
            style={style}
            dasha={hideChartDasha(variant) ? { status: "hidden" } : dashaState}
            dashaTimeline={
              hideChartDasha(variant) || viewSystem === "western" ? null : dashaQuery.data ?? null
            }
            onViewSystemChange={onViewSystemChange}
            onStyleChange={setStyle}
            onChangeDetails={onChangeDetails}
            westernPageHref={dedicatedLanding ? undefined : "/astrology/western-natal-chart"}
            variant={variant}
          />
          <div className="flex flex-wrap items-center gap-3">
            <ShareResultButton
              title={`${site.name} chart result`}
              subtitle={
                westernLanding
                  ? "Calculated Natal Chart"
                  : variant === "navamsha"
                    ? "Calculated Navamsha chart"
                    : "Calculated Vedic Birth Chart (Kundli)"
              }
              pageUrl={pageUrl(pathname)}
            />
            <button
              type="button"
              onClick={onCopyShareLink}
              className="inline-flex items-center justify-center border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface hover:border-primary hover:bg-surface-container-low"
            >
              Copy share link
            </button>
            {shareCopied ? (
              <span role="status" className="text-body-sm text-on-surface-variant">
                Share link copied
              </span>
            ) : null}
          </div>
          <NewsletterBox />
          <PageAd slot="lower" id="calculator-after-result" />
          <section className="max-w-3xl">
            <h2 className="font-serif text-headline-md text-on-surface">About this calculator</h2>
            <p className="mt-3 text-body-md text-on-surface-variant">
              {/* TODO(human): Add calculator-specific prose for {variant}. */}
              Results use the Swiss Ephemeris with the options you selected on this page. Expand this
              section with method notes unique to this tool when ready.
            </p>
          </section>
        </>
      ) : null}

      {!showResults && !dedicatedLanding ? children : null}

      <ChartEducation variant={variant} />

      {showResults && query.data && (variant === "birth-chart" || variant === "western-natal" || variant === "navamsha") ? (
        <div className="max-w-3xl">
          <RelatedLinks
            title="Next steps"
            headingLevel={3}
            links={[
              {
                href: "/astrology/synastry",
                label: "See how this compares with someone else",
                description: "Synastry from two birth charts.",
              },
              ...(variant !== "western-natal" &&
              !(variant === "birth-chart" && viewSystem !== "western" && dashaQuery.data)
                ? [
                    {
                      href: "/astrology/dasha",
                      label: "See your current planetary period",
                      description: "Vimshottari dasha from the natal Moon.",
                    },
                  ]
                : []),
            ]}
          />
        </div>
      ) : null}

      {!showResults && !dedicatedLanding ? <TopicGrid /> : null}
    </main>
  );
}
