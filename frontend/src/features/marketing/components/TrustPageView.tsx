// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type TrustPageViewProps = {
  title: string;
  paragraphs: readonly string[];
  footer?: ReactNode;
};

/** Simple long-form trust page aligned with About typography. */
export function TrustPageView({ title, paragraphs, footer }: TrustPageViewProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <h1 className="font-serif text-display-lg text-on-surface">{title}</h1>
      </header>
      <section className="flex max-w-3xl flex-col gap-5">
        {paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="text-body-md leading-relaxed text-on-surface-variant">
            {paragraph}
          </p>
        ))}
      </section>
      {footer}
    </main>
  );
}
