// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { EditorialSections } from "@/features/content/components/EditorialSections";
import type { EditorialSection } from "@/features/content/components/EditorialSections";

type LegalDocumentViewProps = {
  title: string;
  description: string;
  lastUpdated: string;
  intro: string;
  sections: EditorialSection[];
};

/** Long-form legal page layout aligned with LearnArticleView typography. */
export function LegalDocumentView({
  title,
  description,
  lastUpdated,
  intro,
  sections,
}: LegalDocumentViewProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Legal</p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{title}</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">{description}</p>
        <p className="mt-2 text-body-sm text-on-surface-variant">Last updated: {lastUpdated}</p>
      </header>
      <section className="max-w-3xl">
        <p className="text-body-md text-on-surface-variant">{intro}</p>
      </section>
      <EditorialSections sections={sections} />
    </main>
  );
}
