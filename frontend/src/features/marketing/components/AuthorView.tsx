// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import {
  AUTHOR_EMAIL,
  AUTHOR_NAME,
} from "@/shared/config/author";

const RELATED_LINKS = [
  { href: "/about", label: "About" },
  { href: "/methodology", label: "Methodology" },
  { href: "/contact", label: "Contact" },
] as const;

/** Author profile: factual bio only, aligned with site trust pages. */
export function AuthorView() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Author
        </p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">{AUTHOR_NAME}</h1>
        <p className="mt-3 text-body-md text-on-surface-variant">Software engineer</p>
      </header>

      <section className="flex max-w-3xl flex-col gap-5">
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          {AUTHOR_NAME} is a software engineer who builds Inner Light. He is not a professional
          astrologer. He wrote the calculation tools and the explanations, and he checks the
          planetary positions against the Swiss Ephemeris, the same ephemeris used by many astrology
          programs.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Articles here explain how a calculation works and what traditional texts say about it,
          with sources. They are for reading and reflection, not for medical, legal or financial
          decisions.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Questions or corrections:{" "}
          <a
            href={`mailto:${AUTHOR_EMAIL}`}
            className="text-primary hover:text-primary-container"
          >
            {AUTHOR_EMAIL}
          </a>
          .
        </p>
      </section>

      <nav className="max-w-3xl border-t border-outline-variant pt-8" aria-label="Related pages">
        <h2 className="font-serif text-title-lg text-on-surface">On this site</h2>
        <ul className="mt-4 flex flex-col gap-2 text-body-md">
          {RELATED_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-primary hover:text-primary-container">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
