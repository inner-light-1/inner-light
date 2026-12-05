// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type StaticExplainerProps = {
  heading: string;
  children: ReactNode;
};

/** Permanent page copy. Must stay a Server Component so crawlers see it in the first HTML. */
export function StaticExplainer({ heading, children }: StaticExplainerProps) {
  const isPlainText = typeof children === "string";

  return (
    <section className="max-w-3xl border-t border-outline-variant pt-8">
      <h2 className="font-serif text-headline-md text-on-surface">{heading}</h2>
      {isPlainText ? (
        <p className="mt-4 text-body-md text-on-surface-variant">{children}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
          {children}
        </div>
      )}
    </section>
  );
}
