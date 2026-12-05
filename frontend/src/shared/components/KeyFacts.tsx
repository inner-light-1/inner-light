// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type KeyFact = {
  label: string;
  value: ReactNode;
};

type KeyFactsProps = {
  facts: KeyFact[];
  caption?: string;
  className?: string;
};

/**
 * Compact key–value facts (nakshatra lord, span, etc.) as a responsive definition list
 * that stacks on narrow viewports and reads like a two-column table on md+.
 */
export function KeyFacts({ facts, caption, className = "" }: KeyFactsProps) {
  if (!facts.length) return null;
  return (
    <figure className={className}>
      {caption ? (
        <figcaption className="mb-2 font-mono text-label-sm uppercase text-secondary">{caption}</figcaption>
      ) : null}
      <dl className="grid grid-cols-1 gap-0 overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest sm:grid-cols-2">
        {facts.map((fact, index) => (
          <div
            key={fact.label}
            className={`flex flex-col gap-0.5 border-outline-variant px-4 py-3 sm:even:border-l ${
              index > 0 ? "border-t sm:[&:nth-child(2)]:border-t-0" : ""
            }`}
          >
            <dt className="font-mono text-label-sm uppercase text-secondary">{fact.label}</dt>
            <dd className="text-body-md leading-relaxed text-on-surface">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}