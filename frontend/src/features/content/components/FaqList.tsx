// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { FaqItem } from "@/lib/seo/jsonld";

type FaqListProps = {
  heading?: string;
  items: FaqItem[];
};

/** Accordion FAQ list — same interaction pattern as PageFaq, for tool/guide pages. */
export function FaqList({ heading = "Common questions", items }: FaqListProps) {
  if (items.length === 0) return null;

  return (
    <section className="mt-10 w-full max-w-3xl space-y-6">
      <h2 className="font-serif text-headline-sm text-on-surface text-pretty">{heading}</h2>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="faq-item group rounded-xl border border-outline-variant/70 bg-surface-container-lowest open:border-outline-variant open:bg-surface-container-low"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
              <span className="font-serif text-title-md text-on-surface text-pretty">
                {item.question}
              </span>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                aria-hidden="true"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 2v8M2 6h8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </summary>
            <p className="border-t border-outline-variant/60 px-4 py-3.5 text-body-md leading-relaxed text-on-surface-variant">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
