// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type CalculatorHeroProps = {
  kicker: string;
  title: string;
};

export function CalculatorHero({ kicker, title }: CalculatorHeroProps) {
  return (
    <section>
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">{kicker}</p>
      <h1 className="mt-1 font-serif text-display-lg text-on-surface">{title}</h1>
    </section>
  );
}

/** Landing explainer: optional body, split on blank lines into paragraphs. */
export function ReservedExplainer({ heading, body = "" }: { heading: string; body?: string }) {
  const paragraphs = body
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section>
      <h2 className="font-serif text-headline-md text-on-surface">{heading}</h2>
      {paragraphs.length > 0 ? (
        <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
