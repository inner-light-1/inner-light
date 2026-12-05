// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { ContinueReading, SectionMarkHeading } from "@/features/content/components/ContinueReading";
import { Divider } from "@/features/content/components/Divider";
import { MARK_ICON_SIZE } from "@/features/chart/components/AstroIcon";
import { MarkIcon } from "@/features/discovery/Discovery";
import { COMPATIBILITY_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import {
  calculateLove,
  formatShareText,
  type LoveResult,
} from "@/features/love-calculator/score";
import { site } from "@/shared/config/site";
import { pageUrl } from "@/lib/seo/jsonld";

const fieldClass =
  "w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3.5 text-body-md text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/40";

const buttonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-label-sm text-on-primary hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto";

const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-xl border border-outline-variant px-4 py-2 text-label-sm text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const FLAMES_PILLARS = [
  { code: "F", label: "Friends", body: "Platonic camaraderie and shared interests." },
  { code: "L", label: "Lovers", body: "Passionate attraction and kinetic magnetism." },
  { code: "A", label: "Affection", body: "Warmth, tenderness, and mutual empathy." },
  { code: "M", label: "Marriage", body: "Long-horizon partnership and domestic pace." },
  { code: "E", label: "Enemies", body: "Friction, competing egos, dialectical heat." },
  { code: "S", label: "Siblings", body: "Protective kinship without romantic charge." },
] as const;

export function LoveCalculatorView() {
  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [result, setResult] = useState<LoveResult | null>(null);
  const [copied, setCopied] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    setCopied(false);
    setResult(calculateLove(nameA, nameB));
  }

  function handleAgain() {
    setNameA("");
    setNameB("");
    setAttempted(false);
    setResult(null);
    setCopied(false);
  }

  async function handleCopy() {
    if (!result) return;
    const text = formatShareText(result, pageUrl("/love-calculator"));
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function handleShare() {
    if (!result) return;
    const url = pageUrl("/love-calculator");
    const text = formatShareText(result, url);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${site.name} Love Calculator`, text, url });
        return;
      } catch {
        // dismissed
      }
    }
    await handleCopy();
  }

  const missing = attempted && !result;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">

      <header className="max-w-4xl space-y-4 border-b border-outline-variant/60 pb-6">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
          <p className="font-mono text-label-sm uppercase tracking-widest text-primary">
            Entertainment · Folkloric arithmancy
          </p>
        </div>
        <h1 className="font-serif text-display-lg tracking-tight text-on-surface">Love Calculator</h1>
        <p className="text-body-md text-on-surface-variant">
          This calculator generates a compatibility score from two names, using a classic
          name-matching method that&apos;s been a popular bit of fun for generations, sometimes
          called the &quot;FLAMES&quot; or love-percentage method.
        </p>
      </header>

      <section aria-label="Love calculator tool">
        <div className="relative overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/60 pb-6">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-tertiary" aria-hidden />
              <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                Algorithmic engine: deterministic name hash
              </span>
            </div>
            <span className="rounded bg-surface-container px-2.5 py-1 font-mono text-label-sm text-on-surface-variant">
              Order-independent · 0–100
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" aria-label="Love calculator names">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="love-name-a"
                  className="block font-mono text-label-sm uppercase tracking-wider text-on-surface"
                >
                  First name
                </label>
                <div className="relative">
                  <input
                    id="love-name-a"
                    name="nameA"
                    autoComplete="given-name"
                    placeholder="e.g. Ananya"
                    value={nameA}
                    onChange={(event) => setNameA(event.target.value)}
                    className={fieldClass}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 font-mono text-label-sm text-on-surface-variant">
                    A
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="love-name-b"
                  className="block font-mono text-label-sm uppercase tracking-wider text-on-surface"
                >
                  Second name
                </label>
                <div className="relative">
                  <input
                    id="love-name-b"
                    name="nameB"
                    autoComplete="given-name"
                    placeholder="e.g. Rohan"
                    value={nameB}
                    onChange={(event) => setNameB(event.target.value)}
                    className={fieldClass}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 font-mono text-label-sm text-on-surface-variant">
                    B
                  </span>
                </div>
              </div>
            </div>
            {missing ? (
              <p className="text-body-sm text-error" role="alert">
                Enter both names.
              </p>
            ) : null}
            <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
              <button type="submit" className={buttonClass}>
                <span>Calculate compatibility</span>
                <span aria-hidden>→</span>
              </button>
              <span className="font-serif text-body-sm italic text-on-surface-variant">
                Deterministic reduction · Same names always produce the identical percentage
              </span>
            </div>
            {result ? (
              <button type="button" className={secondaryButtonClass} onClick={handleAgain}>
                Calculate again
              </button>
            ) : null}
          </form>

          {result ? (
            <div className="mt-8 border-t border-outline-variant/60 pt-8" aria-live="polite">
              <div className="rounded-xl border border-outline-variant bg-surface p-5 sm:p-7">
                <div className="flex flex-col justify-between gap-4 border-b border-outline-variant/60 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Compatibility quotient
                    </span>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <span className="font-serif text-display-lg tracking-tight text-primary">
                        {result.percent}%
                      </span>
                      <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary-fixed px-3 py-1 font-mono text-label-sm uppercase text-on-primary-fixed">
                        Band: {result.band}
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-headline-sm text-on-surface">{result.headline}</p>
                  </div>
                  <div className="h-2.5 w-36 self-start overflow-hidden rounded-full bg-surface-container sm:self-center">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-700"
                      style={{ width: `${result.percent}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b border-outline-variant/60 py-4 font-mono text-label-sm sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] uppercase text-on-surface-variant">Names</div>
                    <div className="mt-0.5 font-medium text-on-surface">
                      {result.nameA} & {result.nameB}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-on-surface-variant">Spark</div>
                    <div className="mt-0.5 font-medium text-on-surface">{result.spark}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-on-surface-variant">Ease</div>
                    <div className="mt-0.5 font-medium text-on-surface">{result.ease}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-on-surface-variant">Luck</div>
                    <div className="mt-0.5 font-medium text-on-surface">{result.luck}%</div>
                  </div>
                </div>

                <div className="pt-4 text-body-sm leading-relaxed text-on-surface-variant">
                  <strong className="font-medium text-on-surface">Algorithmic reading: </strong>
                  {result.blurb}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className={secondaryButtonClass} onClick={handleShare}>
                    Share
                  </button>
                  <button type="button" className={secondaryButtonClass} onClick={handleCopy}>
                    {copied ? "Copied" : "Copy result"}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <PageAd slot="upper" />

      <article className="space-y-6">
        <div className="max-w-4xl">
          <SectionMarkHeading
            icon="numbers"
            eyebrow="The reduction mechanism"
            title="How it works"
            description="The calculator normalizes both names, hashes them in a fixed order-independent way, and maps the hash into a 0–100% score plus Spark, Ease, and Luck sub-scores. Same spelling always yields the same numbers. The process carries no astrological or scientific claim."
          />
        </div>
        <div className="space-y-5 rounded-xl border border-outline-variant bg-surface-container-low/70 p-6 sm:p-7">
          <h3 className="font-mono text-label-sm font-bold uppercase tracking-wider text-on-surface">
            Step-by-step arithmetic mechanics
          </h3>
          <div className="grid grid-cols-1 gap-6 font-sans md:grid-cols-3">
            {[
              {
                n: "01 / NORMALIZATION",
                body: "Both names are trimmed and whitespace-collapsed. Case is folded so “Ananya” and “ananya” are the same input.",
              },
              {
                n: "02 / PAIR KEY",
                body: "Names are ordered lexicographically so A+B and B+A produce one shared key. Order never changes the score.",
              },
              {
                n: "03 / HASH REDUCTION",
                body: "An FNV-1a hash over the key becomes the percentage and three sub-scores. Entertainment math only — not FLAMES letter striking.",
              },
            ].map((step) => (
              <div
                key={step.n}
                className="space-y-2 rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
              >
                <div className="font-mono text-label-sm font-semibold text-primary">{step.n}</div>
                <p className="text-body-sm leading-relaxed text-on-surface-variant">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg bg-inverse-surface p-4 font-mono text-label-sm text-inverse-on-surface">
            <div className="mb-1 font-semibold text-primary-fixed-dim">
              {"// Deterministic trace (illustration)"}
            </div>
            <div>
              Name 1: <span className="text-tertiary-fixed-dim">&quot;ROMEO&quot;</span>
            </div>
            <div>
              Name 2: <span className="text-tertiary-fixed-dim">&quot;JULIET&quot;</span>
            </div>
            <div className="mt-1 text-outline">→ Sorted key · FNV-1a · modulo 101 → percent + sub-scores</div>
            <div className="mt-1 text-tertiary-fixed-dim">
              → Same inputs forever → identical meter reading
            </div>
          </div>
        </div>
      </article>

      <article className="space-y-6">
        <div className="max-w-4xl space-y-4">
          <SectionMarkHeading
            icon="sparkle"
            eyebrow="Editorial guidance"
            title="What this is (and isn’t)"
          />
          <div className="space-y-4 text-body-md leading-relaxed text-on-surface-variant">
            <p>
              This is entertainment, not a prediction. For an actual astrological look at
              compatibility, based on birth details rather than spelling, see our{" "}
              <Link href="/astrology/compatibility" className="font-medium text-primary hover:text-primary-container">
                zodiac compatibility
              </Link>{" "}
              or{" "}
              <Link href="/astrology/synastry" className="font-medium text-primary hover:text-primary-container">
                synastry
              </Link>{" "}
              calculators instead. A low score here says nothing meaningful about a real relationship,
              and a high one guarantees nothing either.
            </p>
            <p className="text-body-sm">
              A person’s legal name changes with marriage, deed poll, or transliteration across
              languages. An orthographic toy evaluates modern spelling; genuine cosmological
              compatibility examines planetary geometry at birth.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
          <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-5 py-4">
            <span className="font-mono text-label-sm font-semibold uppercase tracking-wider text-on-surface">
              System taxonomy: methods compared
            </span>
            <span className="font-mono text-[10px] uppercase text-on-surface-variant">
              Epistemology matrix
            </span>
          </div>
          <div className="overflow-x-auto">
            <table aria-label="Comparison of compatibility systems" className="w-full text-left text-body-sm">
              <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3" scope="col">
                    Methodology
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Input
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Mechanics
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Depth
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-on-surface-variant">
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-on-surface">Name match (this page)</td>
                  <td className="px-4 py-3.5 font-mono text-label-sm">Spelling only</td>
                  <td className="px-4 py-3.5">Deterministic hash → percent</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded border border-tertiary/30 bg-tertiary-fixed px-2 py-0.5 text-label-sm text-on-tertiary-fixed">
                      Recreational
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-on-surface">Western synastry</td>
                  <td className="px-4 py-3.5 font-mono text-label-sm">Date, time, place</td>
                  <td className="px-4 py-3.5">Planetary aspects across two charts</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded border border-primary/30 bg-primary-fixed px-2 py-0.5 text-label-sm text-on-primary-fixed">
                      Psychological
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-on-surface">Ashta Koota Milan</td>
                  <td className="px-4 py-3.5 font-mono text-label-sm">Moon nakshatra</td>
                  <td className="px-4 py-3.5">36-point guna matrix</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded border border-primary/30 bg-primary-fixed px-2 py-0.5 text-label-sm text-on-primary-fixed">
                      Karmic & lifestyle
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-on-surface">Chaldean numerology</td>
                  <td className="px-4 py-3.5 font-mono text-label-sm">Name + DOB</td>
                  <td className="px-4 py-3.5">Digit frequency reduction</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded border border-secondary/30 bg-secondary-fixed px-2 py-0.5 text-label-sm text-on-secondary-fixed">
                      Archetypal
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </article>

      <article className="space-y-6">
        <div className="max-w-4xl space-y-4">
          <SectionMarkHeading
            icon="heart"
            eyebrow="Cultural lineage"
            title="From schoolyard FLAMES to medieval arithmancy"
          />
          <div className="space-y-4 text-body-md leading-relaxed text-on-surface-variant">
            <p>
              Digital love calculators spread across early web portals in the late 1990s, but the
              impulse to read romance from names is older — gematria, Greek letter values, and
              medieval European arithmancy all assigned numbers to letters and asked whether two words
              shared harmonious divisors.
            </p>
            <p>
              The paper-and-pencil game known as{" "}
              <strong className="font-medium text-on-surface">FLAMES</strong> became a schoolroom
              staple across Commonwealth and Southeast Asian classrooms mid-century. Its sixfold
              taxonomy is folklore, not our scoring engine — we keep the cultural map here because
              readers still ask for it:
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {FLAMES_PILLARS.map((item) => (
            <div
              key={item.code}
              className="rounded-lg border border-outline-variant bg-surface-container-low/80 p-3.5"
            >
              <span className="font-mono text-label-sm font-bold text-primary">
                {item.code} — {item.label}
              </span>
              <p className="mt-1 text-body-sm text-on-surface-variant">{item.body}</p>
            </div>
          ))}
        </div>
      </article>

      <section className="space-y-6">
        <div className="max-w-4xl">
          <SectionMarkHeading
            icon="connection"
            eyebrow="True astrological synastry"
            title="Deepening the inquiry"
            description="When you want real astrology — birth time, place, and planetary geometry — open the modules below. Readings use our astronomical engine, not name spelling."
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/astrology/synastry"
            className="group block rounded-xl border border-outline-variant bg-surface-container-lowest p-5 transition-all hover:border-primary hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <MarkIcon name="connection" size={MARK_ICON_SIZE.card} />
              <span className="font-mono text-body-sm text-primary transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </div>
            <h3 className="mt-3 font-serif text-headline-sm text-on-surface group-hover:text-primary">
              Synastry bi-wheel
            </h3>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Cross-examine Moon security, Venus style, and Mars dynamics between two full charts.
            </p>
          </Link>
          <Link
            href="/learn/ashta-koota"
            className="group block rounded-xl border border-outline-variant bg-surface-container-lowest p-5 transition-all hover:border-primary hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <MarkIcon name="vedic" size={MARK_ICON_SIZE.card} />
              <span className="font-mono text-body-sm text-primary transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </div>
            <h3 className="mt-3 font-serif text-headline-sm text-on-surface group-hover:text-primary">
              Ashta Koota (36 Guna Milan)
            </h3>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Vedic nakshatra matrix for temperament, health, and lifestyle harmony.
            </p>
          </Link>
        </div>
      </section>

      <Divider label="Companion reading" />

      <PageAd slot="middle" />
      <PageAd slot="lower" />

      <ContinueReading
        links={COMPATIBILITY_RELATED}
        page="loveCalculator"
        exclude="/love-calculator"
      />
    </main>
  );
}
