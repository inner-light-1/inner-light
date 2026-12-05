// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { BEGINNER_PATH_STEPS } from "@/features/learn/beginnerPath";

/** Numbered starter path above the Learn topic directory. */
export function LearnBeginnerPath() {
  return (
    <section className="flex flex-col gap-6" aria-labelledby="learn-beginner-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-xl">
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            Recommended Sequence
          </p>
          <h2
            id="learn-beginner-heading"
            className="mt-1 font-serif text-headline-md text-on-surface lg:text-headline-lg"
          >
            New to astrology or numerology? Start here.
          </h2>
          <p className="mt-2 text-body-md text-on-surface-variant">
            A short path through the core guides before deeper planetary and numerology topics.
          </p>
        </div>
        <p className="shrink-0 rounded-sm bg-surface-container px-3 py-2 font-mono text-body-sm text-on-surface-variant">
          Phase 01–06 Foundational Primer
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {BEGINNER_PATH_STEPS.map((step, index) => (
          <li key={step.id}>
            <Link
              href={step.href}
              className="group flex h-full flex-col justify-between rounded-md bg-surface-container-lowest p-6 shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-body-sm font-semibold text-primary">
                    [ {index + 1} ]
                  </span>
                  <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                    {step.tag}
                  </span>
                </div>
                <h3 className="mb-1 font-serif text-headline-sm text-on-surface transition-colors group-hover:text-primary md:text-headline-md">
                  {step.label}
                </h3>
                <p className="text-body-md text-on-surface-variant">{step.why}</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2 font-mono text-body-sm text-on-surface-variant">
                <span className="sr-only">Open guide</span>
                <span
                  className="ml-auto inline-flex items-center gap-1 text-primary transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                >
                  Begin step →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
