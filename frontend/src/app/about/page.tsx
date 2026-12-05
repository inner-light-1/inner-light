// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { AboutView } from "@/features/marketing/components/AboutView";
import { getTrustMarkdown } from "@/features/marketing/trustMarkdown";

export function generateMetadata(): Metadata {
  const doc = getTrustMarkdown("about");
  return pageMetadata({
    title: doc.title,
    description: doc.description,
    canonical: "/about",
  });
}

export default async function AboutPage() {
  return <AboutView />;
}
