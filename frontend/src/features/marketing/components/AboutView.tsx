// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { TrustMarkdownBody } from "@/features/marketing/components/TrustMarkdownBody";
import { getTrustMarkdown } from "@/features/marketing/trustMarkdown";

/** Long-form About layout aligned with legal document typography. */
export async function AboutView() {
  const doc = getTrustMarkdown("about");
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <AuthorByline />
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{doc.title}</h1>
      </header>
      <TrustMarkdownBody source={doc.body} />
    </main>
  );
}
