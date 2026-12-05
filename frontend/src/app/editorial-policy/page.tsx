// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { TrustMarkdownBody } from "@/features/marketing/components/TrustMarkdownBody";
import { getTrustMarkdown } from "@/features/marketing/trustMarkdown";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  const doc = getTrustMarkdown("editorial-policy");
  return pageMetadata({
    title: doc.title,
    description: doc.description,
    canonical: "/editorial-policy",
  });
}

export default async function EditorialPolicyPage() {
  const doc = getTrustMarkdown("editorial-policy");
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <h1 className="font-serif text-display-lg text-on-surface">{doc.title}</h1>
      </header>
      <TrustMarkdownBody source={doc.body} />
    </main>
  );
}
