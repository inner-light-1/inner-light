// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata } from "@/lib/seo/pageMetadata";
import { site } from "@/shared/config/site";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Page not found",
    description: `The page you requested is not on ${site.name}. Browse horoscope, panchang, or learn articles from the home page.`,
    canonical: "/",
    noindex: true,
  });
}

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col justify-center gap-6 px-4 py-16">
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">404</p>
      <h1 className="font-serif text-display-md text-on-surface">This page is not here</h1>
      <p className="max-w-xl text-body-lg text-on-surface-variant">
        The link may be old, or the URL was mistyped. You can head back to the home page and open
        horoscope, panchang, festivals, or learn articles from there.
      </p>
      <div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2 text-label-lg text-on-primary hover:bg-primary-container hover:text-on-primary-container"
        >
          Back to {site.name}
        </Link>
      </div>
    </main>
  );
}